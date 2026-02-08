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

  if (req.method !== "GET") {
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

    // Get account
    const { data: account } = await supabase
      .from("paper_accounts")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!account) {
      return new Response(JSON.stringify({ error: "Account not initialized" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get positions
    const { data: positions } = await supabase
      .from("paper_positions")
      .select("*")
      .eq("user_id", user.id);

    // Get target allocation
    const { data: allocationData } = await supabase
      .from("user_allocations")
      .select("allocation")
      .eq("user_id", user.id)
      .maybeSingle();

    const targetAllocation = allocationData?.allocation || {};

    // Update current prices
    const symbols = positions?.map((p) => p.symbol) || [];
    let prices = {};

    if (symbols.length > 0) {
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
      const pricesData = await pricesResponse.json();
      prices = pricesData.prices || {};
    }

    // Update positions with current prices
    const updatedPositions = (positions || []).map((position) => {
      const currentPrice = prices[position.symbol] || position.current_price;
      const value = position.shares * currentPrice;

      return {
        ...position,
        current_price: currentPrice,
        value,
      };
    });

    // Calculate totals
    const positionsValue = updatedPositions.reduce(
      (sum, p) => sum + p.value,
      0
    );
    const totalValue = positionsValue + account.cash_balance;

    // Add weights
    const positionsWithWeights = updatedPositions.map((position) => ({
      ...position,
      weight: totalValue > 0 ? position.value / totalValue : 0,
      targetWeight: targetAllocation[position.symbol] || 0,
    }));

    // Performance
    const totalReturn =
      account.initial_balance > 0
        ? (totalValue - account.initial_balance) / account.initial_balance
        : 0;

    // Get yesterday's snapshot for day return
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    const { data: yesterdaySnapshot } = await supabase
      .from("paper_portfolio_snapshots")
      .select("total_value")
      .eq("user_id", user.id)
      .eq("snapshot_date", yesterdayStr)
      .maybeSingle();

    const dayReturn = yesterdaySnapshot
      ? (totalValue - yesterdaySnapshot.total_value) /
        yesterdaySnapshot.total_value
      : 0;

    return new Response(
      JSON.stringify({
        totalValue,
        cashBalance: account.cash_balance,
        positionsValue,
        positions: positionsWithWeights,
        performance: {
          dayReturn,
          totalReturn,
        },
        initialBalance: account.initial_balance,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Portfolio fetch error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch portfolio" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
