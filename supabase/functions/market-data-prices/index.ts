import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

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
    const url = new URL(req.url);
    const symbolsParam = url.searchParams.get("symbols");

    if (!symbolsParam) {
      return new Response(JSON.stringify({ error: "No symbols provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const symbols = symbolsParam.split(",");
    const prices = await getCurrentPrices(symbols);

    return new Response(JSON.stringify(prices), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Market data error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch market data" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
