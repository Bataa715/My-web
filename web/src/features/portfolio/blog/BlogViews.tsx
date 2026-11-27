'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Loader2, PenLine, Plus, Trash2 } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { ConfirmDelete, TagInput, fieldClass, ghostButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { usePortfolioCollection, toPost, type BlogPost } from '../portfolio-data';
import { readingMinutes, slugify } from '../layout';

const fmt = (ms: number) => (ms ? new Date(ms).toLocaleDateString('mn-MN', { year: 'numeric', month: 'long', day: 'numeric' }) : '');
const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : '');
const sortPosts = (list: BlogPost[]) => [...list].sort((a, b) => (b.publishedAt || b.createdAt) - (a.publishedAt || a.createdAt));

export function usePosts() {
  const data = usePortfolioCollection<BlogPost>('blog', toPost);
  // Visitors only ever receive published posts; the owner also sees drafts
  const posts = useMemo(() => sortPosts(data.readOnly ? data.items.filter(p => p.published) : data.items), [data.items, data.readOnly]);
  return { ...data, posts };
}

function PostCard({ post, large }: { post: BlogPost; large?: boolean }) {
  return (
    <Link href={`/blog/${post.id}`} className="group flex h-full flex-col border border-ink bg-surface transition-transform hover:-translate-y-0.5">
      {safeUrl(post.cover) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={safeUrl(post.cover)} alt="" loading="lazy" className={cn('w-full border-b border-ink object-cover', large ? 'aspect-[16/9]' : 'aspect-[16/8]')} />
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/50">
          {post.published ? fmt(post.publishedAt) : <span className="text-brand">Ноорог</span>} · {readingMinutes(post.body)} мин
        </p>
        <h3 className={cn('mt-2 leading-snug group-hover:text-brand', large ? 'text-2xl' : 'text-lg')}>{post.title || 'Гарчиггүй'}</h3>
        {post.excerpt && <p className="mt-2 line-clamp-3 text-sm text-ink/65">{post.excerpt}</p>}
        {post.tags.length > 0 && <p className="mt-auto pt-3 text-[11px] text-ink/45">{post.tags.map(t => `#${t}`).join(' ')}</p>}
      </div>
    </Link>
  );
}

/** Home page section: the three newest posts. */
export function BlogSection() {
  const { posts, loading, readOnly } = usePosts();
  // The home page is what visitors see, so drafts stay on /blog even for the owner
  const latest = posts.filter(p => p.published).slice(0, 3);
  if (!loading && latest.length === 0 && readOnly) return null;
  return (
    <section className="bg-paper py-16 text-ink sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <h2 className="portal-title">Blog</h2>
        {loading ? (
          <div className="mt-14 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-brand" aria-label="Ачаалж байна" /></div>
        ) : latest.length === 0 ? (
          <p className="mt-14 text-center text-sm text-ink/55">
            Нийтлэгдсэн нийтлэл алга. <Link href="/blog" className="text-brand hover:underline">Нийтлэл бичих →</Link>
          </p>
        ) : (
          <div className={cn('mt-14 grid gap-4', latest.length === 1 ? 'mx-auto max-w-xl' : latest.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3')}>
            {latest.map((p, i) => (
              <div key={p.id} className={cn(i === 0 && latest.length === 3 && 'md:col-span-3')}>
                <PostCard post={p} large={i === 0 && latest.length === 3} />
              </div>
            ))}
          </div>
        )}
        <div className="mt-8 text-center">
          <Link href="/blog" className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand hover:underline">
            Бүх нийтлэл <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** /blog — every post; the owner can start a new one. */
export function BlogIndex() {
  const { posts, loading, readOnly, add } = usePosts();
  const router = useRouter();
  const [tag, setTag] = useState<string | null>(null);
  const tags = useMemo(() => [...new Set(posts.flatMap(p => p.tags))].sort(), [posts]);
  const shown = tag ? posts.filter(p => p.tags.includes(tag)) : posts;

  const create = async () => {
    const id = await add({ title: '', slug: '', excerpt: '', body: '', cover: '', tags: [], published: false, publishedAt: 0 });
    if (id) router.push(`/blog/${id}?edit=1`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <Link href="/#blog" className="inline-flex items-center gap-1 text-xs text-ink/60 hover:text-brand"><ArrowLeft className="h-3.5 w-3.5" /> Нүүр</Link>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <h1 className="portal-title flex-1 text-left">Blog</h1>
        {!readOnly && (
          <button type="button" onClick={create} className={primaryButton}><Plus className="h-4 w-4" /> Шинэ нийтлэл</button>
        )}
      </div>
      {tags.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setTag(null)} className={cn('border px-2 py-1 text-[11px]', !tag ? 'border-ink bg-ink text-paper' : 'border-ink/25')}>Бүгд</button>
          {tags.map(t => (
            <button key={t} type="button" onClick={() => setTag(tag === t ? null : t)} className={cn('border px-2 py-1 text-[11px]', tag === t ? 'border-ink bg-ink text-paper' : 'border-ink/25')}>#{t}</button>
          ))}
        </div>
      )}
      {loading ? (
        <div className="mt-16 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-brand" aria-label="Ачаалж байна" /></div>
      ) : shown.length === 0 ? (
        <p className="mt-16 text-center text-sm text-ink/55">{readOnly ? 'Нийтлэл одоогоор алга.' : 'Нийтлэл алга. «Шинэ нийтлэл» дарж эхлээрэй.'}</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(p => <PostCard key={p.id} post={p} />)}
        </div>
      )}
    </div>
  );
}

function Markdown({ body }: { body: string }) {
  return (
    <div className="prose prose-neutral max-w-none text-[16px] leading-relaxed dark:prose-invert prose-a:text-brand prose-img:border prose-img:border-ink/10">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }}>
        {body}
      </ReactMarkdown>
    </div>
  );
}

/** /blog/[id] — read a post; the owner can edit, publish or delete it. */
export function BlogPostPage({ id, startEditing }: { id: string; startEditing: boolean }) {
  const { posts, items, loading, readOnly, update, remove, saving } = usePosts();
  const { user } = useSupabase();
  const router = useRouter();
  const post = (readOnly ? posts : items).find(p => p.id === id) ?? null;
  const [editing, setEditing] = useState(startEditing && !!user);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (post?.title) document.title = `${post.title} · Blog`;
  }, [post?.title]);

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-brand" aria-label="Ачаалж байна" /></div>;
  if (!post) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-xl">Нийтлэл олдсонгүй.</p>
        <Link href="/blog" className="mt-4 inline-block text-sm text-brand hover:underline">← Бүх нийтлэл</Link>
      </div>
    );
  }

  const set = (patch: Partial<BlogPost>, now = false) => update(post.id, patch, now);
  const togglePublish = () =>
    set({ published: !post.published, publishedAt: post.publishedAt || Date.now(), slug: post.slug || slugify(post.title) }, true);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/blog" className="mr-auto inline-flex items-center gap-1 text-xs text-ink/60 hover:text-brand"><ArrowLeft className="h-3.5 w-3.5" /> Бүх нийтлэл</Link>
        {!readOnly && (
          <>
            <span className="flex items-center gap-1 text-[11px] text-ink/50" aria-live="polite">
              {saving ? <><Loader2 className="h-3 w-3 animate-spin" /> Хадгалж байна…</> : <><Check className="h-3 w-3" /> Хадгалагдсан</>}
            </span>
            <button type="button" onClick={() => setEditing(e => !e)} className={ghostButton}>{editing ? <><Eye className="h-3.5 w-3.5" /> Харах</> : <><PenLine className="h-3.5 w-3.5" /> Засах</>}</button>
            <button type="button" onClick={togglePublish} disabled={!post.title.trim()} className={post.published ? ghostButton : primaryButton}>
              {post.published ? <><EyeOff className="h-3.5 w-3.5" /> Нийтлэлээс буулгах</> : 'Нийтлэх'}
            </button>
            <button type="button" onClick={() => setConfirm(true)} className={ghostButton} aria-label="Устгах"><Trash2 className="h-3.5 w-3.5" /></button>
          </>
        )}
      </div>

      {editing && !readOnly ? (
        <div className="mt-8 space-y-4">
          <input value={post.title} onChange={e => set({ title: e.target.value })} placeholder="Гарчиг" aria-label="Гарчиг" className="w-full bg-transparent text-3xl outline-none placeholder:text-ink/25" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }} />
          <textarea value={post.excerpt} onChange={e => set({ excerpt: e.target.value })} rows={2} placeholder="Товч агуулга (картан дээр харагдана)" aria-label="Товч агуулга" className={fieldClass} />
          <input value={post.cover} onChange={e => set({ cover: e.target.value.trim() })} placeholder="Нүүр зураг (https://…)" aria-label="Нүүр зураг" className={fieldClass} />
          <TagInput tags={post.tags} onChange={tags => set({ tags }, true)} />
          <div className="grid gap-6 lg:grid-cols-2">
            <textarea value={post.body} onChange={e => set({ body: e.target.value })} placeholder={'Markdown: ## гарчиг, **тод**, - жагсаалт, [холбоос](https://…), ![зураг](https://…)'} aria-label="Нийтлэлийн текст" className={cn(fieldClass, 'min-h-[60vh] font-mono text-sm leading-relaxed')} />
            <div className="hidden border-l border-ink/10 pl-6 lg:block"><Markdown body={post.body || '*Урьдчилан харах*'} /></div>
          </div>
          {!post.published && <p className="text-xs text-ink/55">Ноорог — «Нийтлэх» дарах хүртэл зочдод харагдахгүй.</p>}
        </div>
      ) : (
        <>
          <header className="mt-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/50">
              {post.published ? fmt(post.publishedAt) : <span className="text-brand">Ноорог</span>} · {readingMinutes(post.body)} мин унших
            </p>
            <h1 className="mt-3 text-4xl leading-tight sm:text-5xl" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>{post.title || 'Гарчиггүй'}</h1>
            {post.excerpt && <p className="mt-4 text-lg text-ink/65">{post.excerpt}</p>}
            {post.tags.length > 0 && <p className="mt-3 text-xs text-ink/45">{post.tags.map(t => `#${t}`).join(' ')}</p>}
          </header>
          {safeUrl(post.cover) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={safeUrl(post.cover)} alt="" className="mt-8 w-full border border-ink object-cover" />
          )}
          <div className="mt-10">{post.body.trim() ? <Markdown body={post.body} /> : <p className="text-ink/45">Хоосон нийтлэл.</p>}</div>
        </>
      )}

      <ConfirmDelete
        open={confirm}
        onOpenChange={setConfirm}
        title="Нийтлэлийг устгах уу?"
        description={`«${post.title || 'Гарчиггүй'}» бүр мөсөн устна.`}
        onConfirm={async () => {
          await remove(post.id);
          router.push('/blog');
        }}
      />
    </article>
  );
}
