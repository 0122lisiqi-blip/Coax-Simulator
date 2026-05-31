import Link from 'next/link';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  created_at: string;
}

async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('blog_posts')
      .select('id, title, summary, created_at')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch {
    return [];
  }
}

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <main className="min-h-screen bg-white pt-14">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <p className="text-sm text-ink-3 tracking-widest mb-2" style={{ fontFamily: 'var(--f-mono)' }}>
            LOVE TIPS · 恋爱攻略
          </p>
          <h1 className="text-2xl md:text-3xl text-ink leading-tight" style={{ fontFamily: 'var(--f-serif)' }}>
            学会沟通，是一种温柔。
          </h1>
        </div>

        {/* 文章列表 */}
        <div className="space-y-0">
          {posts.length === 0 ? (
            <div className="py-12 text-center text-ink-3">
              暂无文章
            </div>
          ) : (
            posts.map((post: BlogPost, index: number) => (
              <Link
                key={post.id}
                href={`/blog/${post.id}`}
                className="group block py-6 border-b border-border hover:bg-paper-2 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <span 
                    className="text-xs text-ink-4 mt-1 w-8 shrink-0"
                    style={{ fontFamily: 'var(--f-mono)' }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg text-ink-2 group-hover:text-ink transition-colors mb-2" style={{ fontFamily: 'var(--f-serif)' }}>
                      {post.title}
                    </h2>
                    <p className="text-sm text-ink-3 line-clamp-2">
                      {post.summary}
                    </p>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
