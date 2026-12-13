'use client';

import { useRef, useState } from 'react';
import { Check, Download, Laptop, Loader2, LogOut, Moon, Sun, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSupabase } from '@/supabase';
import { signOut } from '@/supabase/auth';
import { useTheme } from '@/providers/ThemeProvider';
import { useLanguage } from '@/providers/I18nContext';
import { useActivity } from '@/features/progress/ActivityProvider';
import { useToast } from '@/hooks/use-toast';
import { ACCENTS, BACKDROPS, type ThemeMode } from '@/lib/appearance';
import { ConfirmDelete, ghostButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import ReminderToggle from '@/features/pwa/ReminderToggle';
import SyncConflicts from './SyncConflicts';
import { exportUserData, restoreUserData, validateBackup, type Backup } from './backup';

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-ink/15 py-8 md:grid-cols-[240px_minmax(0,1fr)]">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="mt-1 text-xs text-ink/55">{description}</p>}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; label: string; icon?: React.ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap border border-ink/20">
      {options.map(o => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={cn('inline-flex items-center gap-1.5 px-3 py-2 text-xs transition-colors', value === o.v ? 'bg-brand text-white' : 'hover:bg-ink/5')}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function SettingsApp() {
  const { firestore, user, auth } = useSupabase();
  const router = useRouter();
  const { toast } = useToast();
  const { appearance, setAppearance } = useTheme();
  const { language, setLanguage, languages } = useLanguage();
  const { preferences, setPreferences } = useActivity();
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
      a.download = `myword-backup-${new Date().toISOString().slice(0, 10)}.json`;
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
    <div className="mx-auto w-full max-w-4xl px-4 pb-24 pt-6 sm:px-8">
      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-brand">Workspace</p>
      <h1 className="mt-1 mb-6 text-3xl sm:text-4xl" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>Тохиргоо</h1>

      <Section title="Загвар" description="Бүх төхөөрөмж дээр ижил харагдана.">
        <Segmented<ThemeMode>
          label="Өнгөний горим"
          value={appearance.mode}
          onChange={mode => setAppearance({ ...appearance, mode })}
          options={[
            { v: 'light', label: 'Цайвар', icon: <Sun className="h-3.5 w-3.5" /> },
            { v: 'dark', label: 'Бараан', icon: <Moon className="h-3.5 w-3.5" /> },
            { v: 'system', label: 'Системийн', icon: <Laptop className="h-3.5 w-3.5" /> },
          ]}
        />
        <div>
          <p className="mb-2 text-xs text-ink/60">Арын өнгө</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Арын өнгө">
            {BACKDROPS.map(b => {
              const on = appearance.backdrop === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setAppearance({ ...appearance, backdrop: b.id })}
                  className={cn('border p-1.5 text-left text-xs transition', on ? 'border-ink' : 'border-ink/20 hover:border-ink/50')}
                >
                  <span className="flex h-12 overflow-hidden" aria-hidden>
                    <span className="flex flex-1 items-end p-1.5" style={{ background: b.light.paper }}>
                      <span className="h-4 w-full shadow-sm" style={{ background: b.light.surface }} />
                    </span>
                    <span className="flex flex-1 items-end p-1.5" style={{ background: b.dark.paper }}>
                      <span className="h-4 w-full" style={{ background: b.dark.surface }} />
                    </span>
                  </span>
                  <span className="mt-1.5 flex items-center justify-between px-0.5">
                    {b.label}
                    {on && <Check className="h-3.5 w-3.5" aria-hidden />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs text-ink/60">Онцлох өнгө</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Онцлох өнгө">
            {ACCENTS.map(a => (
              <button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={appearance.accent === a.id}
                onClick={() => setAppearance({ ...appearance, accent: a.id })}
                className={cn('flex items-center gap-2 border px-3 py-2 text-xs', appearance.accent === a.id ? 'border-ink' : 'border-ink/20 hover:border-ink/50')}
              >
                <span className="h-4 w-4" style={{ background: a.light }} aria-hidden />
                {a.label}
                {appearance.accent === a.id && <Check className="h-3.5 w-3.5" aria-hidden />}
              </button>
            ))}
          </div>
        </div>
        <Segmented
          label="Нягтрал"
          value={appearance.density}
          onChange={density => setAppearance({ ...appearance, density })}
          options={[{ v: 'comfortable', label: 'Чөлөөтэй' }, { v: 'compact', label: 'Нягт' }]}
        />
        <div>
          <p className="mb-2 text-xs text-ink/60">Шинэ жилийн чимэглэл 🎄</p>
          <Segmented
            label="Шинэ жилийн чимэглэл"
            value={appearance.season}
            onChange={season => setAppearance({ ...appearance, season })}
            options={[{ v: 'auto', label: 'Автомат' }, { v: 'on', label: 'Асаах' }, { v: 'off', label: 'Унтраах' }]}
          />
          <p className="mt-1.5 text-xs text-ink/55">Цас, гэрлэн чимэглэл. «Автомат» — 12-р сарын 1-ээс 1-р сарын 15 хүртэл.</p>
        </div>
      </Section>

      <Section title="Workspace">
        <div>
          <p className="mb-2 text-xs text-ink/60">Нэвтэрсний дараа нээх хуудас</p>
          <Segmented
            label="Нээх хуудас"
            value={appearance.landing}
            onChange={landing => setAppearance({ ...appearance, landing })}
            options={[{ v: '/', label: 'Нүүр' }, { v: '/dashboard', label: 'Хянах самбар' }]}
          />
        </div>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={preferences.gamification}
            onChange={e => setPreferences({ ...preferences, gamification: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[var(--brand)]"
          />
          <span>
            <span className="block text-sm">XP, түвшин, өдрийн даалгавар харуулах</span>
            <span className="block text-xs text-ink/55">Унтраасан ч үйл ажиллагаа Analytics-д бүртгэгдсээр байна.</span>
          </span>
        </label>
      </Section>

      <Section title="Хэл" description="Интерфейсийн хэл. Хичээлийн агуулга өөрийн хэлээрээ үлдэнэ.">
        <Segmented
          label="Хэл"
          value={language}
          onChange={setLanguage}
          options={languages.map(l => ({ v: l.code, label: `${l.flag} ${l.name}` }))}
        />
      </Section>

      <Section title="Сануулга" description="Англи, япон хэл, Full Stack, кибер хичээлээ давтахыг сануулах мэдэгдэл (өглөө 09:00, орой 20:00).">
        <ReminderToggle />
      </Section>

      <Section title="Офлайн ба синк" description="Интернэтгүй үед хийсэн өөрчлөлт энэ төхөөрөмжид хадгалагдаж, холбогдмогц илгээгдэнэ. Өөр төхөөрөмж дээр зэрэг өөрчилсөн бол нөгөө хувилбар энд үлдэнэ.">
        <SyncConflicts />
      </Section>

      <Section title="Өгөгдөл" description="Бүх өгөгдлөө JSON файлаар татаж авах эсвэл нөөцөөс сэргээх.">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportData} disabled={busy !== null} className={primaryButton}>
            {busy === 'export' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Нөөц татах
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy !== null} className={ghostButton}>
            {busy === 'restore' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Нөөцөөс сэргээх {progress}
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) void pickFile(f); e.target.value = ''; }} />
        </div>
        <p className="text-xs text-ink/55">Сэргээхэд ижил ID-тай бичлэгүүд файлынхаар солигдоно, бусад нь хэвээр үлдэнэ.</p>
      </Section>

      <Section title="Бүртгэл">
        <p className="text-sm">{user?.email}</p>
        <button
          type="button"
          onClick={async () => {
            if (!auth) return;
            if (await signOut(auth)) router.push('/login');
          }}
          className={ghostButton}
        >
          <LogOut className="h-3.5 w-3.5" /> Гарах
        </button>
        <p className="text-xs text-ink/55">
          Бүртгэлээ бүрмөсөн устгах нь серверийн эрх шаарддаг тул одоогоор сайтаас хийх боломжгүй. Устгуулах бол эхлээд өгөгдлөө татаж аваад эзэмшигчтэй холбогдоно уу.
        </p>
      </Section>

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
