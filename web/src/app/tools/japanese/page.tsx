'use client';

import { CURRICULA } from '@/features/language/curriculum';
import LanguageHub from '@/features/language/components/curriculum/LanguageHub';

export default function JapaneseToolsPage() {
  return (
    <LanguageHub
        lang="japanese"
        title="Япон хэл"
        description="Кана → дүрэм → үгсийн сан дарааллаар сур."
        intro="Япон хэлийг эхнээс нь сурч байгаа бол эхлээд кана үсгээ (хирагана, катакана) цээжил, дараа нь дүрмийн хичээлүүдээр өгүүлбэр бүтээж сур. Хичээл бүр ромажи уншлагатай."
        steps={[
          {
            id: 'kana',
            title: 'Кана үсэг',
            what: 'Хирагана ба катакана — бичих, таних, дасгал.',
            why: 'Бусад бүх хичээлийн үндэс. Эхлээд энийг сур.',
            href: '/tools/japanese/kana',
          },
          {
            id: 'grammar',
            title: 'Дүрэм',
            what: `JLPT N5-аас N1 хүртэлх ${CURRICULA.japanese.lessons.length} хичээл.`,
            why: 'です/ます, бөөм, үйл үг, тэмдэг нэр, て-хэлбэр, нөхцөл, эелдэг хэл.',
            href: '/tools/japanese/grammar',
            grammar: true,
          },
          {
            id: 'vocabulary',
            title: 'Үгсийн сан',
            what: 'N5 түвшний ~150 үг бэлэн орсон; өөрийнхөө үгийг нэмж болно.',
            why: 'Карт, тест, тааруулах тоглоомоор давтана.',
            href: '/tools/japanese/vocabulary',
          },
          {
            id: 'kanji',
            title: 'Ханз 漢字',
            what: 'JLPT N5 (102), N4 (45), N3 (75) ханз — утга, он/кун уншлага, жишээ үг.',
            why: 'Өдөрт 5 шинэ ханз давталтаар цээжилнэ; тестээр шалгана.',
            href: '/tools/japanese/kanji',
          },
          {
            id: 'tutor',
            title: 'AI багш',
            what: 'Алдаа засах, бодит нөхцөлд ярилцах (микрофон), хувийн дасгал, асуулт.',
            why: 'Тайлбар бүр Монголоор; таны давтагддаг алдааг санаж, түүн дээр дасгал өгнө.',
            href: '/tools/japanese/tutor',
          },
        ]}
      />
  );
}
