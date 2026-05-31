'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { useGame } from '@/contexts/GameContext';
import { ScoreProgress } from './ScoreProgress';
import { ChatMessage } from './ChatMessage';
import { LoadingDots } from './Animations';
import { Message, Option } from '@/types/game';
import { useSoundEffect } from '@/lib/soundEffect';

interface GamePlayProps {
  onStartGame: () => Promise<void>;
  onSelectOption: (option: Option) => Promise<void>;
}

export function GamePlay({ onStartGame, onSelectOption }: GamePlayProps) {
  const { state } = useGame();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [previousScore, setPreviousScore] = useState(state.currentScore);
  const [scoreChange, setScoreChange] = useState<number | null>(null); // 当前显示的分数变化
  const hasStartedRef = useRef(false); // 防止重复调用
  
  // 音效播放
  const { playSound } = useSoundEffect();
  
  // 音频播放管理
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const playedMessagesRef = useRef<Set<string>>(new Set()); // 已自动播放过的消息
  const [audioFinishedMessages, setAudioFinishedMessages] = useState<Set<string>>(new Set()); // 音频播放完成的消息
  
  // 停止当前音频
  const stopCurrentAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingMessageId(null);
  }, []);
  
  // 播放音频
  const playAudio = useCallback((messageId: string, audioUrl: string) => {
    // 先停止当前播放的音频
    stopCurrentAudio();
    
    const audio = new Audio(audioUrl);
    audioRef.current = audio;
    setPlayingMessageId(messageId);
    
    audio.onended = () => {
      setPlayingMessageId(null);
      audioRef.current = null;
      // 标记该消息的音频已播放完成
      setAudioFinishedMessages(prev => new Set(prev).add(messageId));
    };
    
    audio.onerror = () => {
      setPlayingMessageId(null);
      audioRef.current = null;
    };
    
    audio.play().catch(() => {
      setPlayingMessageId(null);
    });
  }, [stopCurrentAudio]);
  
  // 滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages, state.isLoading]);
  
  // 记录分数变化并播放音效
  useEffect(() => {
    if (state.currentScore !== previousScore) {
      const change = state.currentScore - previousScore;
      setScoreChange(change);
      
      // 播放音效
      playSound(change > 0 ? 'score_up' : 'score_down');
      
      // 清除分数变化显示
      const timer = setTimeout(() => {
        setScoreChange(null);
      }, 1500);
      
      setPreviousScore(state.currentScore);
      return () => clearTimeout(timer);
    }
  }, [state.currentScore, previousScore, playSound]);
  
  // 自动播放新生成的音频
  useEffect(() => {
    // 找到最新的partner消息
    const partnerMessages = state.messages.filter(m => m.role === 'partner');
    const latestMessage = partnerMessages[partnerMessages.length - 1];
    
    if (latestMessage?.audioUrl && !playedMessagesRef.current.has(latestMessage.id)) {
      playedMessagesRef.current.add(latestMessage.id);
      playAudio(latestMessage.id, latestMessage.audioUrl);
    }
  }, [state.messages, playAudio]);
  
  // 组件卸载时停止音频
  useEffect(() => {
    return () => {
      stopCurrentAudio();
    };
  }, [stopCurrentAudio]);
  
  // 开始游戏 - 只在首次挂载时调用一次
  useEffect(() => {
    if (!hasStartedRef.current && state.messages.length === 0 && !state.isLoading) {
      hasStartedRef.current = true;
      onStartGame();
    }
  }, [state.messages.length, state.isLoading, onStartGame]);
  
  // 获取当前消息是否正在播放
  const getMessageIsPlaying = (messageId: string) => {
    return playingMessageId === messageId;
  };
  
  // 获取当前消息的音频是否已播放完成
  const getMessageAudioFinished = (messageId: string) => {
    return audioFinishedMessages.has(messageId);
  };
  
  return (
    <div className="min-h-screen bg-white">
      {/* 顶部固定区域 - 与导航栏衔接 */}
      <div className="fixed top-14 left-0 right-0 z-40 bg-white border-b border-border px-4 py-3">
        <ScoreProgress 
          currentScore={state.currentScore}
          currentRound={state.currentRound}
          maxRounds={state.maxRounds}
          previousScore={previousScore}
        />
      </div>
      
      {/* 消息列表区域 - 顶部留出导航栏+进度条的空间 */}
      <div className="pt-[7.5rem] pb-4 px-4 space-y-4 min-h-screen overflow-y-auto">
        {state.messages.map((message) => (
          <ChatMessage
            key={message.id}
            message={{ ...message, isPlaying: getMessageIsPlaying(message.id) }}
            gender={state.gender!}
            audioFinished={getMessageAudioFinished(message.id)}
            onOptionSelect={(option) => onSelectOption(option)}
            onPlayAudio={() => {
              if (message.audioUrl) {
                playAudio(message.id, message.audioUrl);
              }
            }}
          />
        ))}
        
        {/* 加载状态 */}
        {state.isLoading && (
          <div className="flex items-center gap-3 justify-start animate-fade-in">
            <div className="w-8 h-8 rounded-full bg-paper-2 flex items-center justify-center">
              <div className="w-5 h-5 rounded-full bg-ink-4/30" />
            </div>
            <div className="bg-white border border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <LoadingDots />
                <span className="text-sm text-ink-3 font-sans">{state.loadingText || '思考中...'}</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
