'use client';

import { Download, Share } from 'lucide-react';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { useInstallApp } from './usePwa';

/** "Install as app" entry for the header menu. Hidden once installed. */
export default function InstallAppMenuItem() {
  const { mode, install } = useInstallApp();
  const { toast } = useToast();
  if (mode === 'installed') return null;

  const onSelect = async () => {
    if (mode === 'prompt') {
      const ok = await install();
      if (ok) toast({ title: 'Апп суулгалаа', description: 'Start цэс, ширээний дэлгэц эсвэл утасны нүүр дэлгэцээс нээгээрэй.' });
      return;
    }
    toast({
      title: 'Апп болгон суулгах',
      description:
        mode === 'ios'
          ? 'Safari-ийн доод хэсгийн Share товч → «Add to Home Screen»-ийг дарна уу.'
          : 'Chrome / Edge: хаягийн мөрний баруун талын суулгах (⊕) дүрс, эсвэл цэс → «Install app». Firefox desktop апп суулгахыг дэмждэггүй.',
    });
  };

  return (
    <DropdownMenuItem onClick={onSelect}>
      {mode === 'ios' ? <Share className="h-4 w-4" /> : <Download className="h-4 w-4" />}
      <span>Апп болгон суулгах</span>
    </DropdownMenuItem>
  );
}
