// Нэгж 17 — Инженерийн практик: debugging, legacy код, refactoring

export default {
  id: 'u17',
  town: 'Инженерийн өргөө',
  title: 'Debugging ба legacy код',
  blurb: 'Алдааг системтэйгээр олох (reproduce, хуваах, bisect), алдааны мессеж унших; хуучин кодыг ойлгож, тестээр хамгаалж аюулгүй refactor хийх.',
  hue: 135,
  icon: '🔧',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u17l1',
      kind: 'lesson',
      icon: '🐞',
      title: 'Системтэй debugging',
      subtitle: 'Reproduce → тусгаарлах → таамаглал → шалгах; bisect; minimal repro',
      teach: {
        lead: 'Туршлагатай инженер **таамаглаж** биш, **хайж** олдог. Debugging бол шинжлэх ухааны арга: ажиглалт → таамаглал → туршилт.',
        sections: [
          {
            h: 'Алхмууд',
            numbered: [
              '**Reproduce** — алдааг тогтмол давтаж чаддаг бол хагас нь шийдэгдсэн. Ямар оролт, ямар орчин, ямар алхам?',
              '**Мессежийг бүрэн унш** — төрөл, мессеж, stack trace-ийн **таны кодын** эхний мөр.',
              '**Тусгаарлах** — асуудлын хүрээг хагаслан багасга: frontend үү, API юу, DB юу? Network tab, лог.',
              '**Таамаглал дэвшүүл** — «`user` нь null байх тул» → шалгах туршилт (breakpoint, `console.log`, тест).',
              '**Зас** — шинж тэмдгийг биш **шалтгааныг**. Алдааг давтдаг **тест** эхлээд бич.',
              '**Шалга** — тест ногоон, бусад зүйл эвдрээгүй.',
            ],
          },
          {
            h: 'Stack trace унших',
            code: {
              lang: 'text',
              run: false,
              src: `TypeError: Cannot read properties of undefined (reading 'price')
    at lineTotal (src/cart.js:14:22)         ← таны код — ЭНДЭЭС эхэл
    at Array.map (<anonymous>)
    at cartTotal (src/cart.js:20:18)
    at handler (src/api/checkout.js:9:15)
    at Layer.handle (node_modules/express/…)  ← framework — ихэвчлэн буруугүй`,
            },
            p: ['`undefined.price` → `lineTotal` руу ирсэн item `undefined` байна. Яагаад? `cartTotal`-д массивт хоосон элемент орсон уу, эсвэл буруу талбар уу?'],
          },
          {
            h: 'Хүчтэй техникууд',
            list: [
              '**git bisect** — «өчигдөр ажиллаж байсан» бол сайн ба муу commit-ийн хооронд binary search: 1000 commit-оос ~10 алхамд олно.',
              '**Minimal reproduction** — алдааг үүсгэх хамгийн жижиг код. Ихэнхдээ бэлдэх явцдаа шалтгаанаа олдог; бусдаас тусламж хүсэхэд зайлшгүй.',
              '**Rubber duck** — асуудлаа алхам алхмаар чанга тайлбарла.',
              '**Debugger** — breakpoint, step over/into, хувьсагчийн утга, conditional breakpoint.',
              'Сүүлд юу **өөрчлөгдсөн**? (deploy, хамаарлын шинэчлэл, тохиргоо, өгөгдөл)',
            ],
            note: '30–60 минут ахицгүй бол **тусламж хүс** — юу оролдсоноо бичээд.',
          },
        ],
        terms: [
          ['Reproduce', 'Алдааг тогтмол давтан үүсгэх.'],
          ['Stack trace', 'Алдаа гарах үеийн функцийн дуудлагын жагсаалт.'],
          ['git bisect', 'Алдаа оруулсан commit-ийг binary search-ээр олох.'],
          ['Minimal reproduction', 'Алдааг үүсгэх хамгийн жижиг жишээ.'],
          ['Root cause', 'Шинж тэмдэг биш, үндсэн шалтгаан.'],
        ],
        recap: ['Reproduce → унш → тусгаарла → таамаглал → тест → зас.', 'Stack trace-д өөрийн кодын эхний мөр.', 'bisect, minimal repro, rubber duck.'],
      },
      exercises: [
        {
          t: 'order',
          q: 'Debugging-ийн алхмуудыг эрэмбэл',
          items: ['Алдааг давтан үүсгэх', 'Алдааны мессежийг унших', 'Хүрээг тусгаарлах', 'Таамаглал шалгах', 'Алдааг давтдаг тест бичээд засах'],
          why: 'Ажиглалт → таамаглал → туршилт.',
        },
        {
          t: 'choice',
          q: '1024 commit-ийн хооронд алдаа хаана орсныг `git bisect`-ээр хэдэн алхамд олох вэ?',
          options: ['~10', '~100', '~512', '1024'],
          a: 0,
          why: 'log₂(1024) = 10.',
        },
        {
          t: 'choice',
          q: 'Stack trace-ийн аль мөрөөс эхэлж харах вэ?',
          options: ['Таны кодын хамгийн дээд мөр', 'node_modules доторх хамгийн доод мөр', 'Санамсаргүй мөр', 'Зөвхөн алдааны төрөл'],
          a: 0,
          why: 'Framework ихэвчлэн буруугүй — таны код түүнийг буруу ашигласан.',
        },
        {
          t: 'tf',
          q: 'Алдааг засаад, дараа нь шаардлагатай бол тест бичих нь TDD-ээс хурдан тул илүү зөв.',
          a: false,
          why: 'Алдааг давтдаг тест эхэлж бичвэл засвар зөв эсэхийг баталж, дахин гарахаас хамгаална.',
        },
        {
          t: 'bughunt',
          q: 'Шалтгаан болох мөрийг ол: `cartTotal([{price: 100, qty: 2}, {price: 50, qty: 1}])` нь `NaN` өгдөг',
          lines: ['function cartTotal(items) {', '  let total', '  for (const it of items) {', '    total += it.price * it.qty', '  }', '  return total', '}'],
          bug: 1,
          why: '`total` анхны утгагүй → `undefined + 200 = NaN`. `let total = 0`.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u17l2',
      kind: 'lesson',
      icon: '🏚️',
      title: 'Legacy код ба аюулгүй refactor',
      subtitle: 'Код унших, characterization тест, жижиг алхам, strangler pattern',
      teach: {
        lead: 'Ихэнх ажил **шинэ** код бичих биш, **байгаа** кодыг ойлгож өөрчлөх. Legacy код = тестгүй, ойлгоход хэцүү, гэхдээ **мөнгө олдог** код.',
        sections: [
          {
            h: 'Шинэ кодын санд орох',
            numbered: [
              'README, ажиллуулж үз, тестээ ажиллуул.',
              '**Нэг хүсэлтийг** эхнээс нь дуустал дага: route → controller → service → DB.',
              'Гол өгөгдлийн бүтэц (schema, model)-ийг ойлго.',
              '`git log`, `git blame` — яагаад ингэсэн бэ? Холбогдох PR, issue.',
              'Жижиг засвараас эхэл (баримт, жижиг алдаа).',
            ],
          },
          {
            h: 'Аюулгүй өөрчлөх',
            list: [
              '**Characterization тест** — одоогийн зан төлөвийг (алдаатай ч гэсэн) тестээр «зураг дарж» ав. Дараа нь refactor хийхэд өөрчлөгдвөл тест мэдэгдэнэ.',
              '**Жижиг алхам** — нэг refactor, тест, commit. Refactor ба зан төлөвийн өөрчлөлтийг **нэг PR-д холихгүй**.',
              '**Boy scout rule** — хүрсэн газраа арай цэвэр үлдээ.',
              '**Strangler fig** — хуучин системийг нэг дор дахин бичихгүй: шинэ хэсгийг хажууд нь хийж, урсгалыг аажмаар шилжүүл.',
            ],
            note: '«Бүгдийг дахин бичье» гэдэг нь хуучин кодын олон жилийн **нуугдмал засварууд**-ыг алдах эрсдэлтэй.',
          },
          {
            h: 'Refactor жишээ',
            code: {
              lang: 'js',
              src: "// Өмнө: хэцүү унших, давхардсан\nfunction price1(t, c) {\n  if (c == 'gold') { return t - t * 0.2 } else { if (c == 'silver') { return t - t * 0.1 } else { return t } }\n}\n\n// Дараа: зан төлөв ИЖИЛ, илүү ойлгомжтой\nconst DISCOUNT = { gold: 0.2, silver: 0.1 }\nfunction price2(total, tier) {\n  return total * (1 - (DISCOUNT[tier] ?? 0))\n}\n\n// Characterization шалгалт\nfor (const [t, c] of [[1000, 'gold'], [1000, 'silver'], [1000, 'none']]) console.log(price1(t, c) === price2(t, c))",
            },
          },
        ],
        terms: [
          ['Legacy code', 'Тестгүй, өөрчлөхөд эрсдэлтэй хуучин код.'],
          ['Characterization test', 'Одоогийн зан төлөвийг баримтжуулах тест.'],
          ['Refactoring', 'Зан төлөвийг өөрчлөхгүйгээр бүтцийг сайжруулах.'],
          ['Strangler fig', 'Хуучин системийг аажмаар шинээр солих арга.'],
          ['git blame', 'Мөр бүрийг хэн, аль commit-д өөрчилснийг харах.'],
        ],
        recap: ['Нэг хүсэлтийг дагаж ойлго.', 'Characterization тест → жижиг refactor алхам.', 'Бүгдийг дахин бичихийн оронд strangler.'],
      },
      exercises: [
        {
          t: 'choice',
          q: 'Тестгүй, 800 мөрийн функцийг өөрчлөх хэрэгтэй. Эхний алхам?',
          options: ['Одоогийн зан төлөвийг characterization тестээр бэхлэх', 'Бүгдийг устгаад дахин бичих', 'Шууд засаад production-д туршиж үзэх', 'Өөрчлөхөөс татгалзах'],
          a: 0,
          why: 'Тест бол аюулгүйн тор.',
        },
        {
          t: 'tf',
          q: 'Refactor ба шинэ боломжийг нэг PR-д хамт хийх нь review-д хялбар.',
          a: false,
          why: 'Зан төлөвийн өөрчлөлт refactor дотор нуугдана.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['Хуучин системийн хажууд шинийг аажмаар', 'Strangler fig'],
            ['Яагаад энэ мөрийг ингэсэн бэ?', 'git blame + PR'],
            ['Хүрсэн газраа арай цэвэр үлдээх', 'Boy scout rule'],
            ['Одоогийн гаралтыг тестээр баримтжуулах', 'Characterization тест'],
          ],
        },
        {
          t: 'predict',
          q: 'Refactor зан төлөвийг хадгалсан уу?',
          code: "const old = (n) => { let r = []; for (let i = 0; i < n; i++) { if (i % 2 == 0) r.push(i) } return r }\nconst neu = (n) => Array.from({ length: n }, (_, i) => i).filter(i => i % 2 === 0)\nconsole.log(JSON.stringify(old(7)) === JSON.stringify(neu(7)))",
          options: ['true', 'false', 'TypeError', 'undefined'],
          a: 0,
          why: 'Хоёулаа [0, 2, 4, 6].',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u17c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Debugging-ийн код',
      subtitle: 'Bisect, алдаа бүлэглэх, retry, алдаатай функц засах',
      teach: {
        lead: 'Debugging-ийн хэрэгслүүдийн ард байдаг алгоритмууд ба бодит засварууд.',
        sections: [
          {
            h: 'Binary search санаа',
            code: { lang: 'js', src: "const commits = ['a', 'b', 'c', 'd', 'e', 'f']\nconst bad = new Set(['d', 'e', 'f'])\nlet lo = 0, hi = commits.length - 1\nwhile (lo < hi) {\n  const mid = (lo + hi) >> 1\n  if (bad.has(commits[mid])) hi = mid; else lo = mid + 1\n}\nconsole.log('эхний муу:', commits[lo])" },
          },
        ],
        terms: [['Exponential backoff', 'Давтах бүрт хүлээх хугацааг 2 дахин нэмэх.']],
        recap: ['Хагаслах, бүлэглэх, давтах.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'git bisect',
          brief: '`firstBad(commits, bad)` — commit-ууд хуучнаас шинэ рүү, тодорхой цэгээс хойш бүгд муу (`bad` массивт байгаа нь муу). Эхний муу commit-ийг binary search-ээр ол, шалгасан тоог хамт `{ commit, checks }` буцаа. Муу байхгүй бол `commit: null`.',
          fn: 'firstBad',
          starter: 'function firstBad(commits, bad) {\n  \n}\n',
          cases: [
            { args: [['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], ['f', 'g', 'h']], expect: { commit: 'f', checks: 3 } },
            { args: [['a', 'b'], []], expect: { commit: null, checks: 1 } },
          ],
          hint: '`lo = 0, hi = n` (n = «муу байхгүй»); `while (lo < hi)` → `bad.includes(commits[mid])`, `checks++`.',
          solution:
            'function firstBad(commits, bad) {\n  let lo = 0, hi = commits.length, checks = 0\n  while (lo < hi) {\n    const mid = (lo + hi) >> 1\n    checks++\n    if (bad.includes(commits[mid])) hi = mid\n    else lo = mid + 1\n  }\n  return { commit: lo < commits.length ? commits[lo] : null, checks }\n}',
        },
        {
          t: 'code',
          q: 'Алдааг бүлэглэх',
          brief: '`groupErrors(messages)` — алдааны мессеж дэх тоонуудыг `#` болгож ижил төрлийн алдааг бүлэглэ (Sentry шиг). `[{ pattern, count }]`-ийг count-оор буурахаар (ижил бол анх гарсан дарааллаар) буцаа.',
          fn: 'groupErrors',
          starter: 'function groupErrors(messages) {\n  \n}\n',
          cases: [
            {
              args: [['User 12 not found', 'Timeout after 3000ms', 'User 7 not found', 'User 99 not found', 'Timeout after 5000ms', 'Disk full']],
              expect: [{ pattern: 'User # not found', count: 3 }, { pattern: 'Timeout after #ms', count: 2 }, { pattern: 'Disk full', count: 1 }],
            },
          ],
          hint: '`m.replace(/\\d+/g, "#")` → Map-аар тоол → sort.',
          solution:
            "function groupErrors(messages) {\n  const m = new Map()\n  for (const msg of messages) {\n    const p = msg.replace(/\\d+/g, '#')\n    m.set(p, (m.get(p) || 0) + 1)\n  }\n  return [...m].map(([pattern, count]) => ({ pattern, count })).sort((a, b) => b.count - a.count)\n}",
        },
        {
          t: 'code',
          q: 'Retry + backoff',
          brief: '`retryDelays(results, baseMs, maxTries)` — `results` нь оролдлого бүрийн амжилт (`true`/`false`). Анхны оролдлого хүлээлтгүй; бүтэлгүйтвэл дараагийн оролдлогын өмнө `baseMs · 2^k` (k = 0, 1, 2…) хүлээнэ. Нийт `maxTries` хүртэл. `{ ok, delays }` буцаа — `delays` нь хүлээсэн хугацаанууд.',
          fn: 'retryDelays',
          starter: 'function retryDelays(results, baseMs, maxTries) {\n  \n}\n',
          cases: [
            { args: [[false, false, true], 100, 5], expect: { ok: true, delays: [100, 200] } },
            { args: [[false, false, false, false], 50, 3], expect: { ok: false, delays: [50, 100] } },
            { args: [[true], 100, 3], expect: { ok: true, delays: [] } },
          ],
          hint: 'i = 0..maxTries-1: `if (results[i]) return ok`; сүүлийнх биш бол delay нэм.',
          solution:
            'function retryDelays(results, baseMs, maxTries) {\n  const delays = []\n  for (let i = 0; i < maxTries; i++) {\n    if (results[i]) return { ok: true, delays }\n    if (i < maxTries - 1) delays.push(baseMs * 2 ** i)\n  }\n  return { ok: false, delays }\n}',
        },
        {
          t: 'code',
          q: 'Алдааг зас',
          brief: 'Энэ `average` функц хоосон массивт `NaN`, мөр хэлбэрийн тоонд (`"5"`) буруу дүн өгдөг. Засаж бич: хоосон бол `0`, элемент бүрийг `Number()`-оор хөрвүүл, тоо биш (`NaN`) элементийг алгас; тоо огт байхгүй бол `0`.',
          fn: 'average',
          starter: 'function average(values) {\n  let sum = 0\n  for (const v of values) sum += v\n  return sum / values.length\n}\n',
          cases: [
            { args: [[2, 4, 6]], expect: 4 },
            { args: [['5', 5]], expect: 5 },
            { args: [[]], expect: 0 },
            { args: [[1, 'abc', 3]], expect: 2 },
          ],
          hint: 'Эхлээд `values.map(Number).filter(n => !Number.isNaN(n))`.',
          solution:
            'function average(values) {\n  const nums = values.map(Number).filter(n => !Number.isNaN(n))\n  if (!nums.length) return 0\n  return nums.reduce((a, b) => a + b, 0) / nums.length\n}',
        },
      ],
    },
  ],
}
