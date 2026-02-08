import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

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
    const { initialAmount } = await req.json();

    if (!initialAmount || initialAmount < 100) {
      return new Response(JSON.stringify({ error: "Minimum €100 required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get user from session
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

    // Check if already initialized
    const { data: existingAccount } = await supabase
      .from("paper_accounts")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingAccount) {
      return new Response(
        JSON.stringify({ error: "Account already initialized" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Get user profile
    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("profile, strategy")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!userProfile) {
      return new Response(JSON.stringify({ error: "User profile not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Calculate allocation
    let topSectors;
    if (userProfile.strategy === "dynamique") {
      // Call getTopSectors function
      const topSectorsResponse = await fetch(
        `${supabaseUrl}/functions/v1/calculate-allocation`,
        {
          method: "POST",
          headers: {
            Authorization: authHeader || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action: "getTopSectors", count: 3 }),
        }
      );
      const topSectorsData = await topSectorsResponse.json();
      topSectors = topSectorsData.sectors;
    }

    // Call calculate-allocation function
    const allocationResponse = await fetch(
      `${supabaseUrl}/functions/v1/calculate-allocation`,
      {
        method: "POST",
        headers: {
          Authorization: authHeader || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "getCompleteAllocation",
          profile: userProfile.profile,
          strategy: userProfile.strategy,
          topSectors,
        }),
      }
    );
    const { allocation } = await allocationResponse.json();

    // Create account
    await supabase.from("paper_accounts").insert({
      user_id: user.id,
      cash_balance: initialAmount,
      initial_balance: initialAmount,
    });

    // Save allocation
    await supabase.from("user_allocations").insert({
      user_id: user.id,
      allocation,
      profile: userProfile.profile,
      strategy: userProfile.strategy,
    });

    // Get current prices
    const symbols = Object.keys(allocation);
    const pricesResponse = await fetch(
      `${supabaseUrl}/functions/v1/market-data-prices`,
      {
        method: "POST",
        headers: {
          Authorization: authHeader || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ symbols }),
      }
    );
    const { prices } = await pricesResponse.json();

    // Calculate and execute trades
    const rebalanceResponse = await fetch(
      `${supabaseUrl}/functions/v1/rebalance`,
      {
        method: "POST",
        headers: {
          Authorization: authHeader || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "calculateRebalanceTrades",
          currentPositions: [],
          targetAllocation: allocation,
          portfolioValue: initialAmount,
          prices,
        }),
      }
    );
    const { trades } = await rebalanceResponse.json();

    const executedTrades = [];
    for (const trade of trades) {
      try {
        // Execute trade via database
        const { data: tradeResult } = await supabase
          .from("paper_trades")
          .insert({
            user_id: user.id,
            symbol: trade.symbol,
            action: trade.action,
            shares: trade.shares,
            price: prices[trade.symbol],
            total: trade.shares * prices[trade.symbol],
          })
          .select()
          .single();

        // Update account cash balance
        const newCashBalance =
          initialAmount - trade.shares * prices[trade.symbol];
        await supabase
          .from("paper_accounts")
          .update({ cash_balance: newCashBalance })
          .eq("user_id", user.id);

        executedTrades.push(tradeResult);
      } catch (error) {
        console.error(`Trade failed for ${trade.symbol}:`, error);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        initialAmount,
        allocation,
        tradesExecuted: executedTrades.length,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Initialize error:", error);
    return new Response(
      JSON.stringify({ error: "Initialization failed" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
