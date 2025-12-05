import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, RefreshCcw } from 'lucide-react';
import { Message, Language } from '../types';
import { sendMessageToAI } from '../services/geminiService';
import { translations } from '../translations';

interface ChatInterfaceProps {
  language: Language;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ language }) => {
  const t = translations[language].chat;
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: t.welcome,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initializedRole = useRef<Language>(language);

  // Reset welcome message if language changes and it's the only message
  useEffect(() => {
    if (messages.length === 1 && messages[0].id === 'welcome' && initializedRole.current !== language) {
        setMessages([{
            id: 'welcome',
            role: 'model',
            text: t.welcome,
            timestamp: new Date(),
        }]);
        initializedRole.current = language;
    }
  }, [language, messages, t.welcome]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isThinking) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsThinking(true);

    try {
      const responseText = await sendMessageToAI(userMsg.text, language);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleReset = () => {
    setMessages([{
        id: 'welcome',
        role: 'model',
        text: t.welcome,
        timestamp: new Date(),
    }]);
  };

  return (
    <div className="flex flex-col h-full bg-paper rounded-xl shadow-sm border border-stone-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-stone-100 bg-white/50 backdrop-blur-sm flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-sage-100 flex items-center justify-center text-sage-700">
            <Sparkles size={16} />
          </div>
          <div>
            <h2 className="font-serif text-deepBlue-900 font-medium">{t.title}</h2>
            <p className="text-xs text-stone-500">{t.subtitle}</p>
          </div>
        </div>
        <button 
          onClick={handleReset}
          className="p-2 text-stone-400 hover:text-sage-700 transition-colors"
          title={t.reset}
        >
          <RefreshCcw size={18} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 text-sm md:text-base leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-deepBlue-800 text-white rounded-br-none'
                  : 'bg-white border border-stone-100 text-deepBlue-900 shadow-sm rounded-bl-none'
              }`}
            >
              {msg.text}
              <div className={`text-[10px] mt-2 opacity-50 ${msg.role === 'user' ? 'text-stone-300' : 'text-stone-400'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white border border-stone-100 rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-2">
              <span className="w-2 h-2 bg-sage-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 bg-sage-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 bg-sage-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              <span className="text-xs text-sage-700 ml-2 font-medium">{t.listening}</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-stone-100">
        <div className="flex items-end gap-2 relative">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t.placeholder}
            className="w-full bg-stone-50 text-deepBlue-900 placeholder-stone-400 rounded-2xl py-3 px-4 pr-12 resize-none focus:outline-none focus:ring-2 focus:ring-sage-200 transition-all text-sm md:text-base min-h-[50px] max-h-[120px]"
            rows={1}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isThinking}
            className="absolute right-2 bottom-2 p-2 bg-deepBlue-800 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-deepBlue-900 transition-colors shadow-md"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-center text-[10px] text-stone-400 mt-2">
          {t.disclaimer}
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
