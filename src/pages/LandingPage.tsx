import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clipboard, Target, Wallet, Zap, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';

export default function LandingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const navigate = useNavigate();

  const totalSlides = 4;

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  return (
    <div className="min-h-screen bg-black-pure text-white overflow-hidden">
      <header className="fixed top-0 left-0 right-0 z-50 bg-black-dark/95 backdrop-blur-sm shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between">
          <img
            src="/img_5788.png"
            alt="Nexa"
            className="h-16 w-auto"
          />
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/simulation')}
              className="text-gray-300 hover:text-gold transition-colors font-medium text-sm md:text-base hidden md:block"
            >
              Simulation
            </button>
            <button
              onClick={() => navigate('/login')}
              className="bg-gold hover:bg-gold-dark text-black-pure font-semibold px-4 md:px-6 py-2 rounded-lg transition-all duration-300 hover:shadow-lg text-sm md:text-base"
            >
              Se connecter
            </button>
          </div>
        </div>
      </header>

      <div className="relative h-screen pt-16">
        <div
          className="flex transition-transform duration-500 ease-in-out h-full"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          <div className="min-w-full h-full flex items-center justify-center px-6 py-12 bg-gradient-to-b from-gray-very-dark via-black-dark to-black-pure">
            <div className="max-w-5xl mx-auto text-center">
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                Investissez intelligemment,
                <br />
                <span className="text-gold">et à l'ère du temps</span>
              </h1>
              <p className="text-lg md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
                Gestion de portefeuille 100% automatisée
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 text-sm md:text-base text-gray-400 mb-10">
                <span className="flex items-center gap-2">
                  <span className="text-gold">✓</span> Dès 10€
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-gold">✓</span> Changements illimités
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-gold">✓</span> Premier mois gratuit
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
                <button
                  onClick={() => navigate('/signup')}
                  className="bg-gold hover:bg-gold-dark text-black-pure font-semibold text-base md:text-lg px-6 md:px-8 py-3 md:py-4 rounded-lg transition-all duration-300 hover:shadow-2xl hover:scale-105 w-full sm:w-auto"
                >
                  Commencer gratuitement
                </button>
                <button
                  onClick={() => navigate('/simulation')}
                  className="bg-transparent border-2 border-gold text-gold hover:bg-gold/10 font-semibold text-base md:text-lg px-6 md:px-8 py-3 md:py-4 rounded-lg transition-all duration-300 hover:shadow-2xl w-full sm:w-auto"
                >
                  Simuler mon investissement
                </button>
              </div>
              <p className="text-sm text-gray-500">Sans engagement • Aucun minimum</p>
            </div>
          </div>

          <div className="min-w-full h-full flex items-center justify-center px-6 py-12 bg-gradient-to-b from-black-pure to-gray-very-dark">
            <div className="max-w-6xl mx-auto w-full">
              <h2 className="text-3xl md:text-5xl font-bold text-center mb-12 text-gold">Comment ça marche</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                <div className="text-center">
                  <div className="bg-gold/10 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Clipboard className="w-8 h-8 md:w-10 md:h-10 text-gold" />
                  </div>
                  <h3 className="text-lg md:text-xl font-bold mb-2">Répondez à 8 questions</h3>
                  <p className="text-gray-400 text-sm md:text-base">Profil de risque identifié en 2 minutes</p>
                </div>

                <div className="text-center">
                  <div className="bg-gold/10 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Target className="w-8 h-8 md:w-10 md:h-10 text-gold" />
                  </div>
                  <h3 className="text-lg md:text-xl font-bold mb-2">Choisissez votre stratégie</h3>
                  <p className="text-gray-400 text-sm md:text-base">Factor / Sector Rotation / Defensive</p>
                </div>

                <div className="text-center">
                  <div className="bg-gold/10 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Wallet className="w-8 h-8 md:w-10 md:h-10 text-gold" />
                  </div>
                  <h3 className="text-lg md:text-xl font-bold mb-2">Déposez dès 10€</h3>
                  <p className="text-gray-400 text-sm md:text-base">Pas de minimum requis</p>
                </div>

                <div className="text-center">
                  <div className="bg-gold/10 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 md:w-10 md:h-10 text-gold" />
                  </div>
                  <h3 className="text-lg md:text-xl font-bold mb-2">Rebalancing automatique</h3>
                  <p className="text-gray-400 text-sm md:text-base">L'algorithme gère tout pour vous</p>
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-full h-full flex items-center justify-center px-6 py-8 bg-gray-very-dark">
            <div className="max-w-4xl mx-auto w-full">
              <h2 className="text-3xl md:text-5xl font-bold text-center mb-8 md:mb-12 text-gold">
                Questions Fréquentes
              </h2>

              <div className="space-y-3 md:space-y-4">
                {[
                  {
                    question: 'Comment ça marche ?',
                    answer:
                      "Nexa Invest utilise des algorithmes d'investissement académiques validés par la recherche en finance. Vous répondez à un questionnaire, choisissez une stratégie, déposez des fonds, et notre système automatise tout le reste.",
                  },
                  {
                    question: "C'est sûr ?",
                    answer:
                      'Vos fonds sont détenus par des courtiers régulés. Nous utilisons une infrastructure sécurisée (Supabase) et ne stockons aucune donnée sensible.',
                  },
                  {
                    question: 'Puis-je retirer mon argent ?',
                    answer:
                      'Oui, à tout moment. Vous pouvez initier un retrait depuis votre dashboard et les fonds seront transférés sous 2-3 jours ouvrés. Aucun frais de retrait.',
                  },
                  {
                    question: 'Quelle stratégie choisir ?',
                    answer:
                      "Nous recommandons la stratégie Factor Investing pour la plupart des investisseurs : elle combine un excellent ratio rendement/risque avec très peu de transactions.",
                  },
                  {
                    question: 'Quels sont les frais ?',
                    answer:
                      '4.99€/mois avec le premier mois gratuit. Aucun frais caché, aucun frais de retrait. Vous pouvez annuler à tout moment.',
                  },
                  {
                    question: 'Quel est le montant minimum ?',
                    answer:
                      'Aucun minimum requis. Vous pouvez commencer avec 10€ et augmenter votre investissement quand vous le souhaitez.',
                  },
                ].map((faq, index) => (
                  <div key={index} className="bg-black-dark rounded-xl overflow-hidden border border-gray-800">
                    <button
                      onClick={() => setOpenFaq(openFaq === index ? null : index)}
                      className="w-full px-5 md:px-6 py-4 flex items-center justify-between text-left hover:bg-gray-very-dark transition-colors"
                    >
                      <span className="font-semibold text-sm md:text-base text-white">{faq.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 transition-transform flex-shrink-0 text-gold ${
                          openFaq === index ? 'transform rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openFaq === index && (
                      <div className="px-5 md:px-6 py-4 bg-gray-very-dark text-gray-300 border-t border-gray-800 text-sm md:text-base leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="min-w-full h-full flex items-center justify-center px-6 py-4 bg-gradient-to-b from-black-pure via-black-dark to-gray-very-dark">
            <div className="max-w-2xl mx-auto w-full text-center">
              <h2 className="text-2xl md:text-4xl font-bold mb-2 md:mb-3 text-gold">
                Prêt à commencer ?
              </h2>
              <p className="text-sm md:text-base text-gray-300 mb-4 md:mb-5 max-w-xl mx-auto">
                Rejoignez des centaines d'investisseurs qui font confiance à Nexa
              </p>

              <div className="bg-gradient-to-br from-gray-very-dark to-black-dark rounded-2xl p-4 md:p-5 relative border-2 border-gold/30 mb-4 max-w-sm mx-auto">
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-gold text-black-pure text-xs font-bold px-3 py-1 rounded-full">
                  Offre de lancement
                </div>

                <div className="text-center mb-3">
                  <div className="text-3xl md:text-4xl font-bold text-gold mb-1">4.99€</div>
                  <div className="text-sm md:text-base text-gray-400">/mois</div>
                </div>

                <ul className="space-y-1.5 mb-3 text-xs md:text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-gold">✓</span>
                    <span>Aucun minimum de dépôt</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-gold">✓</span>
                    <span>3 stratégies au choix</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-gold">✓</span>
                    <span>Changements illimités</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-gold">✓</span>
                    <span>Dashboard en temps réel</span>
                  </li>
                </ul>

                <div className="bg-gold/20 text-gold text-center py-1.5 rounded-lg mb-3 font-semibold text-xs md:text-sm">
                  Premier mois GRATUIT
                </div>

                <button
                  onClick={() => navigate('/signup')}
                  className="w-full bg-gold hover:bg-gold-dark text-black-pure font-bold text-sm md:text-base py-2.5 rounded-lg transition-all duration-300 hover:shadow-2xl hover:scale-105"
                >
                  Commencer maintenant
                </button>

                <p className="text-xs text-gray-500 mt-2">Sans engagement</p>
              </div>

              <div className="text-center">
                <p className="text-xs md:text-sm mb-1.5 text-gray-400">500+ investisseurs</p>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-lg md:text-xl">⭐⭐⭐⭐⭐</span>
                  <span className="text-base md:text-lg font-bold text-gold">4.8/5</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-gold/20 hover:bg-gold/30 p-3 rounded-full transition-all z-10 backdrop-blur-sm"
          aria-label="Slide précédent"
        >
          <ChevronLeft className="w-6 h-6 text-gold" />
        </button>

        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-gold/20 hover:bg-gold/30 p-3 rounded-full transition-all z-10 backdrop-blur-sm"
          aria-label="Slide suivant"
        >
          <ChevronRight className="w-6 h-6 text-gold" />
        </button>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {Array.from({ length: totalSlides }).map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                currentSlide === index ? 'bg-gold w-8' : 'bg-gray-600 hover:bg-gray-500'
              }`}
              aria-label={`Aller au slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
