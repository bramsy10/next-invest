import { TrendingUp, TrendingDown, Calendar, DollarSign } from 'lucide-react';

const mockPositions = [
  {
    name: 'ETF World',
    ticker: 'IWDA',
    quantity: 12,
    avgPrice: 82.5,
    currentPrice: 89.2,
    value: 1070.4,
    performance: 8.1,
  },
  {
    name: 'ETF Emerging Markets',
    ticker: 'EMIM',
    quantity: 25,
    avgPrice: 42.3,
    currentPrice: 45.8,
    value: 1145,
    performance: 8.3,
  },
];

const mockTransactions = [
  {
    date: '2024-01-15',
    type: 'Achat',
    asset: 'ETF World',
    amount: 100,
    status: 'Complété',
  },
  {
    date: '2024-01-01',
    type: 'Achat',
    asset: 'ETF Emerging Markets',
    amount: 100,
    status: 'Complété',
  },
];

export default function ActivityTab() {
  const totalValue = mockPositions.reduce((sum, pos) => sum + pos.value, 0);
  const totalInvested = mockPositions.reduce((sum, pos) => sum + pos.quantity * pos.avgPrice, 0);
  const totalGain = totalValue - totalInvested;
  const totalGainPercent = ((totalGain / totalInvested) * 100).toFixed(2);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Activité</h1>
        <p className="text-gray-400">Vos positions et historique d'investissement</p>
      </div>

      <div className="bg-gradient-to-br from-gold/20 to-gold/5 rounded-2xl p-6 border border-gold/30">
        <p className="text-gray-400 text-sm mb-1">Valeur totale</p>
        <p className="text-4xl font-bold text-white mb-4">
          {totalValue.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Investi</p>
            <p className="text-lg font-semibold text-white">
              {totalInvested.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €
            </p>
          </div>
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Gain</p>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <p className="text-lg font-semibold text-green-500">
                +{totalGain.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €
              </p>
            </div>
            <p className="text-xs text-green-500">+{totalGainPercent}%</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">Mes positions</h2>

        {mockPositions.length === 0 ? (
          <div className="bg-gray-very-dark rounded-xl p-8 border border-gray-800 text-center">
            <DollarSign className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 mb-2">Aucune position</p>
            <p className="text-gray-500 text-sm">
              Commencez à investir pour voir vos positions ici
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {mockPositions.map((position, index) => {
              const gain = position.value - position.quantity * position.avgPrice;
              const isPositive = gain >= 0;

              return (
                <div
                  key={index}
                  className="bg-gray-very-dark rounded-xl p-4 border border-gray-800"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-white">{position.name}</p>
                      <p className="text-sm text-gray-400">{position.ticker}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">
                        {position.value.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €
                      </p>
                      <div
                        className={`flex items-center gap-1 justify-end ${
                          isPositive ? 'text-green-500' : 'text-red-500'
                        }`}
                      >
                        {isPositive ? (
                          <TrendingUp className="w-4 h-4" />
                        ) : (
                          <TrendingDown className="w-4 h-4" />
                        )}
                        <span className="text-sm font-semibold">
                          {isPositive ? '+' : ''}
                          {position.performance.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-700">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Quantité</p>
                      <p className="text-sm text-white font-medium">{position.quantity}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Prix moyen</p>
                      <p className="text-sm text-white font-medium">
                        {position.avgPrice.toFixed(2)} €
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Prix actuel</p>
                      <p className="text-sm text-white font-medium">
                        {position.currentPrice.toFixed(2)} €
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">Historique</h2>

        {mockTransactions.length === 0 ? (
          <div className="bg-gray-very-dark rounded-xl p-8 border border-gray-800 text-center">
            <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 mb-2">Aucune transaction</p>
            <p className="text-gray-500 text-sm">Vos transactions apparaîtront ici</p>
          </div>
        ) : (
          <div className="space-y-3">
            {mockTransactions.map((transaction, index) => (
              <div
                key={index}
                className="bg-gray-very-dark rounded-xl p-4 border border-gray-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-gold/20 p-2 rounded-lg">
                    <DollarSign className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{transaction.asset}</p>
                    <p className="text-sm text-gray-400">
                      {new Date(transaction.date).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-white">{transaction.amount} €</p>
                  <p className="text-xs text-green-500">{transaction.status}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-black-dark/50 rounded-xl p-4 border border-gray-800">
        <p className="text-xs text-gray-500 text-center">
          Les positions et transactions sont mises à jour en temps réel
        </p>
      </div>

      <div className="h-20" />
    </div>
  );
}
