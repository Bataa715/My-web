import { BlogPostRoute } from '@/features/portfolio/blog/BlogRoutes';

export default async function BlogPostPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ edit?: string }> }) {
  const [{ id }, { edit }] = await Promise.all([params, searchParams]);
  return <BlogPostRoute id={id} edit={edit === '1'} />;
}
