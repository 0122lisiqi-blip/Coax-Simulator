import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

// 生成对话的API
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      scenario, 
      gender, 
      moodLevel, 
      currentScore, 
      conversationHistory,
      isFirstMessage 
    } = body;
    
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);
    
    // 构建系统提示词
    const systemPrompt = buildSystemPrompt(scenario, gender, moodLevel, currentScore, isFirstMessage);
    
    // 构建消息列表
    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...conversationHistory.map((msg: { role: string; content: string }) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      }))
    ];
    
    // 添加user消息（LLM要求必须有至少一个user消息）
    if (isFirstMessage) {
      messages.push({
        role: 'user' as const,
        content: '请根据当前场景开始对话，生成你的第一句话和6个选项。表现出生气但带有可爱感。'
      });
    } else {
      messages.push({
        role: 'user' as const,
        content: '请根据我刚才的选择，继续生成对方的回复和新的选项。记住要体现情绪的变化，并且选项要多样化、有趣味性。'
      });
    }
    
    // 调用LLM（添加超时处理）
    let responseData: { content: string };
    try {
      const result = await Promise.race([
        client.invoke(messages, {
          model: 'kimi-k2-5-260127',
          temperature: 0.8
        }),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('LLM调用超时(30s)')), 30000)
        )
      ]);
      responseData = result as { content: string };
    } catch (llmError) {
      console.error('LLM invoke error:', llmError);
      // 返回兜底内容
      return NextResponse.json({
        reply: '（思考太久啦，重新开始吧...）',
        options: [
          { id: 'timeout_1', text: '对不起，我错了', scoreChange: 10, analysis: '真诚的道歉总是有效的' },
          { id: 'timeout_2', text: '我下次一定注意', scoreChange: 5, analysis: '表态改进，态度不错' },
          { id: 'timeout_3', text: '别生气了好不好', scoreChange: -5, analysis: '有点敷衍，但还能接受' },
          { id: 'timeout_4', text: '你怎么又生气了', scoreChange: -15, analysis: '这是在指责对方，不太好' },
          { id: 'timeout_5', text: '我请你吃好吃的！', scoreChange: 8, analysis: '用行动弥补，很实在' },
          { id: 'timeout_6', text: '要不给你跳个舞？', scoreChange: -3, analysis: '虽然离谱，但能逗笑' }
        ]
      });
    }
    
    // 解析返回结果
    const result = parseLLMResponse(responseData.content);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('LLM API Error:', error);
    return NextResponse.json(
      { error: '生成对话失败，请重试' },
      { status: 500 }
    );
  }
}

function buildSystemPrompt(
  scenario: string, 
  gender: string, 
  moodLevel: string, 
  currentScore: number,
  isFirstMessage: boolean
): string {
  const genderText = gender === 'girlfriend' ? '女朋友' : '男朋友';
  const moodDescription = getMoodDescriptionForPrompt(moodLevel);
  
  return `你扮演一个正在生气的${genderText}，你的伴侣（玩家）惹你生气了，现在你正在等他/她来哄你。

【重要角色说明】
- 场景中的"你"指的是玩家（你的伴侣），不是你扮演的角色
- 比如"你昨晚打游戏到凌晨3点"是说玩家打游戏，不是你打游戏
- 你是被动等待的一方，现在很生气，等对方来哄

当前场景：${scenario}

你的当前情绪状态：${moodDescription}（好感度：${currentScore}/100）

游戏规则：
1. 你需要生成你的回复和6个选项供对方选择
2. 选项分为：2个加分选项（真诚道歉/具体弥补方案/提起共同回忆等，+5到+20分），4个减分选项
3. 减分选项中：1-2个普通减分（敷衍/转移话题/找借口，-5到-15分），2-3个奇葩搞笑选项（谐音梗/网络热梗/离谱行为/甩锅逻辑/土味情话，-3到-10分）
4. 选项要随机打乱顺序，不能让加分项固定在某个位置
5. 每个选项都需要有解析说明，告诉对方为什么这样回答是加分还是减分

${isFirstMessage ? '这是第一条消息，你需要根据场景开始对话，表现出生气但带有可爱感。' : '根据对方刚才的选择，继续对话，要体现情绪的变化。'}

情绪指导：
- 好感度 -50 到 0：非常生气，冷暴力或激烈质问
- 好感度 0 到 30：还在生气，但愿意听对方说
- 好感度 30 到 60：开始软化，嘴上生气，但语气缓和
- 好感度 60 到 80：快被哄好了，可能撒娇或小声说"哼"
- 好感度 80 以上：原谅了，但要让对方保证不再犯

文风要求：俏皮、搞笑、给人轻松感。生气时也要带点可爱，不要真的让人不舒服。

【重要字数限制】
你的回复必须控制在75个字以内，简洁有力，不要啰嗦。

请严格按照以下JSON格式返回，不要有任何额外文字：
{
  "reply": "你说的话",
  "options": [
    {
      "id": "opt1",
      "text": "选项文字",
      "scoreChange": 10,
      "isGood": true,
      "analysis": "解析说明"
    }
  ]
}`;
}

function getMoodDescriptionForPrompt(moodLevel: string): string {
  switch (moodLevel) {
    case 'furious': return '非常生气，可能冷暴力或激烈质问';
    case 'angry': return '还在生气，但愿意听对方说';
    case 'softening': return '开始软化，嘴上生气但语气缓和';
    case 'almost_happy': return '快被哄好了，可能撒娇';
    case 'happy': return '原谅了';
    default: return '还在生气';
  }
}

function parseLLMResponse(content: string): { reply: string; options: unknown[] } {
  try {
    // 尝试提取JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      
      // 确保选项有id
      if (parsed.options) {
        parsed.options = parsed.options.map((opt: { id?: string }, index: number) => ({
          ...opt,
          id: opt.id || `opt_${Date.now()}_${index}`
        }));
      }
      
      return parsed;
    }
  } catch (e) {
    console.error('Parse error:', e);
  }
  
  // 如果解析失败，返回默认内容（包含有效选项）
  console.warn('LLM response parse failed, using fallback. Original content:', content.substring(0, 200));
  return {
    reply: '（网络有点问题，再说一遍吧...）',
    options: [
      { id: 'fallback_1', text: '对不起，我错了', scoreChange: 10, analysis: '真诚的道歉总是有效的' },
      { id: 'fallback_2', text: '我下次一定注意', scoreChange: 5, analysis: '表态改进，态度不错' },
      { id: 'fallback_3', text: '别生气了好不好', scoreChange: -5, analysis: '有点敷衍，但还能接受' },
      { id: 'fallback_4', text: '你怎么又生气了', scoreChange: -15, analysis: '这是在指责对方，不太好' },
      { id: 'fallback_5', text: '我请你吃好吃的！', scoreChange: 8, analysis: '用行动弥补，很实在' },
      { id: 'fallback_6', text: '要不给你跳个舞？', scoreChange: -3, analysis: '虽然离谱，但能逗笑' }
    ]
  };
}
