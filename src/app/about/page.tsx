import Navbar from '@/components/ui/Navbar';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      
      <main className="pt-20 pb-16 px-6">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <p className="text-xs text-ink-4 font-sans tracking-widest uppercase mb-3">ABOUT</p>
            <h1 className="font-serif text-3xl text-ink mb-4">关于哄哄</h1>
            <div className="w-12 h-0.5 bg-ink"></div>
          </div>

          {/* Content */}
          <div className="space-y-8 text-ink-2 font-sans leading-relaxed">
            <section>
              <h2 className="font-serif text-xl text-ink mb-3">什么是哄哄模拟器？</h2>
              <p className="text-base">
                哄哄模拟器是一款用AI模拟恋爱场景的互动游戏。当你的另一半生气时，
                你需要通过选择题的方式，在十轮内把对方哄好。
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink mb-3">为什么做这个？</h2>
              <p className="text-base">
                情侣吵架后，很多人不知道怎么哄对方。我们希望通过这个游戏，
                让大家在轻松有趣的氛围中，学会一些沟通技巧。
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink mb-3">游戏特色</h2>
              <ul className="space-y-2 text-base">
                <li className="flex items-start gap-2">
                  <span className="text-ink mt-1">·</span>
                  <span>5种真实场景，每一种都让人头大</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-ink mt-1">·</span>
                  <span>AI动态生成对话，每局体验都不同</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-ink mt-1">·</span>
                  <span>语音互动，沉浸式体验</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-ink mt-1">·</span>
                  <span>奇葩选项让人捧腹，笑中带学</span>
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink mb-3">技术栈</h2>
              <p className="text-base">
                Next.js + React + TypeScript + Tailwind CSS + Supabase
              </p>
            </section>

            {/* Back Link */}
            <div className="pt-8">
              <Link 
                href="/" 
                className="inline-flex items-center gap-2 text-sm text-ink-3 hover:text-ink transition-colors"
              >
                <span>←</span>
                <span>返回首页</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
