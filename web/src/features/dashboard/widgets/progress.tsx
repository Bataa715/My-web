'use client';

import { Flame, Gift, Sparkles, Target, Trophy } from 'lucide-react';
import { useActivity } from '@/features/progress/ActivityProvider';
import { AREA_LABEL } from '@/features/progress/rules';
import { cn } from '@/lib/utils';
import { Meter, Stat, WidgetCard, WidgetSkeleton } from '../WidgetCard';

function GamificationOff({ title, icon }: { title: string; icon: typeof Trophy }) {
  return (
    <WidgetCard title={title} icon={icon}>
      <p className="text-sm text-[#111]/55">XP ба түвшин унтраалттай. Тохиргооноос асаана.</p>
    </WidgetCard>
  );
}

export function LevelWidget() {
  const { level, streak, today, loading, preferences } = useActivity();
  if (!preferences.gamification) return <GamificationOff title="Түвшин" icon={Trophy} />;
  const todayXp = today.reduce((s, e) => s + e.xp, 0);

  return (
    <WidgetCard title="Түвшин ба XP" icon={Trophy} href="/analytics">
      {loading ? (
        <WidgetSkeleton />
      ) : (
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex items-end gap-3">
            <span className="text-5xl leading-none tabular-nums" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
              {level.level}
            </span>
            <span className="pb-1 text-xs text-[#111]/55">
              түвшин · {level.intoLevel}/{level.forLevel} XP
            </span>
          </div>
          <Meter value={level.progress} label="Дараагийн түвшин хүртэл" />
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Нийт XP" value={level.xp} />
            <Stat label="Өнөөдөр" value={`+${todayXp}`} accent={todayXp > 0} />
            <Stat label="Цуваа" value={<span className="inline-flex items-center gap-1">{streak}<Flame className="h-4 w-4 text-[#c41212]" /></span>} />
          </div>
        </div>
      )}
    </WidgetCard>
  );
}

export function MissionsWidget() {
  const { missions, claimMission, loading, preferences } = useActivity();
  if (!preferences.gamification) return <GamificationOff title="Өдрийн даалгавар" icon={Target} />;

  return (
    <WidgetCard title="Өдрийн даалгавар" icon={Target}>
      {loading ? (
        <WidgetSkeleton />
      ) : (
        <ul className="space-y-3">
          {missions.map(m => {
            const done = m.progress >= m.goal;
            return (
              <li key={m.id} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className={cn('truncate text-sm', m.claimed && 'text-[#111]/45 line-through')}>{m.title}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="flex-1">
                      <Meter value={m.progress / m.goal} label={m.title} />
                    </div>
                    <span className="text-[11px] tabular-nums text-[#111]/50">
                      {m.progress}/{m.goal}
                    </span>
                  </div>
                </div>
                {m.claimed ? (
                  <span className="w-16 text-right text-xs text-[#15803d]">+{m.xp} ✓</span>
                ) : (
                  <button
                    type="button"
                    disabled={!done}
                    onClick={() => claimMission(m.id)}
                    className="inline-flex w-16 items-center justify-center gap-1 bg-[#c41212] py-1.5 text-[11px] font-semibold text-white disabled:bg-[#111]/15 disabled:text-[#111]/45"
                  >
                    <Gift className="h-3 w-3" aria-hidden /> +{m.xp}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </WidgetCard>
  );
}

export function ActivityFeedWidget() {
  const { events, loading, preferences } = useActivity();
  const recent = events.slice(0, 7);
  return (
    <WidgetCard title="Сүүлийн үйл ажиллагаа" icon={Sparkles} href="/analytics">
      {loading ? (
        <WidgetSkeleton />
      ) : recent.length === 0 ? (
        <p className="text-sm text-[#111]/55">Даалгавар дуусгах, зуршил тэмдэглэх, хичээл үзэх бүрт энд бүртгэгдэнэ.</p>
      ) : (
        <ul className="space-y-2">
          {recent.map(e => (
            <li key={e.id} className="flex items-center gap-2 text-sm">
              <span className="w-14 shrink-0 text-[11px] tabular-nums text-[#111]/45">
                {new Date(e.at).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="min-w-0 flex-1 truncate">{e.label}</span>
              <span className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-[#111]/40">{AREA_LABEL[e.area]}</span>
              {preferences.gamification && e.xp > 0 && <span className="w-10 shrink-0 text-right text-xs text-[#c41212]">+{e.xp}</span>}
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}
