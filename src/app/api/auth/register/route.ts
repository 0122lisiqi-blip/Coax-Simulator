import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseClient();
    const { username, password } = await request.json();

    // 验证输入
    if (!username || !password) {
      return NextResponse.json(
        { error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    if (username.length < 2 || username.length > 50) {
      return NextResponse.json(
        { error: '用户名长度需要在2-50个字符之间' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: '密码长度至少需要6个字符' },
        { status: 400 }
      );
    }

    // 检查用户名是否已存在
    const { data: existingUsers } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .limit(1);

    if (existingUsers && existingUsers.length > 0) {
      return NextResponse.json(
        { error: '该用户名已被注册' },
        { status: 400 }
      );
    }

    // 哈希加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 插入新用户
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert({
        username,
        password: hashedPassword,
      })
      .select('id, username, created_at')
      .single();

    if (insertError || !newUser) {
      console.error('Insert error:', insertError);
      return NextResponse.json(
        { error: '注册失败，请重试' },
        { status: 500 }
      );
    }

    // 返回用户信息（不包含密码）
    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        username: newUser.username,
        created_at: newUser.created_at,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: '服务器错误，请稍后重试' },
      { status: 500 }
    );
  }
}
