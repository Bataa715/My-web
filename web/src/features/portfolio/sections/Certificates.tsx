'use client';

import { useState } from 'react';
import { Award, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDelete, fieldClass, ghostButton, primaryButton } from '@/components/common/workspace-ui';
import { useEditMode } from '@/providers/EditModeContext';
import { usePortfolioCollection, toCertificate, type Certificate } from '../portfolio-data';

const EMPTY = { title: '', issuer: '', date: '', url: '', credentialId: '', image: '' };
const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : '');

const formatDate = (d: string) => {
  if (!/^\d{4}(-\d{2})?/.test(d)) return d;
  const [y, m] = d.split('-');
  return m ? `${y}.${m}` : y;
};

/** Certificates and courses: newest first; editable in edit mode. */
export default function Certificates() {
  const { items, loading, readOnly, add, update, remove } = usePortfolioCollection<Certificate>('certificates', toCertificate);
  const { isEditMode } = useEditMode();
  const editing = isEditMode && !readOnly;
  const [form, setForm] = useState<(typeof EMPTY & { id?: string }) | null>(null);
  const [confirm, setConfirm] = useState<Certificate | null>(null);
  const list = [...items].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  if (!loading && list.length === 0 && !editing) return null;

  const save = async () => {
    if (!form || readOnly || !form.title.trim()) return;
    const data = { ...form, title: form.title.trim(), url: safeUrl(form.url.trim()), image: safeUrl(form.image.trim()) };
    delete (data as { id?: string }).id;
    if (form.id) update(form.id, data, true);
    else await add(data);
    setForm(null);
  };

  return (
    <section className="bg-paper py-16 text-ink sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <h2 className="portal-title">Certificates</h2>
        {list.length > 0 && <p className="mt-6 text-center text-xs uppercase tracking-[0.2em] text-ink/45">{list.length} сертификат ба сургалт</p>}

        <ul className="mt-14 grid gap-4 sm:grid-cols-2">
          {list.map(c => (
            <li key={c.id} className="group relative flex gap-4 border border-ink bg-surface p-5">
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image} alt="" className="h-16 w-16 shrink-0 border border-ink/10 object-cover" loading="lazy" />
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center border border-ink/15 text-brand"><Award className="h-7 w-7" aria-hidden /></span>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/50">{[c.issuer, formatDate(c.date)].filter(Boolean).join(' · ')}</p>
                <h3 className="mt-1 text-lg leading-snug">{c.title}</h3>
                {c.credentialId && <p className="mt-1 truncate font-mono text-[11px] text-ink/50">ID: {c.credentialId}</p>}
                {c.url && (
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-brand hover:underline">
                    Баталгаажуулах <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                )}
              </div>
              {editing && (
                <div className="absolute right-2 top-2 flex gap-1">
                  <button type="button" onClick={() => setForm({ ...c })} className="bg-paper p-1.5 hover:text-brand" aria-label={`${c.title} засах`}><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setConfirm(c)} className="bg-paper p-1.5 hover:text-brand" aria-label={`${c.title} устгах`}><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              )}
            </li>
          ))}
          {editing && (
            <li>
              <button type="button" onClick={() => setForm({ ...EMPTY })} className="flex h-full min-h-[110px] w-full items-center justify-center gap-2 border border-dashed border-ink/40 text-sm text-ink/60 hover:border-ink hover:text-ink">
                <Plus className="h-4 w-4" /> Сертификат нэмэх
              </button>
            </li>
          )}
        </ul>
      </div>

      <Dialog open={!!form} onOpenChange={o => !o && setForm(null)}>
        <DialogContent className="rounded-none border-ink">
          <DialogHeader>
            <DialogTitle>{form?.id ? 'Сертификат засах' : 'Сертификат нэмэх'}</DialogTitle>
          </DialogHeader>
          {form && (
            <form
              onSubmit={e => {
                e.preventDefault();
                void save();
              }}
              className="space-y-3"
            >
              {([
                ['title', 'Нэр *', 'AWS Cloud Practitioner'],
                ['issuer', 'Олгосон байгууллага', 'Amazon Web Services'],
                ['date', 'Огноо (YYYY-MM)', '2026-05'],
                ['url', 'Баталгаажуулах холбоос', 'https://…'],
                ['credentialId', 'Гэрчилгээний дугаар', ''],
                ['image', 'Зураг / лого (URL)', 'https://…'],
              ] as const).map(([k, label, ph]) => (
                <label key={k} className="block text-xs text-ink/60">
                  {label}
                  <input value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} placeholder={ph} required={k === 'title'} className={`${fieldClass} mt-1`} />
                </label>
              ))}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setForm(null)} className={ghostButton}>Болих</button>
                <button type="submit" className={primaryButton}>Хадгалах</button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!confirm}
        onOpenChange={o => !o && setConfirm(null)}
        title="Сертификатыг устгах уу?"
        description={confirm ? `«${confirm.title}»` : ''}
        onConfirm={() => {
          if (confirm) void remove(confirm.id);
        }}
      />
    </section>
  );
}
