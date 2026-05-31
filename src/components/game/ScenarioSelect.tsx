'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, MessageSquare, Heart, Cat, Users } from 'lucide-react';
import { SCENARIOS } from '@/types/game';

interface ScenarioSelectProps {
  gender: 'girlfriend' | 'boyfriend';
  onSelect: (scenario: typeof SCENARIOS[number]) => void;
  onBack: () => void;
}

const ICONS = [Calendar, MessageSquare, Heart, Cat, Users];

export default function ScenarioSelect({ gender, onSelect, onBack }: ScenarioSelectProps) {
  const genderText = gender === 'girlfriend' ? '女朋友' : '男朋友';

  return (
    <div className="min-h-[calc(100vh-3.5rem)] sm:min-h-[calc(100vh-4rem)] flex flex-col">
      <div className="max-w-2xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 flex-1">
        {/* 返回按钮 */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={onBack}
          className="flex items-center gap-2 text-ink-3 text-sm hover:text-ink transition-colors mb-8"
        >
          <ArrowLeft size={16} />
          <span>返回上一步</span>
        </motion.button>

        {/* 标题 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-ink-4 text-xs font-mono tracking-wider">STEP 02</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif text-ink">
            选择吵架场景
          </h2>
          <p className="text-ink-3 text-sm mt-2">
            你的{genderText}因为什么生气了？
          </p>
        </motion.div>

        {/* 场景列表 */}
        <div className="space-y-3">
          {SCENARIOS.map((scenario, index) => {
            const Icon = ICONS[index];
            return (
              <motion.button
                key={scenario.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.05 }}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onSelect(scenario)}
                className="w-full group flex items-center gap-4 p-4 border border-border hover:bg-paper-2 transition-all text-left"
              >
                {/* 编号 */}
                <span className="text-ink-4 text-xs font-mono w-6 flex-shrink-0">
                  {String(index + 1).padStart(2, '0')}
                </span>
                
                {/* 图标 */}
                <div className="w-10 h-10 flex items-center justify-center bg-paper-2 group-hover:bg-paper transition-colors flex-shrink-0">
                  <Icon size={20} className="text-ink-3" />
                </div>

                {/* 内容 */}
                <div className="flex-1 min-w-0">
                  <p className="text-ink text-sm font-medium truncate">
                    {scenario.title}
                  </p>
                  <p className="text-ink-4 text-xs mt-0.5 truncate">
                    {scenario.description}
                  </p>
                </div>

                {/* 难度 */}
                <span className="text-ink-4 text-xs font-mono flex-shrink-0">
                  {index < 2 ? '简单' : index < 4 ? '中等' : '困难'}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
