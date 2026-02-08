interface MomentumScore {
  symbol: string;
  score: number;
}

export async function getTopSectors(topN: number = 3): Promise<string[]> {
  const allSectors = ['XLK', 'XLF', 'XLV', 'XLE', 'XLY', 'XLP'];
  
  try {
    const momentumScores = await calculateSectorMomentum(allSectors);
    return momentumScores.slice(0, topN).map(s => s.symbol);
  } catch (error) {
    console.error('Failed to calculate momentum:', error);
    // Fallback to default
    return ['XLK', 'XLF', 'XLV'];
  }
}

async function calculateSectorMomentum(symbols: string[]): Promise<MomentumScore[]> {
  const scores: MomentumScore[] = [];
  
  for (const symbol of symbols) {
    try {
      const momentum = await calculateSymbolMomentum(symbol);
      scores.push({ symbol, score: momentum });
    } catch (error) {
      console.error(`Momentum calc failed for ${symbol}:`, error);
      scores.push({ symbol, score: 0 });
    }
  }
  
  return scores.sort((a, b) => b.score - a.score);
}

async function calculateSymbolMomentum(symbol: string): Promise<number> {
  const lookbackDays = 126; // 6 mois
  const apiKey = import.meta.env.VITE_ALPHA_VANTAGE_API_KEY;
  
  const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&outputsize=compact&apikey=${apiKey}`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (!data['Time Series (Daily)']) {
    throw new Error(`No data for ${symbol}`);
  }
  
  const timeSeries = data['Time Series (Daily)'];
  const prices = Object.entries(timeSeries)
    .map(([date, values]: [string, any]) => ({
      date,
      close: parseFloat(values['4. close'])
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