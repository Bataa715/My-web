'use client';

import { Button } from '@/components/ui/button';
import {
  Loader2,
  Save,
  PlusCircle,
  Edit,
  Trash2,
  Star,
  Cake,
  Calendar,
  Ruler,
  User,
  Sparkles,
  MapPin,
  Heart,
  Briefcase,
  GraduationCap,
  Globe,
  Music,
  Languages,
  Coffee,
  Gamepad2,
  type LucideIcon,
} from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { doc, getDoc, updateDoc } from '@/supabase/db';
import { useSupabase } from '@/supabase';
import type {
  UserProfile,
  PersonalInfoItem as PersonalInfoType,
} from '@/lib/types';
import { useEditMode } from '@/providers/EditModeContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useHobbies } from '@/features/portfolio/context/HobbyContext';
import { AddHobbyDialog } from '@/features/portfolio/dialogs/AddHobbyDialog';
import { EditHobbyDialog } from '@/features/portfolio/dialogs/EditHobbyDialog';
import { AddPersonalInfoDialog } from '@/features/portfolio/dialogs/AddPersonalInfoDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { usePublicPortfolio } from '@/features/portfolio/public';
import HobbyCarousel3D from './HobbyCarousel3D';

const displayLabelMap: Record<string, string> = {
  'Төрсөн өдөр': 'Bday',
};

const getDisplayLabel = (label: string) => displayLabelMap[label] || label;

/** Icons offered for profile facts; anything else falls back to a sparkle. */
const INFO_ICONS: Record<string, LucideIcon> = {
  Star, Cake, Calendar, Ruler, User, MapPin, Heart, Briefcase, GraduationCap, Globe, Music, Languages, Coffee, Gamepad2,
};

/** Values the sign-up flow pre-fills ("Энд … оруулна уу") are hidden from visitors. */
const isPlaceholder = (v: string) => /^Энд\s/.test(v.trim());

function InfoFiller({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('min-h-[88px] border-b border-r border-[#111]/15', className)}
      style={{ backgroundImage: 'repeating-linear-gradient(135deg, rgba(17,17,17,0.06) 0 1px, transparent 1px 9px)' }}
    />
  );
}

export default function About() {
  const { firestore, user, isUserLoading } = useSupabase();
  const { isEditMode } = useEditMode();
  const { hobbies, loading: hobbiesLoading, deleteHobby } = useHobbies();
  const { toast } = useToast();
  const [personalInfo, setPersonalInfo] = useState<PersonalInfoType[]>([]);
  const [ownerName, setOwnerName] = useState('');
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editingInfoItem, setEditingInfoItem] =
    useState<PersonalInfoType | null>(null);
  const [editingInfoValue, setEditingInfoValue] = useState('');
  const [saving, setSaving] = useState(false);

  const pub = usePublicPortfolio();

  useEffect(() => {
    if (!user && pub) {
      setPersonalInfo((pub.profile?.personalInfo as PersonalInfoType[]) || []);
      setOwnerName((pub.profile?.name as string) || '');
      return;
    }
    if (isUserLoading || !user || !firestore) return;

    const fetchUserData = async () => {
      try {
        const userDocRef = doc(firestore, 'users', user.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as UserProfile;
          setPersonalInfo(data.personalInfo || []);
          setOwnerName(data.name || '');
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();
  }, [user, firestore, isUserLoading, pub]);

  const orderedInfo = useMemo(() => {
    if (!personalInfo.length) return [];
    const infoMap = new Map(personalInfo.map(i => [i.label, i]));
    const order = ['Орд', 'Төрсөн өдөр', 'Нас', 'Өндөр', 'MBTI'];
    const mainItems = order
      .map(label => infoMap.get(label))
      .filter(Boolean) as PersonalInfoType[];
    const remaining = personalInfo.filter(i => !order.includes(i.label));
    const all = [...mainItems, ...remaining];
    return isEditMode ? all : all.filter(i => i.value && !isPlaceholder(i.value));
  }, [personalInfo, isEditMode]);

  const handleEditInfoClick = (info: PersonalInfoType) => {
    setEditingInfoItem(info);
    setEditingInfoValue(info.value);
    setIsEditingInfo(true);
  };

  const handleSavePersonalInfo = async () => {
    if (!user || !firestore || !editingInfoItem) {
      toast({
        title: 'Алдаа',
        description: 'Нэвтэрч орно уу.',
        variant: 'destructive',
      });
      return;
    }
    setSaving(true);
    try {
      const updatedInfo = personalInfo.map(info =>
        info.label === editingInfoItem.label
          ? { ...info, value: editingInfoValue }
          : info
      );
      const userDocRef = doc(firestore, 'users', user.uid);
      await updateDoc(userDocRef, { personalInfo: updatedInfo });
      setPersonalInfo(updatedInfo);
      setIsEditingInfo(false);
      setEditingInfoItem(null);
      toast({ title: 'Амжилттай', description: 'Мэдээлэл шинэчлэгдлээ.' });
    } catch (error) {
      console.error('Error saving personal info:', error);
      toast({
        title: 'Алдаа',
        description: 'Мэдээлэл хадгалахад алдаа гарлаа.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="about"
      data-section="about"
      className="relative scroll-mt-24 overflow-hidden bg-[#f3f1ee] py-16 text-[#111] sm:py-24"
    >
      {/* faint guides and a large outlined glyph, as in the hero */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[4%] w-px bg-black/[0.07]" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-[4%] w-px bg-black/[0.07]" />
      <span
        aria-hidden
        lang="ja"
        className="hero-glyph pointer-events-none absolute -right-4 top-24 select-none text-[34vw] leading-none md:text-[18vw]"
      >
        私
      </span>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-8">
        <h2 className="portal-title">About</h2>

        {(orderedInfo.length > 0 || isEditMode) && (
          <div className="mt-14 grid gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)] md:gap-14">
            <div className="reveal-block">
              <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#c41212]">
                <span className="h-px w-8 bg-[#c41212]" aria-hidden />
                Profile · 01
              </p>
              <h3 className="mt-4 font-display text-4xl leading-[1.05] sm:text-5xl">
                Намайг
                <br />
                таниулъя
              </h3>
              {ownerName && (
                <p className="mt-5 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#111]/60">{ownerName}</p>
              )}
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#111]/60">
                Хэн бэ, юунд дуртай вэ — товчхондоо.
              </p>
            </div>

            <div>
              <dl className="reveal-stagger grid grid-cols-2 border-l border-t border-[#111]/15 sm:grid-cols-3">
                {orderedInfo.map(info => {
                  const Icon = INFO_ICONS[info.icon ?? ''] ?? Sparkles;
                  return (
                    <div
                      key={info.label}
                      className="group relative min-w-0 border-b border-r border-[#111]/15 bg-white/40 px-4 py-5 transition-colors hover:bg-white sm:px-5 sm:py-6"
                    >
                      <span
                        aria-hidden
                        className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#c41212] transition-transform duration-500 group-hover:scale-x-100"
                      />
                      <dt className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c41212]">
                        <Icon className="h-3.5 w-3.5" aria-hidden />
                        {getDisplayLabel(info.label)}
                      </dt>
                      <dd className={cn('mt-2 break-words text-xl leading-tight sm:text-2xl', isPlaceholder(info.value) && 'text-[#111]/35')}>
                        {info.value}
                      </dd>
                      {isEditMode && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute right-1 top-1 h-7 w-7"
                          onClick={() => handleEditInfoClick(info)}
                          aria-label={`${info.label} засах`}
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  );
                })}
                {/* Fill the last row so the grid ends on a clean edge (2 columns on phones, 3 above). */}
                {orderedInfo.length % 2 === 1 && <InfoFiller className="sm:hidden" />}
                {orderedInfo.length % 3 !== 0 && (
                  <InfoFiller className={cn('hidden sm:block', orderedInfo.length % 3 === 1 ? 'sm:col-span-2' : 'sm:col-span-1')} />
                )}
              </dl>
              {isEditMode && (
                <div className="mt-6 flex justify-center">
                  <AddPersonalInfoDialog
                    onAdd={newInfo => setPersonalInfo(prev => [...prev, newInfo])}
                  >
                    <button className="inline-flex items-center gap-2 border border-dashed border-[#111]/40 px-5 py-3 text-sm hover:border-[#c41212] hover:text-[#c41212]">
                      <PlusCircle className="h-4 w-4" />
                      Мэдээлэл нэмэх
                    </button>
                  </AddPersonalInfoDialog>
                </div>
              )}
            </div>
          </div>
        )}

        <div id="hobbies" className="reveal-block mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111] pb-4">
            <div>
              <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#c41212]">
                <span className="h-px w-8 bg-[#c41212]" aria-hidden />
                Hobbies · 02
              </p>
              <h3 className="mt-3 font-display text-4xl sm:text-5xl">Сонирхол</h3>
            </div>
            {hobbies.length > 0 && (
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#111]/55">
                {String(hobbies.length).padStart(2, '0')} сонирхол · чирж эсвэл ← → товчоор үзнэ
              </p>
            )}
          </div>

          {hobbiesLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-[#c41212]" />
            </div>
          ) : hobbies.length === 0 && !isEditMode ? (
            <p className="mt-8 text-sm text-[#111]/45">Хобби олдсонгүй.</p>
          ) : hobbies.length > 0 ? (
            <HobbyCarousel3D
              hobbies={hobbies}
              renderActions={
                isEditMode
                  ? hobby => (
                      <div className="flex gap-1 bg-[#f3f1ee]/90" onPointerDown={e => e.stopPropagation()}>
                        <EditHobbyDialog hobby={hobby}>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </EditHobbyDialog>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Устгахдаа итгэлтэй байна уу?</AlertDialogTitle>
                              <AlertDialogDescription>"{hobby.title}" хоббиг устгах гэж байна.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Цуцлах</AlertDialogCancel>
                              <AlertDialogAction onClick={() => hobby.id && deleteHobby(hobby.id)}>Устгах</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    )
                  : undefined
              }
            />
          ) : null}

          {isEditMode && (
            <div className="mt-8 flex justify-center">
              <AddHobbyDialog>
                <button className="inline-flex items-center gap-2 border border-dashed border-[#111]/40 px-5 py-3 text-sm hover:border-[#c41212] hover:text-[#c41212]">
                  <PlusCircle className="h-4 w-4" />
                  Хобби нэмэх
                </button>
              </AddHobbyDialog>
            </div>
          )}
        </div>
      </div>

      <Dialog open={isEditingInfo} onOpenChange={setIsEditingInfo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>"{editingInfoItem?.label}"-г засах</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="info-value" className="text-right">
                Утга
              </Label>
              <Input
                id="info-value"
                value={editingInfoValue}
                onChange={e => setEditingInfoValue(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setIsEditingInfo(false);
                  setEditingInfoItem(null);
                }}
              >
                Цуцлах
              </Button>
            </DialogClose>
            <Button type="button" onClick={handleSavePersonalInfo} disabled={saving}>
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}{' '}
              Хадгалах
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
