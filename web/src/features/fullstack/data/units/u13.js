// Нэгж 13 — Өгөгдлийн бүтэц, функц, рекурс ба Модуль 3-ын шалгалт

const q = (text, options, a) => ({ q: text, options, a })

export default {
  id: 'u13',
  town: 'Ойлголтын гудамж',
  title: 'Өгөгдлийн бүтэц, функц ба нарийн төвөгшил',
  blurb: 'Массив, Map, Set, stack, queue; Big-O; функц, scope, closure, рекурс; алдааг зохицуулах.',
  hue: 300,
  icon: '🏘️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u13l1',
      kind: 'lesson',
      icon: '🗃️',
      title: 'Өгөгдлийн бүтэц ба Big-O',
      subtitle: 'Array, Map, Set, stack, queue; O(1), O(n), O(log n), O(n²)',
      teach: {
        lead: 'Зөв **өгөгдлийн бүтэц** сонгох нь кодыг 1000 дахин хурдасгаж чадна. **Big-O** нь өгөгдөл өсөхөд ажил хэрхэн өсөхийг хэлдэг.',
        sections: [
          {
            h: 'Үндсэн бүтцүүд',
            table: {
              head: ['Бүтэц', 'Хэрэглээ', 'Хайх', 'Нэмэх'],
              rows: [
                ['**Array**', 'Дараалалтай жагсаалт, индексээр', 'O(n) (индексээр O(1))', 'Төгсгөлд O(1)'],
                ['**Map / object**', 'Түлхүүр → утга', 'O(1)', 'O(1)'],
                ['**Set**', 'Давхардалгүй цуглуулга, «байгаа юу?»', 'O(1)', 'O(1)'],
                ['**Stack**', 'LIFO — undo, дуудлагын stack, хаалт шалгах', '—', 'push/pop O(1)'],
                ['**Queue**', 'FIFO — ажлын дараалал, BFS', '—', 'O(1) (зөв хэрэгжүүлбэл)'],
              ],
            },
          },
          {
            h: 'Big-O',
            table: {
              head: ['Ангилал', 'Жишээ', 'n = 1,000,000 үед'],
              rows: [
                ['**O(1)**', 'Map-аас түлхүүрээр авах', '1 алхам'],
                ['**O(log n)**', 'Эрэмбэлсэн массивт binary search', '~20 алхам'],
                ['**O(n)**', 'Нэг удаа гүйх', '1 сая'],
                ['**O(n log n)**', 'Сайн эрэмбэлэлт (sort)', '~20 сая'],
                ['**O(n²)**', 'Давхар давталт', '10¹² — хэдэн цаг'],
              ],
            },
          },
          {
            h: 'O(n²) → O(n)',
            code: {
              lang: 'js',
              src: "const ids = [4, 8, 15, 16, 23, 42, 8]\n\n// O(n²): элемент бүрийг бусад бүхэнтэй харьцуулах\nlet dupSlow = false\nfor (let i = 0; i < ids.length; i++)\n  for (let j = i + 1; j < ids.length; j++)\n    if (ids[i] === ids[j]) dupSlow = true\n\n// O(n): Set ашиглах\nconst seen = new Set()\nlet dupFast = false\nfor (const id of ids) {\n  if (seen.has(id)) { dupFast = true; break }\n  seen.add(id)\n}\nconsole.log(dupSlow, dupFast)",
            },
            note: '`array.includes()` давталт дотор = далд O(n²). Олон удаа хайх бол эхлээд `Set`/`Map` үүсгэ.',
          },
        ],
        terms: [
          ['Big-O', 'Оролт өсөхөд ажлын хэмжээ хэрхэн өсөх дээд хязгаар.'],
          ['LIFO / FIFO', 'Сүүлд орсон эхэлж гарна / эхэлж орсон эхэлж гарна.'],
          ['Hash map', 'Түлхүүрээр O(1) хандах бүтэц.'],
          ['Binary search', 'Эрэмбэлсэн өгөгдлийг хагаслан хайх.'],
        ],
        recap: ['Map/Set — O(1) хайлт.', 'Stack LIFO, queue FIFO.', 'Давхар давталтаас Set/Map-аар зайлсхий.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Хэрэгцээг бүтэцтэй нь холбо',
          pairs: [
            ['Undo товч', 'Stack'],
            ['Хэвлэх ажлын дараалал', 'Queue'],
            ['Имэйл аль хэдийн бүртгэгдсэн үү?', 'Set'],
            ['Хэрэглэгчийн ID → профайл', 'Map'],
          ],
        },
        {
          t: 'choice',
          q: '1 сая эрэмбэлсэн тоонд binary search ойролцоогоор хэдэн алхам?',
          options: ['~20', '~1000', '~500,000', '1,000,000'],
          a: 0,
          why: 'log₂(1,000,000) ≈ 20.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const s = new Set([1, 2, 2, 3, 3, 3])\ns.add(2)\nconsole.log(s.size)",
          options: ['3', '6', '7', '4'],
          a: 0,
          why: 'Set давхардал хадгалахгүй: {1, 2, 3}.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const st = []\nst.push('a'); st.push('b'); st.push('c')\nst.pop()\nconsole.log(st.pop())",
          options: ['b', 'c', 'a', 'undefined'],
          a: 0,
          why: 'LIFO: c гарсны дараа b.',
        },
        {
          t: 'choice',
          q: '`for (const a of orders) if (users.find(u => u.id === a.userId)) …` — 10k захиалга, 10k хэрэглэгч. Хэрхэн хурдасгах вэ?',
          options: ['Эхлээд `new Map(users.map(u => [u.id, u]))` үүсгээд `map.get()`', '`find`-ийг `filter` болгох', 'Илүү хурдан компьютер', 'Захиалгыг эрэмбэлэх'],
          a: 0,
          why: 'O(n·m) → O(n + m).',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u13l2',
      kind: 'lesson',
      icon: '🔁',
      title: 'Функц, scope, рекурс, алдаа',
      subtitle: 'Параметр, буцаах утга, scope ба closure, рекурс, try/catch',
      teach: {
        lead: 'Функц бол программын **барилгын тоосго**: нэг ажлыг нэрлэж, дахин ашиглах, тестлэх боломж өгнө.',
        sections: [
          {
            h: 'Scope ба closure',
            code: {
              lang: 'js',
              src: "function makeCounter() {\n  let count = 0               // зөвхөн энэ функцийн scope-д\n  return () => ++count        // closure — count-ийг «санана»\n}\nconst next = makeCounter()\nnext(); next()\nconsole.log(next())          // 3\nconst other = makeCounter()\nconsole.log(other())         // 1 — тусдаа count",
            },
            list: [
              '`let`/`const` — **block** scope (`{ }` дотор); `var` — функцийн scope (хэрэглэхгүй).',
              '**Closure** — функц үүссэн орчныхоо хувьсагчдыг хадгална. Private төлөв, callback-д.',
            ],
          },
          {
            h: 'Рекурс',
            code: {
              lang: 'js',
              src: "// Үүрлэсэн цэсний бүх зүйлийг тоолох\nconst menu = { name: 'Root', children: [\n  { name: 'Файл', children: [{ name: 'Шинэ' }, { name: 'Нээх' }] },\n  { name: 'Тусламж' },\n] }\nfunction count(node) {\n  if (!node.children) return 1                       // суурь тохиолдол\n  return 1 + node.children.reduce((s, c) => s + count(c), 0)  // рекурс алхам\n}\nconsole.log(count(menu))",
            },
            note: 'Рекурс бүр **суурь тохиолдол** (зогсох нөхцөл)-той байх ёстой, алхам бүр түүн рүү ойртох ёстой. Мод, JSON, хавтасны бүтцэд байгалийн шийдэл.',
          },
          {
            h: 'Алдааг зохицуулах',
            code: {
              lang: 'js',
              src: "function parseAge(input) {\n  const n = Number(input)\n  if (!Number.isInteger(n) || n < 0 || n > 150) throw new RangeError(`Буруу нас: ${input}`)\n  return n\n}\nfor (const v of ['25', 'abc', '-3']) {\n  try {\n    console.log('OK', parseAge(v))\n  } catch (e) {\n    console.log(e.name, e.message)\n  }\n}",
            },
            list: [
              'Алдааг **эрт** илрүүлж, тодорхой мессежээр `throw`.',
              'Зохицуулж **чадах** газраа `catch` — алдааг чимээгүй залгихгүй (`catch {}` хоосон бүү үлдээ).',
              '`finally` — амжилттай эсэхээс үл хамааран цэвэрлэх (файл хаах, loading унтраах).',
            ],
          },
        ],
        terms: [
          ['Scope', 'Хувьсагч харагдах хүрээ.'],
          ['Closure', 'Үүссэн орчныхоо хувьсагчдыг хадгалсан функц.'],
          ['Recursion', 'Функц өөрийгөө дуудах.'],
          ['Base case', 'Рекурсийг зогсоох нөхцөл.'],
          ['Exception', 'throw-оор шидэгдэж catch-аар баригдах алдаа.'],
        ],
        recap: ['let/const block scope; closure төлөв хадгална.', 'Рекурс = суурь + ойртох алхам.', 'throw эрт, catch чадах газраа, finally цэвэрлэгээ.'],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "function f() {\n  let x = 1\n  if (true) {\n    let x = 2\n  }\n  return x\n}\nconsole.log(f())",
          options: ['1', '2', 'undefined', 'ReferenceError'],
          a: 0,
          why: 'Дотор `let x` нь өөр block scope-ийн хувьсагч.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const fact = n => n <= 1 ? 1 : n * fact(n - 1)\nconsole.log(fact(5))",
          options: ['120', '24', '15', '5'],
          a: 0,
          why: '5 · 4 · 3 · 2 · 1 = 120.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "function run() {\n  try {\n    throw new Error('x')\n  } catch (e) {\n    return 'catch'\n  } finally {\n    console.log('finally')\n  }\n}\nconsole.log(run())",
          options: ['finally\ncatch', 'catch\nfinally', 'catch', 'finally'],
          a: 0,
          why: 'finally нь return-ийн өмнө ажиллана, дараа нь утга буцна.',
        },
        {
          t: 'bughunt',
          q: 'Рекурсийн алдааг ол',
          lines: ['function sumTo(n) {', '  if (n === 0) return 0', '  return n + sumTo(n)', '}'],
          bug: 2,
          why: '`sumTo(n)` — n багасахгүй тул хэзээ ч суурьд хүрэхгүй. `sumTo(n - 1)`.',
        },
        {
          t: 'tf',
          q: '`catch (e) {}` гэж алдааг хоосон залгих нь программыг найдвартай болгоно.',
          a: false,
          why: 'Алдааг нууж, оношлохыг хүндрүүлнэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u13c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Бүтэц ба рекурсийн код',
      subtitle: 'Binary search, Queue класс, давхардал, хавтгайруулах, мод',
      teach: {
        lead: 'Ярилцлага болон өдөр тутмын ажилд хамгийн их тааралддаг хэв маягууд.',
        sections: [
          {
            h: 'Map-аар тоолох',
            code: { lang: 'js', src: "const words = ['go', 'js', 'go', 'py', 'go']\nconst freq = new Map()\nfor (const w of words) freq.set(w, (freq.get(w) || 0) + 1)\nconsole.log([...freq])" },
          },
        ],
        terms: [['Frequency map', 'Элемент бүрийн тоог хадгалсан Map.']],
        recap: ['Set/Map, хоёр заагч, рекурс.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Binary search',
          brief: '`binarySearch(sorted, target)` — өсөхөөр эрэмбэлсэн массивт `target`-ийн индексийг O(log n)-ээр ол; байхгүй бол `-1`.',
          fn: 'binarySearch',
          starter: 'function binarySearch(sorted, target) {\n  \n}\n',
          cases: [
            { args: [[1, 3, 5, 7, 9, 11], 7], expect: 3 },
            { args: [[1, 3, 5, 7, 9, 11], 1], expect: 0 },
            { args: [[1, 3, 5, 7, 9, 11], 4], expect: -1 },
            { args: [[], 1], expect: -1 },
          ],
          hint: '`lo = 0, hi = n - 1`; `while (lo <= hi)` → `mid = (lo + hi) >> 1`.',
          solution:
            'function binarySearch(sorted, target) {\n  let lo = 0, hi = sorted.length - 1\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1\n    if (sorted[mid] === target) return mid\n    if (sorted[mid] < target) lo = mid + 1\n    else hi = mid - 1\n  }\n  return -1\n}',
        },
        {
          t: 'code',
          q: 'Queue-ээр ажил боловсруулах',
          brief: '`processJobs(jobs)` — `{ id, retries }` ажлуудыг FIFO дарааллаар боловсруул: `retries > 0` бол retries-ийг 1-ээр хасаад **дарааллын төгсгөлд** буцааж хий; 0 бол «дууссан». Дууссан `id`-уудыг дуусах дарааллаар нь буцаа. Анхны объектыг бүү өөрчил.',
          fn: 'processJobs',
          starter: 'function processJobs(jobs) {\n  \n}\n',
          cases: [
            { args: [[{ id: 'a', retries: 1 }, { id: 'b', retries: 0 }, { id: 'c', retries: 2 }]], expect: ['b', 'a', 'c'] },
            { args: [[]], expect: [] },
          ],
          hint: '`const queue = jobs.map(j => ({ ...j }))`; `while (queue.length)` → `queue.shift()`.',
          solution:
            'function processJobs(jobs) {\n  const queue = jobs.map(j => ({ ...j }))\n  const done = []\n  while (queue.length) {\n    const job = queue.shift()\n    if (job.retries > 0) {\n      job.retries--\n      queue.push(job)\n    } else done.push(job.id)\n  }\n  return done\n}',
        },
        {
          t: 'code',
          q: 'Хоёр нийлбэр',
          brief: '`twoSum(nums, target)` — нийлбэр нь `target` болох хоёр элементийн индексийг `[i, j]` (i < j) O(n)-ээр буцаа. Байхгүй бол `null`.',
          fn: 'twoSum',
          starter: 'function twoSum(nums, target) {\n  \n}\n',
          cases: [
            { args: [[2, 7, 11, 15], 9], expect: [0, 1] },
            { args: [[3, 2, 4], 6], expect: [1, 2] },
            { args: [[1, 2], 10], expect: null },
          ],
          hint: 'Map: утга → индекс. Элемент бүрт `target - n` аль хэдийн байгаа эсэхийг шалга.',
          solution:
            'function twoSum(nums, target) {\n  const seen = new Map()\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i]\n    if (seen.has(need)) return [seen.get(need), i]\n    seen.set(nums[i], i)\n  }\n  return null\n}',
        },
        {
          t: 'code',
          q: 'Хавтгайруулах (рекурс)',
          brief: '`flatten(arr)` — ямар ч гүнтэй үүрлэсэн массивыг нэг түвшний болго. `.flat(Infinity)` ашиглахгүйгээр рекурсээр.',
          fn: 'flatten',
          starter: 'function flatten(arr) {\n  \n}\n',
          cases: [
            { args: [[1, [2, [3, [4]], 5]]], expect: [1, 2, 3, 4, 5] },
            { args: [[]], expect: [] },
          ],
          hint: 'Элемент массив бол `flatten(x)`-ийг задалж нэм.',
          solution: 'function flatten(arr) {\n  const out = []\n  for (const x of arr) {\n    if (Array.isArray(x)) out.push(...flatten(x))\n    else out.push(x)\n  }\n  return out\n}',
        },
        {
          t: 'code',
          q: 'Хавтасны хэмжээ (мод)',
          brief: '`totalSize(node)` — `{ name, size }` (файл) эсвэл `{ name, children: [...] }` (хавтас). Бүх файлын нийт хэмжээг рекурсээр.',
          fn: 'totalSize',
          starter: 'function totalSize(node) {\n  \n}\n',
          cases: [
            { args: [{ name: 'src', children: [{ name: 'a.js', size: 120 }, { name: 'lib', children: [{ name: 'b.js', size: 80 }, { name: 'c.js', size: 50 }] }] }], expect: 250 },
            { args: [{ name: 'empty', children: [] }], expect: 0 },
            { args: [{ name: 'x.txt', size: 7 }], expect: 7 },
          ],
          hint: '`children` байхгүй бол `size`; байвал хүүхдүүдийн нийлбэр.',
          solution: 'function totalSize(node) {\n  if (!node.children) return node.size\n  return node.children.reduce((s, c) => s + totalSize(c), 0)\n}',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u13b1',
      kind: 'boss',
      icon: '🧙',
      title: 'Модуль 3 — Эцсийн шалгалт',
      subtitle: 'Хэл, логик, алгоритм, бүтэц, функц',
      teach: {
        lead: 'Модуль 3-ын бүх сэдвийг шалгана.',
        sections: [
          {
            h: 'Дүгнэлт',
            list: [
              'Compile / interpret / bytecode / JIT; stack, heap, GC; алдааны төрлүүд.',
              'Static/dynamic, strong/weak; парадигмууд.',
              'Алгоритм, pseudocode, flowchart, off-by-one.',
              'Boolean, De Morgan, short-circuit, ??; guard clause.',
              'Array/Map/Set/stack/queue, Big-O; scope, closure, рекурс, try/catch.',
            ],
          },
        ],
        terms: [],
        recap: ['Модуль 3 = программчлалын суурь.'],
      },
      exercises: [
        { t: 'predict', q: 'Юу хэвлэх вэ?', code: "console.log('2' * '3', '2' + '3')", options: ['6 23', '23 6', '6 6', '23 23'], a: 0, why: '* тоо болгоно, + мөр нийлүүлнэ.' },
        { t: 'predict', q: 'Юу хэвлэх вэ?', code: "const add = a => b => a + b\nconst add5 = add(5)\nconsole.log(add5(3))", options: ['8', '5', '3', 'NaN'], a: 0, why: 'Closure a = 5-ийг санана.' },
        { t: 'choice', q: 'Давхар давталтын нарийн төвөгшил?', options: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], a: 0, why: 'n · n.' },
        { t: 'choice', q: '`!(x || y)` = ?', options: ['`!x && !y`', '`!x || !y`', '`x && y`', '`!x || y`'], a: 0, why: 'De Morgan.' },
        { t: 'match', q: 'Холбо', pairs: [['Stack', 'LIFO'], ['Queue', 'FIFO'], ['Set', 'Давхардалгүй'], ['Map', 'Түлхүүр → утга']] },
        { t: 'tf', q: 'Рекурс суурь тохиолдолгүй бол stack overflow болно.', a: true, why: 'Төгсгөлгүй дуудлага.' },
        {
          t: 'speed',
          q: 'Модуль 3 спид',
          seconds: 60,
          target: 8,
          questions: [
            q('Rust гүйцэтгэл?', ['AOT compile', 'Interpret', 'JIT', 'Bytecode'], 0),
            q('SQL парадигм?', ['Declarative', 'OOP', 'Imperative', 'Assembly'], 0),
            q('Falsy аль нь?', ['0', "'0'", '[]', '{}'], 0),
            q('Binary search?', ['O(log n)', 'O(n)', 'O(n²)', 'O(1)'], 0),
            q('Undo?', ['Stack', 'Queue', 'Set', 'Tree'], 0),
            q('null-д л анхны утга?', ['??', '||', '&&', '!'], 0),
            q('Хэмжээ ≠ индекс алдаа?', ['Off-by-one', 'Overflow', 'Leak', 'Race'], 0),
            q('Рекурсийг зогсоох?', ['Base case', 'Closure', 'Scope', 'Loop'], 0),
            q('Сөрөг зам эрт буцаах?', ['Guard clause', 'Callback', 'Promise', 'Hoisting'], 0),
            q('Cleanup үргэлж?', ['finally', 'catch', 'throw', 'return'], 0),
          ],
          why: 'Модуль 3-ын суурь.',
        },
      ],
    },
  ],
}
