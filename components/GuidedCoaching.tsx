import React, { useState } from 'react';
import { GuidedScenario, Language } from '../types';
import { ArrowRight, ChevronLeft, Compass, Brain, Briefcase, Heart } from 'lucide-react';
import { generateInsight } from '../services/geminiService';
import { translations } from '../translations';

interface GuidedCoachingProps {
  language: Language;
}

const SCENARIO_IDS = ['decision', 'procrastination', 'career', 'conflict'];

const GuidedCoaching: React.FC<GuidedCoachingProps> = ({ language }) => {
  const t = translations[language].guided;
  
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [inputs, setInputs] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [aiQuestion, setAiQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const getIcon = (id: string) => {
    switch (id) {
      case 'decision': return <Compass size={24} />;
      case 'procrastination': return <Brain size={24} />;
      case 'career': return <Briefcase size={24} />;
      case 'conflict': return <Heart size={24} />;
      default: return <Compass size={24} />;
    }
  };

  const scenarios = SCENARIO_IDS.map(id => ({
      id,
      ...t.scenarios[id]
  }));

  const handleStart = (scenario: typeof scenarios[0]) => {
    setSelectedScenarioId(scenario.id);
    setStep(1);
    setAiQuestion(scenario.initialPrompt);
    setInputs([]);
    setCurrentInput('');
  };

  const handleNext = async () => {
    if (!currentInput.trim()) return;

    const newInputs = [...inputs, currentInput];
    setInputs(newInputs);
    setIsLoading(true);
    setStep((prev) => prev + 1);

    const scenario = scenarios.find(s => s.id === selectedScenarioId);

    // Generate next question based on context
    const prompt = `
      Context: Guided coaching session for "${scenario?.title}".
      Previous user answers: ${newInputs.join(' | ')}.
      
      The user just said: "${currentInput}".
      
      Generate the NEXT structured coaching question to help them move forward. 
      Do not give advice. Just ask a powerful, probing question relevant to the topic.
    `;

    const nextQ = await generateInsight(prompt, language);
    setAiQuestion(nextQ);
    setCurrentInput('');
    setIsLoading(false);
  };

  const handleReset = () => {
    setSelectedScenarioId(null);
    setStep(0);
  };

  if (!selectedScenarioId) {
    return (
      <div className="h-full overflow-y-auto p-6">
        <h2 className="font-serif text-2xl text-deepBlue-900 mb-6">{t.title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {scenarios.map((scenario) => (
            <button
              key={scenario.id}
              onClick={() => handleStart(scenario)}
              className="bg-white p-6 rounded-xl shadow-sm border border-stone-100 hover:border-sage-300 hover:shadow-md transition-all text-left flex items-start gap-4 group"
            >
              <div className="p-3 bg-sage-50 text-sage-700 rounded-lg group-hover:bg-sage-100 transition-colors">
                {getIcon(scenario.id)}
              </div>
              <div>
                <h3 className="font-serif font-bold text-deepBlue-900 mb-1">{scenario.title}</h3>
                <p className="text-sm text-stone-500">{scenario.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const activeScenario = scenarios.find(s => s.id === selectedScenarioId);

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-paper rounded-xl shadow-sm border border-stone-200">
      <div className="w-full max-w-2xl">
        <button 
          onClick={handleReset} 
          className="mb-8 flex items-center text-sm text-stone-400 hover:text-deepBlue-900 transition-colors"
        >
          <ChevronLeft size={16} className="mr-1" /> {t.back}
        </button>

        <div className="mb-8 text-center">
          <span className="inline-block px-3 py-1 bg-sage-50 text-sage-700 text-xs font-bold rounded-full mb-4 uppercase tracking-wide">
            {activeScenario?.title} • {t.step} {step}
          </span>
          <h3 className="font-serif text-2xl md:text-3xl text-deepBlue-900 leading-tight">
            {aiQuestion || <span className="animate-pulse">{t.processing}</span>}
          </h3>
        </div>

        <div className="relative">
          <textarea
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            placeholder={t.placeholder}
            className="w-full bg-white border border-stone-200 rounded-xl p-6 shadow-inner focus:outline-none focus:ring-2 focus:ring-sage-200 min-h-[150px] resize-none text-lg text-deepBlue-800 placeholder-stone-300"
          />
          <div className="flex justify-end mt-4">
             <button
              onClick={handleNext}
              disabled={!currentInput.trim() || isLoading}
              className="bg-deepBlue-800 text-white px-6 py-3 rounded-full hover:bg-deepBlue-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg"
            >
              {isLoading ? t.processing : t.next} <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuidedCoaching;
