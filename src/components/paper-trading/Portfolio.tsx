import { useEffect, useState } from 'react';
import { PositionCard } from './PositionCard';

interface PortfolioData {
  totalValue: number;
  cashBalance: number;
  positionsValue: number;
  positions: any[];
  performance: {
    dayReturn: number;
    totalReturn: number;
  };
  initialBalance: number;
}

export function Portfolio() {
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [rebalancing, setRebalancing] = useState(false);
  
  useEffect(() => {
    loadPortfolio();
    
    const interval = setInterval(loadPortfolio, 60000);
    return () => clearInterval(interval);
  }, []);
  
  const loadPortfolio = async () => {
    try {
      const response = await fetch('/api/paper-trading-portfolio');
      const data = await response.json();
      
      if (response.ok) {
        setPortfolio(data);
      }
    } catch (error) {
      console.error('Failed to load portfolio:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRebalance = async () => {
    if (!confirm('Rebalancer votre portfolio selon votre stratégie ?')) {
      return;
    }
    
    setRebalancing(true);
    
    try {
      const response = await fetch('/api/rebalance', {
        method: 'POST'
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert(`✅ Rebalancing réussi : ${result.trades} trades exécutés`);
        await loadPortfolio();
      } else {
        alert('❌ Erreur lors du rebalancing');
      }
    } catch (error) {
      console.error('Rebalance error:', error);
      alert('❌ Erreur lors du rebalancing');
    } finally {
      setRebalancing(false);
    }
  };
  
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', fontSize: '1.25rem', color: '#666' }}>
        Chargement du portfolio...
      </div>
    );
  }
  
  if (!portfolio) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', fontSize: '1.25rem', color: '#666' }}>
        Erreur de chargement
      </div>
    );
  }
  
  const { totalValue, cashBalance, positions, performance, initialBalance } = portfolio;
  
  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '2rem',
        padding: '2rem',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '3rem' }}>
            €{totalValue.toLocaleString('fr-FR', { 
              minimumFractionDigits: 2,
              maximumFractionDigits: 2 
            })}
          </h1>
          
          <div style={{
            fontSize: '1.25rem',
            fontWeight: '600',
            marginTop: '0.5rem',
            color: performance.dayReturn >= 0 ? '#10b981' : '#ef4444'
          }}>
            {performance.dayReturn >= 0 ? '+' : ''}
            {(performance.dayReturn * 100).toFixed(2)}% aujourd'hui
          </div>
          
          <div style={{ marginTop: '0.5rem', color: '#666' }}>
            Performance totale : {performance.totalReturn >= 0 ? '+' : ''}
            {(performance.totalReturn * 100).toFixed(2)}%
            <span style={{ marginLeft: '0.5rem', fontWeight: '600', color: '#10b981' }}>
              ({performance.totalReturn >= 0 ? '+' : ''}
              €{((totalValue - initialBalance)).toLocaleString('fr-FR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })})
            </span>
          </div>
        </div>
        
        <button
          onClick={handleRebalance}
          disabled={rebalancing}
          style={{
            padding: '1rem 2rem',
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: rebalancing ? 'not-allowed' : 'pointer',
            opacity: rebalancing ? 0.6 : 1
          }}
        >
          {rebalancing ? '⏳ En cours...' : '🔄 Rebalancer'}
        </button>
      </div>
      
      <div>
        <h2 style={{ marginBottom: '1rem' }}>Positions ({positions.length})</h2>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '1rem'
        }}>
          {positions.map(position => (
            <PositionCard key={position.symbol} position={position} />
          ))}
          
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.5rem' }}>
              💵 CASH
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#10b981' }}>
              €{cashBalance.toLocaleString('fr-FR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </div>
            <div style={{ marginTop: '0.5rem', color: '#666' }}>
              {((cashBalance / totalValue) * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}