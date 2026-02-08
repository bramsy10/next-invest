export interface ReturnData {
  rendement: string;
  drawdown: string;
  couts: string;
}

export const RENDEMENTS: {
  defensive: ReturnData;
  balanced: {
    equilibree: ReturnData;
    dynamique: ReturnData;
  };
  aggressive: {
    equilibree: ReturnData;
    dynamique: ReturnData;
  };
} = {
  defensive: {
    rendement: "3-4%",
    drawdown: "12-15%",
    couts: "€2-5/an"
  },

  balanced: {
    equilibree: {
      rendement: "6.5-7.5%",
      drawdown: "25-35%",
      couts: "€5-10/an"
    },
    dynamique: {
      rendement: "7-8%",
      drawdown: "25-40%",
      couts: "€25-30/an"
    }
  },

  aggressive: {
    equilibree: {
      rendement: "9-10%",
      drawdown: "30-40%",
      couts: "€10-15/an"
    },
    dynamique: {
      rendement: "9.5-10.5%",
      drawdown: "30-45%",
      couts: "€30-35/an"
    }
  }
};

export function getReturnsForProfile(profile: 'defensive' | 'balanced' | 'aggressive', strategy?: 'equilibree' | 'dynamique'): ReturnData {
  if (profile === 'defensive') {
    return RENDEMENTS.defensive;
  }

  if (profile === 'balanced' || profile === 'aggressive') {
    const strategyType = strategy || 'equilibree';
    return RENDEMENTS[profile][strategyType];
  }

  return RENDEMENTS.defensive;
}
