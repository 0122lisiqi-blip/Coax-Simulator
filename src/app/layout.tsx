import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';
import Navbar from '@/components/ui/Navbar';

export const metadata: Metadata = {
  title: {
    default: '哄哄 HOONG',
    template: '%s | 哄哄',
  },
  description:
    '学会哄人，是一种温柔。十轮对话，八十分通关。在这里，练习一次没有代价的争吵，理解ta真正想听的那句话。',
  keywords: [
    '哄哄',
    'HOONG',
    '哄对象',
    '恋爱技巧',
    '亲密关系',
    'AI练习',
  ],
  authors: [{ name: 'HOONG', url: 'https://hoong.coze.cn' }],
  generator: 'Coze Code',
  openGraph: {
    title: '哄哄 HOONG | 学会哄人，是一种温柔',
    description:
      '十轮对话，八十分通关。在这里，练习一次没有代价的争吵，理解ta真正想听的那句话。',
    siteName: '哄哄 HOONG',
    locale: 'zh_CN',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="zh-CN">
      <body className="antialiased bg-white text-ink min-h-screen">
        {isDev && <Inspector />}
        <Navbar />
        <main className="pt-14">
          {children}
        </main>
      </body>
    </html>
  );
}
