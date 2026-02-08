import { useState } from 'react';
import BottomNav from '../components/BottomNav';
import HomeTab from '../components/tabs/HomeTab';
import StrategyTab from '../components/tabs/StrategyTab';
import ActivityTab from '../components/tabs/ActivityTab';
import EducationTab from '../components/tabs/EducationTab';
import SettingsTab from '../components/tabs/SettingsTab';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('home');

  const renderTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomeTab />;
      case 'strategy':
        return <StrategyTab />;
      case 'activity':
        return <ActivityTab />;
      case 'education':
        return <EducationTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <HomeTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-very-dark via-black-dark to-black-pure pb-24">
      <header className="px-6 py-4 border-b border-gray-800 sticky top-0 bg-gray-very-dark/95 backdrop-blur-sm z-40">
        <div className="max-w-lg mx-auto flex items-center justify-center">
          <img
            src="/img_5788.png"
            alt="Nexa"
            className="h-28 w-auto"
          />
        </div>
      </header>

      <main className="max-w-lg mx-auto px-6 py-6">
        {renderTab()}
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
