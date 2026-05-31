'use client';

import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import {
  GameState,
  Gender,
  VoiceType,
  Scenario,
  Message,
  Option,
  INITIAL_SCORE,
  MAX_ROUNDS,
  WIN_SCORE,
  LOSE_SCORE
} from '@/types/game';

// 初始状态
const initialState: GameState = {
  gender: null,
  voiceType: null,
  scenario: null,
  messages: [],
  currentScore: INITIAL_SCORE,
  currentRound: 0,
  maxRounds: MAX_ROUNDS,
  isLoading: false,
  loadingText: '',
  gameOver: false,
  isWin: false
};

// Action类型
type GameAction =
  | { type: 'SET_GENDER'; payload: Gender }
  | { type: 'SET_VOICE_TYPE'; payload: VoiceType }
  | { type: 'SET_SCENARIO'; payload: Scenario }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'SELECT_OPTION'; payload: { messageId: string; option: Option } }
  | { type: 'UPDATE_SCORE'; payload: number }
  | { type: 'SET_LOADING'; payload: { isLoading: boolean; text?: string } }
  | { type: 'SET_AUDIO_URL'; payload: { messageId: string; audioUrl: string } }
  | { type: 'SET_PLAYING'; payload: { messageId: string; isPlaying: boolean } }
  | { type: 'END_GAME'; payload: { isWin: boolean } }
  | { type: 'RESET_GAME' };

// Reducer
function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_GENDER':
      return { ...state, gender: action.payload };
    
    case 'SET_VOICE_TYPE':
      return { ...state, voiceType: action.payload };
    
    case 'SET_SCENARIO':
      return { ...state, scenario: action.payload };
    
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };
    
    case 'SELECT_OPTION':
      return {
        ...state,
        messages: state.messages.map(msg =>
          msg.id === action.payload.messageId
            ? { ...msg, selectedOption: action.payload.option }
            : msg
        )
      };
    
    case 'UPDATE_SCORE':
      return {
        ...state,
        currentScore: action.payload,
        currentRound: state.currentRound + 1
      };
    
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload.isLoading,
        loadingText: action.payload.text || ''
      };
    
    case 'SET_AUDIO_URL':
      return {
        ...state,
        messages: state.messages.map(msg =>
          msg.id === action.payload.messageId
            ? { ...msg, audioUrl: action.payload.audioUrl }
            : msg
        )
      };
    
    case 'SET_PLAYING':
      return {
        ...state,
        messages: state.messages.map(msg =>
          msg.id === action.payload.messageId
            ? { ...msg, isPlaying: action.payload.isPlaying }
            : msg
        )
      };
    
    case 'END_GAME':
      return {
        ...state,
        gameOver: true,
        isWin: action.payload.isWin
      };
    
    case 'RESET_GAME':
      return initialState;
    
    default:
      return state;
  }
}

// Context类型
interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  // 便捷方法
  setGender: (gender: Gender) => void;
  setVoiceType: (voiceType: VoiceType) => void;
  setScenario: (scenario: Scenario) => void;
  addMessage: (message: Message) => void;
  selectOption: (messageId: string, option: Option) => void;
  updateScore: (scoreChange: number) => void;
  setLoading: (isLoading: boolean, text?: string) => void;
  setAudioUrl: (messageId: string, audioUrl: string) => void;
  setPlaying: (messageId: string, isPlaying: boolean) => void;
  checkGameEnd: () => boolean;
  resetGame: () => void;
}

// 创建Context
const GameContext = createContext<GameContextType | undefined>(undefined);

// Provider组件
export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const setGender = useCallback((gender: Gender) => {
    dispatch({ type: 'SET_GENDER', payload: gender });
  }, []);

  const setVoiceType = useCallback((voiceType: VoiceType) => {
    dispatch({ type: 'SET_VOICE_TYPE', payload: voiceType });
  }, []);

  const setScenario = useCallback((scenario: Scenario) => {
    dispatch({ type: 'SET_SCENARIO', payload: scenario });
  }, []);

  const addMessage = useCallback((message: Message) => {
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  }, []);

  const selectOption = useCallback((messageId: string, option: Option) => {
    dispatch({ type: 'SELECT_OPTION', payload: { messageId, option } });
  }, []);

  const updateScore = useCallback((scoreChange: number) => {
    const newScore = state.currentScore + scoreChange;
    dispatch({ type: 'UPDATE_SCORE', payload: newScore });
  }, [state.currentScore]);

  const setLoading = useCallback((isLoading: boolean, text?: string) => {
    dispatch({ type: 'SET_LOADING', payload: { isLoading, text } });
  }, []);

  const setAudioUrl = useCallback((messageId: string, audioUrl: string) => {
    dispatch({ type: 'SET_AUDIO_URL', payload: { messageId, audioUrl } });
  }, []);

  const setPlaying = useCallback((messageId: string, isPlaying: boolean) => {
    dispatch({ type: 'SET_PLAYING', payload: { messageId, isPlaying } });
  }, []);

  const checkGameEnd = useCallback(() => {
    const newRound = state.currentRound + 1;
    const score = state.currentScore;
    
    // 检查胜利条件
    if (score >= WIN_SCORE) {
      dispatch({ type: 'END_GAME', payload: { isWin: true } });
      return true;
    }
    
    // 检查失败条件
    if (score <= LOSE_SCORE || newRound >= MAX_ROUNDS) {
      dispatch({ type: 'END_GAME', payload: { isWin: false } });
      return true;
    }
    
    return false;
  }, [state.currentRound, state.currentScore]);

  const resetGame = useCallback(() => {
    dispatch({ type: 'RESET_GAME' });
  }, []);

  const value: GameContextType = {
    state,
    dispatch,
    setGender,
    setVoiceType,
    setScenario,
    addMessage,
    selectOption,
    updateScore,
    setLoading,
    setAudioUrl,
    setPlaying,
    checkGameEnd,
    resetGame
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

// Hook
export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
