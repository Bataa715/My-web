// Нэгж 4 — Шаардлага (requirements)

export default {
  id: 'u4',
  town: 'Шаардлагын тал',
  title: 'Шаардлага тодорхойлох',
  blurb: 'Stakeholder-ээс шаардлага гаргаж авах, functional ба non-functional шаардлага, user story ба хүлээн авах шалгуур, SRS, эрэмбэлэх.',
  hue: 95,
  icon: '📋',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u4l1',
      kind: 'lesson',
      icon: '🗣️',
      title: 'Шаардлага гаргаж авах',
      subtitle: 'Stakeholder, ярилцлага, ажиглалт, functional vs non-functional',
      teach: {
        lead: 'Ихэнх бүтэлгүй төслийн шалтгаан нь **муу код биш**, харин **буруу ойлгосон шаардлага**. Шаардлага = систем **юу** хийх ёстой, **ямар нөхцөлд**.',
        sections: [
          {
            h: 'Stakeholder ба арга',
            list: [
              '**Stakeholder**: эцсийн хэрэглэгч, захиалагч, бизнесийн эзэн, дэмжлэгийн баг, хууль/нийцлийн хариуцагч, хөгжүүлэгчид.',
              '**Ярилцлага** — «Одоо яаж хийдэг вэ? Хамгийн их юунд цаг алддаг вэ?» — шийдэл биш, **асуудлыг** асуу.',
              '**Ажиглалт** — хэрэглэгчийн бодит ажлыг харах (хүмүүс хийдэг зүйлээ бүрэн тайлбарлаж чаддаггүй).',
              '**Workshop**, асуулга, одоо байгаа системийн шинжилгээ, prototype-оор санал авах.',
            ],
            note: '«Excel-ийг өрөөр хиймээр байна» гэх мэт хүсэлтийн ард **жинхэнэ хэрэгцээ** («тайланг 2 хоногийн оронд 10 минутад гаргах») байдаг — «яагаад?» гэж 5 удаа асуу.',
          },
          {
            h: 'Functional ба non-functional',
            table: {
              head: ['', 'Functional', 'Non-functional'],
              rows: [
                ['Тодорхойлно', 'Систем **юу** хийх', 'Систем **ямар байдлаар** хийх'],
                ['Жишээ', 'Хэрэглэгч захиалгаа цуцалж чадна', 'Хуудас 2 сек-ээс хурдан ачаална'],
                ['Жишээ', 'Админ тайланг CSV-ээр татна', '99.9% ажиллагаатай; нууц үг bcrypt-ээр hash'],
                ['Шалгах', 'Functional тест', 'Performance, security, usability тест'],
              ],
            },
          },
          {
            h: 'Сайн шаардлагын шинж',
            table: {
              head: ['Шинж', 'Муу', 'Сайн'],
              rows: [
                ['**Тодорхой**', '«Систем хурдан байна»', '«Хайлтын хариу 95% тохиолдолд < 500 мс»'],
                ['**Шалгагдахуйц**', '«Хэрэглэхэд хялбар»', '«Шинэ хэрэглэгч 3 минутад бүртгүүлж чадна»'],
                ['**Нэг утгатай**', '«Хэрэглэгч файл байршуулна»', '«PDF, JPG ≤ 10MB файл байршуулна»'],
                ['**Шийдэл биш, хэрэгцээ**', '«MongoDB ашиглана»', '«Захиалгыг 5 жил хадгална»'],
              ],
            },
          },
        ],
        terms: [
          ['Stakeholder', 'Системийн үр дүнд сонирхолтой хүн/бүлэг.'],
          ['Elicitation', 'Шаардлагыг гаргаж авах үйл явц.'],
          ['Functional requirement', 'Систем юу хийх ёстой.'],
          ['Non-functional requirement', 'Гүйцэтгэл, аюулгүй байдал, найдвартай байдал зэрэг чанарын шаардлага.'],
        ],
        recap: [
          'Шийдэл биш асуудлыг асуу; «яагаад?».',
          'Functional = юу; non-functional = хэр сайн.',
          'Шаардлага тодорхой, шалгагдахуйц, нэг утгатай байх.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Шаардлагыг төрөлтэй нь холбо',
          pairs: [
            ['Хэрэглэгч нууц үгээ сэргээж чадна', 'Functional'],
            ['Нууц үгийг bcrypt-ээр hash-лана', 'Non-functional'],
            ['Систем 99.9% ажиллагаатай', 'Non-functional'],
            ['Админ хэрэглэгчийг түдгэлзүүлж чадна', 'Functional'],
          ],
        },
        {
          t: 'choice',
          q: 'Аль шаардлага хамгийн сайн бичигдсэн бэ?',
          options: ['«Хайлт хурдан байх»', '«Хайлтын хариу 95% тохиолдолд 500 мс-ээс хурдан»', '«Хайлт сайн ажиллах»', '«Elasticsearch ашиглах»'],
          a: 1,
          why: 'Хэмжигдэхүйц тул тестээр шалгаж болно.',
        },
        {
          t: 'tf',
          q: 'Хэрэглэгчид өөрсдийн ажлын бүх алхмыг ярилцлагаар бүрэн тайлбарлаж чаддаг тул ажиглалт хэрэггүй.',
          a: false,
          why: 'Дадсан алхмуудаа хүмүүс ихэвчлэн мартаж дурдахгүй — ажиглалт нуугдмал хэрэгцээг илрүүлнэ.',
        },
        {
          t: 'choice',
          q: '«Бидэнд мобайл апп хэрэгтэй» гэв. Инженерийн эхний алхам?',
          options: ['«Ямар асуудлыг шийдэх гэж байна вэ?» гэж асуух', 'React Native-ээр шууд эхлэх', 'Үнийн санал илгээх', 'Татгалзах'],
          a: 0,
          why: 'Хэрэгцээ тодорхой болсны дараа шийдэл (апп уу, вэб үү) сонгогдоно.',
        },
        {
          t: 'multi',
          q: 'Сайн шаардлагын шинж?',
          options: ['Тодорхой', 'Шалгагдахуйц', 'Нэг утгатай', 'Технологийг заавал заасан', 'Хэрэгцээнд суурилсан'],
          a: [0, 1, 2, 4],
          why: 'Технологи бол зохиомжийн шийдвэр.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u4l2',
      kind: 'lesson',
      icon: '📖',
      title: 'User story ба хүлээн авах шалгуур',
      subtitle: 'As a / I want / so that, Given–When–Then, INVEST',
      teach: {
        lead: 'Agile багууд шаардлагыг **хэрэглэгчийн өнцгөөс** богино **user story** болгож бичдэг. Story бүр хэзээ «дууссан» гэдгийг **хүлээн авах шалгуур** тодорхойлно.',
        sections: [
          {
            h: 'User story',
            code: {
              lang: 'text',
              run: false,
              src: `As a  (хэн)    — бүртгэлтэй худалдан авагч
I want (юу)    — өмнөх захиалгаа дахин захиалах
So that (яагаад) — байнга авдаг бараагаа хурдан захиалах`,
            },
            p: ['«Яагаад» хэсэг хамгийн чухал — хөгжүүлэгч илүү сайн шийдэл санал болгох боломж өгнө.'],
          },
          {
            h: 'Хүлээн авах шалгуур — Given / When / Then',
            code: {
              lang: 'text',
              run: false,
              src: `Scenario: Өмнөх захиалгыг дахин захиалах
  Given  би нэвтэрсэн бөгөөд 2 өмнөх захиалгатай
  When   «Дахин захиалах» товчийг дарна
  Then   тэр захиалгын бүх бараа сагсанд орно
  And    дууссан бараа байвал «Нөөцгүй» гэж анхааруулна`,
            },
            p: ['Энэ формат (Gherkin) нь шууд **автомат тест** болж болдог — шаардлага ба тест нэг баримт.'],
          },
          {
            h: 'INVEST — сайн story',
            table: {
              head: ['Үсэг', 'Утга'],
              rows: [
                ['**I**ndependent', 'Бусдаас хамааралгүй хийгдэх боломжтой'],
                ['**N**egotiable', 'Нарийн ширийн нь ярилцаж өөрчлөгдөж болно'],
                ['**V**aluable', 'Хэрэглэгчид үнэ цэнэ өгнө'],
                ['**E**stimable', 'Хэмжээг үнэлж болно'],
                ['**S**mall', 'Нэг sprint-д багтана'],
                ['**T**estable', 'Хүлээн авах шалгууртай'],
              ],
            },
            note: 'Том story-г (**epic**) жижиглэ: «Төлбөрийн систем» → «Картаар төлөх», «QR-ээр төлөх», «Буцаан олголт».',
          },
        ],
        terms: [
          ['User story', 'Хэрэглэгчийн өнцгөөс бичсэн богино шаардлага.'],
          ['Acceptance criteria', 'Story дууссан гэж үзэх тодорхой нөхцөлүүд.'],
          ['Gherkin', 'Given–When–Then формат.'],
          ['Epic', 'Олон story-д хуваагдах том ажил.'],
          ['INVEST', 'Сайн story-ийн 6 шинж.'],
        ],
        recap: [
          'As a … I want … so that …',
          'Given–When–Then — хүлээн авах шалгуур ба тест.',
          'INVEST; epic-ийг жижиглэ.',
        ],
      },
      exercises: [
        {
          t: 'order',
          q: 'User story-ийн хэсгүүдийг эрэмбэл',
          items: ['As a бүртгэлтэй хэрэглэгч', 'I want нууц үгээ сэргээх', 'so that нууц үгээ мартсан ч нэвтэрч чадах'],
          why: 'Хэн → юу → яагаад.',
        },
        {
          t: 'order',
          q: 'Хүлээн авах шалгуурыг Given–When–Then дарааллаар эрэмбэл',
          items: ['Given миний сагсанд 2 бараа байна', 'When «Төлөх» товч дарна', 'Then төлбөрийн хуудас нээгдэнэ'],
          why: 'Нөхцөл → үйлдэл → үр дүн.',
        },
        {
          t: 'choice',
          q: '«Систем хурдан байх ёстой» — INVEST-ийн аль шинжийг хангахгүй вэ?',
          options: ['Testable', 'Small', 'Valuable', 'Independent'],
          a: 0,
          why: '«Хурдан» гэдгийг хэмжих шалгуургүй.',
        },
        {
          t: 'tf',
          q: 'Story-ийн «so that» хэсгийг орхиж болно, учир нь хөгжүүлэгчид зөвхөн «юу»-г мэдэхэд хангалттай.',
          a: false,
          why: '«Яагаад» нь шийдлийн сонголт, эрэмбэлэлтэд чухал.',
        },
        {
          t: 'choice',
          q: '«Онлайн дэлгүүр бүтээх» нь юу вэ?',
          options: ['Epic — жижиг story-д хуваах ёстой', 'Сайн user story', 'Acceptance criteria', 'Non-functional шаардлага'],
          a: 0,
          why: 'Нэг sprint-д багтахгүй том ажил.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u4l3',
      kind: 'lesson',
      icon: '📑',
      title: 'SRS ба эрэмбэлэх',
      subtitle: 'SRS-ийн бүтэц, URS/SysRS, MoSCoW, traceability',
      teach: {
        lead: 'Том, гэрээт эсвэл зохицуулалттай (эрүүл мэнд, санхүү) төсөлд шаардлагыг албан **баримт** болгож баталгаажуулдаг.',
        sections: [
          {
            h: 'SRS — Software Requirements Specification',
            numbered: [
              '**Зорилго ба хүрээ** (scope) — юу орох, юу орохгүй.',
              '**Нэр томьёо, хэрэглэгчийн бүлгүүд**.',
              '**Functional шаардлага** — дугаартай (FR-1, FR-2…).',
              '**Non-functional шаардлага** — гүйцэтгэл, аюулгүй байдал, найдвартай байдал.',
              '**Хязгаарлалт ба таамаглал** — ашиглах платформ, хууль, «хэрэглэгч интернэттэй гэж үзнэ».',
              '**Хүлээн авах шалгуур**.',
            ],
            note: '**URS** (User Requirements) — хэрэглэгчийн хэлээр, юу хэрэгтэй; **SysRS** (System Requirements) — бүхэл систем (hardware, бусад системтэй интеграц) түвшинд. Жижиг төсөлд эдгээр нэг SRS-д нэгддэг.',
          },
          {
            h: 'MoSCoW эрэмбэлэлт',
            table: {
              head: ['Ангилал', 'Утга', 'Жишээ (хүргэлтийн апп)'],
              rows: [
                ['**Must have**', 'Үүнгүйгээр гаргахгүй', 'Захиалах, төлөх'],
                ['**Should have**', 'Чухал, гэхдээ түр хүлээж болно', 'Захиалгын явцыг хянах'],
                ['**Could have**', 'Байвал сайн', 'Харанхуй горим'],
                ["**Won't have (this time)**", 'Энэ удаа хийхгүй — бичгээр тохирно', 'Дуут туслах'],
              ],
            },
          },
          {
            h: 'Traceability',
            p: [
              'Шаардлага бүр → түүнийг хэрэгжүүлсэн код/PR → түүнийг шалгасан тест хүртэл **холбоостой** байх. ' +
                'Ингэснээр «FR-7 тестлэгдсэн үү?», «энэ кодыг устгавал ямар шаардлага эвдрэх вэ?» гэдэгт хариулж чадна.',
            ],
          },
        ],
        terms: [
          ['SRS', 'Програм хангамжийн шаардлагын тодорхойлолт.'],
          ['URS / SysRS', 'Хэрэглэгчийн / системийн түвшний шаардлага.'],
          ['MoSCoW', 'Must, Should, Could, Won’t эрэмбэлэлт.'],
          ['Traceability', 'Шаардлага ↔ код ↔ тестийн холбоо.'],
          ['Assumption', 'Үнэн гэж тооцсон, батлагдаагүй нөхцөл.'],
        ],
        recap: [
          'SRS: хүрээ, FR, NFR, хязгаарлалт/таамаглал, хүлээн авах шалгуур.',
          'MoSCoW — Won’t нь ч тохиролцоо.',
          'Traceability: шаардлага → код → тест.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Хүргэлтийн апп-ын шаардлагыг MoSCoW-оор ангил',
          pairs: [
            ['Захиалга өгөх', 'Must have'],
            ['Хүргэгчийн байршлыг газрын зураг дээр хянах', 'Should have'],
            ['Анимэйшнтэй баярын загвар', 'Could have'],
            ['Дроноор хүргэх', "Won't have"],
          ],
        },
        {
          t: 'choice',
          q: '«Хэрэглэгч бүр ухаалаг утастай гэж үзнэ» — SRS-ийн аль хэсэг?',
          options: ['Таамаглал (assumption)', 'Functional шаардлага', 'Хүлээн авах шалгуур', 'Хүрээ'],
          a: 0,
          why: 'Батлагдаагүй ч үнэн гэж тооцсон нөхцөл — буруу болвол эрсдэл.',
        },
        {
          t: 'tf',
          q: 'Traceability нь аль шаардлагыг ямар тест шалгаж байгааг мэдэх боломж өгнө.',
          a: true,
          why: 'Шаардлага ↔ тест холбоос.',
        },
        {
          t: 'choice',
          q: "«Won't have (this time)» ангиллыг бичгээр тэмдэглэх нь яагаад чухал вэ?",
          options: ['Хүлээлтийг тодорхой болгож scope creep-ээс сэргийлнэ', 'Хэзээ ч хийгдэхгүй гэдгийг заана', 'Хөгжүүлэгчид амрах боломж', 'Ач холбогдолгүй'],
          a: 0,
          why: 'Хожим «ийм зүйл байх ёстой байсан» маргаанаас сэргийлнэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u4c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Шаардлагын код',
      subtitle: 'User story задлах, MoSCoW эрэмбэлэх, бүрэн байдал шалгах',
      teach: {
        lead: 'Шаардлагын хэрэгслүүдийн (Jira, Linear) жижиг логикууд.',
        sections: [
          {
            h: 'Regex-ээр задлах',
            code: { lang: 'js', src: "const s = 'As a buyer, I want to reorder, so that I save time'\nconst m = s.match(/^As an? (.+?), I want (?:to )?(.+?), so that (.+)$/i)\nconsole.log(m.slice(1))" },
          },
        ],
        terms: [['Capture group', 'Regex-ийн `( )` доторх хэсгийг тусад нь авах.']],
        recap: ['match → бүлгүүд; sort-д харьцуулах функц.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'User story задлах',
          brief: '`parseStory(text)` — `"As a <role>, I want <goal>, so that <benefit>"` хэлбэрийг `{ role, goal, benefit }` болго (том жижиг үсэг ялгахгүй, "As an" ч болно). Таарахгүй бол `null`.',
          fn: 'parseStory',
          starter: 'function parseStory(text) {\n  \n}\n',
          cases: [
            { args: ['As a buyer, I want to reorder, so that I save time'], expect: { role: 'buyer', goal: 'to reorder', benefit: 'I save time' } },
            { args: ['as an admin, I want reports, so that I track sales'], expect: { role: 'admin', goal: 'reports', benefit: 'I track sales' } },
            { args: ['Build a shop'], expect: null },
          ],
          hint: '`/^As an? (.+?), I want (.+?), so that (.+)$/i`',
          solution:
            'function parseStory(text) {\n  const m = text.match(/^As an? (.+?), I want (.+?), so that (.+)$/i)\n  if (!m) return null\n  return { role: m[1], goal: m[2], benefit: m[3] }\n}',
        },
        {
          t: 'code',
          q: 'MoSCoW эрэмбэлэх',
          brief: '`sortByPriority(items)` — `{ title, priority }` (must, should, could, wont)-ийг Must → Should → Could → Won’t дарааллаар, ижил ангилалд **анхны дарааллаар** нь эрэмбэлж `title`-уудыг буцаа.',
          fn: 'sortByPriority',
          starter: 'function sortByPriority(items) {\n  \n}\n',
          cases: [
            { args: [[{ title: 'A', priority: 'could' }, { title: 'B', priority: 'must' }, { title: 'C', priority: 'should' }, { title: 'D', priority: 'must' }]], expect: ['B', 'D', 'C', 'A'] },
            { args: [[]], expect: [] },
          ],
          hint: '`const rank = { must: 0, should: 1, could: 2, wont: 3 }` — JS-ийн sort тогтвортой (stable).',
          solution:
            'function sortByPriority(items) {\n  const rank = { must: 0, should: 1, could: 2, wont: 3 }\n  return [...items].sort((a, b) => rank[a.priority] - rank[b.priority]).map(i => i.title)\n}',
        },
        {
          t: 'code',
          q: 'Бүрэн story мөн үү?',
          brief: '`isReady(story)` — Definition of Ready: `title` хоосон биш, `criteria` нь дор хаяж 1 элементтэй массив, `estimate` нь 1–13 хоорондох тоо бол `true`.',
          fn: 'isReady',
          starter: 'function isReady(story) {\n  \n}\n',
          cases: [
            { args: [{ title: 'Reorder', criteria: ['Given…'], estimate: 3 }], expect: true },
            { args: [{ title: '', criteria: ['x'], estimate: 3 }], expect: false },
            { args: [{ title: 'X', criteria: [], estimate: 3 }], expect: false },
            { args: [{ title: 'X', criteria: ['x'], estimate: 21 }], expect: false },
          ],
          hint: 'Гурван нөхцлийг `&&`-ээр.',
          solution:
            "function isReady(story) {\n  return Boolean(story.title && story.title.trim()) &&\n    Array.isArray(story.criteria) && story.criteria.length > 0 &&\n    typeof story.estimate === 'number' && story.estimate >= 1 && story.estimate <= 13\n}",
        },
      ],
    },
  ],
}
