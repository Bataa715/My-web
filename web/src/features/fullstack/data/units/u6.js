// Нэгж 6 — Хувилбар ба нийцэл

const q = (text, options, a) => ({ q: text, options, a })

export default {
  id: 'u6',
  town: 'Хувилбарын хот',
  title: 'Хувилбар ба нийцэл',
  blurb: 'Semantic versioning, breaking change, хамаарлын муж (^ ~), lock файл, backward compatibility ба API-ийн хувилбар.',
  hue: 330,
  icon: '🏷️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u6l1',
      kind: 'lesson',
      icon: '🔢',
      title: 'Semantic versioning',
      subtitle: 'MAJOR.MINOR.PATCH, pre-release, хамаарлын муж, lock файл',
      teach: {
        lead: 'Хувилбарын дугаар бол **гэрээ**: «энэ шинэчлэлийг суулгахад таны код эвдрэх үү?» гэдгийг хэлдэг.',
        sections: [
          {
            h: 'MAJOR.MINOR.PATCH',
            table: {
              head: ['Хэсэг', 'Хэзээ нэмэгдэх', 'Жишээ 2.4.1 →'],
              rows: [
                ['**MAJOR**', 'Нийцгүй (**breaking**) өөрчлөлт', '3.0.0'],
                ['**MINOR**', 'Нийцтэй шинэ боломж', '2.5.0'],
                ['**PATCH**', 'Нийцтэй алдааны засвар', '2.4.2'],
              ],
            },
            list: [
              'Дээд хэсэг нэмэгдэхэд доод хэсгүүд **0** болно: 2.4.1 → 2.5.**0**, 3.**0.0**.',
              '`1.0.0` — анхны тогтвортой public API; `0.x.y` — хөгжүүлэлтийн шат, юу ч өөрчлөгдөж болно.',
              'Pre-release: `2.0.0-beta.1` < `2.0.0`.',
            ],
          },
          {
            h: 'Хамаарлын муж (npm)',
            code: {
              lang: 'text',
              run: false,
              src: `"dependencies": {
  "express": "^4.18.2",   // >=4.18.2 <5.0.0  — minor, patch шинэчлэл зөвшөөрнө
  "lodash":  "~4.17.21",  // >=4.17.21 <4.18.0 — зөвхөн patch
  "react":   "18.3.1"     // яг энэ хувилбар
}`,
            },
            p: [
              '**Lock файл** (`package-lock.json`, `poetry.lock`) нь суулгасан **яг** хувилбаруудыг хадгална — бүх хөгжүүлэгч, CI, production ижил кодоор ажиллана. Lock файлыг **commit хийнэ**.',
            ],
          },
        ],
        terms: [
          ['SemVer', 'MAJOR.MINOR.PATCH хувилбарын стандарт.'],
          ['Breaking change', 'Хэрэглэгчийн кодыг эвдэх өөрчлөлт.'],
          ['Caret (^)', 'MAJOR-ийг тогтоож бусдыг шинэчлэх муж.'],
          ['Tilde (~)', 'MAJOR.MINOR-ийг тогтоож зөвхөн patch.'],
          ['Lock file', 'Суулгасан яг хувилбаруудын бүртгэл.'],
        ],
        recap: ['Breaking → MAJOR, шинэ боломж → MINOR, засвар → PATCH.', 'Доод хэсгүүд 0 болно.', '^ — major дотор, ~ — minor дотор; lock файлыг commit.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Өөрчлөлтийг хувилбартай нь холбо (одоо 1.4.2)',
          pairs: [
            ['Функцийн параметрийн дарааллыг өөрчилсөн', '2.0.0'],
            ['Шинэ export нэмсэн', '1.5.0'],
            ['Алдаа засварласан', '1.4.3'],
          ],
        },
        {
          t: 'choice',
          q: '`"^1.2.3"` муж аль хувилбарыг ЗӨВШӨӨРӨХГҮЙ вэ?',
          options: ['2.0.0', '1.9.0', '1.2.4', '1.3.0'],
          a: 0,
          why: 'Caret нь MAJOR-ийг тогтооно: >=1.2.3 <2.0.0.',
        },
        {
          t: 'tf',
          q: '`package-lock.json`-г `.gitignore`-д нэмэх нь зөв.',
          a: false,
          why: 'Lock файлыг commit хийснээр бүх орчин ижил хамааралтай байна.',
        },
        {
          t: 'blank',
          q: '3.7.9 хувилбарт шинэ нийцтэй боломж нэмбэл дараагийн хувилбар ___.',
          bank: ['3.8.0', '3.7.10', '4.0.0', '3.8.9'],
          a: '3.8.0',
          why: 'MINOR +1, PATCH → 0.',
        },
        {
          t: 'choice',
          q: 'Аль нь хамгийн ӨМНӨ гарах вэ?',
          options: ['2.0.0-beta.1', '2.0.0', '2.0.1', '1.9.9'],
          a: 3,
          why: '1.9.9 < 2.0.0-beta.1 < 2.0.0 < 2.0.1.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u6l2',
      kind: 'lesson',
      icon: '🔗',
      title: 'Нийцтэй байдал',
      subtitle: 'Backward compatibility, deprecation, API хувилбар, нийцлийн асуудал оношлох',
      teach: {
        lead: 'Таны програмыг өөр хүмүүс (апп, сервис, хэрэглэгч) ашигладаг бол өөрчлөлт бүр **тэднийг эвдэх үү** гэдгийг бодно.',
        sections: [
          {
            h: 'Backward compatibility',
            p: ['Шинэ хувилбар **хуучин** хэрэглэгчийн код/өгөгдөлтэй ажилласаар байвал backward compatible.'],
            table: {
              head: ['Нийцтэй (minor)', 'Эвддэг (major)'],
              rows: [
                ['Шинэ endpoint, шинэ **заавал биш** талбар нэмэх', 'Талбар/endpoint устгах, нэр солих'],
                ['Хариунд шинэ талбар нэмэх', 'Талбарын төрлийг өөрчлөх (string → number)'],
                ['Шинэ параметрт анхны утга өгөх', 'Шинэ **заавал** параметр нэмэх'],
              ],
            },
          },
          {
            h: 'Deprecation — эвдэхгүйгээр солих',
            numbered: [
              'Шинэ арга нэмэх (хуучин нь ажилласаар).',
              'Хуучныг **deprecated** гэж тэмдэглэх: баримт, анхааруулга, `Deprecation` header.',
              'Шилжих хугацаа өгөх (жишээ нь 6 сар), хэрэглээг ажиглах.',
              'Дараагийн **MAJOR** хувилбарт устгах.',
            ],
          },
          {
            h: 'API хувилбар',
            code: {
              lang: 'text',
              run: false,
              src: `GET /api/v1/users/7      ← хуучин хэрэглэгчид
GET /api/v2/users/7      ← шинэ бүтэц (name → firstName + lastName)

# эсвэл header-ээр:  Accept: application/vnd.myapp.v2+json`,
            },
          },
          {
            h: 'Нийцлийн асуудлыг оношлох',
            list: [
              '«Миний компьютер дээр ажилладаг» → хамаарлын **хувилбарыг** харьцуул (`npm ls`, `pip freeze`).',
              'Шинэчлэлийн дараа эвдэрсэн бол changelog-ийн **BREAKING** хэсгийг унш.',
              'Runtime хувилбар (Node 18 vs 22, Python 3.9 vs 3.12)-ыг `engines`/`.python-version`-д тогтоо.',
            ],
          },
        ],
        terms: [
          ['Backward compatible', 'Хуучин хэрэглэгчдийг эвдэхгүй.'],
          ['Deprecation', 'Хуучирсныг тэмдэглэж, дараа нь устгах журам.'],
          ['API versioning', 'API-ийн хэд хэдэн хувилбарыг зэрэг ажиллуулах.'],
        ],
        recap: ['Нэмэх — нийцтэй; устгах/өөрчлөх/заавал нэмэх — эвддэг.', 'Deprecate → хугацаа → MAJOR-т устгах.', '/v1, /v2 эсвэл header-ээр API хувилбар.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'API-ийн өөрчлөлтийг ангилалтай нь холбо',
          pairs: [
            ['Хариунд `avatarUrl` талбар нэмэх', 'Нийцтэй (minor)'],
            ['`name` талбарыг устгах', 'Эвддэг (major)'],
            ['Шинэ заавал `phone` параметр', 'Эвддэг (major)'],
            ['Шинэ GET /stats endpoint', 'Нийцтэй (minor)'],
          ],
        },
        {
          t: 'order',
          q: 'Endpoint-ийг аюулгүй солих алхмуудыг эрэмбэл',
          items: ['Шинэ endpoint нэмэх', 'Хуучныг deprecated гэж мэдэгдэх', 'Шилжих хугацаанд хэрэглээг ажиглах', 'Дараагийн major-т хуучныг устгах'],
          why: 'Хэрэглэгчдэд шилжих боломж олгоно.',
        },
        {
          t: 'tf',
          q: 'Талбарын төрлийг string-ээс number болгох нь minor өөрчлөлт.',
          a: false,
          why: 'Хэрэглэгчийн код string гэж үзэж ажиллаж байж болно — breaking.',
        },
        {
          t: 'choice',
          q: 'Апп таны компьютер дээр ажиллаж, хамтрагчийнх дээр унаж байна. Эхлээд юуг шалгах вэ?',
          options: ['Хамаарал ба runtime-ийн хувилбарууд', 'Дэлгэцийн өнгө', 'Git-ийн commit мессеж', 'Интернэтийн хурд'],
          a: 0,
          why: 'Lock файл, Node/Python хувилбар зөрөх нь хамгийн түгээмэл шалтгаан.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u6c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Хувилбарын код',
      subtitle: 'Харьцуулах, нэмэгдүүлэх, муж шалгах',
      teach: {
        lead: 'npm, pip хувилбарыг хэрхэн харьцуулдгийг өөрөө бичье. Мөрийг "1.10.0" < "1.9.0" гэж харьцуулбал буруу — **тоо** болгож харьцуулна.',
        sections: [
          {
            h: 'Мөр биш тоо',
            code: { lang: 'js', src: "console.log('1.10.0' < '1.9.0')                     // true — мөр шиг, БУРУУ\nconst parse = v => v.split('.').map(Number)\nconsole.log(parse('1.10.0'), parse('1.9.0'))" },
          },
        ],
        terms: [['split + Number', 'Хувилбарыг тоон массив болгох.']],
        recap: ['Хэсэг бүрийг тоогоор, зүүнээс баруун тийш харьцуул.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Хувилбар харьцуулах',
          brief: '`compareVersions(a, b)` — `"MAJOR.MINOR.PATCH"` хоёр хувилбар: a < b → `-1`, тэнцүү → `0`, a > b → `1`.',
          fn: 'compareVersions',
          starter: 'function compareVersions(a, b) {\n  \n}\n',
          cases: [
            { args: ['1.10.0', '1.9.0'], expect: 1 },
            { args: ['2.0.0', '2.0.0'], expect: 0 },
            { args: ['0.9.9', '1.0.0'], expect: -1 },
            { args: ['1.2.10', '1.2.9'], expect: 1 },
          ],
          hint: 'Хоёуланг `split(".").map(Number)`; i = 0..2 давтаж эхний ялгаатайгаар шийд.',
          solution:
            "function compareVersions(a, b) {\n  const x = a.split('.').map(Number)\n  const y = b.split('.').map(Number)\n  for (let i = 0; i < 3; i++) {\n    if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1\n  }\n  return 0\n}",
        },
        {
          t: 'code',
          q: 'Хувилбар нэмэгдүүлэх',
          brief: '`bump(version, type)` — type нь `"major"`, `"minor"`, `"patch"`. Доод хэсгүүдийг 0 болго.',
          fn: 'bump',
          starter: 'function bump(version, type) {\n  \n}\n',
          cases: [
            { args: ['2.4.1', 'patch'], expect: '2.4.2' },
            { args: ['2.4.1', 'minor'], expect: '2.5.0' },
            { args: ['2.4.1', 'major'], expect: '3.0.0' },
          ],
          hint: 'Destructuring: `let [ma, mi, pa] = version.split(".").map(Number)`.',
          solution:
            "function bump(version, type) {\n  let [ma, mi, pa] = version.split('.').map(Number)\n  if (type === 'major') { ma++; mi = 0; pa = 0 }\n  else if (type === 'minor') { mi++; pa = 0 }\n  else pa++\n  return `${ma}.${mi}.${pa}`\n}",
        },
        {
          t: 'code',
          q: 'Caret муж',
          brief: '`satisfiesCaret(version, range)` — range нь `"^X.Y.Z"`. `version >= X.Y.Z` бөгөөд MAJOR нь X-тэй тэнцүү (X > 0 гэж үз) бол `true`.',
          fn: 'satisfiesCaret',
          starter: 'function satisfiesCaret(version, range) {\n  \n}\n',
          cases: [
            { args: ['1.9.0', '^1.2.3'], expect: true },
            { args: ['2.0.0', '^1.2.3'], expect: false },
            { args: ['1.2.2', '^1.2.3'], expect: false },
            { args: ['1.2.3', '^1.2.3'], expect: true },
          ],
          hint: 'Доод хязгаарыг харьцуулах функцээр, MAJOR-ийг тусад нь шалга.',
          solution:
            "function satisfiesCaret(version, range) {\n  const min = range.slice(1).split('.').map(Number)\n  const v = version.split('.').map(Number)\n  if (v[0] !== min[0]) return false\n  for (let i = 1; i < 3; i++) {\n    if (v[i] !== min[i]) return v[i] > min[i]\n  }\n  return true\n}",
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u6b1',
      kind: 'boss',
      icon: '👑',
      title: 'Модуль 1 — Эцсийн шалгалт',
      subtitle: 'Инженерчлэл, SDLC, чанар, тест, шаардлага, аргачлал, хувилбар',
      teach: {
        lead: 'Эхний модулийн бүх ойлголтыг шалгана.',
        sections: [
          {
            h: 'Дүгнэлт',
            list: [
              'Чанарын шинж; эрт олсон алдаа хямд; technical debt; цэвэр код (нэр, жижиг функц, DRY/KISS/YAGNI).',
              'SDLC-ийн шат ба гаралт; deploy стратеги; арчилгааны 4 төрөл.',
              'Тест: пирамид, AAA, TDD, хил хязгаар, эквивалент анги, mock, coverage.',
              'Шаардлага: functional/NFR, user story + Given–When–Then, INVEST, MoSCoW.',
              'Waterfall / V (verification vs validation) / Scrum (үүрэг, үйл ажиллагаа, артефакт) / Kanban.',
              'SemVer, ^ ~, lock файл, deprecation.',
            ],
          },
        ],
        terms: [],
        recap: ['Модуль 1 = үйл явц ба чанар.'],
      },
      exercises: [
        { t: 'choice', q: 'Нийцгүй өөрчлөлт 1.8.3 дээр?', options: ['2.0.0', '1.9.0', '1.8.4', '1.8.3-1'], a: 0, why: 'MAJOR.' },
        { t: 'choice', q: '«Зөв бүтээгдэхүүн бүтээж байна уу?»', options: ['Validation', 'Verification', 'Regression', 'Refactor'], a: 0, why: 'Хэрэглэгчийн хэрэгцээ.' },
        { t: 'choice', q: 'Backlog-ийг эрэмбэлэгч?', options: ['Product Owner', 'Scrum Master', 'QA', 'DevOps'], a: 0, why: 'PO.' },
        { t: 'multi', q: 'Хил хязгаарын утгууд (1–10)?', options: ['0', '1', '2', '9', '10', '11', '5'], a: [0, 1, 2, 3, 4, 5], why: '5 нь ангийн төлөөлөгч.' },
        { t: 'match', q: 'Холбо', pairs: [['Must have', 'Үүнгүйгээр гаргахгүй'], ['Corrective', 'Алдаа засах'], ['Canary', 'Хэсэг хэрэглэгчдэд эхлээд'], ['Retrospective', 'Арга барилаа сайжруулах']] },
        { t: 'tf', q: 'Test pyramid-д E2E тест хамгийн олон байх ёстой.', a: false, why: 'Unit хамгийн олон.' },
        { t: 'order', q: 'TDD', items: ['Red', 'Green', 'Refactor'], why: 'Унах тест → давах код → цэгцлэх.' },
        {
          t: 'speed',
          q: 'Модуль 1 спид',
          seconds: 60,
          target: 8,
          questions: [
            q('Шаардлагын баримт?', ['SRS', 'ADR', 'CI', 'MVP'], 0),
            q('Нэг функцийг шалгах тест?', ['Unit', 'System', 'Acceptance', 'E2E'], 0),
            q('Sprint-ийн өдөр тутмын уулзалт?', ['Daily scrum', 'Review', 'Retro', 'Planning'], 0),
            q('Patch нэмэх: 1.2.3 →', ['1.2.4', '1.3.0', '2.0.0', '1.2.3.1'], 0),
            q('Хэрэглэгчийн өнцгийн шаардлага?', ['User story', 'Runbook', 'Changelog', 'Lock file'], 0),
            q('Хамгийн хямд засах шат?', ['Requirements', 'Production', 'Testing', 'Maintenance'], 0),
            q('WIP limit аль аргад?', ['Kanban', 'Waterfall', 'V-model', 'Spiral'], 0),
            q('Хуучин функцийг эвдээгүй эсэх?', ['Regression', 'Smoke', 'Unit', 'Load'], 0),
            q('Хамаарлын яг хувилбар?', ['Lock file', 'README', 'SRS', 'Backlog'], 0),
            q('Шат бүр өөрийн тесттэй загвар?', ['V-model', 'Kanban', 'Scrum', 'Big bang'], 0),
          ],
          why: 'Модуль 1-ийн суурь.',
        },
      ],
    },
  ],
}
