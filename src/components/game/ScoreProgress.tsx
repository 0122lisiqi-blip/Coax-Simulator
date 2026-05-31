'use client';

import { useMemo, useState, useEffect, useRef } from 'react';
import { WIN_SCORE, LOSE_SCORE, getMoodLevel, getMoodDescription } from '@/types/game';
import { Heart, HeartCrack, TrendingUp, TrendingDown } from 'lucide-react';

interface ScoreProgressProps {
  currentScore: number;
  currentRound: number;
  maxRounds: number;
  previousScore?: number;
}

export function ScoreProgress({ currentScore, currentRound, maxRounds, previousScore }: ScoreProgressProps) {
  const [showChange, setShowChange] = useState(false);
  const [changeValue, setChangeValue] = useState(0);
  const [animatingScore, setAnimatingScore] = useState(currentScore);
  const [showParticles, setShowParticles] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  
  // 预生成粒子位置（避免在渲染时调用Math.random）
  const particlePositions = useMemo(() => 
    Array.from({ length: 8 }).map(() => ({
      left: Math.random() * 100,
      top: Math.random() * 100
    }))
  , []);
  
  // 计算进度条百分比（-50 到 100 的范围映射到 0-100%）
  const progressPercent = useMemo(() => {
    const range = WIN_SCORE - LOSE_SCORE; // 130
    const normalized = currentScore - LOSE_SCORE; // 从最低点开始
    return Math.min(100, Math.max(0, (normalized / range) * 100));
  }, [currentScore]);
  
  // 计算颜色（使用Ink色阶）
  const progressColor = useMemo(() => {
    if (currentScore >= WIN_SCORE) return '#28C840'; // Live绿色
    if (currentScore >= 60) return '#3D3D3D'; // Ink-2
    if (currentScore >= 30) return '#7A7A7A'; // Ink-3
    if (currentScore >= 0) return '#A8A8A8'; // Ink-4
    return '#DC2626'; // 红色
  }, [currentScore]);
  
  const moodLevel = getMoodLevel(currentScore);
  const moodDescription = getMoodDescription(moodLevel);
  
  // 检测分数变化并触发动画
  useEffect(() => {
    if (previousScore !== undefined && previousScore !== currentScore) {
      const change = currentScore - previousScore;
      setChangeValue(change);
      setShowChange(true);
      setShowParticles(true);
      
      // 分数动画
      const startScore = previousScore;
      const endScore = currentScore;
      const duration = 500;
      const startTime = Date.now();
      
      const animateScore = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        setAnimatingScore(Math.round(startScore + (endScore - startScore) * easeProgress));
        
        if (progress < 1) {
          requestAnimationFrame(animateScore);
        }
      };
      
      requestAnimationFrame(animateScore);
      
      const timer = setTimeout(() => {
        setShowChange(false);
        setShowParticles(false);
      }, 2000);
      
      return () => clearTimeout(timer);
    } else {
      setAnimatingScore(currentScore);
    }
  }, [currentScore, previousScore]);
  
  const isPositive = changeValue > 0;
  
  return (
    <div className="w-full bg-white border-b border-border px-4 py-3 relative overflow-hidden">
      {/* 粒子效果 */}
      {showParticles && (
        <div className="absolute inset-0 pointer-events-none z-10">
          {particlePositions.map((pos, i) => (
            <div
              key={i}
              className={`absolute ${isPositive ? 'text-ink' : 'text-red-500'}`}
              style={{
                left: `${pos.left}%`,
                top: `${pos.top}%`,
                animation: `particleFade 1s ease-out ${i * 50}ms forwards`
              }}
            >
              {isPositive ? (
                <Heart className="w-2.5 h-2.5" fill="currentColor" />
              ) : (
                <HeartCrack className="w-2.5 h-2.5" />
              )}
            </div>
          ))}
        </div>
      )}
      
      {/* 顶部信息 */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-xs font-sans text-ink-3">好感度</span>
          <div className="relative flex items-center gap-1.5">
            <span 
              className="text-base font-mono font-medium transition-all duration-300"
              style={{ color: progressColor }}
            >
              {animatingScore}
            </span>
            {showChange && (
              <div 
                className={`flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-medium ${
                  isPositive 
                    ? 'text-[#28C840] animate-score-up' 
                    : 'text-red-500 animate-score-down'
                }`}
              >
                {isPositive ? (
                  <>
                    <TrendingUp className="w-2.5 h-2.5" />
                    <span>+{changeValue}</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-2.5 h-2.5" />
                    <span>{changeValue}</span>
                  </>
                )}
              </div>
            )}
          </div>
          <span className="text-[10px] font-mono text-ink-4">/ 100</span>
        </div>
        <div className="text-xs font-mono text-ink-3">
          第 {currentRound} 轮 / 共 {maxRounds} 轮
        </div>
      </div>
      
      {/* 进度条 */}
      <div ref={progressRef} className="relative h-1.5 bg-paper-2 mt-2 overflow-hidden">
        {/* 进度 */}
        <div 
          className={`absolute top-0 left-0 h-full transition-all duration-500 ease-out ${
            showChange ? (isPositive ? '' : 'animate-shake') : ''
          }`}
          style={{ 
            width: `${progressPercent}%`,
            background: isPositive && showChange
              ? `linear-gradient(90deg, #28C840, #3D3D3D)`
              : !isPositive && showChange
                ? `linear-gradient(90deg, #DC2626, #A8A8A8)`
                : progressColor,
          }}
        />
        
        {/* 胜利线标记 */}
        <div 
          className="absolute top-0 h-full w-px bg-[#28C840]"
          style={{ left: `${((WIN_SCORE - LOSE_SCORE) / (WIN_SCORE - LOSE_SCORE)) * 100}%` }}
        />
      </div>
      
      {/* 情绪状态 */}
      <div className="flex justify-between items-center mt-1.5">
        <span className="text-[10px] font-sans text-ink-4">
          情绪：{moodDescription}
        </span>
        <span className="text-[10px] font-mono text-ink-4">
          目标 {WIN_SCORE}分
        </span>
      </div>
    </div>
  );
}
