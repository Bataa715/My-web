'use client';

import { motion } from 'framer-motion';
import Timer from '@/features/pomodoro/Timer';
import { Timer as TimerIcon } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import FocusPanel from '@/features/pomodoro/FocusPanel';
import { useSyncedState } from '@/hooks/use-synced-state';

export default function PomodoroPage() {
  const [task, setTask] = useSyncedState<string>('focus-task', '');
  return (
    <ToolPageShell
      title="Pomodoro Timer"
      eyebrow="Бүтээмж"
      icon={<TimerIcon className="h-8 w-8" />}
      breadcrumbs={[
        { label: 'Хэрэгслүүд', href: '/hub#tools' },
        { label: 'Pomodoro' },
      ]}
    >
      <div className="max-w-2xl mx-auto pt-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Timer taskLabel={task} />
        </motion.div>
        <FocusPanel task={task} onTask={setTask} />
      </div>
    </ToolPageShell>
  );
}
