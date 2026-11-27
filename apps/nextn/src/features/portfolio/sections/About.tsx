'use client';

import { Button } from '@/components/ui/button';
import { Loader2, Save, PlusCircle, Edit, Trash2 } from 'lucide-react';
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

export default function About() {
  const { firestore, user, isUserLoading } = useSupabase();
  const { isEditMode } = useEditMode();
  const { hobbies, loading: hobbiesLoading, deleteHobby } = useHobbies();
  const { toast } = useToast();
  const [personalInfo, setPersonalInfo] = useState<PersonalInfoType[]>([]);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editingInfoItem, setEditingInfoItem] =
    useState<PersonalInfoType | null>(null);
  const [editingInfoValue, setEditingInfoValue] = useState('');
  const [saving, setSaving] = useState(false);

  const pub = usePublicPortfolio();

  useEffect(() => {
    if (!user && pub) {
      setPersonalInfo((pub.profile?.personalInfo as PersonalInfoType[]) || []);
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
    return [...mainItems, ...remaining];
  }, [personalInfo]);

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
      className="relative scroll-mt-24 bg-[#f3f1ee] py-16 text-[#111] sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <h2 className="portal-title">About</h2>

        {(orderedInfo.length > 0 || isEditMode) && (
          <div className="mt-16">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c41212]">
              Profile
            </p>
            <div className="reveal-stagger mt-6 grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 md:grid-cols-5">
              {orderedInfo.map(info => (
                <div key={info.label} className="relative min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c41212]">
                    {getDisplayLabel(info.label)}
                  </p>
                  <p className="mt-1.5 break-words text-lg leading-tight">
                    {info.value}
                  </p>
                  {isEditMode && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute -right-2 -top-2 h-7 w-7"
                      onClick={() => handleEditInfoClick(info)}
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            {isEditMode && (
              <div className="mt-8 flex justify-center">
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
        )}

        <div id="hobbies" className="reveal-block mt-20">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c41212]">
            Hobbies
          </p>
          <h3 className="mt-2 font-display text-3xl sm:text-4xl">Сонирхол</h3>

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
