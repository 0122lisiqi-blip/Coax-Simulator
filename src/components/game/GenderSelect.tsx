'use client';

import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

interface GenderSelectProps {
  onSelect: (gender: 'girlfriend' | 'boyfriend') => void;
  onBack: () => void;
}

export default function GenderSelect({ onSelect, onBack }: GenderSelectProps) {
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
          <span>返回首页</span>
        </motion.button>

        {/* 标题 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-ink-4 text-xs font-mono tracking-wider">STEP 01</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif text-ink">
            选择练习对象
          </h2>
          <p className="text-ink-3 text-sm mt-2">
            你要哄的是男朋友还是女朋友？
          </p>
        </motion.div>

        {/* 选项 */}
        <div className="grid grid-cols-2 gap-4">
          {/* 女朋友 */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect('girlfriend')}
            className="group relative p-6 sm:p-8 border border-border hover:bg-paper-2 transition-all text-left"
          >
            {/* 可爱猫咪头像 */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 relative">
              <img 
                src="/female-avatar.jpg" 
                alt="女朋友头像" 
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="text-center">
              <p className="text-ink text-lg font-medium">女朋友</p>
              <p className="text-ink-4 text-xs mt-1">可爱 · 萌</p>
            </div>
          </motion.button>

          {/* 男朋友 */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect('boyfriend')}
            className="group relative p-6 sm:p-8 border border-border hover:bg-paper-2 transition-all text-left"
          >
            {/* 可爱猫咪头像 */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 relative">
              <img 
                src="/male-avatar.jpg" 
                alt="男朋友头像" 
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="text-center">
              <p className="text-ink text-lg font-medium">男朋友</p>
              <p className="text-ink-4 text-xs mt-1">简约 · 酷</p>
            </div>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
