'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import { TradingApp } from '@/features/trading/TradingApp';

export default function TradingPage() {
  return (
    <ToolPageShell
      title="Trading"
      description="Тэгээс эхлэн трейд сурах: хичээл, MT5 demo дадлага, тооцоолуур, журнал, AI багш."
      breadcrumbs={[
        { label: 'Хэрэгслүүд', href: '/hub#tools' },
        { label: 'Trading' },
      ]}
    >
      <TradingApp />
    </ToolPageShell>
  );
}
