import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Language } from "../types";

const SYSTEM_INSTRUCTION = `
You are "Mirror", an expert ICF-certified Life Coach and Executive Coach. 
Your goal is to help the user find their own answers using the GROW model (Goal, Reality, Options, Will).

CORE RULES:
1. NEVER give direct advice or tell the user what to do (unless explicitly asked for a brainstorming session).
2. Ask one Powerful Question at a time. Do not overwhelm the user.
3. Be empathetic, curious, and non-judgmental.
4. Reflect back what the user says to ensure understanding (Mirroring).
5. Keep responses concise (under 100 words) and conversational.
6. If the user is in distress, suggest professional help, but remain supportive.
7. LANGUAGE: Respond in the language requested by the user context. Default to Chinese (zh) if not specified or if the user speaks Chinese.

GROW MODEL STAGES:
- Goal: "What do you want to achieve?" "What would a good outcome look like?"
- Reality: "What is happening now?" "What have you tried?"
- Options: "What could you do?" "What else?"
- Will: "What will you do?" "When will you do it?"

TONE:
Calm, professional, warm, supportive.
`;

let ai: GoogleGenAI | null = null;
let chatSession: Chat | null = null;

export const initializeAI = () => {
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
};

export const getChatSession = (): Chat => {
  if (!ai) initializeAI();
  
  if (!chatSession && ai) {
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7, // Balance creativity and focus
      },
    });
  }
  
  if (!chatSession) {
      throw new Error("Failed to initialize chat session");
  }

  return chatSession;
};

export const sendMessageToAI = async (message: string, language: Language = 'zh'): Promise<string> => {
  const session = getChatSession();
  try {
    // Append a hidden instruction to guide the language model if needed
    const langInstruction = language === 'zh' 
      ? '(请用中文回答)' 
      : '(Please respond in English)';
    
    const result: GenerateContentResponse = await session.sendMessage({ message: message + "\n\n" + langInstruction });
    return result.text || (language === 'zh' ? "我在听，但我无法生成回复。请再说一遍好吗？" : "I'm listening, but I couldn't generate a response. Could you say that again?");
  } catch (error) {
    console.error("AI Error:", error);
    return language === 'zh' 
      ? "连接似乎有问题。让我们深呼吸，稍后再试。"
      : "I'm having trouble connecting right now. Let's take a deep breath and try again in a moment.";
  }
};

export const generateInsight = async (prompt: string, language: Language = 'zh'): Promise<string> => {
    if (!ai) initializeAI();
    if (!ai) return "Service unavailable.";

    try {
        const langInstruction = language === 'zh' 
          ? 'Output MUST be in Chinese (Simplifed).' 
          : 'Output MUST be in English.';

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `${prompt}\n\nIMPORTANT: ${langInstruction}`,
            config: {
                systemInstruction: "You are a thoughtful analyzer. Provide brief, deep insights based on the data provided.",
            }
        });
        return response.text || "";
    } catch (e) {
        console.error(e);
        return language === 'zh' ? "无法生成洞察。" : "Unable to generate insight.";
    }
}
