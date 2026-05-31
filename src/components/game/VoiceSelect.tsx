'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { VoiceType } from '@/types/game';

interface VoiceSelectProps {
  gender: 'girlfriend' | 'boyfriend';
  onSelect: (voiceType: VoiceType) => void;
  onBack: () => void;
}

export default function VoiceSelect({ gender, onSelect, onBack }: VoiceSelectProps) {
  const genderText = gender === 'girlfriend' ? '女朋友' : '男朋友';

  // 根据性别筛选合适的语音
  const voices = gender === 'girlfriend' 
    ? [
        { id: 'gentle_female' as VoiceType, label: '温柔女声', tag: '轻柔' },
        { id: 'domineering_female' as VoiceType, label: '霸道御姐', tag: '气场' },
        { id: 'cute_female' as VoiceType, label: '可爱软妹', tag: '甜糯' },
      ]
    : [
        { id: 'deep_male' as VoiceType, label: '低沉男声', tag: '磁性' },
        { id: 'gentle_male' as VoiceType, label: '温柔男声', tag: '暖男' },
      ];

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
            <span className="text-ink-4 text-xs font-mono tracking-wider">STEP 03</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif text-ink">
            选择声音类型
          </h2>
          <p className="text-ink-3 text-sm mt-2">
            你的{genderText}说话是什么风格？
          </p>
        </motion.div>

        {/* 声音列表 */}
        <div className="space-y-3">
          {voices.map((voice, index) => (
            <motion.button
              key={voice.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelect(voice.id)}
              className="w-full group flex items-center gap-4 p-4 border border-border hover:bg-paper-2 transition-all text-left"
            >
              {/* 编号 */}
              <span className="text-ink-4 text-xs font-mono w-6 flex-shrink-0">
                {String(index + 1).padStart(2, '0')}
              </span>
              
              {/* 音量图标 */}
              <div className="w-10 h-10 flex items-center justify-center bg-paper-2 group-hover:bg-paper transition-colors flex-shrink-0">
                <Volume2 size={20} className="text-ink-3" />
              </div>

              {/* 内容 */}
              <div className="flex-1">
                <p className="text-ink text-sm font-medium">
                  {voice.label}
                </p>
              </div>

              {/* 标签 */}
              <span className="text-ink-4 text-xs flex-shrink-0">
                {voice.tag}
              </span>
            </motion.button>
          ))}
        </div>

        {/* 提示 */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-ink-4 text-xs mt-6 text-center"
        >
          语音将根据情绪自动调整语速
        </motion.p>
      </div>
    </div>
  );
}
