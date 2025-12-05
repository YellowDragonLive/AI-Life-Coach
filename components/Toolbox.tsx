import React, { useState, useEffect } from 'react';
import { generateInsight } from '../services/geminiService';
import { Image, MessageSquare, Loader2 } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface ToolboxProps {
  language: Language;
}

const Toolbox: React.FC<ToolboxProps> = ({ language }) => {
  const t = translations[language].toolbox;
  const [imageUrl, setImageUrl] = useState('');
  const [cardInterpretation, setCardInterpretation] = useState('');
  const [dailyQuestion, setDailyQuestion] = useState('');
  const [isLoadingCard, setIsLoadingCard] = useState(false);
  const [isLoadingDaily, setIsLoadingDaily] = useState(true);

  useEffect(() => {
    // Generate daily question on mount
    const fetchDaily = async () => {
      setIsLoadingDaily(true);
      const prompt = "Generate one short, deep, open-ended coaching question for daily reflection. Do not include 'Goal' or 'Reality' labels.";
      const q = await generateInsight(prompt, language);
      setDailyQuestion(q);
      setIsLoadingDaily(false);
    };
    fetchDaily();
  }, [language]); // Re-fetch when language changes

  const drawCard = async () => {
    setIsLoadingCard(true);
    // Random image from Picsum
    const randomId = Math.floor(Math.random() * 100) + 10;
    const url = `https://picsum.photos/id/${randomId}/400/600`;
    setImageUrl(url);

    // Simulate interpretation delay slightly to let image load mentally
    const prompt = "The user has drawn a metaphorical image card. Ask the user 2 questions to help them project their subconscious thoughts onto an abstract image (e.g. 'What do you see first?', 'How does this relate to your current challenge?').";
    const interpretation = await generateInsight(prompt, language);
    setCardInterpretation(interpretation);
    setIsLoadingCard(false);
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-8 bg-stone-50/50">
      
      {/* Daily Question Section */}
      <section className="bg-white rounded-xl shadow-sm border border-stone-200 p-8 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sage-200 via-sage-500 to-sage-200"></div>
        <div className="flex justify-center mb-4 text-sage-600">
           <MessageSquare size={32} />
        </div>
        <h2 className="font-serif text-xl md:text-2xl text-deepBlue-900 italic mb-2">{t.dailyTitle}</h2>
        {isLoadingDaily ? (
          <Loader2 className="animate-spin mx-auto text-stone-400" />
        ) : (
          <p className="text-stone-600 font-medium leading-relaxed max-w-lg mx-auto">
            {dailyQuestion}
          </p>
        )}
      </section>

      {/* OH Cards Section */}
      <section className="bg-deepBlue-900 rounded-xl shadow-lg p-8 text-white">
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <div className="flex-1 space-y-4">
            <h2 className="font-serif text-2xl flex items-center gap-2">
              <Image className="text-sage-300" />
              <span>{t.cardsTitle}</span>
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed">
              {t.cardsDesc}
            </p>
            <button
              onClick={drawCard}
              disabled={isLoadingCard}
              className="px-6 py-3 bg-sage-600 hover:bg-sage-500 text-white rounded-lg transition-colors font-medium shadow-lg"
            >
              {isLoadingCard ? t.drawing : t.drawBtn}
            </button>
            
            {cardInterpretation && (
              <div className="mt-6 p-4 bg-white/10 rounded-lg border border-white/20 animate-fade-in">
                <p className="text-stone-200 italic text-sm">{cardInterpretation}</p>
              </div>
            )}
          </div>

          <div className="w-full md:w-64 h-96 bg-black/40 rounded-lg flex items-center justify-center border-2 border-dashed border-stone-600 relative overflow-hidden group">
            {imageUrl ? (
              <img 
                src={imageUrl} 
                alt="Metaphor Card" 
                className="w-full h-full object-cover rounded-lg shadow-2xl transition-transform duration-700 group-hover:scale-105" 
                onLoad={() => {}} // Could handle loading state specifically for image here
              />
            ) : (
              <div className="text-center p-4">
                <span className="text-stone-500 text-sm">{t.cardPlace}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Breathing / Grounding (Simple static tool) */}
      <section className="bg-sage-100 rounded-xl p-6 border border-sage-200 flex items-center justify-between">
         <div>
            <h3 className="font-serif text-lg text-sage-800 font-bold">{t.breathingTitle}</h3>
            <p className="text-sage-700 text-sm mt-1">{t.breathingDesc}</p>
         </div>
         <div className="text-sage-600 font-mono text-xs text-right">
           <div className="mb-1">{t.inhale}</div>
           <div className="mb-1">{t.hold}</div>
           <div>{t.exhale}</div>
         </div>
      </section>
    </div>
  );
};

export default Toolbox;
