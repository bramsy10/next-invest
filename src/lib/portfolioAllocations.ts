export type ProfileType = 'defensive' | 'balanced' | 'aggressive';
export type StrategyType = 'none' | 'defensive' | 'balanced_stable' | 'balanced_dynamic';

export interface AllocationItem {
  ticker: string;
  name: string;
  percentage: number;
  type: 'core' | 'satellite';
}

export interface ProfileInfo {
  name: string;
  badge: string;
  expectedCagr: string;
  drawdown: string;
  horizon: string;
  costs: string;
  volatility: string;
}

export interface StrategyInfo {
  name: string;
  badge: string;
  description: string;
  expectedCagr: string;
  costs: string;
  summary: string;
}

const defensiveAllocation: AllocationItem[] = [
  { ticker: 'BND', name: 'Obligations entreprises', percentage: 50, type: 'core' },
  { ticker: 'VGIT', name: 'Obligations gouvernementales', percentage: 20, type: 'core' },
  { ticker: 'VTI', name: 'Actions américaines', percentage: 15, type: 'core' },
  { ticker: 'GLD', name: 'Or', percentage: 10, type: 'core' },
  { ticker: 'VTIP', name: 'Protection inflation', percentage: 5, type: 'core' },
];

const balancedCore: AllocationItem[] = [
  { ticker: 'VTI', name: 'Actions US', percentage: 42.5, type: 'core' },
  { ticker: 'BND', name: 'Obligations', percentage: 21.25, type: 'core' },
  { ticker: 'VXUS', name: 'Actions internationales', percentage: 12.75, type: 'core' },
  { ticker: 'GLD', name: 'Or', percentage: 8.5, type: 'core' },
];

const balancedStableSatellite: AllocationItem[] = [
  { ticker: 'MTUM', name: 'Momentum', percentage: 3.75, type: 'satellite' },
  { ticker: 'QUAL', name: 'Quality', percentage: 3.75, type: 'satellite' },
  { ticker: 'VLUE', name: 'Value', percentage: 3.75, type: 'satellite' },
  { ticker: 'USMV', name: 'Min Volatility', percentage: 3.75, type: 'satellite' },
];

const balancedDynamicSatellite: AllocationItem[] = [
  { ticker: 'XLK', name: 'Tech', percentage: 5, type: 'satellite' },
  { ticker: 'XLF', name: 'Finance', percentage: 5, type: 'satellite' },
  { ticker: 'XLV', name: 'Santé', percentage: 5, type: 'satellite' },
];

const aggressiveCore: AllocationItem[] = [
  { ticker: 'VTI', name: 'Actions US', percentage: 48, type: 'core' },
  { ticker: 'QQQ', name: 'Tech (Nasdaq)', percentage: 16, type: 'core' },
  { ticker: 'VXUS', name: 'Actions internationales', percentage: 8, type: 'core' },
  { ticker: 'BND', name: 'Obligations', percentage: 8, type: 'core' },
];

const aggressiveStableSatellite: AllocationItem[] = [
  { ticker: 'MTUM', name: 'Momentum', percentage: 5, type: 'satellite' },
  { ticker: 'QUAL', name: 'Quality', percentage: 5, type: 'satellite' },
  { ticker: 'VLUE', name: 'Value', percentage: 5, type: 'satellite' },
  { ticker: 'USMV', name: 'Min Volatility', percentage: 5, type: 'satellite' },
];

const aggressiveDynamicSatellite: AllocationItem[] = [
  { ticker: 'XLK', name: 'Tech', percentage: 6.67, type: 'satellite' },
  { ticker: 'XLF', name: 'Finance', percentage: 6.67, type: 'satellite' },
  { ticker: 'XLV', name: 'Santé', percentage: 6.66, type: 'satellite' },
];

export function getAllocation(profile: ProfileType, strategy: StrategyType): AllocationItem[] {
  if (strategy === 'defensive' || profile === 'defensive') {
    return defensiveAllocation;
  }

  if (profile === 'balanced') {
    if (strategy === 'balanced_stable') {
      return [...balancedCore, ...balancedStableSatellite];
    } else if (strategy === 'balanced_dynamic') {
      return [...balancedCore, ...balancedDynamicSatellite];
    }
    return balancedCore;
  }

  if (profile === 'aggressive') {
    if (strategy === 'balanced_stable') {
      return [...aggressiveCore, ...aggressiveStableSatellite];
    } else if (strategy === 'balanced_dynamic') {
      return [...aggressiveCore, ...aggressiveDynamicSatellite];
    }
    return aggressiveCore;
  }

  return [];
}

export const profilesInfo: Record<ProfileType, ProfileInfo> = {
  defensive: {
    name: 'Defensive',
    badge: 'Capital preservation',
    expectedCagr: '3-4%',
    drawdown: '12-15%',
    horizon: '5+ ans',
    costs: '€2-5/an',
    volatility: 'Très faible',
  },
  balanced: {
    name: 'Balanced',
    badge: 'Recommandé',
    expectedCagr: '6.5-8%',
    drawdown: '25-40%',
    horizon: '10+ ans',
    costs: '€5-30/an',
    volatility: 'Modérée',
  },
  aggressive: {
    name: 'Aggressive',
    badge: 'Performance maximale',
    expectedCagr: '9-10.5%',
    drawdown: '30-45%',
    horizon: '15+ ans',
    costs: '€10-35/an',
    volatility: 'Élevée',
  },
};

export const strategiesInfo: Record<StrategyType, StrategyInfo> = {
  none: {
    name: 'Aucune (100% Core)',
    badge: 'Core only',
    description: 'Portefeuille 100% core sans stratégie satellite active.',
    expectedCagr: 'Selon profil',
    costs: 'Très bas',
    summary: 'Simplicité maximale',
  },
  defensive: {
    name: 'Stratégie Défensive',
    badge: 'Capital preservation',
    description: 'Focus sur la préservation du capital avec une allocation majoritaire en obligations et actifs à faible volatilité.',
    expectedCagr: '3-4%',
    costs: '€2-5/an',
    summary: 'Volatilité minimale • Protection du capital • Idéale retraités',
  },
  balanced_stable: {
    name: 'Stratégie Équilibrée',
    badge: 'Plus stable',
    description: 'Diversification sur 4 dimensions : croissance, qualité, valeur et stabilité.',
    expectedCagr: '6.5-7.5%',
    costs: '€5-10/an',
    summary: 'Stabilité maximale • Coûts ultra-bas • Idéale débutants',
  },
  balanced_dynamic: {
    name: 'Stratégie Dynamique',
    badge: 'Plus performant',
    description: 'Rotation mensuelle sur les 3 meilleurs secteurs du marché.',
    expectedCagr: '7-8%',
    costs: '€25-30/an',
    summary: 'Performance optimisée • Rotation active • Pour expérimentés',
  },
};
