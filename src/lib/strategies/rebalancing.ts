interface Position {
  symbol: string;
  shares: number;
  current_price: number;
}

interface Trade {
  symbol: string;
  action: 'BUY' | 'SELL';
  shares: number;
}

export function calculateRebalanceTrades(
  currentPositions: Position[],
  targetAllocation: Record<string, number>,
  totalValue: number,
  currentPrices: Record<string, number>
): Trade[] {
  const trades: Trade[] = [];
  const minTradeValue = 50; // Minimum €50 par trade
  
  // Pour chaque symbole dans allocation cible
  for (const [symbol, targetWeight] of Object.entries(targetAllocation)) {
    const targetValue = totalValue * targetWeight;
    const currentPrice = currentPrices[symbol];
    
    if (!currentPrice || currentPrice <= 0) {
      console.warn(`No valid price for ${symbol}, skipping`);
      continue;
    }
    
    const targetShares = targetValue / currentPrice;
    
    const currentPosition = currentPositions.find(p => p.symbol === symbol);
    const currentShares = currentPosition?.shares || 0;
    
    const sharesToTrade = targetShares - currentShares;
    const tradeValue = Math.abs(sharesToTrade * currentPrice);
    
    if (tradeValue < minTradeValue) {
      continue;
    }
    
    if (sharesToTrade > 0.01) {
      trades.push({
        symbol,
        action: 'BUY',
        shares: Math.floor(sharesToTrade * 100) / 100
      });
    } else if (sharesToTrade < -0.01) {
      trades.push({
        symbol,
        action: 'SELL',
        shares: Math.floor(Math.abs(sharesToTrade) * 100) / 100
      });
    }
  }
  
  // Vendre positions qui ne sont plus dans allocation
  for (const position of currentPositions) {
    if (!targetAllocation[position.symbol] && position.shares > 0) {
      trades.push({
        symbol: position.symbol,
        action: 'SELL',
        shares: position.shares
      });
    }
  }
  
  return trades;
}