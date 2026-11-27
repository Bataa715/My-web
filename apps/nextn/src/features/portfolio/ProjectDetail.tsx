'use client';

import Link from 'next/link';
import { ArrowLeft, ExternalLink, Github } from 'lucide-react';
import { useSupabase } from '@/supabase';
import HomeProviders from '@/features/portfolio/context/HomeProviders';
import { useProjects } from '@/features/portfolio/context/ProjectContext';
import { PublicPortfolioProvider, usePublicPortfolio } from '@/features/portfolio/public';
import TechIcon from '@/components/common/TechIcon';

/** Case-study page for one project. Works for the owner and for visitors. */
export default function ProjectDetail({ id }: { id: string }) {
  const { user } = useSupabase();
  const body = (
    <HomeProviders>
      <Detail id={id} />
    </HomeProviders>
  );
  return user ? body : <PublicPortfolioProvider>{body}</PublicPortfolioProvider>;
}

function Detail({ id }: { id: string }) {
  const { projects, loading } = useProjects();
  const pub = usePublicPortfolio();
  const project = projects.find(p => p.id === id);
  const waiting = loading || pub?.status === 'loading';

  if (waiting) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#111]/15 border-t-[#c41212]" aria-label="Ачаалж байна" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-xl">Төсөл олдсонгүй.</p>
        <Link href="/#projects" className="mt-6 inline-flex items-center gap-2 text-sm text-[#c41212] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Бүх төсөл
        </Link>
      </div>
    );
  }

  const sections = [
    { title: 'Асуудал', body: project.problem },
    { title: 'Шийдэл', body: project.solution },
    { title: 'Үр дүн', body: project.result },
  ].filter(s => s.body?.trim());

  return (
    <article className="mx-auto max-w-4xl px-4 pb-24 pt-10 text-[#111] sm:px-8">
      <Link
        href="/#projects"
        className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111]/60 hover:text-[#c41212]"
      >
        <ArrowLeft className="h-4 w-4" /> Бүх төсөл
      </Link>

      <header className="mt-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#c41212]">{project.category || 'Project'}</p>
        <h1
          className="mt-2 text-[clamp(2.25rem,6vw,4.5rem)] uppercase leading-[0.95] tracking-[0.03em]"
          style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}
        >
          {project.name}
        </h1>
        {project.role && <p className="mt-3 text-sm text-[#111]/65">Миний үүрэг: {project.role}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#c41212] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#a50f0f]"
            >
              <ExternalLink className="h-4 w-4" /> Live үзэх
            </a>
          )}
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#111] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#111] hover:text-white"
            >
              <Github className="h-4 w-4" /> Код
            </a>
          )}
        </div>
      </header>

      {project.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.image} alt={project.name} className="mt-10 w-full border border-[#111] object-cover" />
      )}

      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_240px]">
        <div className="space-y-8">
          <p className="whitespace-pre-line text-[15px] leading-relaxed text-[#111]/80">{project.description}</p>
          {sections.map(s => (
            <section key={s.title}>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c41212]">{s.title}</h2>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-[#111]/80">{s.body}</p>
            </section>
          ))}
        </div>
        {project.technologies.length > 0 && (
          <aside>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#111]/60">Технологи</h2>
            <ul className="mt-3 flex flex-wrap gap-2 md:flex-col">
              {project.technologies.map(t => (
                <li key={t} className="inline-flex items-center gap-2 border border-[#111]/20 bg-white px-3 py-1.5 text-sm">
                  <TechIcon techName={t} className="h-4 w-4" /> {t}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {project.gallery && project.gallery.length > 0 && (
        <section className="mt-14">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#111]/60">Зургууд</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {project.gallery.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={src} alt={`${project.name} — ${i + 1}`} loading="lazy" className="w-full border border-[#111]/20 object-cover" />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
