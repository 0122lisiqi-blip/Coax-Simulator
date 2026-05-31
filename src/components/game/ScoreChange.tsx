'use client';

import { useEffect, useState } from 'react';
import { Heart, HeartCrack, Sparkles } from 'lucide-react';

interface ScoreChangeProps {
  change: number; // 分数变化值
  onComplete?: () => void;
}

export function ScoreChange({ change, onComplete }: ScoreChangeProps) {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; delay: number }[]>([]);
  const isPositive = change > 0;
  
  useEffect(() => {
    // 生成粒子
    const newParticles = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 100,
      y: Math.random() * -80 - 20,
      delay: i * 50
    }));
    setParticles(newParticles);
    
    // 动画结束后回调
    const timer = setTimeout(() => {
      onComplete?.();
    }, 1500);
    
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="relative flex items-center justify-center">
      {/* 分数变化数字 */}
      <div 
        className={`absolute z-10 text-2xl font-bold animate-bounce ${
          isPositive ? 'text-green-500' : 'text-red-500'
        }`}
        style={{
          animation: 'scoreFloat 1s ease-out forwards'
        }}
      >
        {isPositive ? '+' : ''}{change}
      </div>
      
      {/* 粒子效果 */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `calc(50% + ${p.x}px)`,
            animation: `particleFade 1s ease-out ${p.delay}ms forwards`,
            transform: `translateY(${p.y}px)`
          }}
        >
          {isPositive ? (
            <Heart 
              className="w-4 h-4 text-pink-400 animate-pulse" 
              fill="currentColor"
            />
          ) : (
            <HeartCrack 
              className="w-4 h-4 text-red-400"
            />
          )}
        </div>
      ))}
      
      {/* 闪光效果 */}
      {isPositive && (
        <div className="absolute">
          <Sparkles 
            className="w-8 h-8 text-yellow-400 animate-spin"
            style={{ animationDuration: '0.5s' }}
          />
        </div>
      )}
    </div>
  );
}

// 进度条变化动画组件
interface ScoreProgressAnimationProps {
  fromScore: number;
  toScore: number;
  onAnimationEnd?: () => void;
}

export function ScoreProgressAnimation({ fromScore, toScore, onAnimationEnd }: ScoreProgressAnimationProps) {
  const [currentScore, setCurrentScore] = useState(fromScore);
  const isPositive = toScore > fromScore;
  
  useEffect(() => {
    const duration = 500; // 动画持续时间
    const startTime = Date.now();
    const diff = toScore - fromScore;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // 使用缓动函数
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const newScore = Math.round(fromScore + diff * easeProgress);
      
      setCurrentScore(newScore);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        onAnimationEnd?.();
      }
    };
    
    requestAnimationFrame(animate);
  }, [fromScore, toScore, onAnimationEnd]);
  
  return { currentScore, isPositive };
}
