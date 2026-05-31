import { NextRequest, NextResponse } from 'next/server';

// 生成分享链接的API
// 由于不做数据持久化，这里只是返回当前页面URL作为分享链接
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { isWin, score, rounds, scenario, gender } = body;
    
    // 获取当前域名
    const domain = process.env.COZE_PROJECT_DOMAIN_DEFAULT || 'http://localhost:5000';
    
    // 生成分享链接（带参数）
    const shareUrl = `${domain}?shared=1&win=${isWin ? 1 : 0}&score=${score}&rounds=${rounds}&scenario=${scenario}&gender=${gender}`;
    
    return NextResponse.json({
      shareUrl,
      message: isWin 
        ? `我在「哄哄模拟器」里用了${rounds}轮就把${gender === 'girlfriend' ? '女朋友' : '男朋友'}哄好了！快来试试你能几轮通关？`
        : `我在「哄哄模拟器」里挑战失败了，好感度${score}分。你能比我做得更好吗？`
    });
  } catch (error) {
    console.error('Share API Error:', error);
    return NextResponse.json(
      { error: '生成分享链接失败' },
      { status: 500 }
    );
  }
}
