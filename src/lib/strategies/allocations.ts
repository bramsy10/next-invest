export type Profile = 'conservative' | 'balanced' | 'aggressive';
export type Strategy = 'equilibree' | 'dynamique' | null;

export interface Allocation {
  [symbol: string]: number;
}

export const CORE_ALLOCATIONS: Record<Profile, Allocation> = {
  conservative: {
    'BND': 0.50,
    'VGIT': 0.20,
    'VTI': 0.15,
    'GLD': 0.10,
    'VTIP': 0.05
  },
  balanced: {
    'VTI': 0.50,
    'BND': 0.25,
    'VXUS': 0.15,
    'GLD': 0.10
  },
  aggressive: {
    'VTI': 0.60,
    'QQQ': 0.20,
    'VXUS': 0.10,
    'BND': 0.10
  }
};

export const SATELLITE_ALLOCATIONS = {
  equilibree: {
    'MTUM': 0.25,
    'QUAL': 0.25,
    'VLUE': 0.25,
    'USMV': 0.25
  }
};

export const SATELLITE_WEIGHTS: Record<Profile, number> = {
  conservative: 0,
  balanced: 0.15,
  aggressive: 0.20
};

export function getCompleteAllocation(
  profile: Profile,
  strategy: Strategy | null,
  topSectors?: string[]
): Allocation {
  
  if (profile === 'conservative' || !strategy) {
    return { ...CORE_ALLOCATIONS[profile] };
  }
  
  const coreWeight = 1 - SATELLITE_WEIGHTS[profile];
  const satelliteWeight = SATELLITE_WEIGHTS[profile];
  
  const allocation: Allocation = {};
  
  // Core
  for (const [symbol, weight] of Object.entries(CORE_ALLOCATIONS[profile])) {
    allocation[symbol] = weight * coreWeight;
  }
  
  // Satellite
  if (strategy === 'equilibree') {
    for (const [symbol, weight] of Object.entries(SATELLITE_ALLOCATIONS.equilibree)) {
      allocation[symbol] = weight * satelliteWeight;
    }
  } else if (strategy === 'dynamique') {
    const sectors = topSectors || ['XLK', 'XLF', 'XLV'];
    const weightPerSector = satelliteWeight / 3;
    
    sectors.forEach(sector => {
      allocation[sector] = weightPerSector;
    });
  }
  
  return allocation;
}

export function getAllSymbols(profile: Profile, strategy: Strategy | null): string[] {
  const allocation = getCompleteAllocation(profile, strategy);
  return Object.keys(allocation);
}