import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// 获取排行榜（前10名）
export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseClient();

    // 获取每个用户的最高分数记录（只取通关的）
    const { data, error } = await supabase
      .from('game_records')
      .select(`
        id,
        user_id,
        scenario,
        final_score,
        result,
        played_at
      `)
      .eq('result', '通关')
      .order('final_score', { ascending: false })
      .limit(50);

    if (error) {
      console.error('获取排行榜失败:', error);
      return NextResponse.json(
        { error: '获取排行榜失败' },
        { status: 500 }
      );
    }

    // 去重：每个用户只保留最高分记录
    const userBestMap = new Map();
    for (const record of data || []) {
      if (!userBestMap.has(record.user_id)) {
        userBestMap.set(record.user_id, record);
      }
    }

    // 转换为数组并取前10名
    const topRecords = Array.from(userBestMap.values())
      .sort((a, b) => b.final_score - a.final_score)
      .slice(0, 10);

    // 获取用户名
    if (topRecords.length > 0) {
      const userIds = topRecords.map(r => r.user_id).filter(id => id !== null);
      const { data: users } = await supabase
        .from('users')
        .select('id, username')
        .in('id', userIds);

      const userMap = new Map(users?.map(u => [u.id, u.username]) || []);
      
      // 组合数据
      const leaderboard = topRecords.map((record, index) => ({
        rank: index + 1,
        user_id: record.user_id,
        username: userMap.get(record.user_id) || '匿名用户',
        final_score: record.final_score,
        scenario: record.scenario,
        played_at: record.played_at
      }));

      return NextResponse.json({
        success: true,
        leaderboard
      });
    }

    return NextResponse.json({
      success: true,
      leaderboard: []
    });
  } catch (error) {
    console.error('获取排行榜异常:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
