interface PositionCardProps {
  position: {
    symbol: string;
    shares: number;
    avg_cost: number;
    current_price: number;
    value: number;
    weight: number;
    targetWeight: number;
  };
}

export function PositionCard({ position }: PositionCardProps) {
  const { symbol, shares, avg_cost, current_price, value, weight, targetWeight } = position;

  const gainLoss = (current_price - avg_cost) * shares;
  const gainLossPercent = avg_cost > 0 ? ((current_price - avg_cost) / avg_cost) * 100 : 0;
  const drift = Math.abs(weight - targetWeight);
  const needsRebalance = drift > 0.05;

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '1.5rem',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      border: needsRebalance ? '2px solid #f59e0b' : 'none'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1rem'
      }}>
        <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>
          {symbol}
        </div>
        <div style={{
          fontSize: '1.125rem',
          fontWeight: '600',
          color: gainLoss >= 0 ? '#10b981' : '#ef4444'
        }}>
          {gainLoss >= 0 ? '+' : ''}{gainLossPercent.toFixed(2)}%
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Shares</div>
          <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>{shares.toFixed(2)}</div>
        </div>
        <div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Avg Cost</div>
          <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>${avg_cost.toFixed(2)}</div>
        </div>
        <div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Current Price</div>
          <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>${current_price.toFixed(2)}</div>
        </div>
        <div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Value</div>
          <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>${value.toFixed(2)}</div>
        </div>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: '1rem',
        borderTop: '1px solid #e5e7eb'
      }}>
        <div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Weight</div>
          <div style={{ fontSize: '1rem', fontWeight: '600' }}>{(weight * 100).toFixed(1)}%</div>
        </div>
        <div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Target</div>
          <div style={{ fontSize: '1rem', fontWeight: '600' }}>{(targetWeight * 100).toFixed(1)}%</div>
        </div>
        {needsRebalance && (
          <div style={{
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            background: '#fef3c7',
            color: '#92400e',
            fontSize: '0.875rem',
            fontWeight: '600'
          }}>
            Rebalance
          </div>
        )}
      </div>
    </div>
  );
}
