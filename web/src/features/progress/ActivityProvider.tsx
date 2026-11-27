'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSupabase } from '@/supabase';
import { collection, doc, getDoc, onSnapshot, setDoc } from '@/supabase/db';
import { useSyncedState } from '@/hooks/use-synced-state';
import { setActivityWriter, recordActivity } from './recorder';
import {
  activityStreak,
  dayKeyOf,
  levelInfo,
  missionEventRef,
  missionProgress,
  missionsForDay,
  missionsForWeek,
  weekStartOf,
  totalXp,
  type ActivityEvent,
  type Mission,
} from './rules';

export interface Preferences {
  /** Show XP, levels and missions (activity is still recorded for analytics) */
  gamification: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = { gamification: true };

interface ActivityContextValue {
  events: ActivityEvent[];
  loading: boolean;
  xp: number;
  level: ReturnType<typeof levelInfo>;
  streak: number;
  today: ActivityEvent[];
  missions: (Mission & { progress: number; claimed: boolean })[];
  /** this week's (Monday–Sunday) bigger missions */
  weeklyMissions: (Mission & { progress: number; claimed: boolean })[];
  claimMission: (id: string) => void;
  preferences: Preferences;
  setPreferences: (p: Preferences) => void;
}

const Ctx = createContext<ActivityContextValue | null>(null);

/** Activity ledger at `users/<uid>/activity/<eventId>`; mounted once for signed-in users. */
export function ActivityProvider({ children }: { children: React.ReactNode }) {
  const { firestore, user } = useSupabase();
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [preferences, setPreferences] = useSyncedState<Preferences>('preferences', DEFAULT_PREFERENCES);
  const path = user ? `users/${user.uid}/activity` : null;

  // Writer: create-only, so an id that already exists never pays twice.
  useEffect(() => {
    if (!firestore || !path) return;
    setActivityWriter(async ev => {
      const ref = doc(firestore, path, ev.id);
      const snap = await getDoc(ref);
      if (snap.exists()) return;
      await setDoc(ref, ev);
    });
    return () => setActivityWriter(null);
  }, [firestore, path]);

  useEffect(() => {
    if (!firestore || !path) return;
    return onSnapshot(
      collection(firestore, path),
      snap => {
        setEvents(snap.docs.map(d => d.data() as ActivityEvent).sort((a, b) => b.at - a.at));
        setLoading(false);
      },
      () => setLoading(false)
    );
  }, [firestore, path]);

  const day = dayKeyOf(Date.now());
  const value = useMemo<ActivityContextValue>(() => {
    const today = events.filter(e => e.day === day);
    const week = weekStartOf(day);
    const thisWeek = events.filter(e => e.day >= week && e.day <= day);
    const claimed = new Set(thisWeek.filter(e => e.type === 'mission.claim').map(e => e.id));
    const xp = totalXp(events);
    return {
      events,
      loading,
      xp,
      level: levelInfo(xp),
      streak: activityStreak(events, day),
      today,
      missions: missionsForDay(day).map(m => ({
        ...m,
        progress: missionProgress(m, today),
        claimed: claimed.has(`mission.claim~${missionEventRef(day, m.id)}`),
      })),
      weeklyMissions: missionsForWeek(week).map(m => ({
        ...m,
        progress: missionProgress(m, thisWeek),
        claimed: claimed.has(`mission.claim~${missionEventRef(week, m.id)}`),
      })),
      claimMission: () => {},
      preferences: { ...DEFAULT_PREFERENCES, ...preferences },
      setPreferences,
    };
  }, [events, loading, day, preferences, setPreferences]);

  const claimMission = useCallback(
    (id: string) => {
      const weekly = value.weeklyMissions.find(x => x.id === id);
      const m = weekly ?? value.missions.find(x => x.id === id);
      if (!m || m.claimed || m.progress < m.goal) return;
      const ref = missionEventRef(weekly ? weekStartOf(day) : day, m.id);
      recordActivity('mission.claim', ref, { xp: m.xp, label: `${weekly ? '7 хоногийн даалгавар' : 'Даалгавар'}: ${m.title}` });
    },
    [value.missions, value.weeklyMissions, day]
  );

  return <Ctx.Provider value={{ ...value, claimMission }}>{children}</Ctx.Provider>;
}

export function useActivity() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useActivity must be used inside ActivityProvider');
  return v;
}

/** For components that may render without a signed-in user. */
export function useOptionalActivity() {
  return useContext(Ctx);
}
