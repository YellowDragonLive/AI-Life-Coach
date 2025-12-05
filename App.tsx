import React, { useState } from 'react';
import Navigation from './components/Navigation';
import ChatInterface from './components/ChatInterface';
import WheelOfLife from './components/WheelOfLife';
import GuidedCoaching from './components/GuidedCoaching';
import ActionPlan from './components/ActionPlan';
import Toolbox from './components/Toolbox';
import { ViewState, Language } from './types';
import { Globe } from 'lucide-react';

function App() {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.CHAT);
  const [language, setLanguage] = useState<Language>('zh');

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'zh' ? 'en' : 'zh');
  };

  const renderContent = () => {
    switch (currentView) {
      case ViewState.CHAT:
        return <ChatInterface language={language} />;
      case ViewState.WHEEL:
        return <WheelOfLife language={language} />;
      case ViewState.GUIDED:
        return <GuidedCoaching language={language} />;
      case ViewState.ACTION:
        return <ActionPlan language={language} />;
      case ViewState.TOOLBOX:
        return <Toolbox language={language} />;
      default:
        return <ChatInterface language={language} />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-screen bg-[#F5F5F4] overflow-hidden text-deepBlue-900">
      {/* Sidebar Navigation (Left on Desktop, Bottom on Mobile) */}
      <div className="order-2 md:order-1 w-full md:w-auto h-20 md:h-full shrink-0 relative">
         <Navigation currentView={currentView} setView={setCurrentView} language={language} />
      </div>

      {/* Main Content Area */}
      <main className="order-1 md:order-2 flex-1 h-[calc(100vh-5rem)] md:h-screen p-4 md:p-6 overflow-hidden relative">
        {/* Language Switcher - Absolute positioned in top right of main area */}
        <div className="absolute top-6 right-6 z-50">
          <button 
            onClick={toggleLanguage}
            className="flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-stone-200 px-3 py-1.5 rounded-full shadow-sm hover:bg-white text-sm font-medium text-stone-600 hover:text-deepBlue-900 transition-all"
          >
            <Globe size={14} />
            <span>{language === 'zh' ? '中文' : 'English'}</span>
          </button>
        </div>

        <div className="h-full w-full max-w-5xl mx-auto pt-8 md:pt-0">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;
