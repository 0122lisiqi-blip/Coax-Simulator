import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  content: string;
  created_at: string;
}

async function getBlogPost(id: string): Promise<BlogPost | null> {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('blog_posts')
      .select('*')
      .eq('id', parseInt(id))
      .maybeSingle();
    
    if (error) throw error;
    return data;
  } catch {
    return null;
  }
}

export default async function BlogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getBlogPost(id);
  
  if (!post) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-white pt-14">
      {/* 返回链接 - 固定在导航栏下方右侧 */}
      <div className="fixed top-14 left-0 right-0 z-10 bg-white">
        <div className="max-w-3xl mx-auto px-4 py-3 flex justify-end">
          <Link 
            href="/blog" 
            className="inline-flex items-center gap-2 text-sm text-ink-3 hover:text-ink-2 transition-colors"
          >
            <span>←</span>
            <span>返回列表</span>
          </Link>
        </div>
      </div>
      
      <div className="max-w-3xl mx-auto px-4 py-8 pt-20">
        {/* 文章标题 */}
        <article>
          <header className="mb-8">
            <p className="text-xs text-ink-4 tracking-widest mb-2" style={{ fontFamily: 'var(--f-mono)' }}>
              LOVE TIPS · 恋爱攻略
            </p>
            <h1 className="text-2xl md:text-3xl text-ink leading-tight mb-4" style={{ fontFamily: 'var(--f-serif)' }}>
              {post.title}
            </h1>
            <p className="text-sm text-ink-3">
              {post.summary}
            </p>
          </header>

          {/* 文章正文 */}
          <div className="prose prose-stone max-w-none">
            {post.content.split('\n\n').map((paragraph: string, index: number) => (
              <p 
                key={index} 
                className="text-ink-2 leading-relaxed mb-4"
                style={{ fontFamily: 'var(--f-serif)' }}
              >
                {paragraph.split('\n').map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < paragraph.split('\n').length - 1 && <br />}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </article>
      </div>
    </main>
  );
}
