'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';

interface GameRecord {
  id: number;
  scenario: string;
  final_score: number;
  result: string;
  played_at: string;
}

interface User {
  id: number;
  username: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 检查登录状态
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }

    try {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      fetchRecords(userData.id);
    } catch {
      localStorage.removeItem('user');
      router.push('/login');
    }
  }, [router]);

  const fetchRecords = async (userId: number) => {
    try {
      const response = await fetch(`/api/records?user_id=${userId}`);
      const data = await response.json();
      
      if (data.success) {
        setRecords(data.records);
      }
    } catch (error) {
      console.error('获取游戏记录失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 50) return 'text-amber-600';
    return 'text-red-500';
  };

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      
      <main className="pt-20 pb-16 px-6">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <p className="text-xs text-ink-4 font-sans tracking-widest uppercase mb-3">PROFILE</p>
            <h1 className="font-serif text-2xl text-ink mb-2">
              {user ? user.username : '...'}的游戏记录
            </h1>
            <div className="w-12 h-0.5 bg-ink"></div>
          </div>

          {/* Stats */}
          {records.length > 0 && (
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-white p-4 border border-border">
                <p className="text-2xl font-serif text-ink">{records.length}</p>
                <p className="text-xs text-ink-4 font-sans mt-1">总场次</p>
              </div>
              <div className="bg-white p-4 border border-border">
                <p className="text-2xl font-serif text-green-600">
                  {records.filter(r => r.result === '通关').length}
                </p>
                <p className="text-xs text-ink-4 font-sans mt-1">通关次数</p>
              </div>
              <div className="bg-white p-4 border border-border">
                <p className="text-2xl font-serif text-ink">
                  {Math.round(records.filter(r => r.result === '通关').length / records.length * 100)}%
                </p>
                <p className="text-xs text-ink-4 font-sans mt-1">通关率</p>
              </div>
            </div>
          )}

          {/* Records List */}
          {loading ? (
            <div className="text-center py-12 text-ink-3 font-sans">
              加载中...
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-ink-3 font-sans mb-4">还没有游戏记录</p>
              <Link 
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium shadow-sm transition-colors"
                style={{ backgroundColor: '#1A1A1A', color: '#FAFAF7' }}
              >
                开始游戏
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {records.map((record) => (
                <div 
                  key={record.id}
                  className="bg-white p-4 border border-border flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-2 h-2 rounded-full ${record.result === '通关' ? 'bg-green-500' : 'bg-red-400'}`} />
                    <div>
                      <p className="text-sm text-ink font-sans font-medium">{record.scenario}</p>
                      <p className="text-xs text-ink-4 font-sans mt-0.5">{formatDate(record.played_at)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-sans font-medium ${getScoreColor(record.final_score)}`}>
                      {record.final_score}分
                    </p>
                    <p className="text-xs text-ink-4 font-sans">{record.result}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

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
      </main>
    </div>
  );
}
