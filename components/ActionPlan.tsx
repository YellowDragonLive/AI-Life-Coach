import React, { useState } from 'react';
import { Goal, Language } from '../types';
import { Plus, Trash2, Calendar, CheckSquare, Square, X } from 'lucide-react';
import { translations } from '../translations';

interface ActionPlanProps {
  language: Language;
}

const ActionPlan: React.FC<ActionPlanProps> = ({ language }) => {
  const t = translations[language].action;
  
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newGoal, setNewGoal] = useState<Partial<Goal>>({});

  const handleAddGoal = () => {
    if (!newGoal.title) return;
    
    const goal: Goal = {
      id: Date.now().toString(),
      title: newGoal.title,
      motivation: newGoal.motivation || '',
      deadline: newGoal.deadline || '',
      completed: false,
    };
    
    setGoals([...goals, goal]);
    setIsAdding(false);
    setNewGoal({});
  };

  const toggleComplete = (id: string) => {
    setGoals(goals.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  const deleteGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  return (
    <div className="flex flex-col h-full bg-paper rounded-xl shadow-sm border border-stone-200">
      <div className="p-6 border-b border-stone-100 flex justify-between items-center">
        <div>
           <h2 className="font-serif text-2xl text-deepBlue-900 mb-1">{t.title}</h2>
           <p className="text-stone-500 text-sm">{t.subtitle}</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-sage-500 text-white p-2 md:px-4 md:py-2 rounded-lg hover:bg-sage-700 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus size={20} />
          <span className="hidden md:inline">{t.newGoal}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {isAdding && (
          <div className="bg-white p-4 rounded-xl border-2 border-sage-100 shadow-md animate-fade-in space-y-3">
            <input
              type="text"
              placeholder={t.placeholderTitle}
              className="w-full text-lg font-medium border-b border-stone-200 pb-2 focus:outline-none focus:border-sage-500 bg-transparent"
              value={newGoal.title || ''}
              onChange={e => setNewGoal({ ...newGoal, title: e.target.value })}
            />
            <textarea
              placeholder={t.placeholderMotivation}
              className="w-full text-sm text-stone-600 border border-stone-100 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-sage-200 resize-none"
              rows={2}
              value={newGoal.motivation || ''}
              onChange={e => setNewGoal({ ...newGoal, motivation: e.target.value })}
            />
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2 bg-stone-50 px-3 py-1.5 rounded-lg">
                 <Calendar size={16} className="text-stone-400" />
                 <input 
                   type="date" 
                   className="bg-transparent text-sm text-stone-600 focus:outline-none"
                   value={newGoal.deadline || ''}
                   onChange={e => setNewGoal({ ...newGoal, deadline: e.target.value })}
                 />
               </div>
               <div className="flex-1 flex justify-end gap-2">
                 <button onClick={() => setIsAdding(false)} className="p-2 text-stone-400 hover:text-stone-600">
                   <X size={20} />
                 </button>
                 <button onClick={handleAddGoal} className="px-4 py-1.5 bg-deepBlue-800 text-white text-sm rounded-lg hover:bg-deepBlue-900">
                   {t.save}
                 </button>
               </div>
            </div>
          </div>
        )}

        {goals.length === 0 && !isAdding && (
          <div className="text-center py-12 opacity-50">
            <CheckSquare size={48} className="mx-auto text-stone-300 mb-4" />
            <p className="text-stone-500">{t.noGoals}</p>
          </div>
        )}

        {goals.map((goal) => (
          <div key={goal.id} className={`bg-white p-4 rounded-xl border transition-all group ${goal.completed ? 'border-sage-200 bg-sage-50/30' : 'border-stone-100 hover:border-sage-200'}`}>
            <div className="flex items-start gap-4">
              <button 
                onClick={() => toggleComplete(goal.id)}
                className={`mt-1 transition-colors ${goal.completed ? 'text-sage-600' : 'text-stone-300 hover:text-sage-500'}`}
              >
                {goal.completed ? <CheckSquare size={24} /> : <Square size={24} />}
              </button>
              
              <div className="flex-1">
                <h3 className={`font-serif text-lg ${goal.completed ? 'text-stone-400 line-through' : 'text-deepBlue-900'}`}>
                  {goal.title}
                </h3>
                {goal.motivation && (
                  <p className="text-sm text-stone-500 mt-1 italic">"{goal.motivation}"</p>
                )}
                <div className="flex items-center gap-4 mt-3">
                   {goal.deadline && (
                     <span className={`text-xs px-2 py-0.5 rounded flex items-center gap-1 ${goal.completed ? 'bg-stone-100 text-stone-400' : 'bg-red-50 text-red-700'}`}>
                       <Calendar size={12} /> {t.due}: {goal.deadline}
                     </span>
                   )}
                </div>
              </div>

              <button 
                onClick={() => deleteGoal(goal.id)} 
                className="text-stone-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActionPlan;
