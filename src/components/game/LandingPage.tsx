'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Volume2 } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

const SCENARIOS = [
  { id: 1, title: '忘记纪念日', desc: '三周年，你完全忘了' },
  { id: 2, title: '深夜不回消息', desc: '打游戏到凌晨，十几条未读' },
  { id: 3, title: '和异性聊天', desc: '被发现了聊天记录' },
  { id: 4, title: '弄丢了ta的猫', desc: '照顾时猫跑了' },
  { id: 5, title: '当众让ta没面子', desc: '聚会上开了过分玩笑' },
];

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] sm:min-h-[calc(100vh-4rem)]">
      {/* 主内容区 */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* 左侧：主文案区 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            {/* 标签 */}
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#28C840' }} />
              <span className="text-ink-4 text-xs font-mono tracking-wider">VOL.01 — 关于亲密关系的练习</span>
            </div>

            {/* 主标题 */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif leading-tight tracking-tight">
              学会哄人，<br />
              <span className="text-ink-2 italic">是一种温柔。</span>
            </h1>

            {/* 副标题 */}
            <p className="text-base sm:text-lg leading-relaxed max-w-md" style={{ color: '#3D3D3D' }}>
              十轮对话、八十分通关。<br className="hidden sm:inline" />
              在这里，练习一次没有代价的争吵，<br className="hidden sm:inline" />
              理解ta真正想听的那句话。
            </p>

            {/* CTA按钮 */}
            <motion.button
              onClick={onStart}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-medium shadow-sm transition-colors"
              style={{ backgroundColor: '#1A1A1A', color: '#FAFAF7' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#3D3D3D'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1A1A1A'}
            >
              开始今日练习
              <ArrowRight size={16} />
            </motion.button>

            {/* 统计数据 */}
            <div className="flex items-center gap-6 pt-4 text-ink-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-mono">5</span>
                <span>大场景</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Volume2 size={12} />
                <span>AI语音</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span>即时反馈</span>
              </div>
            </div>
          </motion.div>

          {/* 右侧：练习目录 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-0"
          >
            {/* 目录标题 */}
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-ink-4 text-xs font-mono tracking-wider">INDEX</span>
              <span className="text-ink-4 text-xs">难度</span>
            </div>

            {/* 目录列表 */}
            <div className="divide-y divide-border">
              {SCENARIOS.map((scenario, index) => (
                <motion.div
                  key={scenario.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                  className="group flex items-center justify-between py-3 px-1 hover:bg-paper-2 transition-colors cursor-pointer"
                  onClick={onStart}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-ink-4 text-xs font-mono w-5">{String(scenario.id).padStart(2, '0')}</span>
                    <div>
                      <p className="text-ink-2 text-sm font-medium group-hover:text-ink transition-colors">
                        {scenario.title}
                      </p>
                      <p className="text-ink-4 text-xs mt-0.5">
                        {scenario.desc}
                      </p>
                    </div>
                  </div>
                  <span className="text-ink-4 text-xs font-mono">
                    {index < 2 ? '简单' : index < 4 ? '中等' : '困难'}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* 页脚 */}
      <footer className="border-t border-border mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-ink-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-serif">HOONG</span>
              <span className="text-ink-4/50">·</span>
              <span>一种温柔的练习</span>
            </div>
            <div className="flex items-center gap-4 font-mono">
              <span>2026</span>
              <span className="text-ink-4/50">·</span>
              <span>MMXXVI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
