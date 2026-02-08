import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface Position {
  symbol: string;
  shares: number;
  current_price: number;
}

interface Trade {
  symbol: string;
  action: "BUY" | "SELL";
  shares: number;
}

const priceCache = new Map<string, { price: number; timestamp: number }>();
const CACHE_DURATION = 60000;

async function getPrice(symbol: string): Promise<number> {
  const cached = priceCache.get(symbol);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.price;
  }

  const apiKey = Deno.env.get("ALPHA_VANTAGE_API_KEY");
  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`;

  const response = await fetch(url);
  const data = await response.json();

  if (data["Global Quote"] && data["Global Quote"]["05. price"]) {
    const price = parseFloat(data["Global Quote"]["05. price"]);
    priceCache.set(symbol, { price, timestamp: Date.now() });
    return price;
  }

  throw new Error(`No price data for ${symbol}`);
}

async function getCurrentPrices(
  symbols: string[]
): Promise<Record<string, number>> {
  const prices: Record<string, number> = {};

  for (const symbol of symbols) {
    try {
      prices[symbol] = await getPrice(symbol);
    } catch (error) {
      console.error(`Failed to get price for ${symbol}:`, error);
      const cached = priceCache.get(symbol);
      prices[symbol] = cached?.price || 0;
    }
  }

  return prices;
}

function calculateRebalanceTrades(
  currentPositions: Position[],
  targetAllocation: Record<string, number>,
  totalValue: number,
  currentPrices: Record<string, number>
): Trade[] {
  const trades: Trade[] = [];
  const minTradeValue = 50;

  for (const [symbol, targetWeight] of Object.entries(targetAllocation)) {
    const targetValue = totalValue * targetWeight;
    const currentPrice = currentPrices[symbol];

    if (!currentPrice || currentPrice <= 0) {
      console.warn(`No valid price for ${symbol}, skipping`);
      continue;
    }

    const targetShares = targetValue / currentPrice;

    const currentPosition = currentPositions.find((p) => p.symbol === symbol);
    const currentShares = currentPosition?.shares || 0;

    const sharesToTrade = targetShares - currentShares;
    const tradeValue = Math.abs(sharesToTrade * currentPrice);

    if (tradeValue < minTradeValue) {
      continue;
    }

    if (sharesToTrade > 0.01) {
      trades.push({
        symbol,
        action: "BUY",
        shares: Math.floor(sharesToTrade * 100) / 100,
      });
    } else if (sharesToTrade < -0.01) {
      trades.push({
        symbol,
        action: "SELL",
        shares: Math.floor(Math.abs(sharesToTrade) * 100) / 100,
      });
    }
  }

  for (const position of currentPositions) {
    if (!targetAllocation[position.symbol] && position.shares > 0) {
      trades.push({
        symbol: position.symbol,
        action: "SELL",
        shares: position.shares,
      });
    }
  }

  return trades;
}

async function executeTrade(
  supabase: any,
  userId: string,
  symbol: string,
  action: "BUY" | "SELL",
  shares: number,
  price: number
) {
  const totalAmount = shares * price;
  const fees = totalAmount * 0.0005;
  const totalCost = action === "BUY" ? totalAmount + fees : totalAmount - fees;

  const { data: account } = await supabase
    .from("paper_accounts")
    .select("cash_balance")
    .eq("user_id", userId)
    .maybeSingle();

  if (!account) {
    throw new Error("Account not found");
  }

  const newCashBalance =
    action === "BUY"
      ? account.cash_balance - totalCost
      : account.cash_balance + totalCost;

  if (newCashBalance < 0) {
    throw new Error("Insufficient funds");
  }

  await supabase
    .from("paper_accounts")
    .update({
      cash_balance: newCashBalance,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);

  const { data: existingPosition } = await supabase
    .from("paper_positions")
    .select("*")
    .eq("user_id", userId)
    .eq("symbol", symbol)
    .maybeSingle();

  if (action === "BUY") {
    if (existingPosition) {
      const newShares = existingPosition.shares + shares;
      const newAvgCost =
        (existingPosition.avg_cost * existingPosition.shares + totalAmount) /
        newShares;

      await supabase
        .from("paper_positions")
        .update({
          shares: newShares,
          avg_cost: newAvgCost,
          current_price: price,
          last_updated: new Date().toISOString(),
        })
        .eq("id", existingPosition.id);
    } else {
      await supabase.from("paper_positions").insert({
        user_id: userId,
        symbol,
        shares,
        avg_cost: price,
        current_price: price,
      });
    }
  } else {
    if (existingPosition) {
      const newShares = existingPosition.shares - shares;

      if (newShares <= 0.01) {
        await supabase
          .from("paper_positions")
          .delete()
          .eq("id", existingPosition.id);
      } else {
        await supabase
          .from("paper_positions")
          .update({
            shares: newShares,
            current_price: price,
            last_updated: new Date().toISOString(),
          })
          .eq("id", existingPosition.id);
      }
    }
  }

  await supabase.from("paper_trades").insert({
    user_id: userId,
    symbol,
    action,
    shares,
    price,
    fees,
    total_amount: totalCost,
  });

  return {
    symbol,
    action,
    shares,
    price,
    fees,
    total: totalCost,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const authHeader = req.headers.get("Authorization");
    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader?.replace("Bearer ", "")
    );

    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: allocationData } = await supabase
      .from("user_allocations")
      .select("allocation")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!allocationData) {
      return new Response(JSON.stringify({ error: "No allocation found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const targetAllocation = allocationData.allocation;

    const { data: positions } = await supabase
      .from("paper_positions")
      .select("symbol, shares, current_price")
      .eq("user_id", user.id);

    const { data: account } = await supabase
      .from("paper_accounts")
      .select("cash_balance")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!account) {
      return new Response(JSON.stringify({ error: "Account not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const positionsValue = (positions || []).reduce(
      (sum, p) => sum + p.shares * p.current_price,
      0
    );
    const totalValue = positionsValue + account.cash_balance;

    const symbols = Object.keys(targetAllocation);
    const prices = await getCurrentPrices(symbols);

    const trades = calculateRebalanceTrades(
      positions || [],
      targetAllocation,
      totalValue,
      prices
    );

    if (trades.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "Portfolio already balanced",
          trades: 0,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const executedTrades = [];
    for (const trade of trades) {
      try {
        const result = await executeTrade(
          supabase,
          user.id,
          trade.symbol,
          trade.action,
          trade.shares,
          prices[trade.symbol]
        );
        executedTrades.push(result);
      } catch (error) {
        console.error(`Trade failed for ${trade.symbol}:`, error);
      }
    }

    await supabase.from("rebalance_history").insert({
      user_id: user.id,
      trades_count: executedTrades.length,
      total_value: totalValue,
    });

    return new Response(
      JSON.stringify({
        success: true,
        trades: executedTrades.length,
        totalValue,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Rebalance error:", error);
    return new Response(
      JSON.stringify({ error: "Rebalance failed" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
