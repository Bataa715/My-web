'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import { CURRICULA } from '@/features/language/curriculum';
import LanguageHub from '@/features/language/components/curriculum/LanguageHub';

export default function JapaneseToolsPage() {
  return (
    <ToolPageShell
      title="Япон хэл"
      description="Кана → дүрэм → үгсийн сан дарааллаар сур."
      breadcrumbs={[
        { label: 'Хэрэгслүүд', href: '/hub#tools' },
        { label: 'Япон хэл' },
      ]}
    >
      <LanguageHub
        lang="japanese"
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
            id: 'listening',
            title: 'Сонсгол',
            what: 'Өгүүлбэр сонсоод утгыг нь сонгох, эсвэл сонссоноо бичих (dictation).',
            why: 'Түвшин, хурдаа сонгоно; алдсан хэсгийг өнгөөр харуулна.',
            href: '/tools/japanese/listening',
          },
          {
            id: 'speaking',
            title: 'Дуудлага',
            what: 'Өгүүлбэрийг чангаар уншиж, үг тус бүрийн дуудлагын оноо авна.',
            why: 'Нарийвчлал, урсгал, бүрэн байдлыг тусад нь үнэлнэ.',
            href: '/tools/japanese/speaking',
          },
          {
            id: 'kanji',
            title: 'Ханз 漢字',
            what: 'JLPT N5 (102), N4 (45), N3 (75) ханз — утга, он/кун уншлага, жишээ үг.',
            why: 'Өдөрт 5 шинэ ханз давталтаар цээжилнэ; тестээр шалгана.',
            href: '/tools/japanese/kanji',
          },
          {
            id: 'review',
            title: 'Өдөр тутмын давталт',
            what: 'Санах ойн муруйд тулгуурласан үгийн давталт: Мартсан · Хэцүү · Санасан · Амархан.',
            why: 'Мартаж эхэлсэн үгийг яг цагт нь давтуулна — сул үгс илүү ойр ойрхон гарна.',
            href: '/tools/japanese/review',
          },
          {
            id: 'tutor',
            title: 'AI багш',
            what: 'Алдаа засах, бодит нөхцөлд ярилцах (микрофон), хувийн дасгал, асуулт.',
            why: 'Тайлбар бүр Монголоор; таны давтагддаг алдааг санаж, түүн дээр дасгал өгнө.',
            href: '/tools/japanese/tutor',
          },
          {
            id: 'exam',
            title: 'Жишиг шалгалт',
            what: 'JLPT N5–N1 бүтэцтэй хугацаатай шалгалт: үгсийн сан, ханзны уншлага, дүрэм, уншлага.',
            why: 'Хэсэг бүрийн босгоор тэнцсэн эсэхийг гаргаж, сул сэдвийг санал болгоно.',
            href: '/tools/japanese/exam',
          },
          {
            id: 'writing',
            title: 'Бичих дасгал',
            what: '自己紹介-оос 小論文 хүртэл — N5–N1 даалгавар, тэмдэгтийн тоо ба хугацаатай.',
            why: 'AI нь агуулга, бүтэц, үг/ханз, дүрэм, хэв маягаар үнэлж, засварласан хувилбар өгнө.',
            href: '/tools/japanese/writing',
          },
          {
            id: 'placement',
            title: 'Түвшин тогтоох тест',
            what: 'Кана, үгсийн сан, дүрэм, уншлага — N5-аас N2 хүртэл.',
            why: 'Аль чадвар сул байгааг тодорхойлж, эхлэх хичээлийг санал болгоно.',
            href: '/tools/japanese/placement',
          },
        ]}
      />
    </ToolPageShell>
  );
}
