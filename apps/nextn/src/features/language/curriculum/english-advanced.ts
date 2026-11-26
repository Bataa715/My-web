import type { GrammarLessonData } from './types';

/** English — advanced (CEFR C1–C2) */
export const ENGLISH_ADVANCED: GrammarLessonData[] = [
  /* ───────────────────────── Онцлох бүтэц ───────────────────────── */
  {
    id: 'en-inversion',
    level: 'advanced',
    category: 'Онцлох бүтэц',
    title: 'Inversion for emphasis',
    titleMn: 'Онцлохын тулд урвуу дараалал',
    summary: '"Never have I…", "Not only… but also", "No sooner… than" зэргээр санааг хүчтэй онцолно.',
    explain: [
      'Сөрөг эсвэл хязгаарлах утгатай үг (never, rarely, seldom, hardly, not only, only then, no sooner, at no time, under no circumstances) өгүүлбэрийн эхэнд гарвал араас нь асуух өгүүлбэр шиг туслах үйл үг + эзэн (aux + S) ордог.',
      'Энэ нь албан, бичгийн, илтгэлийн хэлэнд түгээмэл. Ярианд ихэвчлэн ердийн дараалал хэрэглэнэ: "I have never seen…" ↔ "Never have I seen…".',
      'Туслах үйл үг байхгүй бол do/does/did нэмнэ: "Rarely does he complain."',
    ],
    patterns: [
      { label: 'Сөрөг үг', formula: 'Never / Rarely / Seldom + aux + S + V', example: 'Rarely do we see such dedication.' },
      { label: 'Not only', formula: 'Not only + aux + S + V, but S + also + V', example: 'Not only did she win, but she also broke the record.' },
      { label: 'Шууд дараа', formula: 'No sooner + had + S + V3 + than … / Hardly + had + S + V3 + when …', example: 'No sooner had I arrived than it started to rain.' },
      { label: 'Only', formula: 'Only then / Only after… / Only when… + aux + S + V', example: 'Only when the data was checked did we notice the error.' },
    ],
    examples: [
      { t: 'Never have I worked with such a talented team.', mn: 'Ийм авьяаслаг багтай би хэзээ ч ажиллаж байгаагүй.' },
      { t: 'Under no circumstances should you share your password.', mn: 'Ямар ч тохиолдолд нууц үгээ бусдад өгч болохгүй.' },
      { t: 'Hardly had the meeting started when the power went out.', mn: 'Хурал эхэлмэгц л цахилгаан тасарсан.' },
      { t: 'Not only is the system faster, but it is also more secure.', mn: 'Систем зөвхөн хурдан биш, бас илүү аюулгүй.' },
    ],
    mistakes: [
      { wrong: 'Never I have seen this.', right: 'Never have I seen this.', why: 'Сөрөг үг эхэнд ирвэл туслах үйл үг эзнээс өмнө орно.' },
      { wrong: 'No sooner had I left when he called.', right: 'No sooner had I left than he called.', why: 'No sooner … than, Hardly … when — хослолыг холихгүй.' },
      { wrong: 'Only after the test I understood.', right: 'Only after the test did I understand.', why: 'Only after/when… хэсгийн дараах гол өгүүлбэр урвуу болно.' },
    ],
    tips: ['Урвуу дарааллыг хэтрүүлж хэрэглэвэл хэт уран зохиол маягийн сонсогдоно — эссэ, илтгэлд 1–2 удаа хангалттай.'],
    quiz: [
      { q: 'Зөв хувилбарыг сонго: "Seldom ___ such a clear explanation."', options: ['I have heard', 'have I heard', 'I heard', 'heard I'], answer: 1, why: 'Seldom эхэнд → aux + S: have I heard.' },
      { q: '"No sooner had we sat down ___ the phone rang."', options: ['when', 'than', 'then', 'that'], answer: 1, why: 'No sooner … than.' },
      { q: '"Not only ___ late, but he also forgot the report."', options: ['he was', 'was he', 'he did', 'did he was'], answer: 1, why: 'Not only + was + he.' },
      { q: 'Аль нь зөв бэ?', options: ['Only then I realised the truth.', 'Only then did I realise the truth.', 'Only then realised I the truth.', 'Only then I did realise the truth.'], answer: 1, why: 'Only then + did + S + V1.' },
    ],
  },
  {
    id: 'en-cleft',
    level: 'advanced',
    category: 'Онцлох бүтэц',
    title: 'Cleft sentences',
    titleMn: 'Хуваасан (онцлох) өгүүлбэр',
    summary: '"It was Anna who…", "What I need is…" бүтцээр өгүүлбэрийн нэг хэсгийг онцолно.',
    explain: [
      'It-cleft: "It + be + онцлох хэсэг + that/who + үлдсэн хэсэг". Хэн/юу/хэзээ гэдгийг тодруулж, бусад хувилбарыг үгүйсгэнэ: "It was the server, not the network, that failed."',
      'Wh-cleft (pseudo-cleft): "What + S + V + is/was + онцлох хэсэг". Шинэ мэдээллийг өгүүлбэрийн төгсгөлд гаргаж онцолно: "What we need is more time."',
      '"All (that) I want is…", "The reason (why)… is that…", "The thing that… is…" гэсэн хувилбарууд бас түгээмэл.',
    ],
    patterns: [
      { label: 'It-cleft', formula: 'It is/was + X + that/who + clause', example: 'It was my manager who suggested the idea.' },
      { label: 'Wh-cleft', formula: 'What + clause + is/was + X', example: 'What surprised me was the price.' },
      { label: 'Үйлдлийг онцлох', formula: 'What + S + did + was (to) + V', example: 'What she did was (to) rewrite the whole report.' },
      { label: 'All', formula: 'All (that) + S + V + is/was + X', example: 'All I need is a quiet room.' },
    ],
    examples: [
      { t: "It wasn't until midnight that we finished.", mn: 'Бид шөнө дунд болж байж л дуусгасан.' },
      { t: 'What I like about this job is the flexibility.', mn: 'Энэ ажлын надад таалагддаг зүйл бол уян хатан байдал нь.' },
      { t: 'The reason I called is that the deadline has changed.', mn: 'Миний залгасан шалтгаан нь эцсийн хугацаа өөрчлөгдсөнд байгаа юм.' },
    ],
    mistakes: [
      { wrong: 'What I need it is more practice.', right: 'What I need is more practice.', why: 'Wh-cleft-д нэмэлт "it" хэрэггүй.' },
      { wrong: 'It was in 2019 when I moved here.', right: 'It was in 2019 that I moved here.', why: 'It-cleft-д цаг хугацааг онцлоход ихэвчлэн "that" хэрэглэнэ.' },
      { wrong: 'The reason is because…', right: 'The reason is that…', why: '"reason" дотроо шалтгааны утгатай тул "because" давхардана (албан бичигт алдаа гэж үзнэ).' },
    ],
    quiz: [
      { q: '"Тэр санааг санал болгосон хүн бол Мөнхөө байсан." →', options: ['It was Munkhuu who suggested the idea.', 'It was Munkhuu suggested the idea.', 'What Munkhuu was suggested the idea.', 'Munkhuu was it who suggested.'], answer: 0, why: 'It was + X + who + clause.' },
      { q: '"___ I need is a break."', options: ['That', 'What', 'Which', 'It'], answer: 1, why: 'Wh-cleft: What + clause + is.' },
      { q: '"What he did ___ call the police."', options: ['is', 'was', 'were', 'did'], answer: 1, why: 'Өнгөрсөн цагийн үйлдэл → What he did was (to) call…' },
    ],
  },

  /* ───────────────────────── Нөхцөл ба таамаглал ───────────────────────── */
  {
    id: 'en-mixed-conditionals',
    level: 'advanced',
    category: 'Нөхцөл ба таамаглал',
    title: 'Mixed conditionals & alternatives to "if"',
    titleMn: 'Холимог нөхцөл, "if"-ийн орлуулагч',
    summary: 'Өнгөрсөн нөхцөл → одоогийн үр дүн, "provided that", "were I to", "but for" зэргийг хэрэглэнэ.',
    explain: [
      'Холимог нөхцөл нь цаг хугацааг холино: өнгөрсөнд өөр байсан бол одоо ямар байх (If + Past Perfect, would + V1), эсвэл одоогийн шинж чанар өнгөрсөн үйлд нөлөөлсөн (If + Past Simple, would have + V3).',
      '"Unless" = if … not. "Provided/Providing (that)", "as long as", "on condition that" = зөвхөн … тохиолдолд. "Supposing / Suppose (that)" = …гэж бодъё.',
      'Албан хэлэнд "if"-ийг орхиж урвуу дараалал хэрэглэнэ: Should you need help… (= If you need), Were I to resign… (= If I resigned), Had we known… (= If we had known). "But for + нэр үг" = …байгаагүй бол.',
    ],
    patterns: [
      { label: 'Өнгөрсөн → одоо', formula: 'If + had + V3, S + would + V1 (now)', example: 'If I had studied harder, I would be a doctor now.' },
      { label: 'Одоо → өнгөрсөн', formula: 'If + V2 (general), S + would have + V3', example: "If I weren't so shy, I would have spoken to her." },
      { label: 'Урвуу (албан)', formula: 'Should / Were / Had + S + …', example: 'Had we left earlier, we would have caught the train.' },
      { label: 'But for', formula: 'But for + noun, S + would (have)…', example: 'But for your help, I would have failed.' },
    ],
    examples: [
      { t: "If she hadn't moved to Tokyo, she wouldn't speak Japanese so well today.", mn: 'Хэрэв тэр Токио руу нүүгээгүй бол өнөөдөр япон хэлээр ийм сайн ярихгүй байх байсан.' },
      { t: 'You can borrow my car provided that you return it by six.', mn: 'Зургаан цаг гэхэд буцааж өгөх нөхцөлтэйгээр миний машиныг авч болно.' },
      { t: 'Should you have any questions, please contact our support team.', mn: 'Асуулт байвал манай тусламжийн багтай холбогдоно уу.' },
    ],
    mistakes: [
      { wrong: 'If I would have known, I would have come.', right: 'If I had known, I would have come.', why: '"if"-тэй хэсэгт "would" хэрэглэхгүй.' },
      { wrong: 'Unless you don’t hurry, you’ll be late.', right: 'Unless you hurry, you’ll be late.', why: 'Unless дотроо "not"-тэй — давхар үгүйсгэл болно.' },
      { wrong: 'Had I knew, I would tell you.', right: 'Had I known, I would have told you.', why: 'Had + S + V3 → өнгөрсөн нөхцөл, үр дүн нь would have + V3.' },
    ],
    quiz: [
      { q: '"Өчигдөр хоол идээгүй бол одоо өлсөх байсан." →', options: ["If I hadn't eaten yesterday, I would be hungry now.", "If I didn't eat yesterday, I would have been hungry now.", "If I wouldn't eat yesterday, I am hungry now.", "Unless I ate yesterday, I would be hungry."], answer: 0, why: 'Өнгөрсөн нөхцөл → одоогийн үр дүн: had + V3 … would + V1.' },
      { q: '"___ you need anything, just call me." (албан)', options: ['Should', 'Would', 'Had', 'Were'], answer: 0, why: 'Should you… = If you (should)…' },
      { q: '"___ the bad weather, the flight would have left on time."', options: ['Unless', 'But for', 'Provided', 'Supposing'], answer: 1, why: 'But for + нэр үг = …байгаагүй бол.' },
      { q: '"I’ll lend you the book ___ you give it back next week."', options: ['unless', 'as long as', 'in case', 'otherwise'], answer: 1, why: 'as long as = …тохиолдолд л.' },
    ],
  },
  {
    id: 'en-subjunctive',
    level: 'advanced',
    category: 'Нөхцөл ба таамаглал',
    title: 'Subjunctive & unreal past',
    titleMn: 'Хүсэл, шаардлага, бодит бус өнгөрсөн цаг',
    summary: '"I suggest that he be…", "It’s high time we left", "I’d rather you didn’t…" бүтцийг зөв хэрэглэнэ.',
    explain: [
      'Мандат (subjunctive): suggest, recommend, insist, demand, require, essential, vital зэрэг үгийн дараах "that"-тэй хэсэгт үйл үг үндсэн хэлбэрээрээ (V1, -s нэмэхгүй, be) ордог: "It is essential that every user change the password." Британи англид "should change" ч бас зөв.',
      'Бодит бус өнгөрсөн (unreal past): wish, if only, would rather, it’s (high/about) time, as if/as though-ийн дараа одоогийн утгатай боловч Past Simple хэрэглэнэ. Өнгөрсний харамсалд Past Perfect.',
      '"wish + would" нь бусдын зан үйлд дургүйцэх эсвэл өөрчлөгдөхийг хүсэх үед: "I wish you would stop interrupting."',
    ],
    patterns: [
      { label: 'Мандат', formula: 'suggest / insist / essential + that + S + V1', example: 'The doctor recommended that she rest for a week.' },
      { label: 'Цаг нь болсон', formula: "It's (high) time + S + V2", example: "It's high time we updated the software." },
      { label: 'Would rather', formula: "S1 would rather + S2 + V2", example: "I'd rather you didn't tell anyone." },
      { label: 'Харамсал', formula: 'wish / if only + had + V3', example: 'If only I had saved the file!' },
    ],
    examples: [
      { t: 'The manager insisted that the report be finished by Friday.', mn: 'Менежер тайланг баасан гараг гэхэд заавал дуусгахыг шаардсан.' },
      { t: 'He talks as if he knew everything.', mn: 'Тэр бүгдийг мэддэг юм шиг ярьдаг (үнэндээ мэдэхгүй).' },
      { t: 'I wish I had studied Japanese when I was younger.', mn: 'Залуу байхдаа япон хэл сурсан бол яасан ч болоосой.' },
    ],
    mistakes: [
      { wrong: 'I suggest that he goes home.', right: 'I suggest that he go home. / …that he should go home.', why: 'Мандатын бүтцэд -s нэмэхгүй (албан хэлэнд).' },
      { wrong: "It's time we leave.", right: "It's time we left. / It's time to leave.", why: "It's time + S → Past Simple." },
      { wrong: 'I wish I can speak French.', right: 'I wish I could speak French.', why: 'wish + одоогийн бодит бус байдал → нэг цаг ухраана.' },
    ],
    quiz: [
      { q: '"It is vital that he ___ on time."', options: ['arrives', 'arrive', 'arrived', 'will arrive'], answer: 1, why: 'Мандат: that + S + V1 (arrive).' },
      { q: '"I’d rather you ___ smoke in here."', options: ["don't", "didn't", "won't", "not"], answer: 1, why: 'would rather + S2 + V2 (didn’t).' },
      { q: '"Өчигдрийн хуралд ирсэн бол яасан ч болоосой." →', options: ['I wish I came to the meeting yesterday.', 'I wish I had come to the meeting yesterday.', 'I wish I would come yesterday.', 'I wish I have come.'], answer: 1, why: 'Өнгөрсний харамсал → wish + had + V3.' },
    ],
  },
  {
    id: 'en-past-modals',
    level: 'advanced',
    category: 'Нөхцөл ба таамаглал',
    title: 'Past modals: deduction & criticism',
    titleMn: 'Өнгөрсний таамаг, шүүмжлэл',
    summary: '"must have", "can’t have", "should have", "needn’t have" ялгааг мэднэ.',
    explain: [
      'Модал + have + V3 нь өнгөрсөн үйлийн талаарх одоогийн бодол: must have (бараг итгэлтэй — тийм байсан), can’t/couldn’t have (боломжгүй — тийм байгаагүй), may/might/could have (магадгүй).',
      'should have / ought to have = хийх ёстой байсан (хийгээгүй, харамсал, шүүмжлэл). shouldn’t have = хийх ёсгүй байсан (хийсэн).',
      'needn’t have + V3 = хийсэн боловч шаардлагагүй байсан. didn’t need to + V1 = шаардлагагүй байсан (хийсэн эсэх нь тодорхойгүй, ихэвчлэн хийгээгүй).',
    ],
    tables: [
      {
        headers: ['Бүтэц', 'Утга', 'Жишээ'],
        rows: [
          ['must have V3', 'Итгэлтэй таамаг (тийм)', 'She must have missed the bus.'],
          ["can't have V3", 'Итгэлтэй таамаг (үгүй)', "He can't have seen us."],
          ['might/could have V3', 'Магадгүй', 'They might have got lost.'],
          ['should have V3', 'Хийх ёстой байсан', 'You should have told me.'],
          ["needn't have V3", 'Хийсэн, гэхдээ хэрэггүй байсан', "I needn't have cooked — they ate out."],
        ],
      },
    ],
    examples: [
      { t: "The lights are off — they must have gone to bed.", mn: 'Гэрэл унтарсан байна — тэд унтсан байх (итгэлтэй).' },
      { t: "You shouldn't have clicked that link; it was phishing.", mn: 'Чи тэр холбоос дээр дарах ёсгүй байсан; фишинг байсан.' },
      { t: "We needn't have hurried — the train was delayed.", mn: 'Бид яарах шаардлагагүй байжээ — галт тэрэг хоцорсон.' },
    ],
    mistakes: [
      { wrong: "He mustn't have known.", right: "He can't have known.", why: 'Өнгөрсний үгүйсгэх таамагт ихэвчлэн can’t/couldn’t have.' },
      { wrong: 'You should have came earlier.', right: 'You should have come earlier.', why: 'have + V3 (come).' },
    ],
    quiz: [
      { q: '"Утсаа авахгүй байна. Тэр унтсан байх." →', options: ['She must have fallen asleep.', "She can't have fallen asleep.", 'She should have fallen asleep.', 'She needn’t have fallen asleep.'], answer: 0, why: 'Итгэлтэй эерэг таамаг → must have.' },
      { q: '"I ___ bought milk — there was already some in the fridge." (худалдаж авсан, хэрэггүй байсан)', options: ["didn't need to", "needn't have", "mustn't have", "couldn't have"], answer: 1, why: 'Хийсэн боловч шаардлагагүй → needn’t have + V3.' },
      { q: '"You ___ me! I would have helped."', options: ['should have told', 'must have told', 'can’t have told', 'needn’t have told'], answer: 0, why: 'Хийх ёстой байсан (харамсал) → should have.' },
    ],
  },

  /* ───────────────────────── Нийлмэл бүтэц ───────────────────────── */
  {
    id: 'en-advanced-passive',
    level: 'advanced',
    category: 'Нийлмэл бүтэц',
    title: 'Advanced passive & reporting',
    titleMn: 'Нарийн идэвхгүй хэв, мэдээлэх бүтэц',
    summary: '"It is said that…", "He is believed to have…", "have something done" бүтцийг хэрэглэнэ.',
    explain: [
      'Хүмүүсийн ерөнхий санаа, мэдээллийг хувийн бус хэлэхэд: "It is said/believed/reported that + clause" эсвэл "S + is said/believed + to V1 / to have V3".',
      'to have + V3 нь мэдээлэх үйлээс өмнө болсон үйлийг заана: "The company is reported to have lost $2 million."',
      'Causative: "have/get + object + V3" = өөр хүнээр хийлгэх ("I had my laptop repaired"). Таагүй явдал тохиолдсоныг ч илэрхийлнэ: "She had her phone stolen."',
    ],
    patterns: [
      { label: 'Хувийн бус', formula: 'It is + said/thought/reported + that + clause', example: 'It is thought that the virus spread via email.' },
      { label: 'Хувийн', formula: 'S + is said + to V1 / to have V3', example: 'The hacker is believed to have used stolen passwords.' },
      { label: 'Хийлгэх', formula: 'have / get + obj + V3', example: 'We need to get the server checked.' },
    ],
    examples: [
      { t: 'The CEO is expected to announce her resignation today.', mn: 'Гүйцэтгэх захирал өнөөдөр огцрохоо зарлана гэж хүлээж байна.' },
      { t: 'It has been suggested that the deadline be extended.', mn: 'Эцсийн хугацааг сунгах санал гарсан.' },
      { t: 'I had my eyes tested last week.', mn: 'Би өнгөрсөн долоо хоногт нүдээ шалгуулсан.' },
    ],
    mistakes: [
      { wrong: 'He is said that he is rich.', right: 'He is said to be rich. / It is said that he is rich.', why: 'Хоёр бүтцийг холихгүй.' },
      { wrong: 'I repaired my car at the garage.', right: 'I had my car repaired at the garage.', why: 'Өөрөө биш, засварчнаар хийлгэсэн бол causative.' },
    ],
    quiz: [
      { q: '"Тэр 1990 онд төрсөн гэдэг." (хувийн бүтэц)', options: ['He is said to be born in 1990.', 'He is said to have been born in 1990.', 'He is said that born in 1990.', 'It is said him born in 1990.'], answer: 1, why: 'Өмнө болсон үйл → to have been + V3.' },
      { q: '"I’m going to ___ tomorrow." (үсээ засуулна)', options: ['cut my hair', 'have my hair cut', 'have cut my hair', 'get my hair cutting'], answer: 1, why: 'have + obj + V3.' },
      { q: '"___ that the meeting has been cancelled."', options: ['It is reported', 'They are reported', 'Is reported', 'It reports'], answer: 0, why: 'It is reported that + clause.' },
    ],
  },
  {
    id: 'en-participle-clauses',
    level: 'advanced',
    category: 'Нийлмэл бүтэц',
    title: 'Participle clauses',
    titleMn: 'Үйлт нэрийн хэсэг',
    summary: '"Having finished…", "Written in 1990…", "Not knowing…" бүтцээр өгүүлбэрийг товч, албан болгоно.',
    explain: [
      'Үйлт нэрийн хэсэг нь холбоос үг + эзэн + үйл үгийг товчилно. -ing (идэвхтэй, зэрэг), V3 (идэвхгүй), Having + V3 (өмнө нь бүрэн болсон).',
      'Хоёр хэсгийн эзэн заавал ижил байх ёстой. Үгүй бол "dangling participle" алдаа болно: "Walking home, it started to rain" ✗ (бороо алхаагүй).',
      'Шалтгаан, цаг, нөхцөлийн утгатай: "Feeling tired, I went to bed." (= Because I felt tired).',
    ],
    patterns: [
      { label: 'Идэвхтэй / зэрэг', formula: 'V-ing …, S + V', example: 'Looking at the data, we noticed a pattern.' },
      { label: 'Өмнө болсон', formula: 'Having + V3 …, S + V', example: 'Having finished the report, she sent it to her boss.' },
      { label: 'Идэвхгүй', formula: 'V3 …, S + V', example: 'Built in 1920, the bridge needs repairs.' },
      { label: 'Сөрөг', formula: 'Not + V-ing …, S + V', example: 'Not knowing the answer, he stayed silent.' },
    ],
    examples: [
      { t: 'Having lived in Japan for five years, she understands the culture well.', mn: 'Японд таван жил амьдарсан тул тэр соёлыг нь сайн ойлгодог.' },
      { t: 'Asked about the leak, the company refused to comment.', mn: 'Мэдээлэл алдагдсан талаар асуухад компани тайлбар өгөхөөс татгалзсан.' },
      { t: 'Users accessing the system remotely must use a VPN.', mn: 'Системд алсаас нэвтэрч буй хэрэглэгчид VPN ашиглах ёстой.' },
    ],
    mistakes: [
      { wrong: 'Arriving at the airport, my flight was cancelled.', right: 'Arriving at the airport, I found that my flight had been cancelled.', why: 'Нисэх онгоцны буудалд нислэг биш, "би" ирсэн — эзэн ижил байх ёстой.' },
      { wrong: 'Finished the work, he went home.', right: 'Having finished the work, he went home.', why: 'Өмнө болсон идэвхтэй үйл → Having + V3.' },
    ],
    quiz: [
      { q: '"___ the email, she deleted it immediately." (уншаад)', options: ['Read', 'Having read', 'Reading being', 'Been read'], answer: 1, why: 'Эхлээд уншаад дараа нь устгасан → Having read.' },
      { q: 'Аль нь зөв бэ?', options: ['Written in a hurry, the essay had many mistakes.', 'Writing in a hurry, the essay had many mistakes.', 'Having written in a hurry, the essay had mistakes.', 'Wrote in a hurry, the essay had mistakes.'], answer: 0, why: 'Эсээ бичигдсэн (идэвхгүй) → V3.' },
      { q: '"___ what to do, I asked for help."', options: ['Not knowing', 'Knowing not', "Don't knowing", 'Not knew'], answer: 0, why: 'Сөрөг → Not + V-ing.' },
    ],
  },
  {
    id: 'en-ellipsis-substitution',
    level: 'advanced',
    category: 'Нийлмэл бүтэц',
    title: 'Ellipsis & substitution',
    titleMn: 'Орхих ба орлуулах',
    summary: '"I hope so / I’m afraid not", "do so", "one/ones" зэргээр давталтаас зайлсхийнэ.',
    explain: [
      'Байгалийн англи хэл давталтаас зайлсхийдэг. so / not нь бүтэн өгүүлбэрийг орлоно: think, hope, expect, suppose, be afraid + so / not. ("I don’t think so" нь "I think not"-оос илүү түгээмэл.)',
      'do so = өмнөх үйлийг орлоно (албан). one / ones = тоологдох нэр үгийг орлоно ("I prefer the blue one").',
      'Туслах үйл үгээр төгсгөж орхих: "She can speak Japanese, and so can I." "I wanted to go, but I couldn’t." To-гийн дараа орхих: "You don’t have to come if you don’t want to."',
    ],
    patterns: [
      { label: 'so / not', formula: 'think / hope / be afraid + so / not', example: '— Will it rain? — I hope not.' },
      { label: 'Туслах үйл үг', formula: '…, and so + aux + S / …, and neither + aux + S', example: "I didn't like it, and neither did she." },
      { label: 'do so', formula: 'If you wish to + V, please do so…', example: 'Anyone wishing to leave early may do so.' },
    ],
    examples: [
      { t: '— Is the meeting cancelled? — I’m afraid so.', mn: '— Хурал цуцлагдсан уу? — Харамсалтай нь тийм.' },
      { t: 'I meant to call you, but I forgot to.', mn: 'Чам руу залгах гэж байсан ч мартчихсан.' },
      { t: 'These laptops are too slow; we need faster ones.', mn: 'Эдгээр зөөврийн компьютер хэт удаан; илүү хурдан нь хэрэгтэй.' },
    ],
    mistakes: [
      { wrong: 'I think it.', right: 'I think so.', why: 'Өгүүлбэрийг "so" орлоно.' },
      { wrong: "I don't like coffee, and so do I.", right: "I don't like coffee, and neither do I. / …and I don't either.", why: 'Сөрөг санааг neither/either-ээр дагана.' },
    ],
    quiz: [
      { q: '— Will you be late? — I hope ___.', options: ['not', "don't", 'no', "not so"], answer: 0, why: 'hope + not.' },
      { q: '"She has finished, and so ___ I."', options: ['did', 'have', 'am', 'do'], answer: 1, why: 'has finished → so have I.' },
      { q: '"You can borrow my pen if you need ___."', options: ['it to', 'to', 'so', 'one'], answer: 1, why: 'to-гийн дараах үйлийг орхино: if you need to.' },
    ],
  },

  /* ───────────────────────── Албан ба академик хэл ───────────────────────── */
  {
    id: 'en-hedging',
    level: 'advanced',
    category: 'Албан ба академик хэл',
    title: 'Hedging & cautious language',
    titleMn: 'Болгоомжтой, зөөлөн илэрхийлэл',
    summary: 'Эрдэм шинжилгээ, ажлын тайланд "tend to", "appears to", "it could be argued" гэх мэтээр итгэлийн түвшнээ тохируулна.',
    explain: [
      'Академик болон мэргэжлийн бичгээр баттай нотолгоогүй зүйлийг 100% үнэн мэт бичихээс зайлсхийдэг. Үүнийг hedging гэнэ.',
      'Хэрэгслүүд: модал (may, might, could), үйл үг (seem, appear, tend, suggest, indicate), дайвар (possibly, arguably, apparently, relatively), хувийн бус бүтэц (It could be argued that…, There is some evidence that…).',
      'Хэт олон hedging хэрэглэвэл итгэлгүй сонсогдоно — нотолгоонд тохируулж хэмжээг нь барина.',
    ],
    patterns: [
      { label: 'Үйл үг', formula: 'S + seems/appears/tends + to V', example: 'Remote teams tend to communicate more in writing.' },
      { label: 'Хувийн бус', formula: 'It could be argued / It would appear + that…', example: 'It could be argued that the policy was introduced too early.' },
      { label: 'Нотолгоо', formula: 'The data suggest(s) / indicate(s) that…', example: 'The results suggest that the model is overfitting.' },
    ],
    examples: [
      { t: 'This approach may not be suitable for larger datasets.', mn: 'Энэ арга илүү том өгөгдлийн санд тохиромжгүй байж магадгүй.' },
      { t: 'The attack appears to have originated from a compromised account.', mn: 'Халдлага хакердагдсан бүртгэлээс эхэлсэн бололтой.' },
      { t: 'Sales were relatively stable in the first quarter.', mn: 'Эхний улиралд борлуулалт харьцангуй тогтвортой байсан.' },
    ],
    mistakes: [
      { wrong: 'This proves that all users hate the new design.', right: 'This suggests that many users dislike the new design.', why: 'Нотолгоогоос хэтэрсэн хэт итгэлтэй, ерөнхийлсөн дүгнэлт.' },
      { wrong: 'It seems that it might possibly perhaps be true.', right: 'It seems likely to be true.', why: 'Hedging-ийг давхарлаж хэтрүүлэхгүй.' },
    ],
    quiz: [
      { q: 'Аль нь хамгийн тохиромжтой академик өгүүлбэр вэ?', options: ['Social media causes depression.', 'Social media may contribute to depression in some users.', 'Social media is totally bad.', 'Everyone knows social media is harmful.'], answer: 1, why: 'Нотолгоонд тохирсон болгоомжтой дүгнэлт.' },
      { q: '"The figures ___ that demand is falling."', options: ['prove certainly', 'indicate', 'are knowing', 'must say'], answer: 1, why: 'indicate = заана (hedging үйл үг).' },
      { q: '"Prices ___ rise in winter." (ихэвчлэн)', options: ['tend to', 'are tend to', 'tending', 'must to'], answer: 0, why: 'tend to + V1.' },
    ],
  },
  {
    id: 'en-formal-register',
    level: 'advanced',
    category: 'Албан ба академик хэл',
    title: 'Nominalisation & formal register',
    titleMn: 'Нэр үгжүүлэлт ба албан хэв маяг',
    summary: 'Ярианы хэлийг албан бичиг, имэйл, тайлангийн хэл рүү хувиргана.',
    explain: [
      'Нэр үгжүүлэлт: үйл үг, тэмдэг нэрийг нэр үг болгож санааг илүү хийсвэр, нягт болгоно. "We decided to delay the launch because costs increased" → "The decision to delay the launch was due to an increase in costs."',
      'Албан хэлэнд phrasal verb-ийн оронд нэг үгт латин гаралтай үг: find out → discover, look into → investigate, put off → postpone, get → obtain/receive.',
      'Албан имэйлд товчилсон хэлбэр (don’t, I’m), ярианы үг (stuff, a lot of, really) хэрэглэхгүй. Шууд гуйлтыг зөөлрүүлнэ: "Could you…" → "I would be grateful if you could…".',
    ],
    tables: [
      {
        title: 'Ярианы → албан',
        headers: ['Ярианы', 'Албан'],
        rows: [
          ['ask for', 'request'],
          ['tell someone', 'inform'],
          ['need', 'require'],
          ['help', 'assist'],
          ['a lot of', 'a considerable number of / significant'],
          ['Sorry for…', 'Please accept our apologies for…'],
        ],
      },
    ],
    examples: [
      { t: 'The implementation of the new policy resulted in a significant reduction in errors.', mn: 'Шинэ бодлогыг хэрэгжүүлсний үр дүнд алдаа мэдэгдэхүйц буурсан.' },
      { t: 'I would be grateful if you could send me the updated figures.', mn: 'Шинэчилсэн тоо баримтыг илгээвэл талархах болно.' },
      { t: 'Please do not hesitate to contact me should you require further information.', mn: 'Нэмэлт мэдээлэл шаардлагатай бол надтай холбогдохоос бүү эргэлзээрэй.' },
    ],
    mistakes: [
      { wrong: 'Hi guys, I wanna ask about the job.', right: 'Dear Hiring Manager, I am writing to enquire about the position.', why: 'Албан имэйлд ярианы хэллэг, товчлол хэрэглэхгүй.' },
      { wrong: 'We need to look into the stuff that happened.', right: 'We need to investigate the incident.', why: 'Тодорхой, албан үг сонгоно.' },
    ],
    quiz: [
      { q: '"We’ll put off the meeting." — албан хувилбар:', options: ['We will postpone the meeting.', 'We will put away the meeting.', 'We wanna delay the meeting.', 'Meeting is offed.'], answer: 0, why: 'put off → postpone.' },
      { q: '"Because prices rose, sales fell." — нэр үгжүүлсэн хувилбар:', options: ['The rise in prices led to a fall in sales.', 'Prices rising, sales are falling down.', 'Sales fell because of prices rose.', 'Rising of the prices made sales fall down.'], answer: 0, why: 'rise / fall нэр үг болж, "led to" холбоно.' },
      { q: 'Аль нь хамгийн албан гуйлт вэ?', options: ['Send me the file.', 'Can u send the file?', 'I would appreciate it if you could send me the file.', 'Gimme the file pls.'], answer: 2, why: 'I would appreciate it if you could…' },
    ],
  },
  {
    id: 'en-advanced-linking',
    level: 'advanced',
    category: 'Албан ба академик хэл',
    title: 'Advanced linking: whereas, albeit, given that…',
    titleMn: 'Ахисан түвшний холбоос үгс',
    summary: 'Эсрэгцүүлэх, хөнгөлөх, шалтгаан заах нарийн холбоосыг бичгээр зөв хэрэглэнэ.',
    explain: [
      'Эсрэгцүүлэх: whereas / while (хоёр зүйлийг харьцуулах), nevertheless / nonetheless (тэгсэн ч гэсэн — өгүүлбэрийн эхэнд, цэгийн дараа), albeit (хэдийгээр — зөвхөн тэмдэг нэр/дайвар/нэр үгтэй: "a small, albeit important, change").',
      'Шалтгаан, нөхцөл: given that (…гэдгийг харгалзвал), insofar as (…хэмжээгээр), in light of (…-ийг харгалзан), owing to (…-ийн улмаас, нэр үгтэй).',
      'Notwithstanding (…-ийг үл харгалзан) нь маш албан; ихэнх тохиолдолд despite / in spite of хангалттай.',
    ],
    patterns: [
      { label: 'Харьцуулах', formula: 'Clause, whereas + clause', example: 'Python is easy to read, whereas C++ gives more control.' },
      { label: 'Хөнгөлөх', formula: 'adj, albeit + adj / noun', example: 'The update was successful, albeit slow.' },
      { label: 'Харгалзах', formula: 'Given that + clause, …', example: 'Given that the budget is limited, we must prioritise.' },
    ],
    examples: [
      { t: 'The results were promising. Nevertheless, further testing is required.', mn: 'Үр дүн ирээдүйтэй байсан. Гэсэн хэдий ч нэмэлт туршилт шаардлагатай.' },
      { t: 'Owing to a technical fault, the service is temporarily unavailable.', mn: 'Техникийн гэмтлийн улмаас үйлчилгээ түр ажиллахгүй байна.' },
      { t: 'In light of recent events, we have updated our security policy.', mn: 'Сүүлийн үйл явдлуудыг харгалзан бид аюулгүй байдлын бодлогоо шинэчилсэн.' },
    ],
    mistakes: [
      { wrong: 'Albeit it was raining, we went out.', right: 'Although it was raining, we went out.', why: 'albeit-ийн дараа бүтэн өгүүлбэр (S + V) ихэвчлэн ордоггүй.' },
      { wrong: 'Owing to it rained, the match was cancelled.', right: 'Owing to the rain, the match was cancelled.', why: 'owing to + нэр үг.' },
      { wrong: 'The plan was good, nevertheless it failed.', right: 'The plan was good; nevertheless, it failed.', why: 'nevertheless бол дайвар — цэг эсвэл цэгтэй таслал хэрэгтэй.' },
    ],
    quiz: [
      { q: '"The first test was easy, ___ the second was very difficult."', options: ['whereas', 'albeit', 'owing to', 'given'], answer: 0, why: 'Хоёр зүйлийг эсрэгцүүлэх → whereas.' },
      { q: '"It was a useful, ___ expensive, course."', options: ['although it', 'albeit', 'nevertheless', 'whereas'], answer: 1, why: 'albeit + тэмдэг нэр.' },
      { q: '"___ the delay, the project was completed on budget."', options: ['Despite', 'Although', 'Whereas', 'Given that'], answer: 0, why: 'Despite + нэр үг.' },
      { q: '"___ he has no experience, his salary is reasonable."', options: ['Given that', 'Owing to', 'Albeit', 'Despite'], answer: 0, why: 'Given that + бүтэн өгүүлбэр.' },
    ],
  },
];
