'use client';

import { BookOpen, Brain, ShieldCheck } from 'lucide-react';
import { LESSONS } from '@/features/cyber/curriculum/lessons';
import { QUESTIONS, DOMAINS, type Domain } from '@/features/cyber/quiz/questions';
import { useProgress } from '@/features/cyber/store/progress';
import { LearnHeading, ModuleGrid } from '@/features/tools/LearningShell';
import type { PageProps } from './learnTypes';

export function Home({ goTab, goLesson }: Pick<PageProps, 'goTab'> & { goLesson: (d: Domain) => void }) {
  const done = useProgress(s => s.lessonsDone);
  const qstats = useProgress(s => s.qstats);
  const lessonCount = Object.keys(LESSONS).length;

  // per-domain accuracy from the questions answered so far
  const accuracy = (d: Domain) => {
    let seen = 0;
    let right = 0;
    for (const q of QUESTIONS) {
      if (q.domain !== d) continue;
      const st = qstats[q.id];
      if (!st) continue;
      seen += st.seen;
      right += st.correct;
    }
    return seen ? right / seen : undefined;
  };

  return (
    <div className="space-y-10">
      <div>
        <ModuleGrid
          items={[
            { id: 'lessons', title: 'Хичээл', text: `${lessonCount} гүнзгий сэдэв — зүйрлэл, диаграм, халдлага → илрүүлэх → хамгаалах.`, icon: BookOpen, onClick: () => goTab('lessons'), meta: 'Эхлэх' },
            { id: 'test', title: 'Тест', text: `${QUESTIONS.length} асуулт — сэдвээр дадлага, цаг хэмжсэн шалгалт, тайлбартай.`, icon: Brain, onClick: () => goTab('test'), meta: 'Эхлэх' },
          ]}
        />
      </div>

      <div>
        <LearnHeading title="Сэдвүүд" sub="Сэдэв бүрийн явц, тестийн оноо." />
        <ModuleGrid
          numbered
          items={DOMAINS.filter(d => LESSONS[d]).map(d => {
            const acc = accuracy(d);
            return {
              id: d,
              title: LESSONS[d].titleMn,
              text: LESSONS[d].titleEn,
              icon: ShieldCheck,
              onClick: () => goLesson(d),
              done: !!done[d],
              progress: acc ?? (done[d] ? 1 : 0),
              meta: acc !== undefined ? `${Math.round(acc * 100)}% зөв` : done[d] ? 'Судалсан' : 'Эхлээгүй',
            };
          })}
        />
      </div>
    </div>
  );
}
