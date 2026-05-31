'use client';

import { useEffect, useState, useMemo } from 'react';

// 撒花动画
export function ConfettiEffect() {
  const [particles, setParticles] = useState<Array<{
    id: number;
    x: number;
    delay: number;
    color: string;
    size: number;
    isRound: boolean;
    rotation: number;
  }>>([]);
  
  useEffect(() => {
    const colors = ['#FF6B9D', '#FF8E9E', '#FFD700', '#FFA500', '#FF69B4', '#87CEEB'];
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 8 + Math.random() * 8,
      isRound: Math.random() > 0.5,
      rotation: Math.random() * 360
    }));
    setParticles(newParticles);
  }, []);
  
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute animate-confetti"
          style={{
            left: `${p.x}%`,
            top: '-20px',
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: p.isRound ? '50%' : '2px',
            animationDelay: `${p.delay}s`,
            transform: `rotate(${p.rotation}deg)`
          }}
        />
      ))}
    </div>
  );
}

// 心碎动画
export function HeartbreakEffect() {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
      <div className="animate-heartbreak">
        <svg width="120" height="120" viewBox="0 0 100 100" fill="none">
          {/* 左半心 */}
          <path 
            d="M50 85 L20 55 Q10 40 25 25 Q40 10 50 30"
            fill="#FF6B9D"
            className="animate-heart-left"
          />
          {/* 右半心 */}
          <path 
            d="M50 85 L80 55 Q90 40 75 25 Q60 10 50 30"
            fill="#FF6B9D"
            className="animate-heart-right"
          />
          {/* 裂痕 */}
          <path 
            d="M50 30 L50 85"
            stroke="#666"
            strokeWidth="2"
            strokeDasharray="4 4"
            className="animate-crack"
          />
        </svg>
      </div>
      
      {/* 碎片 */}
      <div className="absolute animate-fragments">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-pink-400 rounded-full"
            style={{
              left: `${45 + Math.cos(i * 45 * Math.PI / 180) * 30}px`,
              top: `${45 + Math.sin(i * 45 * Math.PI / 180) * 30}px`,
              animationDelay: `${i * 0.1}s`
            }}
          />
        ))}
      </div>
    </div>
  );
}

// 加载动画
export function LoadingDots() {
  return (
    <div className="flex items-center gap-1">
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  );
}
