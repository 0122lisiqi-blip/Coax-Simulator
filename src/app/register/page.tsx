'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // 成功提示后自动跳转
  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => {
        router.push('/');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 验证
    if (!username || !password || !confirmPassword) {
      setError('请填写所有字段');
      return;
    }

    if (username.length < 2 || username.length > 50) {
      setError('用户名长度需要在2-50个字符之间');
      return;
    }

    if (password.length < 6) {
      setError('密码长度至少需要6个字符');
      return;
    }

    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || '注册失败');
        return;
      }

      // 注册成功，保存用户信息到localStorage
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // 触发事件通知导航栏更新
      window.dispatchEvent(new Event('userAuthChanged'));
      
      // 显示成功提示
      setShowSuccess(true);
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
          <h1 className="text-2xl font-serif text-ink mb-2">创建账号</h1>
          <p className="text-sm text-ink-3">加入哄哄，开始你的恋爱练习</p>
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
              placeholder="至少6个字符"
            />
          </div>

          {/* 确认密码 */}
          <div>
            <label className="block text-sm text-ink-2 mb-1.5 font-sans">
              确认密码
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2.5 border border-border rounded-none bg-white text-ink font-sans text-sm focus:outline-none focus:border-ink-2 transition-colors"
              placeholder="再次输入密码"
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
            {loading ? '注册中...' : '注册'}
          </button>
        </form>

        {/* 登录链接 */}
        <div className="text-center mt-6 text-sm text-ink-3 font-sans">
          已有账号？{' '}
          <Link href="/login" className="text-ink hover:underline">
            立即登录
          </Link>
        </div>
      </div>

      {/* 成功提示悬浮框 */}
      {showSuccess && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/20">
          <div className="bg-white shadow-lg px-8 py-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="text-ink font-medium">注册成功</p>
                <p className="text-ink-3 text-sm">即将跳转首页...</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
