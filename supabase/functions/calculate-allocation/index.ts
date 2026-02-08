import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

type Profile = "conservative" | "balanced" | "aggressive";
type Strategy = "equilibree" | "dynamique" | null;

interface Allocation {
  [symbol: string]: number;
}

const CORE_ALLOCATIONS: Record<Profile, Allocation> = {
  conservative: {
    BND: 0.5,
    VGIT: 0.2,
    VTI: 0.15,
    GLD: 0.1,
    VTIP: 0.05,
  },
  balanced: {
    VTI: 0.5,
    BND: 0.25,
    VXUS: 0.15,
    GLD: 0.1,
  },
  aggressive: {
    VTI: 0.6,
    QQQ: 0.2,
    VXUS: 0.1,
    BND: 0.1,
  },
};

const SATELLITE_ALLOCATIONS = {
  equilibree: {
    MTUM: 0.25,
    QUAL: 0.25,
    VLUE: 0.25,
    USMV: 0.25,
  },
};

const SATELLITE_WEIGHTS: Record<Profile, number> = {
  conservative: 0,
  balanced: 0.15,
  aggressive: 0.2,
};

function getCompleteAllocation(
  profile: Profile,
  strategy: Strategy | null,
  topSectors?: string[]
): Allocation {
  if (profile === "conservative" || !strategy) {
    return { ...CORE_ALLOCATIONS[profile] };
  }

  const coreWeight = 1 - SATELLITE_WEIGHTS[profile];
  const satelliteWeight = SATELLITE_WEIGHTS[profile];

  const allocation: Allocation = {};

  for (const [symbol, weight] of Object.entries(CORE_ALLOCATIONS[profile])) {
    allocation[symbol] = weight * coreWeight;
  }

  if (strategy === "equilibree") {
    for (const [symbol, weight] of Object.entries(
      SATELLITE_ALLOCATIONS.equilibree
    )) {
      allocation[symbol] = weight * satelliteWeight;
    }
  } else if (strategy === "dynamique") {
    const sectors = topSectors || ["XLK", "XLF", "XLV"];
    const weightPerSector = satelliteWeight / 3;

    sectors.forEach((sector) => {
      allocation[sector] = weightPerSector;
    });
  }

  return allocation;
}

async function calculateSymbolMomentum(symbol: string): Promise<number> {
  const lookbackDays = 126;
  const apiKey = Deno.env.get("ALPHA_VANTAGE_API_KEY");

  const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&outputsize=compact&apikey=${apiKey}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!data["Time Series (Daily)"]) {
    throw new Error(`No data for ${symbol}`);
  }

  const timeSeries = data["Time Series (Daily)"];
  const prices = Object.entries(timeSeries)
    .map(([date, values]: [string, any]) => ({
      date,
      close: parseFloat(values["4. close"]),
    }))
    .slice(0, lookbackDays);

  if (prices.length < 2) {
    return 0;
  }

  const currentPrice = prices[0].close;
  const pastPrice = prices[prices.length - 1].close;

  const momentum = (currentPrice - pastPrice) / pastPrice;

  return momentum;
}

async function getTopSectors(topN: number = 3): Promise<string[]> {
  const allSectors = ["XLK", "XLF", "XLV", "XLE", "XLY", "XLP"];

  try {
    const scores: Array<{ symbol: string; score: number }> = [];

    for (const symbol of allSectors) {
      try {
        const momentum = await calculateSymbolMomentum(symbol);
        scores.push({ symbol, score: momentum });
      } catch (error) {
        console.error(`Momentum calc failed for ${symbol}:`, error);
        scores.push({ symbol, score: 0 });
      }
    }

    const sorted = scores.sort((a, b) => b.score - a.score);
    return sorted.slice(0, topN).map((s) => s.symbol);
  } catch (error) {
    console.error("Failed to calculate momentum:", error);
    return ["XLK", "XLF", "XLV"];
  }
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

    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("profile, strategy")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!userProfile) {
      return new Response(JSON.stringify({ error: "Profile not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let topSectors;
    if (userProfile.strategy === "dynamique") {
      topSectors = await getTopSectors(3);
    }

    const allocation = getCompleteAllocation(
      userProfile.profile,
      userProfile.strategy,
      topSectors
    );

    await supabase.from("user_allocations").upsert({
      user_id: user.id,
      allocation,
      profile: userProfile.profile,
      strategy: userProfile.strategy,
      calculated_at: new Date().toISOString(),
    });

    return new Response(JSON.stringify({ allocation }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Calculate allocation error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to calculate" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
