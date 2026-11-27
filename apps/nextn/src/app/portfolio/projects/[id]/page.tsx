'use client';

import { use } from 'react';
import ProjectDetail from '@/features/portfolio/ProjectDetail';

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <ProjectDetail id={id} />;
}
