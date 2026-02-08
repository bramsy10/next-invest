import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function InitializePortfolio() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('10000');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleInitialize = async () => {
    const initialAmount = parseFloat(amount);
    
    if (isNaN(initialAmount) || initialAmount < 100) {
      setError('Minimum €100 requis');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/initialize-paper-trading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initialAmount })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Initialization failed');
      }
      
      // Redirect to portfolio
      navigate('/portfolio');
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '0 1rem' }}>
      <div style={{ 
        background: 'white', 
        borderRadius: '12px', 
        padding: '2rem', 
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)' 
      }}>
        <h2 style={{ margin: '0 0 0.5rem 0' }}>🚀 Initialiser votre Portfolio</h2>
        
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          Choisissez le montant initial à investir en simulation.
          Vous pourrez suivre vos performances en temps réel.
        </p>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <label htmlFor="amount" style={{ 
            display: 'block', 
            marginBottom: '0.5rem', 
            fontWeight: '500' 
          }}>
            Montant initial (€)
          </label>
          <input
            id="amount"
            type="number"
            min="100"
            step="100"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              fontSize: '1.25rem',
              border: '2px solid #e0e0e0',
              borderRadius: '8px',
              fontWeight: '600'
            }}
          />
          <span style={{ display: 'block', marginTop: '0.5rem', fontSize: '0.875rem', color: '#666' }}>
            Minimum : €100
          </span>
        </div>
        
        <div style={{ marginBottom: '2rem' }}>
          <p style={{ marginBottom: '0.5rem', fontSize: '0.875rem', color: '#666' }}>
            Montants suggérés :
          </p>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(2, 1fr)', 
            gap: '0.5rem' 
          }}>
            {['1000', '10000', '50000', '100000'].map(preset => (
              <button
                key={preset}
                onClick={() => setAmount(preset)}
                disabled={loading}
                style={{
                  padding: '0.75rem',
                  background: '#f3f4f6',
                  border: '1px solid #e0e0e0',
                  borderRadius: '6px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                €{parseInt(preset).toLocaleString()}
              </button>
            ))}
          </div>
        </div>
        
        {error && (
          <div style={{
            padding: '1rem',
            background: '#fee2e2',
            border: '1px solid #fecaca',
            borderRadius: '6px',
            color: '#dc2626',
            marginBottom: '1rem'
          }}>
            ⚠️ {error}
          </div>
        )}
        
        <button
          onClick={handleInitialize}
          disabled={loading}
          style={{
            width: '100%',
            padding: '1rem',
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1
          }}
        >
          {loading ? '⏳ Initialisation...' : '✅ Commencer à investir'}
        </button>
        
        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          background: '#eff6ff',
          border: '1px solid #bfdbfe',
          borderRadius: '6px'
        }}>
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#1e40af' }}>
            ℹ️ Simulation Paper Trading
          </h4>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#1e3a8a' }}>
            C'est une simulation avec de l'argent fictif et des prix réels.
            Aucun risque financier. Idéal pour tester votre stratégie !
          </p>
        </div>
      </div>
    </div>
  );
}