'use client';

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from 'react';
import type { Skill } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useSupabase, useMemoSupabase } from '@/supabase';
import { usePublicPortfolio } from '@/features/portfolio/public';
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  query,
  orderBy,
  Timestamp,
  serverTimestamp,
  writeBatch,
} from '@/supabase/db';
import { readCache, writeCache } from '@/lib/local-cache';

interface SkillsContextType {
  skills: Skill[];
  loading: boolean;
  addSkillGroup: (group: Omit<Skill, 'id' | 'createdAt'>) => Promise<void>;
  updateSkillGroup: (
    id: string,
    updates: Partial<Omit<Skill, 'id' | 'createdAt'>>
  ) => Promise<void>;
  deleteSkillGroup: (id: string) => Promise<void>;
}

const SkillsContext = createContext<SkillsContextType | undefined>(undefined);

const initialSkillsData: Omit<Skill, 'id' | 'createdAt'>[] = [];

export function SkillsProvider({ children }: { children: ReactNode }) {
  const { firestore, user } = useSupabase();
  const pub = usePublicPortfolio();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const skillsCollectionRef = useMemoSupabase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `users/${user.uid}/skills`);
  }, [user, firestore]);

  useEffect(() => {
    if (!skillsCollectionRef || !user) {
      if (!user && pub) {
        setSkills(
          pub.collections.skills
            .map(d => ({ id: d.id, ...d.data, createdAt: (d.data.createdAt as Timestamp)?.toDate?.() }) as Skill)
            .sort((a, b) => ((a.createdAt as Date)?.getTime?.() ?? 0) - ((b.createdAt as Date)?.getTime?.() ?? 0))
        );
        setLoading(pub.status === 'loading');
        return;
      }
      if (!user) {
        setLoading(false);
        setSkills([]);
      }
      return;
    }

    // 1. Hydrate from cache
    const cacheKey = `skills::${user.uid}`;
    const cached = readCache<Skill[]>(cacheKey);
    if (cached && cached.length) {
      setSkills(cached);
      setLoading(false);
    }

    // 2. Live snapshot
    const q = query(skillsCollectionRef, orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(
      q,
      snapshot => {
        const skillsList = snapshot.docs.map(d => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            createdAt: (data.createdAt as Timestamp)?.toDate(),
          } as Skill;
        });
        setSkills(skillsList);
        writeCache(cacheKey, skillsList);
        setLoading(false);
      },
      () => {
        toast({
          title: 'Алдаа',
          description: 'Ур чадваруудыг дуудахад алдаа гарлаа.',
          variant: 'destructive',
        });
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [pub, skillsCollectionRef, toast, user, firestore]);

  const addSkillGroup = async (group: Omit<Skill, 'id' | 'createdAt'>) => {
    if (!skillsCollectionRef) return;
    try {
      const newGroup = { ...group, createdAt: serverTimestamp() };
      const docRef = await addDoc(skillsCollectionRef, newGroup);
      setSkills(prev => [
        ...prev,
        { ...group, id: docRef.id, createdAt: new Date() } as Skill,
      ]);
      toast({
        title: 'Амжилттай',
        description: 'Шинэ ур чадварын бүлэг нэмэгдлээ.',
      });
    } catch (error) {
      toast({
        title: 'Алдаа',
        description: 'Бүлэг нэмэхэд алдаа гарлаа.',
        variant: 'destructive',
      });
    }
  };

  const updateSkillGroup = async (
    id: string,
    updates: Partial<Omit<Skill, 'id' | 'createdAt'>>
  ) => {
    if (!user || !firestore) return;
    const originalSkills = skills;
    setSkills(prev =>
      prev.map(s => (s.id === id ? ({ ...s, ...updates } as Skill) : s))
    );
    try {
      const skillDoc = doc(firestore, `users/${user.uid}/skills`, id);
      await updateDoc(skillDoc, updates);
      toast({
        title: 'Амжилттай',
        description: 'Ур чадварын бүлэг шинэчлэгдлээ.',
      });
    } catch (error) {
      setSkills(originalSkills);
      console.error('Error updating skill group: ', error);
      toast({
        title: 'Алдаа',
        description: 'Бүлэг шинэчлэхэд алдаа гарлаа.',
        variant: 'destructive',
      });
    }
  };

  const deleteSkillGroup = async (id: string) => {
    if (!user || !firestore) return;
    const originalSkills = [...skills];
    const skillToDelete = skills.find(s => s.id === id);
    if (!skillToDelete) return;
    setSkills(prev => prev.filter(s => s.id !== id));
    try {
      const skillDoc = doc(firestore, `users/${user.uid}/skills`, id);
      await deleteDoc(skillDoc);
      toast({
        title: 'Амжилттай',
        description: `"${skillToDelete.name}" бүлэг устгагдлаа.`,
      });
    } catch (error) {
      setSkills(originalSkills);
      console.error('Error deleting skill group: ', error);
      toast({
        title: 'Алдаа',
        description: 'Бүлэг устгахад алдаа гарлаа.',
        variant: 'destructive',
      });
    }
  };

  return (
    <SkillsContext.Provider
      value={{
        skills,
        loading,
        addSkillGroup,
        updateSkillGroup,
        deleteSkillGroup,
      }}
    >
      {children}
    </SkillsContext.Provider>
  );
}

export function useSkills() {
  const context = useContext(SkillsContext);
  if (context === undefined) {
    throw new Error('useSkills must be used within a SkillsProvider');
  }
  return context;
}
