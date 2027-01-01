'use client';

import { useRef, useState } from 'react';
import { Check, Download, Loader2, LogOut, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSupabase } from '@/supabase';
import { signOut } from '@/supabase/auth';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/hooks/use-toast';
import { ACCENTS } from '@/lib/appearance';
import { ConfirmDelete, ghostButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import ReminderToggle from '@/features/pwa/ReminderToggle';
import SyncConflicts from './SyncConflicts';
import { exportUserData, restoreUserData, validateBackup, type Backup } from './backup';

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-ink/10 bg-surface/60 p-6">
      <h2 className="mb-4 text-[13px] font-semibold text-ink/60">{title}</h2>
      {children}
    </section>
  );
}

export default function SettingsApp() {
  const { firestore, user, auth } = useSupabase();
  const router = useRouter();
  const { toast } = useToast();
  const { appearance, setAppearance } = useTheme();
  const [busy, setBusy] = useState<'export' | 'restore' | null>(null);
  const [progress, setProgress] = useState('');
  const [pending, setPending] = useState<Backup | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const exportData = async () => {
    if (!firestore || !user) return;
    setBusy('export');
    try {
      const data = await exportUserData(firestore, user.uid);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `batmyagmar-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      const count = Object.values(data.collections).reduce((s, l) => s + l.length, 0);
      toast({ title: 'Нөөц татагдлаа', description: `${count} бичлэг` });
    } catch {
      toast({ title: 'Экспорт хийж чадсангүй', variant: 'destructive' });
    } finally {
      setBusy(null);
    }
  };

  const pickFile = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      const error = validateBackup(parsed);
      if (error) {
        toast({ title: 'Файл тохирохгүй', description: error, variant: 'destructive' });
        return;
      }
      setPending(parsed as Backup);
    } catch {
      toast({ title: 'JSON файл уншиж чадсангүй', variant: 'destructive' });
    }
  };

  const restore = async () => {
    if (!firestore || !user || !pending) return;
    setBusy('restore');
    try {
      const n = await restoreUserData(firestore, user.uid, pending, (d, t) => setProgress(`${d}/${t}`));
      toast({ title: 'Сэргээлээ', description: `${n} бичлэг` });
    } catch {
      toast({ title: 'Сэргээх явцад алдаа гарлаа', description: 'Хэсэг нь сэргээгдсэн байж магадгүй. Дахин оролдоно уу.', variant: 'destructive' });
    } finally {
      setBusy(null);
      setProgress('');
      setPending(null);
    }
  };

  return (
    <div className="classic-ui mx-auto w-full max-w-2xl space-y-4 px-4 pb-24 pt-8 sm:px-8">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Тохиргоо</h1>

      <SyncConflicts />

      <Card title="Онцлох өнгө">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Онцлох өнгө">
          {ACCENTS.map(a => (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={appearance.accent === a.id}
              title={a.label}
              onClick={() => setAppearance({ ...appearance, accent: a.id })}
              className={cn('grid h-9 w-9 place-items-center rounded-full ring-2 ring-offset-2 ring-offset-[var(--paper)] transition', appearance.accent === a.id ? 'ring-ink' : 'ring-transparent hover:ring-ink/30')}
              style={{ background: a.light }}
            >
              {appearance.accent === a.id && <Check className="h-4 w-4 text-white" aria-hidden />}
              <span className="sr-only">{a.label}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card title="Сануулга">
        <ReminderToggle />
      </Card>

      <Card title="Өгөгдөл">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportData} disabled={busy !== null} className={cn(primaryButton, 'rounded-full')}>
            {busy === 'export' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Нөөц татах
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy !== null} className={cn(ghostButton, 'rounded-full')}>
            {busy === 'restore' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Сэргээх {progress}
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) void pickFile(f); e.target.value = ''; }} />
        </div>
      </Card>

      <Card title="Бүртгэл">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">{user?.email}</p>
          <button
            type="button"
            onClick={async () => {
              if (!auth) return;
              if (await signOut(auth)) router.push('/login');
            }}
            className={cn(ghostButton, 'rounded-full')}
          >
            <LogOut className="h-3.5 w-3.5" /> Гарах
          </button>
        </div>
      </Card>

      <ConfirmDelete
        open={!!pending}
        onOpenChange={o => !o && setPending(null)}
        title="Нөөцөөс сэргээх үү?"
        description={pending ? `${new Date(pending.exportedAt).toLocaleString('mn-MN')} огнооны нөөцөөс ${Object.values(pending.collections).reduce((s, l) => s + l.length, 0)} бичлэг сэргээнэ. Ижил бичлэгүүд солигдоно.` : ''}
        onConfirm={restore}
        confirmLabel="Сэргээх"
      />
    </div>
  );
}
