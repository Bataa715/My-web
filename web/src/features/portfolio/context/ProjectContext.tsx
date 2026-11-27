'use client';

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from 'react';
import type { Project } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useSupabase } from '@/supabase';
import { usePublicPortfolio } from '@/features/portfolio/public';
import {
  collection,
  onSnapshot,
  doc,
  query,
  orderBy,
  Timestamp,
  serverTimestamp,
  writeBatch,
  addDoc,
  deleteDoc,
  updateDoc,
} from '@/supabase/db';
import { readCache, writeCache, clearCache } from '@/lib/local-cache';

interface ProjectContextType {
  projects: Project[];
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => Promise<void>;
  updateProject: (
    projectId: string,
    project: Partial<Omit<Project, 'id' | 'createdAt'>>
  ) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  loading: boolean;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const initialProjects: Omit<Project, 'id' | 'createdAt'>[] = [];

export function ProjectProvider({ children }: { children: ReactNode }) {
  const { firestore, user } = useSupabase();
  const pub = usePublicPortfolio();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!user || !firestore) {
      if (pub) {
        setProjects(
          pub.collections.projects
            .map(d => ({ id: d.id, ...d.data, createdAt: (d.data.createdAt as Timestamp)?.toDate?.() }) as Project)
            .sort((a, b) => ((b.createdAt as Date)?.getTime?.() ?? 0) - ((a.createdAt as Date)?.getTime?.() ?? 0))
        );
        setLoading(pub.status === 'loading');
        return;
      }
      setLoading(false);
      setProjects([]);
      return;
    }

    // 1. Hydrate from localStorage cache for instant first paint
    const cacheKey = `projects::${user.uid}`;
    const cached = readCache<Project[]>(cacheKey);
    if (cached && cached.length) {
      setProjects(cached);
      setLoading(false);
    }

    // 2. Subscribe to live snapshot — auto-updates on any DB change
    const projectsCollectionRef = collection(
      firestore,
      `users/${user.uid}/projects`
    );
    const q = query(projectsCollectionRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      snapshot => {
        const projectList = snapshot.docs.map(d => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            createdAt: (data.createdAt as Timestamp)?.toDate(),
          } as Project;
        });
        setProjects(projectList);
        writeCache(cacheKey, projectList);
        setLoading(false);
      },
      error => {
        console.error('Error subscribing to projects: ', error);
        toast({
          title: 'Алдаа',
          description: 'Төслүүдийг дуудахад алдаа гарлаа.',
          variant: 'destructive',
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [pub, firestore, user, toast]);

  const addProject = async (project: Omit<Project, 'id' | 'createdAt'>) => {
    if (!firestore || !user) {
      toast({
        title: 'Алдаа',
        description: 'Нэвтэрч орно уу.',
        variant: 'destructive',
      });
      return;
    }
    const projectsCollection = collection(
      firestore,
      `users/${user.uid}/projects`
    );
    try {
      const newProjectData = { ...project, createdAt: serverTimestamp() };

      const docRef = await addDoc(projectsCollection, newProjectData);
      const newProject = {
        ...project,
        id: docRef.id,
        createdAt: new Date(),
      } as Project;

      setProjects(prevProjects => [newProject, ...prevProjects]);

      toast({
        title: 'Амжилттай нэмэгдлээ',
        description: `"${project.name}" төсөл нэмэгдлээ.`,
      });
    } catch (error) {
      console.error('Error adding project: ', error);
      toast({
        title: 'Алдаа',
        description: 'Төсөл нэмэхэд алдаа гарлаа.',
        variant: 'destructive',
      });
    }
  };

  const updateProject = async (
    projectId: string,
    projectUpdate: Partial<Omit<Project, 'id' | 'createdAt'>>
  ) => {
    if (!firestore || !user) {
      toast({
        title: 'Алдаа',
        description: 'Нэвтэрч орно уу.',
        variant: 'destructive',
      });
      return;
    }
    const originalProjects = projects;
    setProjects(prev =>
      prev.map(p =>
        p.id === projectId ? ({ ...p, ...projectUpdate } as Project) : p
      )
    );

    try {
      const projectDoc = doc(
        firestore,
        `users/${user.uid}/projects`,
        projectId
      );
      await updateDoc(projectDoc, projectUpdate);
      toast({
        title: 'Амжилттай шинэчлэгдлээ',
        description: `Төсөл шинэчлэгдлээ.`,
      });
    } catch (error) {
      console.error('Error updating project: ', error);
      setProjects(originalProjects);
      toast({
        title: 'Алдаа',
        description: 'Төсөл шинэчлэхэд алдаа гарлаа.',
        variant: 'destructive',
      });
    }
  };

  const deleteProject = async (projectId: string) => {
    if (!firestore || !user) {
      toast({
        title: 'Алдаа',
        description: 'Нэвтэрч орно уу.',
        variant: 'destructive',
      });
      return;
    }

    const originalProjects = [...projects];
    const projectToDelete = projects.find(p => p.id === projectId);
    if (!projectToDelete) return;

    setProjects(prevProjects => prevProjects.filter(p => p.id !== projectId));

    try {
      const projectDoc = doc(
        firestore,
        `users/${user.uid}/projects`,
        projectId
      );
      await deleteDoc(projectDoc);
      toast({
        title: 'Устгагдлаа',
        description: `"${projectToDelete?.name}" төсөл устгагдлаа.`,
      });
    } catch (error) {
      console.error('Error deleting project: ', error);
      setProjects(originalProjects);
      toast({
        title: 'Алдаа',
        description: 'Төсөл устгахад алдаа гарлаа.',
        variant: 'destructive',
      });
    }
  };

  return (
    <ProjectContext.Provider
      value={{ projects, addProject, updateProject, deleteProject, loading }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
}
