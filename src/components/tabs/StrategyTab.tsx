import { useState, useEffect } from 'react';
import { Target, TrendingUp, Shield, Check, Info, Edit2, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { getAllocation, profilesInfo, strategiesInfo, type ProfileType, type StrategyType } from '../../lib/portfolioAllocations';
import { Disclaimer } from '../Disclaimer';

export default function StrategyTab() {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showStrategySelector, setShowStrategySelector] = useState(false);
  const [selectedNewStrategy, setSelectedNewStrategy] = useState<StrategyType | null>(null);
  const [updating, setUpdating] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  useEffect(() => {
    async function loadPortfolio() {
      if (!user) return;

      const { data, error } = await supabase
        .from('portfolios')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();

      if (!error && data) {
        setPortfolio(data);
      }
      setLoading(false);
    }

    loadPortfolio();
  }, [user]);

  if (loading || !portfolio) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-400">Chargement...</div>
      </div>
    );
  }

  const profileType = portfolio.core_profile as ProfileType;
  const strategyType = portfolio.satellite_strategy as StrategyType;
  const profileInfo = profilesInfo[profileType];
  const strategyInfo = strategiesInfo[strategyType];
  const allocation = getAllocation(profileType, strategyType);

  const coreAllocation = allocation.filter(item => item.type === 'core');
  const satelliteAllocation = allocation.filter(item => item.type === 'satellite');

  const availableStrategies: StrategyType[] = ['none', 'defensive', 'balanced_stable', 'balanced_dynamic'];

  const handleUpdateStrategy = async () => {
    if (!selectedNewStrategy || !user || updating) return;
    setUpdating(true);

    try {
      const { error } = await supabase
        .from('portfolios')
        .update({ satellite_strategy: selectedNewStrategy })
        .eq('user_id', user.id)
        .eq('status', 'active');

      if (error) throw error;

      setPortfolio({ ...portfolio, satellite_strategy: selectedNewStrategy });
      setShowStrategySelector(false);
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 5000);
    } catch (error) {
      console.error('Error updating strategy:', error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Ma Stratégie</h1>
        <p className="text-gray-400">Profil d'investissement et stratégie active</p>
      </div>

      {showSuccessMessage && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-white font-semibold mb-1">Stratégie mise à jour</p>
            <p className="text-sm text-gray-300">
              Votre nouvelle stratégie a été enregistrée et sera appliquée au prochain rééquilibrage mensuel.
            </p>
          </div>
        </div>
      )}

      <div className="bg-gradient-to-br from-gold/20 to-gold/5 rounded-2xl p-6 border border-gold/30">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-gold/20 p-3 rounded-full">
            <Target className="w-6 h-6 text-gold" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Profil actif</p>
            <p className="text-2xl font-bold text-white">{profileInfo.name}</p>
            <div className="mt-1">
              <span className="text-xs bg-gold/20 text-gold px-2 py-0.5 rounded-full font-semibold">
                {profileInfo.badge}
              </span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Rendement attendu</p>
            <p className="text-xl font-bold text-gold">{profileInfo.expectedCagr}/an</p>
          </div>
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Volatilité</p>
            <p className="text-xl font-bold text-white">{profileInfo.volatility}</p>
          </div>
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Drawdown max</p>
            <p className="text-xl font-bold text-white">{profileInfo.drawdown}</p>
          </div>
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Coûts annuels</p>
            <p className="text-xl font-bold text-white">{profileInfo.costs}</p>
          </div>
        </div>
      </div>

      <div className="bg-gray-very-dark rounded-2xl p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Stratégie Satellite</h2>
          <button
            onClick={() => setShowStrategySelector(!showStrategySelector)}
            className="flex items-center gap-2 text-gold hover:text-gold-dark transition-colors text-sm font-semibold"
          >
            <Edit2 className="w-4 h-4" />
            Modifier
          </button>
        </div>

        {!showStrategySelector && (
          <>
            <div className="bg-gold/10 rounded-lg p-4 border border-gold/30 mb-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-semibold mb-1">{strategyInfo.name}</p>
                  <p className="text-sm text-gray-300 mb-2">{strategyInfo.description}</p>
                  <p className="text-xs text-gold italic">{strategyInfo.summary}</p>
                </div>
              </div>
            </div>
          </>
        )}

        {showStrategySelector && (
          <div className="space-y-4">
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-300">
                Sélectionnez votre nouvelle stratégie. Le changement sera effectif au prochain rééquilibrage mensuel.
              </p>
            </div>

            <div className="space-y-3">
              {availableStrategies.map((strategy) => {
                const info = strategiesInfo[strategy];
                return (
                  <div
                    key={strategy}
                    onClick={() => setSelectedNewStrategy(strategy)}
                    className={`cursor-pointer rounded-lg p-4 border-2 transition-all ${
                      selectedNewStrategy === strategy
                        ? 'border-gold bg-gold/10'
                        : 'border-gray-700 bg-black-dark/50 hover:border-gold/50'
                    } ${strategyType === strategy ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-white font-semibold">{info.name}</p>
                          {strategyType === strategy && (
                            <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">
                              Actuelle
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mb-2">{info.description}</p>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="text-gray-400">
                            CAGR: <span className="text-gold font-semibold">{info.expectedCagr}</span>
                          </span>
                          <span className="text-gray-400">
                            Coûts: <span className="text-white font-semibold">{info.costs}</span>
                          </span>
                        </div>
                      </div>
                      {selectedNewStrategy === strategy && (
                        <Check className="w-5 h-5 text-gold flex-shrink-0" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => {
                  setShowStrategySelector(false);
                  setSelectedNewStrategy(null);
                }}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold px-4 py-3 rounded-lg transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleUpdateStrategy}
                disabled={!selectedNewStrategy || selectedNewStrategy === strategyType || updating}
                className="flex-1 bg-gold hover:bg-gold-dark text-black-pure font-semibold px-4 py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updating ? 'Mise à jour...' : 'Confirmer le changement'}
              </button>
            </div>
          </div>
        )}

        {!showStrategySelector && strategyType !== 'none' && satelliteAllocation.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm text-gray-400 mb-2">Composition satellite :</p>
            {satelliteAllocation.map((item) => (
              <div key={item.ticker} className="flex items-center justify-between bg-black-dark/50 rounded-lg p-3">
                <div>
                  <p className="text-white font-medium text-sm">{item.ticker}</p>
                  <p className="text-gray-400 text-xs">{item.name}</p>
                </div>
                <span className="text-gold font-bold">{item.percentage.toFixed(2)}%</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-gray-very-dark rounded-2xl p-6 border border-gray-800">
        <h2 className="text-xl font-bold text-white mb-4">Allocation Core</h2>
        <p className="text-sm text-gray-400 mb-4">
          {profileType === 'defensive' ? '100%' : profileType === 'balanced' ? '85%' : '80%'} de votre portefeuille
        </p>
        <div className="space-y-2">
          {coreAllocation.map((item) => (
            <div key={item.ticker} className="flex items-center justify-between bg-black-dark/50 rounded-lg p-3">
              <div>
                <p className="text-white font-medium text-sm">{item.ticker}</p>
                <p className="text-gray-400 text-xs">{item.name}</p>
              </div>
              <span className="text-gold font-bold">{item.percentage.toFixed(2)}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-very-dark rounded-2xl p-6 border border-gray-800">
        <h2 className="text-xl font-bold text-white mb-4">Caractéristiques du profil</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 bg-black-dark rounded-lg">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-gold" />
              <span className="text-white text-sm">Horizon recommandé</span>
            </div>
            <span className="text-gold font-semibold text-sm">{profileInfo.horizon}</span>
          </div>

          <div className="flex items-center justify-between p-4 bg-black-dark rounded-lg">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-gold" />
              <span className="text-white text-sm">Objectif de croissance</span>
            </div>
            <span className="text-gold font-semibold text-sm">{profileInfo.expectedCagr}/an</span>
          </div>

          <div className="flex items-center justify-between p-4 bg-black-dark rounded-lg">
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-gold" />
              <span className="text-white text-sm">Validé scientifiquement</span>
            </div>
            <span className="text-gold font-semibold text-sm">2008-2024</span>
          </div>
        </div>
      </div>

      <Disclaimer />

      <div className="h-20" />
    </div>
  );
}
