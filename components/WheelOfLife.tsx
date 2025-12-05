import React, { useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { WheelCategory, Language } from '../types';
import { generateInsight } from '../services/geminiService';
import { Sparkles } from 'lucide-react';
import { translations } from '../translations';

interface WheelOfLifeProps {
  language: Language;
}

const INITIAL_DATA: WheelCategory[] = [
  { name: 'Career', score: 5, color: '#6B9080' },
  { name: 'Finance', score: 5, color: '#6B9080' },
  { name: 'Health', score: 5, color: '#6B9080' },
  { name: 'Family', score: 5, color: '#6B9080' },
  { name: 'Social', score: 5, color: '#6B9080' },
  { name: 'Growth', score: 5, color: '#6B9080' },
  { name: 'Fun', score: 5, color: '#6B9080' },
  { name: 'Environment', score: 5, color: '#6B9080' },
];

const WheelOfLife: React.FC<WheelOfLifeProps> = ({ language }) => {
  const t = translations[language].wheel;
  const [data, setData] = useState<WheelCategory[]>(INITIAL_DATA);
  const [insight, setInsight] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  // Helper to get translated name
  const getDisplayName = (name: string) => t.categories[name] || name;

  // Prepare data for Chart with translated names
  const chartData = data.map(d => ({ ...d, displayName: getDisplayName(d.name) }));

  const handleScoreChange = (index: number, newScore: number) => {
    const newData = [...data];
    newData[index].score = newScore;
    setData(newData);
  };

  const getAnalysis = async () => {
    setIsLoading(true);
    const lowest = data.reduce((prev, curr) => prev.score < curr.score ? prev : curr);
    const lowestName = getDisplayName(lowest.name);

    const prompt = `
      The user has completed a Wheel of Life assessment. 
      Their scores are: ${data.map(d => `${d.name} (${getDisplayName(d.name)}): ${d.score}/10`).join(', ')}.
      The lowest area is ${lowestName} with a score of ${lowest.score}.
      
      Provide a brief, empathetic reflection (max 2 sentences) and ask ONE powerful coaching question specifically about improving ${lowestName}.
    `;
    
    const response = await generateInsight(prompt, language);
    setInsight(response);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-paper rounded-xl shadow-sm border border-stone-200 overflow-y-auto">
      <div className="p-6 border-b border-stone-100">
        <h2 className="font-serif text-2xl text-deepBlue-900 mb-2">{t.title}</h2>
        <p className="text-stone-500 text-sm">{t.subtitle}</p>
      </div>

      <div className="flex-1 p-6 flex flex-col md:flex-row gap-8">
        {/* Chart Area */}
        <div className="w-full md:w-1/2 h-64 md:h-auto min-h-[300px] relative">
           <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
              <PolarGrid stroke="#E3EBE5" />
              <PolarAngleAxis dataKey="displayName" tick={{ fill: '#4A665A', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
              <Radar
                name="Life Balance"
                dataKey="score"
                stroke="#6B9080"
                strokeWidth={2}
                fill="#C5D6C9"
                fillOpacity={0.6}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Controls Area */}
        <div className="w-full md:w-1/2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.map((item, index) => (
              <div key={item.name} className="bg-white p-3 rounded-lg border border-stone-100">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-deepBlue-800">{getDisplayName(item.name)}</label>
                  <span className="text-xs font-bold text-sage-700 bg-sage-50 px-2 py-1 rounded">{item.score}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={item.score}
                  onChange={(e) => handleScoreChange(index, parseInt(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-sage-500"
                />
              </div>
            ))}
          </div>

          <button
            onClick={getAnalysis}
            disabled={isLoading}
            className="w-full mt-4 py-3 bg-deepBlue-800 text-white rounded-lg hover:bg-deepBlue-900 transition-colors flex items-center justify-center gap-2 shadow-md"
          >
            {isLoading ? (
              <span className="animate-pulse">{t.reflecting}</span>
            ) : (
              <>
                <Sparkles size={18} />
                <span>{t.reflectBtn}</span>
              </>
            )}
          </button>

          {insight && (
            <div className="mt-6 bg-sage-50 border border-sage-100 p-4 rounded-xl animate-fade-in">
              <h4 className="font-serif text-sage-700 font-bold mb-2 flex items-center gap-2">
                <Sparkles size={16} /> {t.insightTitle}
              </h4>
              <p className="text-deepBlue-900 text-sm leading-relaxed italic">
                "{insight}"
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WheelOfLife;
