// Нэгж 12 — Алгоритм, логик ба нөхцөл

export default {
  id: 'u12',
  town: 'Логикийн гүүр',
  title: 'Алгоритм ба логик',
  blurb: 'Асуудлыг задлах, pseudocode ба flowchart, Boolean логик, De Morgan, нөхцөлийг цэгцлэх, давталтын хэв маягууд.',
  hue: 55,
  icon: '🌉',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u12l1',
      kind: 'lesson',
      icon: '🧩',
      title: 'Алгоритмаар бодох',
      subtitle: 'Задлах, pseudocode, flowchart, давталтын хэв маягууд',
      teach: {
        lead: '**Алгоритм** — асуудлыг шийдэх, тодорхой, төгсгөлтэй алхмуудын дараалал. Код бичихээс өмнө алгоритмаа **үгээр** боддог бол алдаа эрс багасна.',
        sections: [
          {
            h: 'Асуудлыг шийдэх алхам',
            numbered: [
              '**Ойлгох** — оролт юу, гаралт юу? Жишээ гараар бод.',
              '**Хил хязгаар** — хоосон, нэг элемент, сөрөг, маш том.',
              '**Задлах** — жижиг дэд асуудлуудад хуваа.',
              '**Pseudocode** бич → код → жишээгээр шалга.',
            ],
          },
          {
            h: 'Pseudocode → код',
            code: {
              lang: 'text',
              run: false,
              src: `ФУНКЦ хамгийн_их(тоонууд):
  ХЭРЭВ тоонууд хоосон БОЛ буцаа ХООСОН
  их ← тоонууд[0]
  тоонууд дахь n БҮРИЙН ХУВЬД:
    ХЭРЭВ n > их БОЛ их ← n
  буцаа их`,
            },
          },
          {
            h: 'Flowchart',
            table: {
              head: ['Дүрс', 'Утга'],
              rows: [
                ['Зууван', 'Эхлэл / төгсгөл'],
                ['Тэгш өнцөгт', 'Үйлдэл (тооцоолох, оноох)'],
                ['Ромб', 'Шийдвэр (тийм / үгүй)'],
                ['Параллелограмм', 'Оролт / гаралт'],
              ],
            },
          },
          {
            h: 'Давталтын хэв маягууд',
            code: {
              lang: 'js',
              src: "const scores = [72, 95, 40, 88, 61]\n\n// Хуримтлуулах (accumulate)\nlet sum = 0\nfor (const s of scores) sum += s\nconsole.log('дундаж', sum / scores.length)\n\n// Тоолох (count)\nlet passed = 0\nfor (const s of scores) if (s >= 60) passed++\nconsole.log('тэнцсэн', passed)\n\n// Хайх (эрт гарах)\nlet firstFail = -1\nfor (let i = 0; i < scores.length; i++) {\n  if (scores[i] < 60) { firstFail = i; break }\n}\nconsole.log('анхны унасан индекс', firstFail)",
            },
            note: '**Off-by-one** алдаа хамгийн түгээмэл: `i <= arr.length` гэвэл сүүлд `arr[arr.length]` = undefined.',
          },
        ],
        terms: [
          ['Algorithm', 'Асуудлыг шийдэх тодорхой алхмуудын дараалал.'],
          ['Pseudocode', 'Хэлнээс хамааралгүй, хүний хэлээр бичсэн алгоритм.'],
          ['Flowchart', 'Алгоритмын дүрсэн схем.'],
          ['Off-by-one', 'Хязгаарыг нэгээр алдах алдаа.'],
        ],
        recap: ['Ойлгох → хил хязгаар → задлах → pseudocode → код.', 'Accumulate, count, search (break).', '`i < length`.'],
      },
      exercises: [
        {
          t: 'codeorder',
          q: 'Хамгийн их утга олох функцийг эрэмбэл',
          lines: ['function max(nums) {', '  if (nums.length === 0) return null', '  let best = nums[0]', '  for (const n of nums) if (n > best) best = n', '  return best', '}'],
          why: 'Хоосон шалгах → эхний утга → давталт → буцаах.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const a = [3, 8, 1, 9, 4]\nlet c = 0\nfor (let i = 0; i < a.length; i++) {\n  if (a[i] > 3) c++\n}\nconsole.log(c)",
          options: ['3', '4', '2', '5'],
          a: 0,
          why: '8, 9, 4 — гурав нь 3-аас их (3 өөрөө биш).',
        },
        {
          t: 'match',
          q: 'Flowchart-ийн дүрсийг утгатай нь холбо',
          pairs: [
            ['Ромб', 'Шийдвэр'],
            ['Зууван', 'Эхлэл / төгсгөл'],
            ['Тэгш өнцөгт', 'Үйлдэл'],
            ['Параллелограмм', 'Оролт / гаралт'],
          ],
        },
        {
          t: 'bughunt',
          q: 'Off-by-one алдааг ол',
          lines: ['function sum(arr) {', '  let s = 0', '  for (let i = 0; i <= arr.length; i++) {', '    s += arr[i]', '  }', '  return s', '}'],
          bug: 2,
          why: '`i <= arr.length` → сүүлд `arr[length]` = undefined → NaN. `<` байх ёстой.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u12l2',
      kind: 'lesson',
      icon: '🔀',
      title: 'Boolean логик ба нөхцөл',
      subtitle: 'AND/OR/NOT, үнэний хүснэгт, De Morgan, short-circuit, guard clause',
      teach: {
        lead: 'Програм бүр **шийдвэр** гаргадаг. Нөхцөлийг зөв, ойлгомжтой бичих нь алдаагүй кодын түлхүүр.',
        sections: [
          {
            h: 'Үнэний хүснэгт',
            table: {
              head: ['A', 'B', 'A && B', 'A || B', '!A'],
              rows: [
                ['true', 'true', 'true', 'true', 'false'],
                ['true', 'false', 'false', 'true', 'false'],
                ['false', 'true', 'false', 'true', 'true'],
                ['false', 'false', 'false', 'false', 'true'],
              ],
            },
          },
          {
            h: 'De Morgan-ы хууль',
            code: {
              lang: 'js',
              src: "const isAdmin = false, isOwner = true\n// !(A || B) === !A && !B\nconsole.log(!(isAdmin || isOwner), !isAdmin && !isOwner)\n// !(A && B) === !A || !B\nconsole.log(!(isAdmin && isOwner), !isAdmin || !isOwner)",
            },
            p: ['«Админ ч биш, эзэн ч биш бол хандахгүй» = `!(isAdmin || isOwner)` = `!isAdmin && !isOwner`.'],
          },
          {
            h: 'Short-circuit ба truthy',
            code: {
              lang: 'js',
              src: "const user = null\nconsole.log(user && user.name)      // null — баруун тал ажиллахгүй\nconsole.log(user?.name ?? 'Зочин')  // 'Зочин'\nconsole.log(0 || 10, 0 ?? 10)       // 10 0 — ?? зөвхөн null/undefined",
            },
            note: 'JS-ийн **falsy**: `false, 0, "", null, undefined, NaN`. Бусад бүгд truthy (`"0"`, `[]` ч гэсэн).',
          },
          {
            h: 'Guard clause — үүрлэлтийг арилгах',
            code: {
              lang: 'js',
              src: "function shipping(order) {\n  if (!order) return 0\n  if (order.total >= 100000) return 0       // үнэгүй\n  if (order.express) return 15000\n  return 5000\n}\nconsole.log(shipping({ total: 120000 }), shipping({ total: 20000, express: true }), shipping({ total: 20000 }))",
            },
          },
        ],
        terms: [
          ['Boolean', 'true / false утга.'],
          ['De Morgan', '!(A||B) = !A&&!B; !(A&&B) = !A||!B.'],
          ['Short-circuit', 'Үр дүн тодорхой болмогц үлдсэнийг шалгахгүй.'],
          ['Falsy', 'Нөхцөлд false гэж тооцогдох утга.'],
          ['Guard clause', 'Онцгой тохиолдлыг эрт буцаах.'],
        ],
        recap: ['&&, ||, ! ба үнэний хүснэгт.', 'De Morgan — NOT-ийг дотогш оруулахад && ↔ ||.', '?? vs ||; guard clause.'],
      },
      exercises: [
        {
          t: 'choice',
          q: '`!(a > 5 && b < 3)`-тэй тэнцүү нь?',
          options: ['`a <= 5 || b >= 3`', '`a <= 5 && b >= 3`', '`a < 5 || b > 3`', '`a > 5 || b < 3`'],
          a: 0,
          why: 'De Morgan: && → ||, харьцуулалт бүр эсрэгээрээ.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const qty = 0\nconsole.log(qty || 1, qty ?? 1)",
          options: ['1 0', '0 1', '1 1', '0 0'],
          a: 0,
          why: '`||` 0-г falsy гэж үзнэ; `??` зөвхөн null/undefined-д.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "console.log(Boolean('0'), Boolean([]), Boolean(''))",
          options: ['true true false', 'false false false', 'false true false', 'true false false'],
          a: 0,
          why: 'Хоосон биш мөр ба массив truthy; хоосон мөр falsy.',
        },
        {
          t: 'blank',
          q: 'Насанд хүрсэн (≥18) БӨГӨӨД зөвшөөрөлтэй: `age >= 18 ___ consent`',
          bank: ['&&', '||', '??', '!'],
          a: '&&',
          why: 'Хоёулаа үнэн байх ёстой.',
        },
        {
          t: 'tf',
          q: '`a && b`-д `a` false бол `b` огт үнэлэгдэхгүй.',
          a: true,
          why: 'Short-circuit.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u12c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Логикийн код',
      subtitle: 'Өндөр жил, гурвалжин, үнэлгээ, нэвтрэх эрх',
      teach: {
        lead: 'Нөхцөлийн дараалал, хил хязгаарыг зөв барих дасгал. Python ч мөн адил логиктой.',
        sections: [
          {
            h: 'Python-д',
            code: { lang: 'python', src: "def grade(score):\n    if score >= 90:\n        return 'A'\n    if score >= 75:\n        return 'B'\n    return 'C'\n\nprint(grade(92), grade(75), grade(40))" },
          },
        ],
        terms: [['elif / else if', 'Дараалсан нөхцөл.']],
        recap: ['Хамгийн нарийн нөхцлийг эхэнд.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Өндөр жил',
          brief: '`isLeap(year)` — 4-т хуваагдах, гэхдээ 100-д хуваагдвал үгүй, гэхдээ 400-д хуваагдвал тийм.',
          fn: 'isLeap',
          starter: 'function isLeap(year) {\n  \n}\n',
          cases: [
            { args: [2024], expect: true },
            { args: [1900], expect: false },
            { args: [2000], expect: true },
            { args: [2023], expect: false },
          ],
          hint: '`(y % 4 === 0 && y % 100 !== 0) || y % 400 === 0`',
          solution: 'function isLeap(year) {\n  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0\n}',
        },
        {
          t: 'code',
          q: 'Гурвалжны төрөл',
          brief: '`triangle(a, b, c)` — гурвалжин үүсэхгүй бол (аль нэг тал ≤ 0 эсвэл хоёр талын нийлбэр ≤ гурав дахь) `"invalid"`; гурвуулаа тэнцүү `"equilateral"`; хоёр тэнцүү `"isosceles"`; бусад `"scalene"`.',
          fn: 'triangle',
          starter: 'function triangle(a, b, c) {\n  \n}\n',
          cases: [
            { args: [3, 3, 3], expect: 'equilateral' },
            { args: [3, 3, 5], expect: 'isosceles' },
            { args: [3, 4, 5], expect: 'scalene' },
            { args: [1, 2, 3], expect: 'invalid' },
            { args: [0, 1, 1], expect: 'invalid' },
          ],
          hint: 'Эрэмбэлбэл `x + y <= z` гэсэн ганц шалгалт хангалттай.',
          solution:
            "function triangle(a, b, c) {\n  const [x, y, z] = [a, b, c].sort((p, q) => p - q)\n  if (x <= 0 || x + y <= z) return 'invalid'\n  if (a === b && b === c) return 'equilateral'\n  if (a === b || b === c || a === c) return 'isosceles'\n  return 'scalene'\n}",
        },
        {
          t: 'code',
          q: 'Хандах эрх',
          brief: '`canEdit(user, doc)` — `user` байхгүй бол `false`; `user.role === "admin"` бол `true`; `doc.locked` бол `false`; `doc.ownerId === user.id` эсвэл `doc.editors` массивт `user.id` байвал `true`; бусад `false`. Guard clause ашигла.',
          fn: 'canEdit',
          starter: 'function canEdit(user, doc) {\n  \n}\n',
          cases: [
            { args: [null, { ownerId: 1 }], expect: false },
            { args: [{ id: 9, role: 'admin' }, { ownerId: 1, locked: true }], expect: true },
            { args: [{ id: 1 }, { ownerId: 1, locked: true }], expect: false },
            { args: [{ id: 2 }, { ownerId: 1, editors: [2, 3] }], expect: true },
            { args: [{ id: 4 }, { ownerId: 1 }], expect: false },
          ],
          hint: 'Дараалал чухал: admin түгжээг давна.',
          solution:
            "function canEdit(user, doc) {\n  if (!user) return false\n  if (user.role === 'admin') return true\n  if (doc.locked) return false\n  return doc.ownerId === user.id || (doc.editors || []).includes(user.id)\n}",
        },
        {
          t: 'code',
          lang: 'python',
          q: 'Python: FizzBuzz жагсаалт',
          brief: '`fizzbuzz(n)` — 1..n хүртэлх жагсаалт: 15-д хуваагдвал `"FizzBuzz"`, 3-д `"Fizz"`, 5-д `"Buzz"`, бусад нь тоог **мөр** болгож.',
          fn: 'fizzbuzz',
          starter: 'def fizzbuzz(n):\n    pass\n',
          cases: [
            { args: [5], expect: ['1', '2', 'Fizz', '4', 'Buzz'] },
            { args: [15], expect: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] },
          ],
          hint: '15-ыг хамгийн түрүүнд шалга.',
          solution:
            "def fizzbuzz(n):\n    out = []\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            out.append('FizzBuzz')\n        elif i % 3 == 0:\n            out.append('Fizz')\n        elif i % 5 == 0:\n            out.append('Buzz')\n        else:\n            out.append(str(i))\n    return out",
        },
      ],
    },
  ],
}
