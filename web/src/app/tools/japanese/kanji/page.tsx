'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import KanjiApp from '@/features/kanji/KanjiApp';

export default function KanjiPage() {
  return (
    <ToolPageShell
      title="Ханз 漢字"
      description="JLPT N5, N4, N3-ын ханз: утга, он/кун уншлага, жишээ үг, давталт, тест."
      breadcrumbs={[
        { label: 'Хэрэгслүүд', href: '/hub#tools' },
        { label: 'Япон хэл', href: '/tools/japanese' },
        { label: 'Ханз' },
      ]}
    >
      <KanjiApp />
    </ToolPageShell>
  );
}
