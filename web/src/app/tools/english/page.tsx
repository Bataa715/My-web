'use client';

import { CURRICULA } from '@/features/language/curriculum';
import LanguageHub from '@/features/language/components/curriculum/LanguageHub';

export default function EnglishDashboardPage() {
  return (
    <LanguageHub
        lang="english"
        title="Англи хэл"
        description="Англи хэлийг дүрэм, үг, AI багштай дадлагаар сур."
        intro="Дүрмийн хичээлүүдийг дарааллаар нь үзэж, үгсийн сангаа карт, тестээр давтаад, AI багштай бодит нөхцөлд дадлага хий. Ахиц таны бүртгэлд хадгалагдана."
        steps={[
          {
            id: 'grammar',
            title: 'Дүрэм',
            what: `A1-ээс C2 хүртэлх ${CURRICULA.english.lessons.length} хичээл.`,
            why: 'To be-ээс эхлээд цагууд, нөхцөл, хэв хүртэл — өгүүлбэр зөв бүтээх үндэс.',
            href: '/tools/english/grammar',
            grammar: true,
          },
          {
            id: 'vocabulary',
            title: 'Үгсийн сан',
            what: 'Өөрийн үгсийн санг нэмж, цээжилсэн үгээ тэмдэглэнэ.',
            why: 'Карт, тест, тааруулах тоглоомоор давтана.',
            href: '/tools/english/vocabulary',
          },
          {
            id: 'tutor',
            title: 'AI багш',
            what: 'Алдаа засах, бодит нөхцөлд ярилцах (микрофон), хувийн дасгал, асуулт.',
            why: 'Тайлбар бүр Монголоор; таны давтагддаг алдааг санаж, түүн дээр дасгал өгнө.',
            href: '/tools/english/tutor',
          },
        ]}
      />
  );
}
