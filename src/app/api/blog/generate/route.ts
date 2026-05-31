import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    // 使用LLM生成文章
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);
    
    const prompt = `你是一位恋爱关系专家，请写一篇关于恋爱沟通技巧的文章。

要求：
1. 文章标题：一个吸引人的、与恋爱沟通相关的标题
2. 文章摘要：50字以内的摘要
3. 文章正文：300-500字，包含具体的沟通技巧和建议

请严格按照以下JSON格式返回：
{
  "title": "文章标题",
  "summary": "文章摘要",
  "content": "文章正文（分段落，使用换行分隔）"
}

只返回JSON，不要返回其他内容。`;

    const response = await client.invoke([
      { role: 'system', content: '你是一位专业的恋爱关系咨询师，擅长用温暖、有洞察力的文字帮助人们改善亲密关系。' },
      { role: 'user', content: prompt }
    ], {
      model: 'doubao-seed-1-8-251228',
      temperature: 0.8
    });

    // 解析LLM返回的JSON
    let article;
    try {
      const content = response.content || '';
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        article = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('无法解析LLM返回的内容');
      }
    } catch {
      // 默认文章
      article = {
        title: '如何在争吵中保持冷静',
        summary: '学会这3个技巧，让争吵变成沟通的契机。',
        content: '争吵是每段关系中不可避免的部分。关键不在于避免争吵，而在于如何争吵。\n\n第一，使用"我"开头的句子。与其说"你总是xxx"，不如说"我感到xxx"。这样可以表达你的感受，而不是指责对方。\n\n第二，暂停机制。当情绪过于激动时，可以申请暂停："我们需要冷静一下，30分钟后再谈。"\n\n第三，聚焦当下。不要翻旧账，一次只讨论一个问题。\n\n记住，争吵的目的不是赢，而是更好地理解彼此。'
      };
    }

    // 保存到数据库
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('blog_posts')
      .insert({
        title: article.title,
        summary: article.summary,
        content: article.content
      })
      .select()
      .single();
    
    if (error) throw new Error(`保存失败: ${error.message}`);
    
    return NextResponse.json({ 
      success: true, 
      post: data,
      message: '文章生成成功' 
    });
  } catch (error) {
    console.error('生成文章失败:', error);
    return NextResponse.json({ error: '生成文章失败' }, { status: 500 });
  }
}
