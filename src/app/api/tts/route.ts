import { NextRequest, NextResponse } from 'next/server';
import { TTSClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { VOICE_OPTIONS } from '@/types/game';

// 语音生成API
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, voiceType, moodLevel } = body;
    
    if (!text) {
      return NextResponse.json(
        { error: '缺少文本内容' },
        { status: 400 }
      );
    }
    
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new TTSClient(config, customHeaders);
    
    // 根据声音类型获取speaker ID
    const voiceOption = VOICE_OPTIONS.find(v => v.id === voiceType);
    const speaker = voiceOption?.speaker || 'zh_female_xiaohe_uranus_bigtts';
    
    // 根据情绪调整语速
    let speechRate = 0;
    switch (moodLevel) {
      case 'furious':
        speechRate = 15; // 生气时说话快一点
        break;
      case 'angry':
        speechRate = 10;
        break;
      case 'softening':
        speechRate = -5; // 软化时说话慢一点
        break;
      case 'almost_happy':
        speechRate = -10;
        break;
      case 'happy':
        speechRate = -5;
        break;
    }
    
    // 生成语音
    const response = await client.synthesize({
      uid: `user_${Date.now()}`,
      text,
      speaker,
      audioFormat: 'mp3',
      sampleRate: 24000,
      speechRate,
      loudnessRate: 0
    });
    
    return NextResponse.json({
      audioUrl: response.audioUri,
      audioSize: response.audioSize
    });
  } catch (error) {
    console.error('TTS API Error:', error);
    return NextResponse.json(
      { error: '语音生成失败' },
      { status: 500 }
    );
  }
}
