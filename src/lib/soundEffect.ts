'use client';

import { useCallback, useRef } from 'react';

// 音效类型
export type SoundEffect = 'score_up' | 'score_down';

// 使用 Web Audio API 生成音效
export function useSoundEffect() {
  const audioContextRef = useRef<AudioContext | null>(null);

  // 获取或创建 AudioContext
  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current && typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  // 播放加分音效（欢快的上升音）
  const playScoreUp = useCallback(() => {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    
    // 创建振荡器 - 主音
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now); // C5
    osc1.frequency.setValueAtTime(659.25, now + 0.1); // E5
    osc1.frequency.setValueAtTime(783.99, now + 0.2); // G5
    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.4);

    // 创建振荡器 - 泛音
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1046.5, now + 0.1); // C6
    osc2.frequency.setValueAtTime(1318.51, now + 0.2); // E6
    gain2.gain.setValueAtTime(0.15, now + 0.1);
    gain2.gain.setValueAtTime(0.01, now + 0.35);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.35);
  }, [getAudioContext]);

  // 播放减分音效（下降的叹息音）
  const playScoreDown = useCallback(() => {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    
    // 创建振荡器 - 主音（下降）
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(392, now); // G4
    osc1.frequency.setValueAtTime(329.63, now + 0.15); // E4
    osc1.frequency.setValueAtTime(261.63, now + 0.3); // C4
    gain1.gain.setValueAtTime(0.25, now);
    gain1.gain.setValueAtTime(0.01, now + 0.45);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.45);

    // 创建振荡器 - 低音
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(196, now); // G3
    osc2.frequency.setValueAtTime(130.81, now + 0.3); // C3
    gain2.gain.setValueAtTime(0.2, now);
    gain2.gain.setValueAtTime(0.01, now + 0.5);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now);
    osc2.stop(now + 0.5);
  }, [getAudioContext]);

  const playSound = useCallback((type: SoundEffect) => {
    if (type === 'score_up') {
      playScoreUp();
    } else {
      playScoreDown();
    }
  }, [playScoreUp, playScoreDown]);

  return { playSound, playScoreUp, playScoreDown };
}
