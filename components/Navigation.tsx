import React from 'react';
import { ViewState, Language } from '../types';
import { MessageCircle, PieChart, Compass, CheckSquare, Box } from 'lucide-react';
import { translations } from '../translations';

interface NavigationProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  language: Language;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView, language }) => {
  const t = translations[language].nav;

  const navItems = [
    { id: ViewState.CHAT, label: t.coach, icon: MessageCircle },
    { id: ViewState.WHEEL, label: t.balance, icon: PieChart },
    { id: ViewState.GUIDED, label: t.guided, icon: Compass },
    { id: ViewState.ACTION, label: t.action, icon: CheckSquare },
    { id: ViewState.TOOLBOX, label: t.tools, icon: Box },
  ];

  return (
    <nav className="bg-white border-t border-stone-200 md:border-t-0 md:border-r md:w-20 md:flex-col flex justify-between md:justify-start items-center p-2 md:py-6 shadow-lg z-50">
      <div className="hidden md:block mb-8 text-sage-700 font-serif font-bold text-xl px-2">M.</div>
      {navItems.map((item) => {
        const isActive = currentView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center justify-center p-2 md:py-4 md:w-full rounded-xl transition-all duration-300 ${
              isActive 
                ? 'text-deepBlue-900 bg-sage-100' 
                : 'text-stone-400 hover:text-sage-600 hover:bg-stone-50'
            }`}
          >
            <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] mt-1 font-medium">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default Navigation;
