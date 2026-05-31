'use client';

import { useState, useEffect } from 'react';
import { Gender } from '@/types/game';
import { Avatar } from './Avatar';
import { ConfettiEffect, HeartbreakEffect } from './Animations';
import { Share2, RotateCcw, ArrowRight } from 'lucide-react';

interface GameEndProps {
  isWin: boolean;
  gender: Gender;
  finalMessage: string;
  audioUrl?: string;
  onRestart: () => void;
  onShare: () => void;
}

export function GameEnd({ isWin, gender, finalMessage, audioUrl, onRestart, onShare }: GameEndProps) {
  const [showContent, setShowContent] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 500);
    return () => clearTimeout(timer);
  }, []);
  
  return (
    <div className="min-h-[calc(100vh-3.5rem)] sm:min-h-[calc(100vh-4rem)] bg-paper flex flex-col items-center justify-center p-6">
      {/* 动画效果 */}
      {isWin ? <ConfettiEffect /> : <HeartbreakEffect />}
      
      {/* 内容 */}
      <div className={`text-center transition-all duration-500 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        {/* 结果标题 */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className={`w-3 h-3 rounded-full ${isWin ? 'bg-[#28C840]' : 'bg-ink-4'}`} />
            <span className="text-xs font-mono text-ink-4 tracking-wider">
              {isWin ? 'SUCCESS' : 'GAME OVER'}
            </span>
          </div>
          <h1 className={`text-2xl sm:text-3xl font-serif ${isWin ? 'text-ink' : 'text-ink-2'}`}>
            {isWin ? '哄好了！' : '没能哄好...'}
          </h1>
        </div>
        
        {/* 对方的最后消息 */}
        <div className="max-w-sm mx-auto mb-8">
          <div className="flex items-start gap-3 justify-center">
            <Avatar role="partner" gender={gender} size={36} />
            <div className="bg-white border border-border px-4 py-3 max-w-[85%]">
              <p className="text-ink-2 text-sm text-left whitespace-pre-wrap font-sans">{finalMessage}</p>
            </div>
          </div>
          
          {/* 语音播放 */}
          {audioUrl && (
            <div className="mt-4">
              <audio controls src={audioUrl} className="w-full max-w-xs mx-auto h-8" />
            </div>
          )}
        </div>
        
        {/* 操作按钮 */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={onRestart}
            className="px-5 py-2.5 bg-white border border-border hover:bg-paper-2 transition-all flex items-center justify-center gap-2 text-ink-2 text-sm font-sans"
          >
            <RotateCcw className="w-4 h-4" />
            <span>再来一次</span>
          </button>
          
          <button
            onClick={onShare}
            className="px-5 py-2.5 bg-ink text-paper hover:bg-ink-2 transition-all flex items-center justify-center gap-2 text-sm font-sans"
          >
            <span>分享给朋友</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
