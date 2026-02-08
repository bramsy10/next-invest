import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Shield, Scale, Rocket, Check, Sparkles, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { getReturnsForProfile } from '../lib/returns';
import { Disclaimer } from '../components/Disclaimer';

type Answer = {
  value: string;
  score: number;
};

type Profile = {
  name: string;
  icon: typeof Shield;
  allocation: string;
  expectedCagr: string;
  riskLevel: string;
  description: string;
};

const questions = [
  {
    id: 1,
    question: 'Quel est votre âge ?',
    options: [
      { label: 'Moins de 30 ans', value: 'under_30', score: 15 },
      { label: '30-45 ans', value: '30_45', score: 10 },
      { label: '45-60 ans', value: '45_60', score: 5 },
      { label: '60 ans et plus', value: 'over_60', score: 0 },
    ],
  },
  {
    id: 2,
    question: 'Sur combien de temps investissez-vous ?',
    options: [
      { label: 'Moins de 5 ans', value: 'under_5', score: 0 },
      { label: '5-10 ans', value: '5_10', score: 5 },
      { label: '10-20 ans', value: '10_20', score: 10 },
      { label: 'Plus de 20 ans', value: 'over_20', score: 15 },
    ],
  },
  {
    id: 3,
    question: 'Votre expérience en investissement ?',
    options: [
      { label: 'Débutant (aucune expérience)', value: 'beginner', score: 0 },
      { label: 'Intermédiaire (quelques années)', value: 'intermediate', score: 8 },
      { label: 'Avancé (plus de 5 ans)', value: 'advanced', score: 12 },
    ],
  },
  {
    id: 4,
    question: 'Si votre portfolio perd 20% en un mois, vous :',
    options: [
      { label: 'Vendez immédiatement par peur', value: 'panic_sell', score: 0 },
      { label: 'Tenez bon mais très inquiet', value: 'hold_worried', score: 5 },
      { label: 'Restez calme et ne changez rien', value: 'stay_calm', score: 10 },
      { label: 'Profitez pour investir plus', value: 'buy_more', score: 15 },
    ],
  },
  {
    id: 5,
    question: 'Si votre portfolio perd 40% pendant une crise, vous :',
    options: [
      { label: 'Ne pourriez pas supporter, panique totale', value: 'cannot_handle', score: 0 },
      { label: 'Très difficile mais tenez', value: 'difficult_hold', score: 5 },
      { label: 'Acceptable, vous savez que ça remonte', value: 'acceptable', score: 10 },
    ],
  },
  {
    id: 6,
    question: 'Votre objectif principal ?',
    options: [
      { label: 'Préserver mon capital avant tout', value: 'preserve', score: 0 },
      { label: 'Croissance modérée et stable', value: 'moderate_growth', score: 7 },
      { label: 'Croissance élevée à long terme', value: 'high_growth', score: 12 },
    ],
  },
  {
    id: 7,
    question: 'Quel capital prévoyez-vous d\'investir ?',
    options: [
      { label: 'Moins de 10 000€', value: 'under_10k', score: 5 },
      { label: '10 000€ - 50 000€', value: '10k_50k', score: 8 },
      { label: 'Plus de 50 000€', value: 'over_50k', score: 10 },
    ],
  },
  {
    id: 8,
    question: 'Avez-vous des revenus stables ?',
    options: [
      { label: 'Non, revenus irréguliers', value: 'irregular', score: 0 },
      { label: 'Oui, revenus réguliers', value: 'regular', score: 8 },
    ],
  },
];

const profiles: Record<string, Profile> = {
  defensive: {
    name: 'Defensive',
    icon: Shield,
    allocation: '100% Core (Aucun satellite)',
    expectedCagr: '4-5% par an',
    riskLevel: 'Très faible',
    description: 'Préservation maximale du capital avec volatilité minimale. Idéal pour retraités et approche très prudente.',
  },
  balanced: {
    name: 'Balanced',
    icon: Scale,
    allocation: '85% Core / 15% Satellite',
    expectedCagr: '7.5-9% par an',
    riskLevel: 'Modéré',
    description: 'Recommandé pour la majorité des investisseurs. Équilibre optimal entre croissance et protection.',
  },
  aggressive: {
    name: 'Aggressive',
    icon: Rocket,
    allocation: '80% Core / 20% Satellite',
    expectedCagr: '8.5-9.5% par an',
    riskLevel: 'Élevé',
    description: 'Maximisation du potentiel de croissance à long terme. Pour investisseurs expérimentés et horizon 15+ ans.',
  },
};

const strategies = [
  {
    id: 'defensive',
    name: 'Stratégie Défensive',
    recommended: false,
    description: 'Une approche ultra-conservatrice avec une allocation majoritaire en obligations et actifs à faible volatilité. Focus sur la préservation du capital avec une exposition actions minimale.',
    badge: 'Capital preservation',
    badgeIcon: '🛡️',
    cagr: '4-5%',
    features: [
      'Volatilité minimale',
      'Protection du capital',
      'Coûts très bas (€2-5/an)',
      'Idéale retraités et profils prudents',
    ],
    summary: 'Volatilité minimale • Protection du capital • Idéale retraités',
  },
  {
    id: 'balanced_stable',
    name: 'Stratégie Équilibrée',
    recommended: true,
    description: 'Une approche diversifiée qui investit dans 4 dimensions complémentaires des marchés (croissance, qualité, valeur, stabilité). Cette combinaison offre une stabilité maximale.',
    badge: 'Plus stable',
    badgeIcon: '💎',
    cagr: '7.5-8.5%',
    features: [
      'Stabilité maximale',
      'Coûts ultra-bas (€5-10/an)',
      'Idéale pour débutants',
      'Basée sur recherche Prix Nobel 2013',
    ],
    summary: 'Stabilité maximale • Coûts ultra-bas • Idéale débutants',
  },
  {
    id: 'balanced_dynamic',
    name: 'Stratégie Dynamique',
    recommended: false,
    description: 'Une approche active qui identifie et investit dans les 3 secteurs de l\'économie les plus performants chaque mois. Cette stratégie capture les meilleures opportunités du marché en temps réel.',
    badge: 'Plus performant',
    badgeIcon: '🚀',
    cagr: '8-9%',
    features: [
      'Performance optimisée (+0.5%)',
      'Rotation active mensuelle',
      'Recommandée gros comptes (>€50k)',
      'Pour investisseurs expérimentés',
    ],
    summary: 'Performance optimisée • Rotation active • Pour expérimentés',
  },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [showStrategy, setShowStrategy] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [touchStart, setTouchStart] = useState(0);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const totalScore = answers.reduce((sum, answer) => sum + answer.score, 0);
  const profileType =
    totalScore <= 33 ? 'defensive' : totalScore <= 70 ? 'balanced' : 'aggressive';
  const profile = profiles[profileType];

  const handleAnswer = (option: { label: string; value: string; score: number }) => {
    const newAnswers = [...answers];
    newAnswers[currentStep] = { value: option.value, score: option.score };
    setAnswers(newAnswers);

    setTimeout(() => {
      if (currentStep < questions.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        setShowResult(true);
      }
    }, 300);
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;

    if (Math.abs(diff) > 50) {
      if (diff > 0 && currentStep < questions.length - 1 && answers[currentStep]) {
        setCurrentStep(currentStep + 1);
      } else if (diff < 0 && currentStep > 0) {
        setCurrentStep(currentStep - 1);
      }
    }
  };

  const handleContinueToStrategy = () => {
    if (profileType === 'defensive') {
      handleSelectStrategy('none');
    } else {
      setShowResult(false);
      setShowStrategy(true);
    }
  };

  const handleSelectStrategy = async (strategyId: string) => {
    if (loading) return;
    setLoading(true);

    try {
      const { error: onboardingError } = await supabase.from('onboarding_responses').insert({
        user_id: user?.id,
        age_range: answers[0]?.value || '',
        investment_horizon: answers[1]?.value || '',
        experience_level: answers[2]?.value || '',
        risk_reaction: answers[3]?.value || '',
        investment_goal: answers[5]?.value || '',
        total_score: totalScore,
        assigned_profile: profileType,
      });

      if (onboardingError) throw onboardingError;

      const { error: portfolioError } = await supabase.from('portfolios').insert({
        user_id: user?.id,
        core_profile: profileType,
        satellite_strategy: strategyId,
        initial_value: 0,
        current_value: 0,
        status: 'active',
      });

      if (portfolioError) throw portfolioError;

      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving onboarding:', error);
      setLoading(false);
    }
  };

  if (showStrategy) {
    return (
      <div className="h-screen overflow-y-auto bg-gradient-to-b from-gray-very-dark via-black-dark to-black-pure">
        <header className="px-4 py-2 border-b border-gray-800 sticky top-0 bg-gray-very-dark/95 backdrop-blur-sm z-10">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <button
              onClick={() => setShowStrategy(false)}
              className="text-gray-400 hover:text-gold transition-colors flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-xs">Retour</span>
            </button>
            <img
              src="/img_5788.png"
              alt="Nexa"
              className="h-16 w-auto"
            />
            <button
              onClick={handleSignOut}
              className="text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-xs">Quitter</span>
            </button>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 pt-6 pb-40">
          <div className="text-center mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              Choisissez votre stratégie
            </h1>
            <p className="text-xs md:text-sm text-gray-400">
              Sélectionnez la stratégie satellite qui correspond à votre profil {profile.name}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {strategies.map((strategy) => (
              <div
                key={strategy.id}
                className={`bg-gray-very-dark rounded-xl p-5 border-2 transition-all cursor-pointer relative ${
                  selectedStrategy === strategy.id
                    ? 'border-gold shadow-xl'
                    : 'border-gray-800 hover:border-gold/50'
                }`}
                onClick={() => setSelectedStrategy(strategy.id)}
              >
                {strategy.recommended && (
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-gold text-black-pure text-xs font-bold px-3 py-1 rounded-full">
                    RECOMMANDÉ
                  </div>
                )}
                {selectedStrategy === strategy.id && (
                  <div className="absolute top-3 right-3 bg-gold rounded-full p-1">
                    <Check className="w-4 h-4 text-black-pure" />
                  </div>
                )}
                <div className="flex items-center gap-2 mb-3 mt-1">
                  <span className="text-2xl">{strategy.badgeIcon}</span>
                  <h3 className="text-lg md:text-xl font-bold text-white">{strategy.name}</h3>
                </div>
                <div className="mb-3 bg-gold/10 rounded-lg px-3 py-1 inline-block">
                  <p className="text-xs text-gold font-semibold">{strategy.badge}</p>
                </div>
                <p className="text-gray-400 mb-4 text-sm leading-relaxed">{strategy.description}</p>
                <div className="mb-4 bg-gold/10 rounded-lg p-3 space-y-2">
                  {(() => {
                    const strategyType = strategy.id === 'balanced_stable' ? 'equilibree' : strategy.id === 'balanced_dynamic' ? 'dynamique' : null;
                    const returns = strategyType ? getReturnsForProfile(profileType as 'balanced' | 'aggressive', strategyType) : null;

                    if (!returns) return null;

                    return (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400 text-xs">Rendement attendu :</span>
                          <span className="text-white font-bold text-sm">{returns.rendement} par an</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400 text-xs">Drawdown max :</span>
                          <span className="text-white font-bold text-sm">{returns.drawdown}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400 text-xs">Coûts :</span>
                          <span className="text-white font-bold text-sm">{returns.couts}</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
                <div className="border-t border-gray-700 pt-3">
                  <p className="text-xs text-gray-400 mb-2">Caractéristiques :</p>
                  <div className="space-y-1">
                    {strategy.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Check className="w-3 h-3 text-gold flex-shrink-0" />
                        <span className="text-xs text-gray-300">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-700">
                  <p className="text-xs text-gold italic">{strategy.summary}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => selectedStrategy && handleSelectStrategy(selectedStrategy)}
              disabled={!selectedStrategy || loading}
              className="bg-gold hover:bg-gold-dark text-black-pure font-semibold px-5 py-2.5 rounded-lg transition-all duration-300 hover:shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-xs md:text-sm"
            >
              {loading ? 'Création en cours...' : 'Confirmer et créer mon portfolio'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>

          <Disclaimer />
        </div>
      </div>
    );
  }

  if (showResult) {
    const Icon = profile.icon;
    return (
      <div className="h-screen overflow-y-auto bg-gradient-to-b from-gray-very-dark via-black-dark to-black-pure">
        <header className="px-4 py-2 border-b border-gray-800 sticky top-0 bg-gray-very-dark/95 backdrop-blur-sm z-10">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <button
              onClick={() => setShowResult(false)}
              className="text-gray-400 hover:text-gold transition-colors flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-xs">Retour</span>
            </button>
            <img
              src="/img_5788.png"
              alt="Nexa"
              className="h-16 w-auto"
            />
            <button
              onClick={handleSignOut}
              className="text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-xs">Quitter</span>
            </button>
          </div>
        </header>

        <div className="max-w-3xl mx-auto px-4 pt-6 pb-40">
          <div className="text-center mb-6 animate-fade-in">
            <div className="bg-gold/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon className="w-10 h-10 text-gold" />
            </div>
            <div className="mb-3">
              {profileType === 'balanced' && (
                <div className="inline-block bg-gold text-black-pure text-xs font-bold px-3 py-1 rounded-full mb-2">
                  RECOMMANDÉ
                </div>
              )}
              {profileType === 'defensive' && (
                <div className="inline-block bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-2">
                  CAPITAL PRESERVATION
                </div>
              )}
              {profileType === 'aggressive' && (
                <div className="inline-block bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-2">
                  PERFORMANCE MAXIMALE
                </div>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">Votre profil : {profile.name}</h1>
            <p className="text-sm md:text-base text-gray-300 mb-6 leading-relaxed max-w-xl mx-auto">{profile.description}</p>

            <div className="bg-gray-very-dark rounded-xl p-5 border border-gray-800 space-y-4 text-left">
              <div className="bg-gold/10 rounded-lg p-3">
                <p className="text-gray-400 mb-1 text-sm">Allocation de portefeuille</p>
                <p className="text-lg md:text-xl font-bold text-gold">{profile.allocation}</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-black-dark/50 rounded-lg p-3">
                  <p className="text-gray-400 mb-1 text-sm">Rendement attendu</p>
                  <p className="text-base md:text-lg font-bold text-white">{profile.expectedCagr}</p>
                </div>
                <div className="bg-black-dark/50 rounded-lg p-3">
                  <p className="text-gray-400 mb-1 text-sm">Niveau de risque</p>
                  <p className="text-base md:text-lg font-bold text-white">{profile.riskLevel}</p>
                </div>
              </div>
              {profileType === 'defensive' && (
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <p className="text-sm text-gray-300 mb-3">
                    <strong className="text-white">Profil Defensive :</strong> Vous investirez 100% dans un portefeuille core diversifié sans stratégie satellite active.
                    Idéal pour la préservation du capital et la tranquillité d'esprit.
                  </p>
                  <div className="space-y-2 mt-3 pt-3 border-t border-blue-500/20">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-400">Rendement attendu :</span>
                      <span className="text-sm font-semibold text-white">{getReturnsForProfile('defensive').rendement} par an</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-400">Drawdown max :</span>
                      <span className="text-sm font-semibold text-white">{getReturnsForProfile('defensive').drawdown}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-400">Coûts :</span>
                      <span className="text-sm font-semibold text-white">{getReturnsForProfile('defensive').couts}</span>
                    </div>
                  </div>
                </div>
              )}
              {profileType !== 'defensive' && (
                <div className="bg-gold/10 border border-gold/30 rounded-lg p-4">
                  <p className="text-sm text-gray-300">
                    Vous allez maintenant choisir votre stratégie satellite pour optimiser la partie active de votre portefeuille.
                  </p>
                </div>
              )}
              <div className="pt-3 border-t border-gray-700">
                <p className="text-xs text-gray-400">Votre score : {totalScore}/100</p>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-6">
            <button
              onClick={handleContinueToStrategy}
              disabled={loading}
              className="bg-gold hover:bg-gold-dark text-black-pure font-semibold px-6 py-3 rounded-lg transition-all duration-300 hover:shadow-lg flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {profileType === 'defensive' ? (loading ? 'Création en cours...' : 'Créer mon portfolio') : 'Choisir ma stratégie'}
              {!loading && <ArrowRight className="w-5 h-5" />}
            </button>
          </div>

          <Disclaimer />
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;

  return (
    <div
      className="h-screen overflow-y-auto bg-gradient-to-b from-gray-very-dark via-black-dark to-black-pure"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <header className="px-4 py-2 border-b border-gray-800 sticky top-0 bg-gray-very-dark/95 backdrop-blur-sm z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold" />
            <span className="text-base font-bold text-gold">Nexa Invest</span>
          </div>
          <button
            onClick={handleSignOut}
            className="text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-xs">Quitter</span>
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-6 pb-40">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-400">
              Question {currentStep + 1} sur {questions.length}
            </span>
            <span className="text-xs text-gold font-semibold">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-1.5">
            <div
              className="bg-gold h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-white mb-4 text-center">
            {currentQuestion.question}
          </h2>

          <div className="space-y-2">
            {currentQuestion.options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleAnswer(option)}
                className={`w-full bg-gray-very-dark hover:bg-gold/10 border-2 rounded-lg p-3 text-left transition-all duration-300 ${
                  answers[currentStep]?.value === option.value
                    ? 'border-gold bg-gold/10'
                    : 'border-gray-700 hover:border-gold'
                }`}
              >
                <p className="text-sm md:text-base font-semibold text-white">{option.label}</p>
              </button>
            ))}
          </div>
        </div>

        {currentStep > 0 && (
          <div className="flex justify-center mt-2">
            <button
              onClick={handlePrevious}
              className="text-gray-400 hover:text-gold transition-colors flex items-center gap-1 text-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              Question précédente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
