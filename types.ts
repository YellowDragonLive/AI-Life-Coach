export enum ViewState {
  CHAT = 'CHAT',
  WHEEL = 'WHEEL',
  GUIDED = 'GUIDED',
  ACTION = 'ACTION',
  TOOLBOX = 'TOOLBOX',
}

export type Language = 'zh' | 'en';

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isTyping?: boolean;
}

export interface WheelCategory {
  name: string; // Used as key
  score: number; // 1-10
  color: string;
}

export interface Goal {
  id: string;
  title: string;
  motivation: string; // "Why this matters"
  deadline: string;
  completed: boolean;
  reflection?: string; // Daily check-in
}

export interface GuidedScenario {
  id: string;
  icon: string;
  // Title, description, initialPrompt are now handled via translations based on ID
}
