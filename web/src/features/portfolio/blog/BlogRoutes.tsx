'use client';

import type { ReactNode } from 'react';
import { useSupabase } from '@/supabase';
import { PublicPortfolioProvider } from '../public';
import { BlogIndex, BlogPostPage } from './BlogViews';

/** Visitors read the published copy; the signed-in owner reads and edits their own. */
function Audience({ children }: { children: ReactNode }) {
  const { user } = useSupabase();
  return user ? <>{children}</> : <PublicPortfolioProvider>{children}</PublicPortfolioProvider>;
}

export function BlogIndexRoute() {
  return (
    <Audience>
      <BlogIndex />
    </Audience>
  );
}

export function BlogPostRoute({ id, edit }: { id: string; edit: boolean }) {
  return (
    <Audience>
      <BlogPostPage id={id} startEditing={edit} />
    </Audience>
  );
}
