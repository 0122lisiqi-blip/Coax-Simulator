'use client';

import { useState, useRef, useEffect } from 'react';
import { Message as MessageType, Gender, Option } from '@/types/game';
import { Avatar } from './Avatar';
import { ChevronDown, ChevronUp, Volume2, VolumeX } from 'lucide-react';

interface ChatMessageProps {
  message: MessageType;
  gender: Gender;
  audioFinished?: boolean; // 音频是否播放完成
  onOptionSelect?: (option: Option) => void;
  onPlayAudio?: () => void;
}

export function ChatMessage({ message, gender, audioFinished = false, onOptionSelect, onPlayAudio }: ChatMessageProps) {
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const messageRef = useRef<HTMLDivElement>(null);
  
  // 消息出现动画
  useEffect(() => {
    if (messageRef.current) {
      messageRef.current.classList.add('animate-fade-in');
    }
  }, []);
  
  // AI语音播放完成后显示选项
  useEffect(() => {
    const isPartner = message.role === 'partner';
    // 当音频播放完成，或者消息没有音频时，显示选项
    if (isPartner && message.options && !message.selectedOption) {
      // 如果没有音频URL，或者音频已播放完成，立即显示选项
      if (!message.audioUrl || audioFinished) {
        setShowOptions(true);
      }
    }
  }, [message.role, message.options, message.selectedOption, message.audioUrl, audioFinished]);
  
  // 当音频播放完成时，立即显示选项
  useEffect(() => {
    if (audioFinished && message.role === 'partner' && message.options && !message.selectedOption) {
      setShowOptions(true);
    }
  }, [audioFinished, message.role, message.options, message.selectedOption]);
  
  const isPartner = message.role === 'partner';
  
  return (
    <div 
      ref={messageRef}
      className={`flex gap-3 ${isPartner ? 'justify-start' : 'justify-end'}`}
    >
      {/* 对方头像 */}
      {isPartner && (
        <div className="flex-shrink-0 mt-1">
          <Avatar role="partner" gender={gender} size={32} />
        </div>
      )}
      
      {/* 消息内容 */}
      <div className={`max-w-[75%] space-y-2 ${isPartner ? '' : 'flex flex-col items-end'}`}>
        {/* 对方消息气泡 */}
        {isPartner && (
          <div className="relative">
            <div className="bg-[#95EC69] px-4 py-2.5 text-ink-2">
              <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap font-sans">{message.content}</p>
            </div>
            
            {/* 语音播放按钮 */}
            {message.audioUrl && (
              <button
                onClick={onPlayAudio}
                className={`absolute -right-2 -bottom-2 w-7 h-7 rounded-full bg-white border border-border flex items-center justify-center transition-all ${
                  message.isPlaying ? 'animate-pulse' : 'hover:bg-paper-2'
                }`}
              >
                {message.isPlaying ? (
                  <VolumeX className="w-3.5 h-3.5 text-ink-3" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-ink-3" />
                )}
              </button>
            )}
          </div>
        )}
        
        {/* 选项列表 - AI说完后延迟显示 */}
        {isPartner && showOptions && message.options && !message.selectedOption && (
          <div className="grid grid-cols-1 gap-2 mt-3">
            {message.options.map((option, index) => (
              <button
                key={option.id}
                onClick={() => onOptionSelect?.(option)}
                className="w-full text-left px-4 py-3 bg-white border border-border hover:bg-paper-2 transition-all duration-200"
              >
                <span className="text-sm sm:text-[15px] text-ink-2 whitespace-pre-wrap font-sans">{option.text}</span>
              </button>
            ))}
          </div>
        )}
        
        {/* 用户选择的回复 */}
        {!isPartner && message.selectedOption && (
          <div className="space-y-1">
            <div className="bg-white border border-border px-4 py-2.5 text-ink-2">
              <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap font-sans">{message.selectedOption.text}</p>
            </div>
            
            {/* 解析展开/收起 */}
            <button
              onClick={() => setShowAnalysis(!showAnalysis)}
              className="flex items-center gap-1 text-xs text-ink-4 hover:text-ink-3 transition-colors font-sans"
            >
              {showAnalysis ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              <span>{showAnalysis ? '收起解析' : '查看解析'}</span>
            </button>
            
            {showAnalysis && (
              <div className={`text-xs p-2.5 border ${
                message.selectedOption.isGood 
                  ? 'bg-paper-2 border-[#28C840]/20 text-ink-2' 
                  : 'bg-paper-2 border-red-200 text-ink-2'
              }`}>
                <p className="font-sans">{message.selectedOption.analysis}</p>
              </div>
            )}
          </div>
        )}
        
        {/* 游戏结束消息 */}
        {!isPartner && !message.selectedOption && (
          <div className="bg-white border border-border px-4 py-2.5 text-ink-2">
            <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap font-sans">{message.content}</p>
          </div>
        )}
      </div>
      
      {/* 用户头像 */}
      {!isPartner && (
        <div className="flex-shrink-0 mt-1">
          <Avatar role="user" gender={gender} size={32} />
        </div>
      )}
    </div>
  );
}
