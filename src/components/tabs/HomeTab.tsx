import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, ArrowRight, Wallet, Target, Zap, PieChart as PieChartIcon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { getAllocation, profilesInfo, strategiesInfo, type ProfileType, type StrategyType } from '../../lib/portfolioAllocations';
import { Disclaimer } from '../Disclaimer';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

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
    data.push({ year, value: Math.round(value) });
  }
  return data;
};

const COLORS = ['#C7AE6A', '#d5c28f', '#b99a45', '#8B7355', '#D4AF37', '#FFD700', '#FFA500', '#FF8C00'];

export default function HomeTab() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [monthlyInvestment, setMonthlyInvestment] = useState<number>(100);
  const [portfolio, setPortfolio] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  const cagrValue = parseFloat(profileInfo.expectedCagr.split('-')[1] || profileInfo.expectedCagr.split('%')[0]);
  const projection10 = calculateFutureValue(monthlyInvestment, cagrValue, 10);
  const chartData = generateProjectionData(monthlyInvestment, cagrValue, 25);

  const allocationChartData = allocation.map(item => ({
    name: item.ticker,
    value: item.percentage,
    fullName: item.name,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Bonjour 👋</h1>
        <p className="text-gray-400">Bienvenue sur votre tableau de bord</p>
      </div>

      <div className="bg-gradient-to-br from-gold/20 to-gold/5 rounded-2xl p-6 border border-gold/30">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-gray-400 text-sm mb-1">Valeur totale du portfolio</p>
            <p className="text-4xl font-bold text-white">{portfolio.current_value.toLocaleString('fr-FR')} €</p>
          </div>
          <div className="bg-gold/20 p-3 rounded-full">
            <Wallet className="w-6 h-6 text-gold" />
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-400">Gain total:</span>
          <span className="text-gold font-semibold">+0 € (0%)</span>
        </div>
      </div>

      <div className="bg-gray-very-dark rounded-xl p-5 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Votre profil</h2>
          <div className="bg-gold/20 px-3 py-1 rounded-full">
            <p className="text-xs font-bold text-gold">{profileInfo.badge}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Profil</p>
            <p className="text-sm font-bold text-white">{profileInfo.name}</p>
          </div>
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Stratégie</p>
            <p className="text-sm font-bold text-white">{strategyInfo.name}</p>
          </div>
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Rendement attendu</p>
            <p className="text-sm font-bold text-gold">{profileInfo.expectedCagr}/an</p>
          </div>
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Drawdown max</p>
            <p className="text-sm font-bold text-white">{profileInfo.drawdown}</p>
          </div>
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Coûts annuels</p>
            <p className="text-sm font-bold text-white">{profileInfo.costs}</p>
          </div>
          <div className="bg-black-dark/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Horizon</p>
            <p className="text-sm font-bold text-white">{profileInfo.horizon}</p>
          </div>
        </div>
      </div>

      <div className="bg-gray-very-dark rounded-xl p-5 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Allocation actuelle</h2>
          <PieChartIcon className="w-5 h-5 text-gold" />
        </div>
        <div className="mb-4">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={allocationChartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {allocationChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f1f1f',
                  border: '1px solid #C7AE6A',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(value: number, name: string, props: any) => [
                  `${value.toFixed(2)}%`,
                  `${props.payload.fullName} (${props.payload.name})`,
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {allocation.map((item, index) => (
            <div key={item.ticker} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-white font-medium">{item.ticker}</span>
                <span className="text-gray-400 text-xs">• {item.name}</span>
              </div>
              <span className="text-gold font-semibold">{item.percentage.toFixed(2)}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-very-dark rounded-2xl p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Simuler mon investissement</h2>
          <TrendingUp className="w-6 h-6 text-gold" />
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <label htmlFor="monthly" className="block text-sm font-medium text-gray-300 mb-2">
              Investissement mensuel
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">€</span>
              <input
                id="monthly"
                type="number"
                min="10"
                max="10000"
                step="10"
                value={monthlyInvestment}
                onChange={(e) => setMonthlyInvestment(Number(e.target.value))}
                className="w-full pl-8 pr-4 py-3 bg-black-dark border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent"
              />
            </div>
          </div>

          <div className="bg-gold/10 rounded-lg p-3 border border-gold/30">
            <p className="text-xs text-gray-400 mb-1">Votre rendement attendu</p>
            <p className="text-lg font-bold text-gold">{profileInfo.expectedCagr} par an</p>
          </div>
        </div>

        <div className="bg-black-dark rounded-xl p-4 mb-4">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="year" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <YAxis
                stroke="#9CA3AF"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f1f1f',
                  border: '1px solid #C7AE6A',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [`${value.toLocaleString('fr-FR')}€`, 'Valeur']}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#C7AE6A"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gold/10 rounded-xl p-4 border border-gold/30 mb-4">
          <p className="text-gray-400 text-sm mb-1">Projection sur 10 ans</p>
          <p className="text-3xl font-bold text-gold">
            {projection10.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €
          </p>
        </div>

        <button
          onClick={() => navigate('/simulation')}
          className="w-full bg-gold hover:bg-gold-dark text-black-pure font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
        >
          Voir simulation détaillée
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      <Disclaimer />
    </div>
  );
}
