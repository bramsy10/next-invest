import { useState } from 'react';
import { BookOpen, TrendingDown, Target, PieChart, ChevronDown, ChevronUp } from 'lucide-react';

interface TopicProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  content: string[];
  color: string;
}

function Topic({ icon, title, description, content, color }: TopicProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-gray-very-dark rounded-xl border border-gray-800 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`bg-${color}/20 p-2 rounded-lg`}>{icon}</div>
          <div className="text-left">
            <p className="font-semibold text-white">{title}</p>
            <p className="text-sm text-gray-400">{description}</p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>

      {isOpen && (
        <div className="px-4 pb-4 space-y-3">
          {content.map((paragraph, index) => (
            <p key={index} className="text-gray-300 text-sm leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export default function EducationTab() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Éducation</h1>
        <p className="text-gray-400">Apprenez les fondamentaux de l'investissement</p>
      </div>

      <div className="bg-gradient-to-br from-gold/20 to-gold/5 rounded-2xl p-6 border border-gold/30">
        <div className="flex items-center gap-3 mb-3">
          <BookOpen className="w-6 h-6 text-gold" />
          <h2 className="text-xl font-bold text-white">Commencez votre parcours</h2>
        </div>
        <p className="text-gray-300">
          Découvrez les concepts clés pour devenir un investisseur averti et prendre des
          décisions éclairées.
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">Concepts fondamentaux</h2>

        <Topic
          icon={<TrendingDown className="w-5 h-5 text-red-400" />}
          title="Le Drawdown"
          description="Comprendre les baisses de marché"
          color="red"
          content={[
            "Le drawdown représente la baisse maximale du portefeuille depuis son plus haut historique. C'est un indicateur clé du risque d'un investissement.",
            "Par exemple, si votre portefeuille valait 10 000€ à son maximum et descend à 8 000€, le drawdown est de 20%. C'est normal et fait partie de l'investissement.",
            "Les stratégies diversifiées visent à limiter les drawdowns tout en maintenant une performance attractive. Un bon investisseur doit être préparé psychologiquement à ces baisses temporaires.",
            "Historiquement, les marchés se redressent toujours sur le long terme. La patience est la clé du succès.",
          ]}
        />

        <Topic
          icon={<Target className="w-5 h-5 text-gold" />}
          title="L'investissement régulier"
          description="Le Dollar Cost Averaging"
          color="gold"
          content={[
            "Investir régulièrement (chaque mois) permet de lisser les prix d'achat et de réduire le risque de mauvais timing. C'est ce qu'on appelle le Dollar Cost Averaging (DCA).",
            "Quand les prix sont bas, vous achetez plus d'actifs. Quand ils sont hauts, vous en achetez moins. Sur le long terme, cela optimise votre prix d'entrée moyen.",
            "Cette méthode élimine le stress de choisir le bon moment pour investir et vous discipline à épargner régulièrement.",
            "Avec 100€ par mois pendant 20 ans à 9% de rendement annuel, vous accumulez environ 67 000€ pour seulement 24 000€ investis.",
          ]}
        />

        <Topic
          icon={<PieChart className="w-5 h-5 text-blue-400" />}
          title="La diversification"
          description="Ne pas mettre tous ses œufs dans le même panier"
          color="blue"
          content={[
            "La diversification consiste à répartir vos investissements sur différents actifs, secteurs et zones géographiques pour réduire le risque.",
            "Si un secteur ou une région performe mal, les autres peuvent compenser. C'est le seul 'free lunch' en finance : réduire le risque sans sacrifier le rendement.",
            "Nos stratégies sont automatiquement diversifiées sur des centaines d'entreprises à travers le monde, ce qui vous protège contre les risques spécifiques.",
            "La diversification est essentielle pour dormir tranquille et rester investi sur le long terme.",
          ]}
        />
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">Nos stratégies expliquées</h2>

        <div className="bg-gray-very-dark rounded-xl p-5 border border-gray-800">
          <h3 className="font-semibold text-white mb-2">Stratégie Équilibrée</h3>
          <p className="text-gray-400 text-sm mb-3">
            Cette stratégie investit dans 4 dimensions complémentaires : croissance, qualité, valeur et stabilité.
            Basée sur la recherche Prix Nobel 2013, elle offre une stabilité maximale.
          </p>
          <div className="bg-black-dark rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Rendement attendu</p>
            <p className="text-lg font-bold text-gold">+7.5-8.5% par an</p>
          </div>
        </div>

        <div className="bg-gray-very-dark rounded-xl p-5 border border-gray-800">
          <h3 className="font-semibold text-white mb-2">Stratégie Dynamique</h3>
          <p className="text-gray-400 text-sm mb-3">
            Allocation dynamique entre secteurs avec rotation mensuelle sur les 3 meilleurs secteurs du marché.
            Capture les meilleures opportunités en temps réel.
          </p>
          <div className="bg-black-dark rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Rendement attendu</p>
            <p className="text-lg font-bold text-gold">+8-9% par an</p>
          </div>
        </div>
      </div>

      <div className="bg-gold/10 rounded-xl p-5 border border-gold/30">
        <h3 className="font-semibold text-white mb-2">Conseil important</h3>
        <p className="text-gray-300 text-sm leading-relaxed">
          L'investissement est un marathon, pas un sprint. Les marchés montent et descendent,
          mais sur le long terme, les investisseurs patients et disciplinés sont toujours
          récompensés. Ne vendez jamais en panique lors des baisses.
        </p>
      </div>

      <div className="h-20" />
    </div>
  );
}
