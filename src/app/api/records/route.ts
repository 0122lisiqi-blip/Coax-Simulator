import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// 保存游戏记录
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_id, scenario, final_score, result } = body;

    // 验证必填字段
    if (!user_id || !scenario || final_score === undefined || !result) {
      return NextResponse.json(
        { error: '缺少必填字段' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from('game_records')
      .insert({
        user_id,
        scenario,
        final_score,
        result,
      })
      .select()
      .single();

    if (error) {
      console.error('保存游戏记录失败:', error);
      return NextResponse.json(
        { error: '保存游戏记录失败' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      record: data,
    });
  } catch (error) {
    console.error('保存游戏记录异常:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 获取用户游戏记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');

    if (!userId) {
      return NextResponse.json(
        { error: '缺少用户ID' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from('game_records')
      .select('*')
      .eq('user_id', userId)
      .order('played_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('获取游戏记录失败:', error);
      return NextResponse.json(
        { error: '获取游戏记录失败' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      records: data,
    });
  } catch (error) {
    console.error('获取游戏记录异常:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
