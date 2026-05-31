'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';

interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username: string;
  final_score: number;
  scenario: string;
  played_at: string;
  id?: number;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  useEffect(() => {
    // 获取当前登录用户
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setCurrentUserId(user.id);
      } catch {
        // ignore
      }
    }

    // 获取排行榜数据
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/leaderboard');
      const data = await response.json();
      
      if (data.success) {
        setLeaderboard(data.leaderboard);
      }
    } catch (error) {
      console.error('获取排行榜失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      month: 'numeric',
      day: 'numeric'
    });
  };

  const getRankStyle = (rank: number) => {
    if (rank === 1) return { bg: 'bg-amber-100', text: 'text-amber-700', medal: '🥇' };
    if (rank === 2) return { bg: 'bg-gray-100', text: 'text-gray-600', medal: '🥈' };
    if (rank === 3) return { bg: 'bg-orange-50', text: 'text-orange-600', medal: '🥉' };
    return { bg: '', text: 'text-ink-2', medal: null };
  };

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      
      <main className="pt-20 pb-16 px-6">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <p className="text-xs text-ink-4 font-sans tracking-widest uppercase mb-3">LEADERBOARD</p>
            <h1 className="font-serif text-2xl text-ink mb-2">排行榜</h1>
            <p className="text-sm text-ink-3 font-sans">通关玩家的最高好感度排名</p>
            <div className="w-12 h-0.5 bg-ink mt-4"></div>
          </div>

          {/* Leaderboard */}
          {loading ? (
            <div className="text-center py-12 text-ink-3 font-sans">
              加载中...
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-ink-3 font-sans mb-4">暂无排行数据</p>
              <p className="text-ink-4 text-sm font-sans">通关游戏后即可上榜</p>
            </div>
          ) : (
            <div className="space-y-3">
              {leaderboard.map((entry) => {
                const isCurrentUser = entry.user_id === currentUserId;
                const rankStyle = getRankStyle(entry.rank);
                
                return (
                  <div 
                    key={entry.id || entry.rank}
                    className={`p-4 border flex items-center justify-between transition-colors ${
                      isCurrentUser 
                        ? 'bg-ink text-paper border-ink' 
                        : `${rankStyle.bg} bg-white border-border`
                    }`}
                  >
                    {/* 排名 */}
                    <div className="flex items-center gap-4 w-16">
                      {rankStyle.medal ? (
                        <span className="text-xl">{rankStyle.medal}</span>
                      ) : (
                        <span className={`text-sm font-mono ${isCurrentUser ? 'text-paper' : 'text-ink-4'}`}>
                          #{entry.rank}
                        </span>
                      )}
                    </div>

                    {/* 用户信息 */}
                    <div className="flex-1">
                      <p className={`text-sm font-sans font-medium ${isCurrentUser ? 'text-paper' : 'text-ink'}`}>
                        {entry.username}
                        {isCurrentUser && <span className="ml-2 text-xs opacity-70">(你)</span>}
                      </p>
                      <p className={`text-xs font-sans mt-0.5 ${isCurrentUser ? 'text-paper/60' : 'text-ink-4'}`}>
                        {entry.scenario} · {formatDate(entry.played_at)}
                      </p>
                    </div>

                    {/* 分数 */}
                    <div className="text-right">
                      <p className={`text-lg font-serif font-medium ${
                        isCurrentUser 
                          ? 'text-paper' 
                          : entry.final_score >= 90 
                            ? 'text-green-600' 
                            : 'text-ink'
                      }`}>
                        {entry.final_score}
                      </p>
                      <p className={`text-xs font-sans ${isCurrentUser ? 'text-paper/60' : 'text-ink-4'}`}>
                        分
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Tips */}
          <div className="mt-8 p-4 bg-paper-2 border border-border">
            <p className="text-xs text-ink-3 font-sans">
              💡 只有登录用户的通关成绩才能上榜，每个用户只保留最高分记录。
            </p>
          </div>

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
