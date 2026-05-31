'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  username: string;
}

export default function Navbar() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // 从localStorage获取用户信息
    const loadUser = () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          localStorage.removeItem('user');
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    loadUser();

    // 监听登录/登出事件
    window.addEventListener('userAuthChanged', loadUser);
    
    return () => {
      window.removeEventListener('userAuthChanged', loadUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    window.dispatchEvent(new Event('userAuthChanged'));
    router.push('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-border z-50">
      <div className="max-w-6xl mx-auto px-6 h-full">
        <div className="flex items-center justify-between h-full">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-ink flex items-center justify-center">
              <span className="text-paper text-xs font-serif">h</span>
            </div>
            <span className="font-serif text-purple-600 text-base">哄哄</span>
            <span className="text-ink-4 text-xs font-sans hidden sm:block">HOONG</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/?showScenarios=true" className="text-sm text-ink-2 hover:text-ink transition-colors font-sans">
              场景
            </Link>
            <Link href="/blog" className="text-sm text-ink-2 hover:text-ink transition-colors font-sans">
              恋爱攻略
            </Link>
            <Link href="/leaderboard" className="text-sm text-ink-2 hover:text-ink transition-colors font-sans">
              排行榜
            </Link>
            <Link href="/about" className="text-sm text-ink-2 hover:text-ink transition-colors font-sans">
              关于
            </Link>
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link 
                  href="/profile"
                  className="text-sm text-ink-2 hover:text-ink transition-colors font-sans"
                >
                  {user.username}
                </Link>
                <button 
                  onClick={handleLogout}
                  className="text-sm text-ink-2 hover:text-ink transition-colors font-sans"
                >
                  退出
                </button>
              </>
            ) : (
              <Link 
                href="/login" 
                className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium shadow-sm hover:shadow transition-all"
                style={{ backgroundColor: '#1A1A1A', color: '#FAFAF7' }}
              >
                登录
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <div className="flex flex-col gap-1">
              <div className="w-5 h-0.5 bg-ink"></div>
              <div className="w-5 h-0.5 bg-ink"></div>
              <div className="w-5 h-0.5 bg-ink"></div>
            </div>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-14 left-0 right-0 bg-white border-b border-border">
            <div className="px-6 py-4 space-y-4">
              <Link 
                href="/?showScenarios=true" 
                className="block text-sm text-ink-2 hover:text-ink transition-colors font-sans"
                onClick={() => setIsMenuOpen(false)}
              >
                场景
              </Link>
              <Link 
                href="/blog" 
                className="block text-sm text-ink-2 hover:text-ink transition-colors font-sans"
                onClick={() => setIsMenuOpen(false)}
              >
                恋爱攻略
              </Link>
              <Link 
                href="/leaderboard" 
                className="block text-sm text-ink-2 hover:text-ink transition-colors font-sans"
                onClick={() => setIsMenuOpen(false)}
              >
                排行榜
              </Link>
              <Link 
                href="/about" 
                className="block text-sm text-ink-2 hover:text-ink transition-colors font-sans"
                onClick={() => setIsMenuOpen(false)}
              >
                关于
              </Link>
              {user ? (
                <>
                  <Link 
                    href="/profile"
                    className="block text-sm text-ink-2 hover:text-ink transition-colors font-sans"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {user.username}
                  </Link>
                  <button 
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="block text-sm text-ink-2 hover:text-ink transition-colors font-sans"
                  >
                    退出
                  </button>
                </>
              ) : (
                <Link 
                  href="/login" 
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-sm font-medium shadow-sm text-center w-full"
                  style={{ backgroundColor: '#1A1A1A', color: '#FAFAF7' }}
                  onClick={() => setIsMenuOpen(false)}
                >
                  登录
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
