'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 验证
    if (!username || !password) {
      setError('请填写用户名和密码');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || '登录失败');
        return;
      }

      // 登录成功，保存用户信息到localStorage
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // 触发事件通知导航栏更新
      window.dispatchEvent(new Event('userAuthChanged'));
      
      // 跳转到首页
      router.push('/');
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center pt-14">
      <div className="w-full max-w-md px-6">
        {/* 标题 */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-serif text-ink mb-2">欢迎回来</h1>
          <p className="text-sm text-ink-3">登录你的哄哄账号</p>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 用户名 */}
          <div>
            <label className="block text-sm text-ink-2 mb-1.5 font-sans">
              用户名
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2.5 border border-border rounded-none bg-white text-ink font-sans text-sm focus:outline-none focus:border-ink-2 transition-colors"
              placeholder="输入用户名"
            />
          </div>

          {/* 密码 */}
          <div>
            <label className="block text-sm text-ink-2 mb-1.5 font-sans">
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 border border-border rounded-none bg-white text-ink font-sans text-sm focus:outline-none focus:border-ink-2 transition-colors"
              placeholder="输入密码"
            />
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="text-red-500 text-sm text-center py-2">
              {error}
            </div>
          )}

          {/* 提交按钮 */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-ink text-paper font-sans text-sm rounded-full hover:bg-ink-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '登录中...' : '登录'}
          </button>
        </form>

        {/* 注册链接 */}
        <div className="text-center mt-6 text-sm text-ink-3 font-sans">
          还没有账号？{' '}
          <Link href="/register" className="text-ink hover:underline">
            立即注册
          </Link>
        </div>
      </div>
    </div>
  );
}
