import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const strategies = [
  {
    id: 'defensive',
    name: 'Défensive',
    cagr: 4.5,
    color: '#9CA3AF',
    description: 'Préservation du capital',
  },
  {
    id: 'balanced',
    name: 'Équilibrée',
    cagr: 8,
    color: '#C7AE6A',
    description: 'Stabilité et croissance',
  },
  {
    id: 'dynamic',
    name: 'Dynamique',
    cagr: 8.5,
    color: '#d5c28f',
    description: 'Performance optimisée',
  },
];

const calculateFutureValue = (
  monthlyInvestment: number,
  annualReturn: number,
  years: number
): number => {
  const monthlyRate = annualReturn / 100 / 12;
  const months = years * 12;

  if (monthlyRate === 0) return monthlyInvestment * months;

  const fv = monthlyInvestment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
  return fv;
};

const generateProjectionData = (
  monthlyInvestment: number,
  annualReturn: number,
  maxYears: number
) => {
  const data = [];
  for (let year = 0; year <= maxYears; year++) {
    const value = year === 0 ? 0 : calculateFutureValue(monthlyInvestment, annualReturn, year);
    data.push({
      year,
      value: Math.round(value),
    });
  }
  return data;
};

export default function SimulationPage() {
  const navigate = useNavigate();
  const [age, setAge] = useState<number>(30);
  const [monthlyInvestment, setMonthlyInvestment] = useState<number>(100);
  const [selectedStrategy, setSelectedStrategy] = useState<string>('balanced');

  const strategy = strategies.find((s) => s.id === selectedStrategy)!;

  const projection10 = calculateFutureValue(monthlyInvestment, strategy.cagr, 10);
  const projection20 = calculateFutureValue(monthlyInvestment, strategy.cagr, 20);
  const projection25 = calculateFutureValue(monthlyInvestment, strategy.cagr, 25);

  const totalInvested10 = monthlyInvestment * 12 * 10;
  const totalInvested20 = monthlyInvestment * 12 * 20;
  const totalInvested25 = monthlyInvestment * 12 * 25;

  const chartData = generateProjectionData(monthlyInvestment, strategy.cagr, 25);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-very-dark via-black-dark to-black-pure">
      <header className="px-6 py-4 border-b border-gray-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <img
            src="/img_5788.png"
            alt="Nexa"
            className="h-28 w-auto"
          />
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-gold transition-colors"
          >
            Retour
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <div className="bg-gold/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <TrendingUp className="w-10 h-10 text-gold" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Simulez votre investissement
          </h1>
          <p className="text-xl text-gray-400">
            Découvrez le potentiel de croissance de votre capital sur le long terme
          </p>
        </div>

        <div className="bg-gray-very-dark rounded-2xl p-8 border border-gray-800 mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">Vos paramètres</h2>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <label htmlFor="age" className="block text-sm font-medium text-gray-300 mb-3">
                Votre âge
              </label>
              <input
                id="age"
                type="number"
                min="18"
                max="100"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full px-4 py-3 bg-black-dark border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all text-lg"
              />
              <p className="text-sm text-gray-500 mt-2">
                Âge de retraite estimé: {65} ans ({65 - age} ans restants)
              </p>
            </div>

            <div>
              <label
                htmlFor="monthly"
                className="block text-sm font-medium text-gray-300 mb-3"
              >
                Investissement mensuel
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
                  €
                </span>
                <input
                  id="monthly"
                  type="number"
                  min="10"
                  max="10000"
                  step="10"
                  value={monthlyInvestment}
                  onChange={(e) => setMonthlyInvestment(Number(e.target.value))}
                  className="w-full pl-8 pr-4 py-3 bg-black-dark border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all text-lg"
                />
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Soit {(monthlyInvestment * 12).toLocaleString('fr-FR')}€ par an
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-very-dark rounded-2xl p-8 border border-gray-800 mb-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">
              Choisir une stratégie
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {strategies.map((strat) => (
                <button
                  key={strat.id}
                  onClick={() => setSelectedStrategy(strat.id)}
                  className={`bg-black-dark border-2 rounded-xl p-6 text-left transition-all transform hover:scale-105 ${
                    selectedStrategy === strat.id
                      ? 'border-gold bg-gold/10 shadow-lg shadow-gold/20'
                      : 'border-gray-700 hover:border-gold/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-white text-lg">{strat.name}</p>
                    {selectedStrategy === strat.id && (
                      <div className="w-3 h-3 rounded-full bg-gold animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{strat.description}</p>
                  <p className="text-sm text-gray-400 mb-1">Rendement annuel moyen</p>
                  <p className="text-2xl font-bold text-gold">{strat.cagr}%</p>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <h3 className="text-xl font-bold text-white mb-6">
              Projection avec {strategy.name}
            </h3>

          <div className="mb-8">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="year"
                  stroke="#9CA3AF"
                  label={{ value: 'Années', position: 'insideBottom', offset: -5 }}
                />
                <YAxis
                  stroke="#9CA3AF"
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}k€`}
                  label={{ value: 'Valeur (€)', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f1f1f',
                    border: '1px solid #C7AE6A',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#C7AE6A' }}
                  formatter={(value: number) => [
                    `${value.toLocaleString('fr-FR')}€`,
                    'Valeur',
                  ]}
                  labelFormatter={(year) => `Année ${year}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={strategy.color}
                  strokeWidth={3}
                  name="Valeur du portfolio"
                  dot={false}
                  animationDuration={500}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-black-dark rounded-xl p-6 border border-gray-700">
                  <p className="text-gray-400 mb-2">Dans 10 ans</p>
                  <p className="text-3xl font-bold text-gold mb-4">
                    {projection10.toLocaleString('fr-FR', {
                      maximumFractionDigits: 0,
                    })}
                    €
                  </p>
                  <div className="text-sm text-gray-500 space-y-1">
                    <p>Investi: {totalInvested10.toLocaleString('fr-FR')}€</p>
                    <p className="text-green-500">
                      Gains: +{(projection10 - totalInvested10).toLocaleString('fr-FR', {
                        maximumFractionDigits: 0,
                      })}€
                    </p>
                  </div>
                </div>

                <div className="bg-black-dark rounded-xl p-6 border-2 border-gold relative">
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gold text-black-pure text-xs font-bold px-3 py-1 rounded-full">
                    RECOMMANDÉ
                  </div>
                  <p className="text-gray-400 mb-2">Dans 20 ans</p>
                  <p className="text-3xl font-bold text-gold mb-4">
                    {projection20.toLocaleString('fr-FR', {
                      maximumFractionDigits: 0,
                    })}
                    €
                  </p>
                  <div className="text-sm text-gray-500 space-y-1">
                    <p>Investi: {totalInvested20.toLocaleString('fr-FR')}€</p>
                    <p className="text-green-500">
                      Gains: +{(projection20 - totalInvested20).toLocaleString('fr-FR', {
                        maximumFractionDigits: 0,
                      })}€
                    </p>
                  </div>
                </div>

                <div className="bg-black-dark rounded-xl p-6 border border-gray-700">
                  <p className="text-gray-400 mb-2">Dans 25 ans</p>
                  <p className="text-3xl font-bold text-gold mb-4">
                    {projection25.toLocaleString('fr-FR', {
                      maximumFractionDigits: 0,
                    })}
                    €
                  </p>
                  <div className="text-sm text-gray-500 space-y-1">
                    <p>Investi: {totalInvested25.toLocaleString('fr-FR')}€</p>
                    <p className="text-green-500">
                      Gains: +{(projection25 - totalInvested25).toLocaleString('fr-FR', {
                        maximumFractionDigits: 0,
                      })}€
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-very-dark to-black-dark rounded-2xl p-8 border border-gold/30">
              <h3 className="text-2xl font-bold text-white mb-4">
                Prêt à commencer votre investissement ?
              </h3>
              <p className="text-gray-400 mb-6">
                Créez votre compte et commencez à investir dès aujourd'hui avec la stratégie{' '}
                {strategy.name}.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => navigate('/signup')}
                  className="bg-gold hover:bg-gold-dark text-black-pure font-semibold px-8 py-4 rounded-lg transition-all duration-300 hover:shadow-lg"
                >
                  Créer mon compte
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="bg-transparent border-2 border-gold text-gold hover:bg-gold/10 font-semibold px-8 py-4 rounded-lg transition-all duration-300"
                >
                  En savoir plus
                </button>
              </div>
            </div>

            <div className="mt-8 bg-black-dark/50 rounded-xl p-6 border border-gray-800">
              <p className="text-sm text-gray-500 text-center">
                ⚠️ Cette simulation est purement indicative et basée sur des rendements historiques.
                Les performances passées ne garantissent pas les résultats futurs. Les marchés
                financiers comportent des risques de perte en capital.
              </p>
            </div>
      </div>
    </div>
  );
}
