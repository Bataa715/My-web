// Нэгж 11 — Программчлалын хэлүүд

export default {
  id: 'u11',
  town: 'Хэлний хавцал',
  title: 'Программчлалын хэлүүд',
  blurb: 'Код хэрхэн ажилладаг (compiler, interpreter, JIT), төрлийн систем, парадигмууд, санах ой ба garbage collection; хэл сонгох.',
  hue: 15,
  icon: '🗣️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u11l1',
      kind: 'lesson',
      icon: '⚙️',
      title: 'Код хэрхэн ажилладаг',
      subtitle: 'Compiler, interpreter, bytecode, JIT; stack ба heap; GC',
      teach: {
        lead: 'CPU зөвхөн **машины код**-ыг ойлгодог. Таны бичсэн `total = price * qty` түүнд хүрэх хэд хэдэн зам бий.',
        sections: [
          {
            h: 'Гүйцэтгэлийн загварууд',
            table: {
              head: ['Загвар', 'Хэрхэн', 'Жишээ', 'Давуу / сул'],
              rows: [
                ['**Compile (AOT)**', 'Ажиллуулахаас өмнө бүхэлд нь машины код болгоно', 'C, C++, Rust, Go', 'Маш хурдан; build алхамтай, платформ бүрт тусад нь'],
                ['**Interpret**', 'Мөр мөрөөр уншиж ажиллуулна', 'Bash, хуучин JS', 'Шууд ажиллана; удаан'],
                ['**Bytecode + VM**', 'Дундын код (bytecode) болгоод virtual machine ажиллуулна', 'Java (JVM), Python, C#', 'Платформ хооронд зөөврийн'],
                ['**JIT**', 'Ажиллах явцад халуун кодыг машины код болгоно', 'V8 (JS), JVM, PyPy', 'Interpreter-ийн уян байдал + хурд'],
              ],
            },
            p: ['Ямар ч хэлэнд код эхлээд **tokenize** (үгэнд хуваах) → **parse** (AST мод) → дүн шинжилгээ → гүйцэтгэл/код үүсгэх шатуудыг дамжина.'],
          },
          {
            h: 'Санах ой: stack ба heap',
            list: [
              '**Stack** — функцийн дуудлага бүрийн локал хувьсагч, буцах хаяг. Маш хурдан, автоматаар цэвэрлэгдэнэ; хэт гүн рекурс → **stack overflow**.',
              '**Heap** — объект, массив зэрэг динамик өгөгдөл. Хэн нэгэн цэвэрлэх ёстой.',
              '**Garbage collector** (JS, Python, Java, Go) — ямар ч заалтгүй болсон объектыг автоматаар чөлөөлнө. C/C++-д гараар (`free`), Rust-д **ownership** дүрмээр compile үед.',
            ],
            note: 'GC-тэй хэлэнд ч **memory leak** болдог: том массивт байнга нэмэх, устгаагүй event listener, хязгааргүй кэш.',
          },
          {
            h: 'Алдаа хэзээ илрэх вэ',
            table: {
              head: ['Төрөл', 'Хэзээ', 'Жишээ'],
              rows: [
                ['**Syntax error**', 'Parse хийх үед — ажиллаж эхлэхгүй', 'Хаалт дутуу'],
                ['**Type error (static)**', 'Compile үед (TS, Java, Go)', 'number-т string оноох'],
                ['**Runtime error**', 'Ажиллах үед', '`undefined.name`, 0-д хуваах (Python)'],
                ['**Logic error**', 'Хэзээ ч автоматаар биш — тестээр', '`>`-ийн оронд `>=`'],
              ],
            },
          },
        ],
        terms: [
          ['Compiler', 'Эх кодыг бүхэлд нь өөр хэлбэрт (машины код) хөрвүүлэгч.'],
          ['Interpreter', 'Эх кодыг шууд уншиж гүйцэтгэгч.'],
          ['Bytecode', 'VM-д зориулсан дундын код.'],
          ['JIT', 'Ажиллах явцад машины код болгох.'],
          ['AST', 'Abstract syntax tree — кодын модон бүтэц.'],
          ['Garbage collection', 'Ашиглагдахгүй санах ойг автоматаар чөлөөлөх.'],
        ],
        recap: ['AOT / interpret / bytecode+VM / JIT.', 'Stack — дуудлага; heap — объект; GC.', 'Syntax → type → runtime → logic алдаа.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Хэлийг гүйцэтгэлийн загвартай нь холбо',
          pairs: [
            ['Rust', 'Машины код руу AOT compile'],
            ['Java', 'Bytecode + JVM'],
            ['JavaScript (V8)', 'JIT'],
            ['Bash', 'Interpret'],
          ],
        },
        {
          t: 'order',
          q: 'Эх код ажиллах шатуудыг эрэмбэл',
          items: ['Tokenize (үгэнд хуваах)', 'Parse (AST үүсгэх)', 'Шинжилгээ (төрөл, нэр)', 'Код үүсгэх / гүйцэтгэх'],
          why: 'Бүх compiler, interpreter-ийн суурь.',
        },
        {
          t: 'predict',
          q: 'Энэ код юу хэвлэх вэ?',
          code: "function f(n) { return f(n + 1) }\ntry { f(0) } catch (e) { console.log(e instanceof RangeError) }",
          options: ['true', 'false', 'undefined', 'Хязгааргүй ажиллана'],
          a: 0,
          why: 'Төгсгөлгүй рекурс stack-ийг дүүргэж **RangeError: Maximum call stack size exceeded** өгнө.',
        },
        {
          t: 'choice',
          q: '`if (price > 100) total = price * 0.9` гэж бичих ёстойг `>=` гэж бичжээ. Аль алдаа вэ?',
          options: ['Logic error — зөвхөн тестээр илэрнэ', 'Syntax error', 'Type error', 'Compile error'],
          a: 0,
          why: 'Код ажиллана, гэхдээ буруу үр дүн.',
        },
        {
          t: 'tf',
          q: 'Garbage collector-той хэлэнд memory leak хэзээ ч гардаггүй.',
          a: false,
          why: 'Хэрэггүй объектод заалт үлдвэл GC чөлөөлж чадахгүй.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u11l2',
      kind: 'lesson',
      icon: '🧬',
      title: 'Төрөл ба парадигм',
      subtitle: 'Static/dynamic, strong/weak typing; imperative, OOP, functional; хэл сонгох',
      teach: {
        lead: 'Хэлүүд **төрлийг хэрхэн шалгадаг** болон **ямар сэтгэлгээгээр** код бичүүлдгээрээ ялгаатай.',
        sections: [
          {
            h: 'Төрлийн систем',
            table: {
              head: ['', 'Static', 'Dynamic'],
              rows: [
                ['Хэзээ шалгах', 'Compile үед', 'Ажиллах үед'],
                ['Жишээ', 'TypeScript, Java, Go, Rust', 'JavaScript, Python, Ruby'],
                ['Давуу', 'Алдааг эрт олно, IDE автоматаар санал болгоно', 'Хурдан прототип, бага код'],
              ],
            },
            code: {
              lang: 'js',
              src: "// JavaScript — dynamic БА weak: төрлийг далд хөрвүүлнэ\nconsole.log('5' * 2)    // 10\nconsole.log('5' + 2)    // '52'\nconsole.log([] + {})    // '[object Object]'\nconsole.log('5' === 5)  // false — үргэлж === хэрэглэ",
            },
            note: '**Strong** typing (Python): `"5" + 2` → TypeError. **Weak** (JS): далд хөрвүүлнэ. Static/dynamic ба strong/weak — хоёр өөр тэнхлэг.',
          },
          {
            h: 'Парадигмууд',
            code: {
              lang: 'js',
              src: "const prices = [1200, 800, 4500, 300]\n\n// Imperative — ЯАЖ хийхийг алхам алхмаар\nlet sum = 0\nfor (let i = 0; i < prices.length; i++) if (prices[i] > 500) sum += prices[i]\nconsole.log(sum)\n\n// Functional / declarative — ЮУ хүсэхийг\nconsole.log(prices.filter(p => p > 500).reduce((a, b) => a + b, 0))\n\n// OOP — өгөгдөл ба үйлдэл нэг объектод\nclass Cart {\n  constructor() { this.items = [] }\n  add(price) { this.items.push(price); return this }\n  total() { return this.items.reduce((a, b) => a + b, 0) }\n}\nconsole.log(new Cart().add(1200).add(800).total())",
            },
            list: [
              '**Imperative/procedural** — дараалсан командууд, төлөв өөрчилнө (C).',
              '**Object-oriented** — объект = өгөгдөл + арга; encapsulation, inheritance, polymorphism (Java, C#).',
              '**Functional** — цэвэр функц, өөрчлөгддөггүй өгөгдөл, функцийг утга болгон дамжуулах (Haskell; JS/Python-д хэсэгчлэн).',
              '**Declarative** — үр дүнг тодорхойлно, яаж гэдгийг систем шийднэ (SQL, HTML, CSS).',
            ],
          },
          {
            h: 'Хэл сонгох',
            table: {
              head: ['Зорилго', 'Түгээмэл сонголт'],
              rows: [
                ['Вэб frontend', 'JavaScript / TypeScript'],
                ['Вэб backend', 'TypeScript (Node), Python, Go, Java, C#'],
                ['Өгөгдөл, ML', 'Python, SQL'],
                ['Мобайл', 'Kotlin (Android), Swift (iOS), Dart (Flutter)'],
                ['Систем, гүйцэтгэл', 'Rust, C++, Go'],
              ],
            },
          },
        ],
        terms: [
          ['Static typing', 'Төрлийг compile үед шалгах.'],
          ['Dynamic typing', 'Төрлийг ажиллах үед шалгах.'],
          ['Type coercion', 'Төрлийг далд хөрвүүлэх.'],
          ['Paradigm', 'Программ бичих сэтгэлгээний загвар.'],
          ['Pure function', 'Ижил оролтод ижил гаралт, гадны төлөв өөрчлөхгүй функц.'],
        ],
        recap: ['Static vs dynamic; strong vs weak.', 'Imperative, OOP, functional, declarative.', 'Хэлийг зорилгоор нь сонго.'],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "console.log('3' + 4 + 5)",
          options: ['345', '12', '39', 'TypeError'],
          a: 0,
          why: "Зүүнээс баруун: '3' + 4 = '34' (мөр), '34' + 5 = '345'.",
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "console.log(4 + 5 + '3')",
          options: ['93', '453', '12', 'NaN'],
          a: 0,
          why: '4 + 5 = 9 (тоо), дараа нь 9 + "3" = "93".',
        },
        {
          t: 'match',
          q: 'Кодыг парадигмтай нь холбо',
          pairs: [
            ['SELECT name FROM users WHERE age > 18', 'Declarative'],
            ['for давталт + хувьсагч өөрчлөх', 'Imperative'],
            ['class Order { pay() { … } }', 'Object-oriented'],
            ['items.map(x => x * 2)', 'Functional'],
          ],
        },
        {
          t: 'choice',
          q: 'Аль нь цэвэр (pure) функц вэ?',
          options: ['`const add = (a, b) => a + b`', '`const log = (x) => console.log(x)`', '`let n = 0; const inc = () => ++n`', '`const now = () => Date.now()`'],
          a: 0,
          why: 'Бусад нь гадаад төлөв өөрчлөх эсвэл уншдаг.',
        },
        {
          t: 'tf',
          q: 'TypeScript нь static typing нэмдэг тул алдааны нэг хэсгийг код ажиллахаас өмнө олно.',
          a: true,
          why: 'Compile (tsc) үед төрлийг шалгана.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u11c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Жижиг хэлний процессор',
      subtitle: 'Tokenizer ба тооцоолуур — compiler-ийн эхний шатууд',
      teach: {
        lead: 'Compiler-ийн хамгийн эхний алхмыг өөрөө бичье: `"12 + 3*4"` мөрийг **token**-уудад хувааж, дараа нь тооцоол.',
        sections: [
          {
            h: 'Regex-ээр tokenize',
            code: { lang: 'js', src: "const src = '12 + 3*(4 - 1)'\nconsole.log(src.match(/\\d+(\\.\\d+)?|[-+*/()]/g))" },
          },
          {
            h: 'Reverse Polish notation',
            p: ['RPN-д оператор араасаа ирнэ: `3 4 + 2 *` = (3 + 4) · 2. Stack ашиглан маш энгийнээр тооцоологддог — олон VM (JVM, Python) ийм stack машин.'],
          },
        ],
        terms: [['Token', 'Хэлний хамгийн жижиг утгатай нэгж.'], ['RPN', 'Оператор операндуудын араас ирэх бичлэг.']],
        recap: ['Tokenize → parse → гүйцэтгэх.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Tokenizer',
          brief: '`tokenize(src)` — тоо (бүхэл эсвэл бутархай), `+ - * / ( )` тэмдэгтүүдийг `{ type: "num", value: <тоо> }` эсвэл `{ type: "op", value: "+" }` объект болгож буцаа. Хоосон зайг алгас.',
          fn: 'tokenize',
          starter: 'function tokenize(src) {\n  \n}\n',
          cases: [
            { args: ['12 + 3.5*(4)'], expect: [{ type: 'num', value: 12 }, { type: 'op', value: '+' }, { type: 'num', value: 3.5 }, { type: 'op', value: '*' }, { type: 'op', value: '(' }, { type: 'num', value: 4 }, { type: 'op', value: ')' }] },
            { args: [''], expect: [] },
          ],
          hint: "`(src.match(/\\d+(\\.\\d+)?|[-+*/()]/g) || [])` → map.",
          solution:
            "function tokenize(src) {\n  return (src.match(/\\d+(\\.\\d+)?|[-+*/()]/g) || []).map(t =>\n    /\\d/.test(t) ? { type: 'num', value: Number(t) } : { type: 'op', value: t })\n}",
        },
        {
          t: 'code',
          q: 'RPN тооцоолуур',
          brief: '`evalRPN(expr)` — хоосон зайгаар тусгаарласан RPN илэрхийллийг (`"3 4 + 2 *"`) stack-ээр тооцоол. Операнд дутвал `null`.',
          fn: 'evalRPN',
          starter: 'function evalRPN(expr) {\n  \n}\n',
          cases: [
            { args: ['3 4 + 2 *'], expect: 14 },
            { args: ['10 2 8 * + 3 -'], expect: 23 },
            { args: ['6 3 /'], expect: 2 },
            { args: ['1 +'], expect: null },
          ],
          hint: 'Тоо бол push; оператор бол `b = pop()`, `a = pop()` (дараалал чухал!), `push(a op b)`.',
          solution:
            "function evalRPN(expr) {\n  const st = []\n  for (const t of expr.split(' ').filter(Boolean)) {\n    if ('+-*/'.includes(t)) {\n      if (st.length < 2) return null\n      const b = st.pop(), a = st.pop()\n      st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : a / b)\n    } else st.push(Number(t))\n  }\n  return st.length === 1 ? st[0] : null\n}",
        },
        {
          t: 'code',
          q: 'Хаалт тэнцвэртэй юу',
          brief: '`balanced(src)` — `()`, `[]`, `{}` зөв нээгдэж хаагдсан эсэх (parser-ийн syntax шалгалт). Бусад тэмдэгтийг үл тоо.',
          fn: 'balanced',
          starter: 'function balanced(src) {\n  \n}\n',
          cases: [
            { args: ['function f(a) { return [a, (a + 1)] }'], expect: true },
            { args: ['([)]'], expect: false },
            { args: ['(('], expect: false },
            { args: ['}'], expect: false },
          ],
          hint: 'Нээх тэмдэгтийг stack-д; хаах тэмдэгт ирэхэд stack-ийн оройтой таарах ёстой.',
          solution:
            "function balanced(src) {\n  const pair = { ')': '(', ']': '[', '}': '{' }\n  const st = []\n  for (const c of src) {\n    if ('([{'.includes(c)) st.push(c)\n    else if (c in pair && st.pop() !== pair[c]) return false\n  }\n  return st.length === 0\n}",
        },
      ],
    },
  ],
}
