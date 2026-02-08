const priceCache = new Map<string, { price: number; timestamp: number }>();
const CACHE_DURATION = 60000; // 1 minute

export async function getCurrentPrices(symbols: string[]): Promise<Record<string, number>> {
  const prices: Record<string, number> = {};
  
  for (const symbol of symbols) {
    try {
      prices[symbol] = await getPrice(symbol);
    } catch (error) {
      console.error(`Failed to get price for ${symbol}:`, error);
      // Fallback to cached or 0
      const cached = priceCache.get(symbol);
      prices[symbol] = cached?.price || 0;
    }
  }
  
  return prices;
}

async function getPrice(symbol: string): Promise<number> {
  // Check cache
  const cached = priceCache.get(symbol);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.price;
  }
  
  // Get API key from environment
  const apiKey = import.meta.env.VITE_ALPHA_VANTAGE_API_KEY;
  
  // Fetch from Alpha Vantage
  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (data['Global Quote'] && data['Global Quote']['05. price']) {
    const price = parseFloat(data['Global Quote']['05. price']);
    
    // Cache it
    priceCache.set(symbol, { price, timestamp: Date.now() });
    
    return price;
  }
  
  throw new Error(`No price data for ${symbol}`);
}

export function clearPriceCache() {
  priceCache.clear();
}