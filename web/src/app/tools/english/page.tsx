'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import { CURRICULA } from '@/features/language/curriculum';
import LanguageHub from '@/features/language/components/curriculum/LanguageHub';

export default function EnglishDashboardPage() {
  return (
    <ToolPageShell
      title="English"
      description="Англи хэлийг дүрэм → үг → дадлага дарааллаар сур."
      breadcrumbs={[
        { label: 'Хэрэгслүүд', href: '/#tools' },
        { label: 'Англи хэл' },
      ]}
    >
      <LanguageHub
        lang="english"
        intro="Шинээр эхэлж байгаа бол дээрх «Өнөөдөр юу сурах вэ» жагсаалтыг дагаарай. Ахиц таны бүртгэлд хадгалагдах тул өөр төхөөрөмжөөс ороход ч алдагдахгүй."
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
            id: 'irregular-verbs',
            title: 'Дүрмийн бус үйл үг',
            what: 'go – went – gone гэх мэт 3 хэлбэрийг хайж, сонсож цээжилнэ.',
            why: 'Past Simple, Present Perfect-д заавал хэрэгтэй.',
            href: '/tools/english/irregular-verbs',
          },
          {
            id: 'mylingo',
            title: 'MyLingo — дасгал',
            what: 'Тоглоом маягийн түвшин тус бүрийн үг ба дүрмийн сорил.',
            why: 'Сурсан зүйлээ бататгах, түвшнээ шалгах.',
            href: '/tools/english/mylingo',
          },
          {
            id: 'listening',
            title: 'Сонсгол',
            what: 'Өгүүлбэр сонсоод утгыг нь сонгох, эсвэл сонссоноо бичих (dictation).',
            why: 'Түвшин, хурдаа сонгоно; алдсан хэсгийг өнгөөр харуулна.',
            href: '/tools/english/listening',
          },
          {
            id: 'speaking',
            title: 'Дуудлага',
            what: 'Өгүүлбэрийг чангаар уншиж, үг тус бүрийн дуудлагын оноо авна.',
            why: 'Нарийвчлал, урсгал, бүрэн байдлыг тусад нь үнэлнэ.',
            href: '/tools/english/speaking',
          },
          {
            id: 'review',
            title: 'Өдөр тутмын давталт',
            what: 'Санах ойн муруйд тулгуурласан үгийн давталт: Мартсан · Хэцүү · Санасан · Амархан.',
            why: 'Мартаж эхэлсэн үгийг яг цагт нь давтуулна — сул үгс илүү ойр ойрхон гарна.',
            href: '/tools/english/review',
          },
          {
            id: 'tutor',
            title: 'AI багш',
            what: 'Алдаа засах, бодит нөхцөлд ярилцах (микрофон), хувийн дасгал, асуулт.',
            why: 'Тайлбар бүр Монголоор; таны давтагддаг алдааг санаж, түүн дээр дасгал өгнө.',
            href: '/tools/english/tutor',
          },
          {
            id: 'exam',
            title: 'Жишиг шалгалт',
            what: 'A2, B1–B2, C1–C2 түвшний хугацаатай шалгалт: үгсийн сан, дүрэм, уншлага.',
            why: 'Хэсэг бүрийн оноо, тэнцсэн эсэх, давтах сэдвийг гаргаж, өмнөх оролдлоготой харьцуулна.',
            href: '/tools/english/exam',
          },
          {
            id: 'writing',
            title: 'Бичих дасгал',
            what: 'Имэйл, эссэ, шүүмж — A2-оос C2 хүртэлх даалгавар, хугацаа ба үгийн тоотой.',
            why: 'AI нь IELTS маягийн 4 шалгуураар үнэлж, алдааг засаж, сайжруулсан хувилбар өгнө.',
            href: '/tools/english/writing',
          },
          {
            id: 'placement',
            title: 'Түвшин тогтоох тест',
            what: 'Үгсийн сан, дүрэм, уншлага — A1-ээс C1 хүртэл.',
            why: 'Аль чадвар сул байгааг тодорхойлж, эхлэх хичээлийг санал болгоно.',
            href: '/tools/english/placement',
          },
        ]}
      />
    </ToolPageShell>
  );
}
