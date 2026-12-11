// Нэгж 23 — JavaScript-ийн үндэс

export default {
  id: 'u23',
  town: 'JavaScript-ийн хөндий',
  title: 'JavaScript-ийн үндэс',
  blurb:
    'Хувьсагч ба төрөл, нөхцөл ба давталт, функц ба closure, объект ба класс, массив ба түүний методууд, ' +
    'асинхрон код — жишээ бүрийг шууд ажиллуулж сурна.',
  hue: 52,
  icon: '⚡',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u23l1',
      kind: 'lesson',
      icon: '📦',
      title: 'Хувьсагч ба өгөгдлийн төрөл',
      subtitle: 'let, const, primitive төрлүүд, typeof, хөрвүүлэлт, === ',
      teach: {
        lead:
          'JavaScript нь браузерт (хуудсыг амьд болгох) болон сервер дээр (Node.js) ажилладаг хэл. Программын бүх өгөгдөл **хувьсагчид** хадгалагддаг — ' +
          'утгын «шошготой хайрцаг» гэж бод.',
        sections: [
          {
            h: 'let, const (ба var)',
            diagram: 'variable-box',
            code: {
              lang: 'js',
              src: "const name = 'Бат'      // дахин оноох боломжгүй\nlet score = 10          // өөрчлөгдөж болно\nscore = score + 5\nconsole.log(name, score)\n\nconst user = { age: 20 }\nuser.age = 21           // const нь ХОЛБООСЫГ түгжинэ, объектын доторхыг биш\nconsole.log(user)",
            },
            list: [
              'Үндсэн дүрэм: **`const`** — анхдагч; утга өөрчлөгдөх бол **`let`**.',
              '`var` — хуучин бичлэг: функцийн хүрээтэй, hoisting-оос болж алдаа гаргадаг. Шинэ кодонд хэрэглэхгүй.',
              '`let`/`const` нь **блокийн** (`{ }`) хүрээтэй.',
            ],
          },
          {
            h: 'Primitive төрлүүд',
            table: {
              head: ['Төрөл', 'Жишээ', 'typeof'],
              rows: [
                ['number', '`42`, `3.14`, `NaN`, `Infinity`', '"number"'],
                ['string', "`'Сайн уу'`, `` `Нийт: ${n}` ``", '"string"'],
                ['boolean', '`true`, `false`', '"boolean"'],
                ['undefined', 'Утга оноогоогүй', '"undefined"'],
                ['null', '«Зориуд хоосон»', '"object" (түүхэн алдаа!)'],
                ['bigint, symbol', '`10n`, `Symbol()`', '"bigint", "symbol"'],
              ],
            },
            p: ['Primitive-ээс бусад бүх зүйл (объект, массив, функц) — **reference** төрөл: хуулахад утга биш, **заагч** хуулагдана.'],
          },
          {
            h: 'Төрөл хөрвүүлэлт ба === ',
            code: {
              lang: 'js',
              src: "console.log('5' + 1)        // '51'  — + мөр байвал залгана\nconsole.log('5' - 1)        // 4     — - тоо руу хөрвүүлнэ\nconsole.log(Number('42'), String(7), Boolean(''))\nconsole.log(0.1 + 0.2)       // 0.30000000000000004 — хөвөгч таслалын нарийвчлал\nconsole.log(1 == '1', 1 === '1')   // true false",
            },
            note: 'Үргэлж **`===`** (төрөл ба утга хоёулаа) ашигла. `==` нь далд хөрвүүлэлт хийж гэнэтийн үр дүн гаргадаг (`0 == ""` → true).',
          },
          {
            h: 'Template literal',
            code: {
              lang: 'js',
              src: "const item = 'Дэвтэр', qty = 3, price = 2500\nconsole.log(`${qty} ширхэг ${item}: ${qty * price}₮`)",
            },
          },
        ],
        terms: [
          ['const', 'Дахин оноох боломжгүй холбоос.'],
          ['let', 'Блокийн хүрээтэй, өөрчлөгддөг хувьсагч.'],
          ['Primitive', 'number, string, boolean, undefined, null, bigint, symbol.'],
          ['===', 'Төрөл ба утгыг хатуу харьцуулах.'],
          ['NaN', '«Not a Number» — буруу тоон үйлдлийн үр дүн.'],
        ],
        recap: [
          '`const` анхдагч, `let` өөрчлөгдөх бол; `var` биш.',
          'Primitive ба reference төрөл.',
          '`+` мөртэй бол залгана; `===` ашигла.',
          'Template literal: `` `${илэрхийлэл}` ``.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "let a = '3';\nlet b = 4;\nconsole.log(a + b);",
          options: ['7', '34', 'NaN', 'TypeError'],
          a: 1,
          why: '`+`-ийн нэг тал нь мөр тул тоо мөр болж **залгагдана** → "34".',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'const arr = [1, 2];\nconst copy = arr;\ncopy.push(3);\nconsole.log(arr.length);',
          options: ['2', '3', 'undefined', 'TypeError'],
          a: 1,
          why: 'Массив reference төрөл: `copy` ба `arr` **нэг** массивыг заана.',
        },
        {
          t: 'choice',
          q: '`const user = {}; user.name = "Bat";` — энэ код…',
          options: ['Алдаа өгнө, учир нь const', 'Зөв ажиллана — const объектын доторхыг түгжихгүй', 'user-ийг хоосон болгоно', 'Зөвхөн strict mode-д ажиллана'],
          a: 1,
          why: '`const` нь хувьсагчийг **дахин оноохыг** (`user = …`) хориглодог.',
        },
        {
          t: 'match',
          q: 'Утгыг typeof-той нь холбо',
          pairs: [
            ['42', '"number"'],
            ["'42'", '"string"'],
            ['null', '"object"'],
            ['undefined', '"undefined"'],
          ],
        },
        {
          t: 'tf',
          q: '`0.1 + 0.2 === 0.3` нь `true` буцаана.',
          a: false,
          why: 'Хоёртын хөвөгч таслалд 0.1 яг илэрхийлэгддэггүй → 0.30000000000000004. Мөнгөн дүнг бүхэл (мөнгө/цент) тоогоор хадгал.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "console.log(1 === '1', 1 == '1');",
          options: ['true true', 'false true', 'false false', 'true false'],
          a: 1,
          why: '`===` төрөл шалгана (number ≠ string); `==` мөрийг тоо болгоод харьцуулна.',
        },
        {
          t: 'blank',
          q: 'Утга нь хэзээ ч дахин оноогдохгүй хувьсагчийг ___ -ээр зарлана.',
          bank: ['const', 'let', 'var', 'static'],
          a: 'const',
          why: '`const` — анхдагч сонголт.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l2',
      kind: 'lesson',
      icon: '🔀',
      title: 'Нөхцөл ба давталт',
      subtitle: 'if/else, ternary, switch, truthy/falsy, for, while, for…of',
      teach: {
        lead: 'Программ **шийдвэр гаргаж** (нөхцөл) ба **давтаж** (давталт) ажилладаг. Эдгээр хоёр бүтцээр бараг бүх алгоритмыг бичиж болно.',
        sections: [
          {
            h: 'Нөхцөл',
            code: {
              lang: 'js',
              src: "const score = 78\nlet grade\nif (score >= 90) grade = 'A'\nelse if (score >= 80) grade = 'B'\nelse if (score >= 70) grade = 'C'\nelse grade = 'F'\nconsole.log(grade)\n\nconst status = score >= 60 ? 'тэнцсэн' : 'унасан'   // ternary\nconsole.log(status)",
            },
            p: ['Логик оператор: `&&` (ба), `||` (эсвэл), `!` (үгүй). `??` — зөвхөн `null`/`undefined` үед нөөц утга: `name ?? "Зочин"`.'],
          },
          {
            h: 'Truthy ба falsy',
            p: [
              'Нөхцөлд boolean биш утга ирвэл хөрвүүлэгдэнэ. **Falsy**: `false`, `0`, `""`, `null`, `undefined`, `NaN`. Бусад бүгд **truthy** — `"0"`, `[]`, `{}` ч гэсэн!',
            ],
            code: {
              lang: 'js',
              src: "for (const v of [0, '', 'hi', [], null, 42]) console.log(JSON.stringify(v), '→', Boolean(v))\n\nconst count = 0\nconsole.log(count || 10)   // 10 — 0 нь falsy тул!\nconsole.log(count ?? 10)   // 0  — ?? зөвхөн null/undefined-д",
            },
          },
          {
            h: 'Давталт',
            code: {
              lang: 'js',
              src: "for (let i = 1; i <= 3; i++) console.log('for', i)\n\nconst fruits = ['алим', 'банана']\nfor (const f of fruits) console.log('of', f)       // утгууд\nfor (const i in fruits) console.log('in', i)       // индекс (мөр!) — массивд for…of ашигла\n\nlet n = 10, steps = 0\nwhile (n > 1) { n = Math.floor(n / 2); steps++ }\nconsole.log('steps', steps)",
            },
            list: [
              '`break` — давталтаас гарах; `continue` — дараагийн алхам руу.',
              '`while` нь нөхцөл **хэзээ нэгэн цагт** худал болохыг баталгаажуул — эс бөгөөс хязгааргүй давталт.',
              '`switch (x) { case 1: …; break; default: … }` — нэг утгыг олон тогтмолтой харьцуулахад.',
            ],
          },
        ],
        terms: [
          ['Falsy', 'false, 0, "", null, undefined, NaN.'],
          ['Ternary', '`нөхцөл ? a : b` — товч if/else.'],
          ['??', 'Nullish coalescing — null/undefined үед нөөц утга.'],
          ['for…of', 'Массив/мөрийн утгуудаар давтах.'],
        ],
        recap: [
          'if / else if / else; ternary; switch.',
          'Falsy зургаа; `[]` ба `"0"` truthy.',
          '`||` нь 0-ийг ч солино, `??` зөвхөн null/undefined-ийг.',
          'for, for…of (массив), while; break/continue.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "let total = 0;\nfor (let i = 1; i <= 10; i++) {\n  if (i % 2 === 0) continue;\n  total += i;\n}\nconsole.log(total);",
          options: ['55', '25', '30', '0'],
          a: 1,
          why: 'Тэгш тоог алгасна: 1+3+5+7+9 = **25**.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const qty = 0;\nconsole.log(qty || 'хоосон', qty ?? 'хоосон');",
          options: ['хоосон хоосон', 'хоосон 0', '0 0', '0 хоосон'],
          a: 1,
          why: '`0` falsy тул `||` нөөцийг сонгоно; `??` зөвхөн null/undefined-д ажиллана → 0.',
        },
        {
          t: 'multi',
          q: 'Аль утгууд нь **truthy** вэ?',
          options: ['"0"', '[]', '0', '""', '{}', 'null'],
          a: [0, 1, 4],
          why: 'Хоосон биш мөр, массив, объект — truthy. 0, "", null — falsy.',
        },
        {
          t: 'bughunt',
          q: 'Хязгааргүй давталт үүсгэж буй мөрийг ол',
          lines: ['let i = 0;', 'while (i < 5) {', '  console.log(i);', '  i--;', '}'],
          bug: 3,
          why: '`i--` нь i-г багасгаж байгаа тул `i < 5` үргэлж үнэн. `i++` болго.',
        },
        {
          t: 'choice',
          q: 'Массивын **утгуудаар** давтахад хамгийн тохиромжтой нь?',
          options: ['for…of', 'for…in', 'while(true)', 'switch'],
          a: 0,
          why: '`for…in` нь индекс/түлхүүрийг (мөр хэлбэрээр) өгдөг — объектод зориулагдсан.',
        },
        {
          t: 'codeorder',
          q: 'Тоог 1 болтол хоёрт хуваах алхмыг тоолох кодыг эрэмбэл',
          lines: ['let n = 16, steps = 0;', 'while (n > 1) {', '  n = n / 2;', '  steps++;', '}', 'console.log(steps);'],
          why: 'Хувьсагч бэлдэх → нөхцөл → бие (өөрчлөх, тоолох) → хаах → үр дүн.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l3',
      kind: 'lesson',
      icon: '🧩',
      title: 'Функц, хүрээ, closure',
      subtitle: 'declaration, arrow, параметр, return, scope, closure, цэвэр функц',
      teach: {
        lead: '**Функц** нь нэр бүхий, дахин ашиглагдах кодын хэсэг: оролт (параметр) аваад үр дүн (return) буцаана. Том программыг жижиг, шалгагдахуйц функцүүдэд хуваах нь инженерчлэлийн гол зарчим.',
        sections: [
          {
            h: 'Функц зарлах гурван арга',
            code: {
              lang: 'js',
              src: "function add(a, b) { return a + b }          // declaration — hoisting-тай\nconst mul = function (a, b) { return a * b }  // expression\nconst square = (x) => x * x                   // arrow — нэг илэрхийлэл бол return далд\n\nconsole.log(add(2, 3), mul(2, 3), square(4))",
            },
          },
          {
            h: 'Параметр',
            code: {
              lang: 'js',
              src: "function greet(name = 'Зочин', ...tags) {   // default ба rest\n  return `Сайн уу, ${name}! ${tags.join(' ')}`\n}\nconsole.log(greet())\nconsole.log(greet('Сараа', '#js', '#web'))\n\nfunction noReturn() {}\nconsole.log(noReturn())   // undefined",
            },
            p: ['**Параметр** нь функцийн тодорхойлолт дахь нэр, **аргумент** нь дуудахад өгсөн утга. `return`-гүй функц `undefined` буцаана.'],
          },
          {
            h: 'Хүрээ (scope) ба closure',
            code: {
              lang: 'js',
              src: "function makeCounter() {\n  let count = 0                 // гаднаас хүрэх боломжгүй\n  return () => ++count          // дотоод функц count-ыг «санана»\n}\nconst next = makeCounter()\nconsole.log(next(), next(), next())   // 1 2 3\nconst other = makeCounter()\nconsole.log(other())                  // 1 — тусдаа төлөв",
            },
            p: [
              'Хувьсагч зарласан **блок/функц дотроо** харагдана. Дотоод функц гаднах функцийн хувьсагчийг **санах** чадварыг **closure** гэнэ — хувийн төлөв, event handler, тохиргоотой функц үүсгэхэд хэрэглэнэ.',
            ],
          },
          {
            h: 'Цэвэр функц',
            p: [
              '**Цэвэр (pure)** функц: ижил оролтод үргэлж ижил үр дүн, гадаад төлөвийг өөрчлөхгүй (side effect байхгүй). Тестлэхэд хамгийн хялбар.',
            ],
            code: {
              lang: 'js',
              src: "const addTax = (price) => price * 1.1          // цэвэр\n\nlet total = 0\nconst addToTotal = (x) => { total += x }        // цэвэр бус — гадаад хувьсагч өөрчилнө\naddToTotal(5)\nconsole.log(addTax(100), total)",
            },
          },
        ],
        terms: [
          ['Параметр / аргумент', 'Тодорхойлолтын нэр / дуудахад өгөх утга.'],
          ['Arrow function', '`(x) => x * 2` — товч бичлэг, өөрийн `this`-гүй.'],
          ['Scope', 'Хувьсагч харагдах хүрээ.'],
          ['Closure', 'Функц өөрийн үүссэн хүрээний хувьсагчдыг санах чадвар.'],
          ['Pure function', 'Side effect-гүй, ижил оролт → ижил гаралт.'],
        ],
        recap: [
          'declaration / expression / arrow.',
          'Default ба rest параметр; return-гүй бол undefined.',
          'Closure = функц + түүний санасан хувьсагчид.',
          'Цэвэр функц тестлэхэд хялбар.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'function make() {\n  let n = 0;\n  return () => { n += 2; return n; };\n}\nconst f = make();\nf();\nconsole.log(f());',
          options: ['2', '4', '0', 'undefined'],
          a: 1,
          why: 'Closure-ийн `n` дуудлага хооронд хадгалагдана: 2, дараа нь 4.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'const double = x => { x * 2 };\nconsole.log(double(5));',
          options: ['10', 'undefined', 'NaN', 'SyntaxError'],
          a: 1,
          why: 'Буржгар хаалттай arrow функцэд `return` **заавал**. `x => x * 2` гэвэл 10.',
        },
        {
          t: 'choice',
          q: 'Аль нь **цэвэр** функц вэ?',
          options: ['`(a, b) => a + b`', '`(x) => { console.log(x) }`', '`() => Math.random()`', '`(x) => { list.push(x) }`'],
          a: 0,
          why: 'Бусад нь гадаад төлөвт хандаж/өөрчилж эсвэл санамсаргүй үр дүн өгнө.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['function f(a = 1)', 'Default параметр'],
            ['function f(...xs)', 'Rest параметр — массив болгож цуглуулна'],
            ['(x) => x * 2', 'Arrow функц, далд return'],
            ['f(5)', '5 бол аргумент'],
          ],
        },
        {
          t: 'tf',
          q: 'Функц доторх `let` хувьсагчид функцийн гаднаас шууд хандаж болно.',
          a: false,
          why: '`let`/`const` нь зарласан хүрээндээ л харагдана — closure-ийн ашиг тус ч энэ.',
        },
        {
          t: 'bughunt',
          q: 'Энэ функц үргэлж undefined буцаана. Алдааг ол',
          lines: ['function total(prices) {', '  let sum = 0;', '  for (const p of prices) sum += p;', '  sum;', '}'],
          bug: 3,
          why: 'Үр дүнг буцаахын тулд `return sum;` бичнэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l4',
      kind: 'lesson',
      icon: '🧱',
      title: 'Объект ба класс',
      subtitle: 'Объект, method, this, destructuring, spread, JSON, class',
      teach: {
        lead: '**Объект** нь холбоотой өгөгдлийг **түлхүүр: утга** хосоор нэг дор хадгална. Вэб API-ийн өгөгдөл (JSON), тохиргоо, хэрэглэгчийн профайл — бүгд объект.',
        sections: [
          {
            h: 'Объект үүсгэх ба хандах',
            code: {
              lang: 'js',
              src: "const user = {\n  name: 'Сараа',\n  age: 22,\n  skills: ['JS', 'CSS'],\n  greet() { return `Сайн уу, би ${this.name}` },   // method\n}\nconsole.log(user.name, user['age'])\nuser.city = 'Дархан'            // нэмэх\ndelete user.age                 // устгах\nconsole.log(user.greet(), Object.keys(user))\nconsole.log(user.address?.street)   // optional chaining — алдаа өгөхгүй, undefined",
            },
          },
          {
            h: 'Destructuring ба spread',
            code: {
              lang: 'js',
              src: "const product = { title: 'Ном', price: 15000, stock: 4 }\nconst { title, price } = product\nconsole.log(title, price)\n\nconst updated = { ...product, price: 12000 }   // хуулбар + өөрчлөлт\nconsole.log(product.price, updated.price)\n\nconst [first, ...rest] = [10, 20, 30]\nconsole.log(first, rest)",
            },
            note: 'Spread нь **гүехэн** (shallow) хуулбар хийдэг: дотор нь байгаа массив/объект хуучинтайгаа хуваалцагдана.',
          },
          {
            h: 'JSON',
            code: {
              lang: 'js',
              src: "const data = { id: 1, tags: ['a', 'b'], done: false }\nconst text = JSON.stringify(data)        // серверт илгээх, хадгалах\nconsole.log(text, typeof text)\nconst back = JSON.parse(text)            // буцаан объект\nconsole.log(back.tags[1])",
            },
            p: ['JSON-д түлхүүр **давхар хашилттай**, функц, `undefined`, Date объект шууд хадгалагддаггүй.'],
          },
          {
            h: 'Класс ба өв залгамжлал',
            code: {
              lang: 'js',
              src: "class Account {\n  #balance = 0                      // хувийн талбар\n  constructor(owner) { this.owner = owner }\n  deposit(x) {\n    if (x <= 0) throw new Error('Дүн эерэг байх ёстой')\n    this.#balance += x\n    return this\n  }\n  get balance() { return this.#balance }\n}\n\nclass Savings extends Account {\n  addInterest(rate) { return this.deposit(this.balance * rate) }\n}\n\nconst acc = new Savings('Бат').deposit(1000).addInterest(0.1)\nconsole.log(acc.owner, acc.balance, acc instanceof Account)",
            },
            p: ['Класс бол объект үүсгэх **загвар**. `constructor` — эхлүүлэх, `extends` — өвлөх, `super` — эцгийн method, `#` — гаднаас хүрэхгүй талбар. JS дотооддоо **prototype** механизмаар ажилладаг; `class` бол түүний ойлгомжтой бичлэг.'],
          },
        ],
        terms: [
          ['Method', 'Объектын шинж болох функц.'],
          ['this', 'Method-ыг дуудсан объект.'],
          ['Destructuring', 'Объект/массиваас утгыг хувьсагчид задлах.'],
          ['Spread `...`', 'Объект/массивыг задлан хуулах.'],
          ['JSON', 'Өгөгдлийг текстээр солилцох формат.'],
          ['class / extends', 'Объектын загвар ба өв залгамжлал.'],
        ],
        recap: [
          'obj.key, obj["key"], `?.` — аюулгүй хандалт.',
          'Destructuring ба spread — товч, өөрчлөлтгүй (immutable) хуулбар.',
          'JSON.stringify / JSON.parse.',
          'class, constructor, extends, #хувийн талбар.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const a = { x: 1, y: 2 };\nconst b = { ...a, y: 5, z: 3 };\nconsole.log(a.y, b.y, b.z);",
          options: ['2 5 3', '5 5 3', '2 2 undefined', '5 2 3'],
          a: 0,
          why: 'Spread шинэ объект үүсгэнэ; `a` өөрчлөгдөхгүй. Сүүлд бичсэн `y: 5` давамгайлна.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const user = { name: 'Bat', address: null };\nconsole.log(user.address?.city ?? 'тодорхойгүй');",
          options: ['null', 'undefined', 'тодорхойгүй', 'TypeError'],
          a: 2,
          why: '`?.` нь null дээр зогсоод undefined өгнө, `??` нөөц утгыг сонгоно.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const { a, b = 10 } = { a: 1 };\nconsole.log(a + b);",
          options: ['1', '11', 'NaN', 'undefined'],
          a: 1,
          why: '`b` объектод байхгүй тул default утга 10 → 1 + 10.',
        },
        {
          t: 'choice',
          q: '`JSON.stringify({ a: 1, f: () => 2 })` юу буцаах вэ?',
          options: ['\'{"a":1}\'', '\'{"a":1,"f":2}\'', '\'{"a":1,"f":"() => 2"}\'', 'Алдаа'],
          a: 0,
          why: 'Функц JSON-д хадгалагдахгүй — орхигдоно.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['extends', 'Өөр классаас өвлөх'],
            ['constructor', 'Шинэ объект үүсэхэд ажиллах'],
            ['#balance', 'Гаднаас хандах боломжгүй талбар'],
            ['instanceof', 'Объект тухайн классынх эсэхийг шалгах'],
          ],
        },
        {
          t: 'tf',
          q: '`{ ...obj }` нь объектын дотор байгаа массивуудыг ч бас шинээр хуулдаг (deep copy).',
          a: false,
          why: 'Spread нь **shallow** — дотоод объект/массив хуваалцагдана. Гүн хуулбарт `structuredClone(obj)`.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l5',
      kind: 'lesson',
      icon: '🗃️',
      title: 'Массив',
      subtitle: 'Индекс, push/pop, slice/splice, includes, sort, хуулах',
      teach: {
        lead: '**Массив** нь эрэмбэлэгдсэн жагсаалт — индекс **0**-ээс эхэлнэ. JavaScript-ийн массив динамик: урт нь өөрчлөгдөж, ямар ч төрлийн утга хадгалж чадна.',
        sections: [
          {
            h: 'Үндсэн үйлдлүүд',
            code: {
              lang: 'js',
              src: "const xs = ['a', 'b', 'c']\nconsole.log(xs[0], xs.length, xs[xs.length - 1], xs.at(-1))\n\nxs.push('d')       // төгсгөлд нэмэх\nxs.unshift('z')    // эхэнд нэмэх\nconsole.log(xs)\nconsole.log(xs.pop(), xs.shift(), xs)   // авах\n\nconsole.log(xs.includes('b'), xs.indexOf('c'), xs.indexOf('x'))",
            },
          },
          {
            h: 'slice ба splice',
            table: {
              head: ['Method', 'Эх массивыг өөрчлөх үү', 'Юу буцаах'],
              rows: [
                ['`slice(start, end)`', '**Үгүй**', 'Хэсгийн шинэ массив (end ороогүй)'],
                ['`splice(start, count, ...new)`', '**Тийм**', 'Устгасан элементүүд'],
                ['`concat`, `[...a, ...b]`', 'Үгүй', 'Нийлүүлсэн шинэ массив'],
                ['`reverse()`, `sort()`', '**Тийм**', 'Өөрийгөө (эрэмбэлсэн)'],
              ],
            },
            code: {
              lang: 'js',
              src: "const n = [10, 20, 30, 40]\nconsole.log(n.slice(1, 3), n)       // [20, 30] — n хэвээр\nconst removed = n.splice(1, 2, 99)\nconsole.log(removed, n)              // [20, 30] [10, 99, 40]",
            },
          },
          {
            h: 'Эрэмбэлэх — гол урхи',
            code: {
              lang: 'js',
              src: "console.log([10, 9, 1, 100].sort())             // [1, 10, 100, 9] — МӨР шиг!\nconsole.log([10, 9, 1, 100].sort((a, b) => a - b)) // тоогоор өсөх\n\nconst people = [{ n: 'Бат', age: 30 }, { n: 'Ану', age: 22 }]\nconst byAge = [...people].sort((a, b) => a.age - b.age)  // хуулж байж эрэмбэл\nconsole.log(byAge.map(p => p.n), people[0].n)",
            },
            note: '`sort()` нь харьцуулах функцгүй бол утгуудыг **мөр болгон** эрэмбэлдэг. Тоонд үргэлж `(a, b) => a - b` өг.',
          },
          {
            h: 'Олон хэмжээст массив',
            code: {
              lang: 'js',
              src: "const grid = [[1, 2, 3], [4, 5, 6]]\nconsole.log(grid[1][2])   // 6 — мөр 1, багана 2\nfor (const row of grid) console.log(row.join(' '))",
            },
          },
        ],
        terms: [
          ['Индекс', 'Элементийн байрлал, 0-ээс.'],
          ['Mutating method', 'Эх массивыг өөрчилдөг method (push, splice, sort).'],
          ['Comparator', 'sort-д өгөх (a, b) => тоо функц.'],
        ],
        recap: [
          'Индекс 0-ээс; `at(-1)` — сүүлийнх.',
          'push/pop — төгсгөл, unshift/shift — эхлэл.',
          'slice өөрчлөхгүй, splice өөрчилнө.',
          'Тоог эрэмбэлэхэд `(a, b) => a - b`; хуулж байж sort.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'console.log([5, 25, 100, 1].sort());',
          options: ['[1, 5, 25, 100]', '[1, 100, 25, 5]', '[100, 25, 5, 1]', '[5, 25, 100, 1]'],
          a: 1,
          why: 'Мөр шиг эрэмбэлнэ: "1" < "100" < "25" < "5".',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const a = [1, 2, 3, 4, 5];\nconst b = a.slice(1, 3);\nconsole.log(b, a.length);",
          options: ['[ 2, 3 ] 5', '[ 2, 3, 4 ] 3', '[ 1, 2 ] 5', '[ 2, 3 ] 3'],
          a: 0,
          why: '`slice(1, 3)` → индекс 1, 2; эх массив өөрчлөгдөхгүй.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const m = [[1, 2], [3, 4], [5, 6]];\nconsole.log(m[2][0] + m[0][1]);",
          options: ['7', '6', '8', '3'],
          a: 0,
          why: '`m[2][0]` = 5, `m[0][1]` = 2 → 7.',
        },
        {
          t: 'match',
          q: 'Method-ыг үйлдэлтэй нь холбо',
          pairs: [
            ['push', 'Төгсгөлд нэмэх'],
            ['shift', 'Эхний элементийг авах'],
            ['includes', 'Агуулж буй эсэх (true/false)'],
            ['splice', 'Дундаас устгах/оруулах (эхийг өөрчилнө)'],
          ],
        },
        {
          t: 'choice',
          q: 'Эх массивыг өөрчлөхгүйгээр эрэмбэлсэн хуулбар авах?',
          options: ['`[...arr].sort(cmp)`', '`arr.sort(cmp)`', '`arr.reverse()`', '`arr.splice(0)`'],
          a: 0,
          why: 'Эхлээд хуулбар хийж (spread) дараа нь эрэмбэл. (Шинэ хөтчүүдэд `arr.toSorted(cmp)` ч бий.)',
        },
        {
          t: 'tf',
          q: '`arr.indexOf(x)` нь x байхгүй үед `-1` буцаана.',
          a: true,
          why: 'Тийм — тиймээс `if (arr.indexOf(x))` гэж шалгах нь алдаатай (индекс 0 нь falsy). `includes` ашигла.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l6',
      kind: 'lesson',
      icon: '🔁',
      title: 'map, filter, reduce',
      subtitle: 'Функционал методууд, find, some, every, гинжлэх',
      teach: {
        lead: 'Давталт бичихийн оронд **юу** хийхийг илэрхийлэх методууд — код богино, ойлгомжтой, эх массивыг өөрчлөхгүй.',
        sections: [
          {
            h: 'Гол методууд',
            diagram: 'array-methods',
            table: {
              head: ['Method', 'Юу буцаах', 'Жишээ'],
              rows: [
                ['`map(fn)`', 'Ижил урттай, хувиргасан массив', '`[1,2].map(x => x * 2)` → `[2,4]`'],
                ['`filter(fn)`', 'Нөхцөл хангасан элементүүд', '`[1,2,3].filter(x => x > 1)` → `[2,3]`'],
                ['`reduce(fn, init)`', 'Нэг утга (нийлбэр, объект…)', '`[1,2,3].reduce((s, x) => s + x, 0)` → `6`'],
                ['`find(fn)`', 'Эхний таарсан элемент эсвэл undefined', '`users.find(u => u.id === 2)`'],
                ['`some` / `every`', 'Ядаж нэг / бүгд — boolean', '`[1,2].some(x => x > 1)` → `true`'],
                ['`forEach(fn)`', 'undefined — зөвхөн side effect', 'хэвлэх, DOM-д нэмэх'],
              ],
            },
          },
          {
            h: 'Бодит жишээ: сагсны тооцоо',
            code: {
              lang: 'js',
              src: "const cart = [\n  { name: 'Ном', price: 15000, qty: 2, inStock: true },\n  { name: 'Үзэг', price: 800, qty: 5, inStock: true },\n  { name: 'Цүнх', price: 45000, qty: 1, inStock: false },\n]\n\nconst total = cart\n  .filter(i => i.inStock)\n  .map(i => i.price * i.qty)\n  .reduce((sum, x) => sum + x, 0)\nconsole.log('Нийт:', total)\n\nconsole.log(cart.find(i => i.price > 20000)?.name)\nconsole.log(cart.every(i => i.qty > 0), cart.some(i => !i.inStock))\n\n// reduce-ээр бүлэглэх\nconst byStock = cart.reduce((acc, i) => {\n  (acc[i.inStock ? 'бэлэн' : 'дууссан'] ??= []).push(i.name)\n  return acc\n}, {})\nconsole.log(byStock)",
            },
            note: '`reduce`-д анхны утгыг (`0`, `{}`) **үргэлж** өг — хоосон массив дээр анхны утгагүй reduce алдаа өгнө.',
          },
        ],
        terms: [
          ['map', 'Элемент бүрийг хувиргаж шинэ массив.'],
          ['filter', 'Нөхцөлд таарсан элементүүд.'],
          ['reduce', 'Массивыг нэг утга болгон «эвхэх».'],
          ['Callback', 'Өөр функцэд аргумент болгон дамжуулсан функц.'],
        ],
        recap: [
          'map — хувиргах, filter — шүүх, reduce — нэгтгэх.',
          'find — эхний таарсан, some/every — boolean.',
          'Гинжлэх: filter → map → reduce.',
          'reduce-д анхны утга заавал.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'const r = [1, 2, 3, 4].filter(x => x % 2 === 0).map(x => x * 10);\nconsole.log(r);',
          options: ['[ 20, 40 ]', '[ 10, 30 ]', '[ 10, 20, 30, 40 ]', '[ 2, 4 ]'],
          a: 0,
          why: 'filter → [2, 4], map → [20, 40].',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const words = ['hi', 'hello', 'hey'];\nconsole.log(words.reduce((acc, w) => acc + w.length, 0));",
          options: ['3', '10', 'hihellohey', '0'],
          a: 1,
          why: '2 + 5 + 3 = 10.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'const users = [{ id: 1, n: "A" }, { id: 2, n: "B" }];\nconsole.log(users.find(u => u.id === 3));',
          options: ['null', 'undefined', '[]', '-1'],
          a: 1,
          why: 'Таарах элемент байхгүй бол `find` undefined буцаана.',
        },
        {
          t: 'match',
          q: 'Даалгаврыг тохирох методтой холбо',
          pairs: [
            ['Үнэ бүрт 10% нэмэх', 'map'],
            ['Идэвхтэй хэрэглэгчдийг ялгах', 'filter'],
            ['Нийт дүн', 'reduce'],
            ['Бүх оноо 60-аас дээш үү', 'every'],
          ],
        },
        {
          t: 'choice',
          q: '`[].reduce((a, b) => a + b)` юу болох вэ?',
          options: ['0', 'undefined', 'TypeError — анхны утгагүй хоосон массив', 'NaN'],
          a: 2,
          why: 'Анхны утга өг: `.reduce((a, b) => a + b, 0)` → 0.',
        },
        {
          t: 'tf',
          q: '`map` нь эх массивын урттай ижил урттай массив буцаадаг.',
          a: true,
          why: 'Элемент бүрт нэг үр дүн; шүүхэд `filter`.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l8',
      kind: 'lesson',
      icon: '⏳',
      title: 'Асинхрон JavaScript',
      subtitle: 'Event loop, Promise, async/await, fetch, алдаа барих',
      teach: {
        lead:
          'Сүлжээний хүсэлт, таймер, файл унших нь **цаг шаарддаг**. JavaScript нэг thread-тэй тул хүлээж «гацдаггүй» — ажлыг эхлүүлээд, ' +
          'үр дүн ирэхэд **дараа нь** үргэлжлүүлдэг. Энэ бол асинхрон программчлал.',
        sections: [
          {
            h: 'Event loop — гүйцэтгэлийн дараалал',
            code: {
              lang: 'js',
              src: "console.log('1 эхлэл')\nsetTimeout(() => console.log('4 таймер (macrotask)'), 0)\nPromise.resolve().then(() => console.log('3 promise (microtask)'))\nconsole.log('2 төгсгөл')",
            },
            p: [
              'Синхрон код **эхлээд бүхэлдээ** ажиллана. Дараа нь **microtask** (Promise-ийн `then`), тэгээд **macrotask** (setTimeout, event). Тиймээс `setTimeout(…, 0)` ч гэсэн хамгийн сүүлд.',
            ],
          },
          {
            h: 'Promise ба async/await',
            code: {
              lang: 'js',
              src: "const wait = (ms, v) => new Promise(resolve => setTimeout(() => resolve(v), ms))\n\nasync function main() {\n  const a = await wait(200, 'A')            // дараалсан\n  console.log(a)\n  const [b, c] = await Promise.all([wait(200, 'B'), wait(200, 'C')])   // зэрэг\n  console.log(b, c)\n}\nawait main()",
            },
            list: [
              '**Promise** — ирээдүйд ирэх утга: pending → fulfilled (resolve) эсвэл rejected (reject).',
              '`async` функц үргэлж Promise буцаана; дотор нь `await` Promise-ийг хүлээж утгыг нь өгнө.',
              '`Promise.all` — хамааралгүй ажлуудыг **зэрэг** эхлүүлж бүгдийг хүлээнэ (нэг нь унавал бүгд унана); `Promise.allSettled` — бүгдийн үр дүнг.',
            ],
          },
          {
            h: 'fetch ба алдаа барих',
            code: {
              lang: 'js',
              run: false,
              src: `async function loadUser(id) {
  try {
    const res = await fetch(\`https://api.example.com/users/\${id}\`)
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`)   // 404/500 нь fetch-ийг унагаадаггүй!
    const user = await res.json()
    return user
  } catch (err) {
    console.error('Ачаалж чадсангүй:', err.message)
    return null
  } finally {
    // loading спиннерийг нуух гэх мэт
  }
}`,
            },
            note: '`fetch` нь зөвхөн **сүлжээний** алдаан дээр reject болдог. 404, 500 зэрэг HTTP алдааг `res.ok`-оор өөрөө шалгах ёстой.',
          },
        ],
        terms: [
          ['Asynchronous', 'Ажлыг эхлүүлээд, дуусахыг нь хүлээлгүй үргэлжлэх.'],
          ['Promise', 'Ирээдүйн утгыг төлөөлөх объект.'],
          ['async / await', 'Promise-ийг синхрон мэт бичих бичлэг.'],
          ['Event loop', 'Синхрон → microtask → macrotask дарааллаар ажил гүйцэтгэгч.'],
          ['fetch', 'HTTP хүсэлт илгээх браузерын API.'],
        ],
        recap: [
          'Синхрон → microtask (then) → macrotask (setTimeout).',
          '`await` нь зөвхөн `async` функц дотор (эсвэл module-ийн дээд түвшинд).',
          'Хамааралгүй ажлыг `Promise.all`-оор зэрэг.',
          'try/catch + `res.ok` шалгалт.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Ямар дарааллаар хэвлэх вэ?',
          code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');",
          options: ['A B C D', 'A D C B', 'A D B C', 'A C D B'],
          a: 1,
          norun: true,
          why: 'Синхрон (A, D) → microtask (C) → macrotask (B).',
        },
        {
          t: 'choice',
          q: 'Сервер 404 буцаалаа. `await fetch(url)` юу хийх вэ?',
          options: ['Алдаа шидэж catch руу орно', 'Амжилттай Response буцаана, res.ok === false', 'null буцаана', 'Хязгааргүй хүлээнэ'],
          a: 1,
          why: 'HTTP алдаа нь сүлжээний алдаа биш. `if (!res.ok) throw …` гэж өөрөө шалга.',
        },
        {
          t: 'choice',
          q: 'Гурван хамааралгүй API-г хамгийн хурдан дуудах арга?',
          options: ['await Promise.all([a(), b(), c()])', 'await a(); await b(); await c();', 'setTimeout-оор', 'for давталтад await'],
          a: 0,
          why: 'Зэрэг эхлүүлбэл нийт хугацаа ≈ хамгийн удаан нэгнийх.',
        },
        {
          t: 'tf',
          q: '`async` функц `return 5` гэвэл дуудагч шууд 5 гэдэг тоо авна.',
          a: false,
          why: 'async функц үргэлж **Promise** буцаана — `await f()` эсвэл `.then` хэрэгтэй.',
        },
        {
          t: 'bughunt',
          q: 'Алдаатай мөрийг ол',
          lines: ['async function getPosts() {', "  const res = fetch('/api/posts');", '  const data = await res.json();', '  return data;', '}'],
          bug: 1,
          why: '`fetch` Promise буцаадаг тул `await fetch(...)` хэрэгтэй — эс бөгөөс `res.json` нь Promise дээр байхгүй.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['Promise.all', 'Бүгд амжилттай болохыг хүлээх'],
            ['Promise.allSettled', 'Амжилт/алдаа ялгаагүй бүх үр дүн'],
            ['finally', 'Амжилт ч, алдаа ч үед ажиллах'],
            ['res.ok', 'HTTP статус 200–299 эсэх'],
          ],
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l7',
      kind: 'code',
      icon: '⌨️',
      title: 'JavaScript-ийн дасгал',
      subtitle: 'Объект, массивын метод, closure, async',
      teach: {
        lead: 'Хичээлүүдийн ойлголтыг бодит жижиг даалгавраар бататгана. Код чинь тусгаарлагдсан орчинд тест кейсүүдээр шалгагдана.',
        sections: [
          {
            h: 'Санамж',
            list: ['`Object.entries(obj)` → `[[key, value], …]`', '`arr.reduce((acc, x) => …, {})` — бүлэглэх', '`[...new Set(arr)]` — давхардалгүй'],
          },
        ],
        terms: [],
        recap: ['Жижиг цэвэр функц → тест → дараагийнх.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Сагсны нийт дүн',
          brief: 'Бараа `{ price, qty }`-ийн массив ба хөнгөлөлтийн хувь (`discount`, 0–100) авч нийт дүнг **бүхэл тоогоор тоймлон** буцаах `cartTotal(items, discount)` бич.',
          fn: 'cartTotal',
          starter: 'function cartTotal(items, discount) {\n  \n}\n',
          cases: [
            { args: [[{ price: 1000, qty: 2 }, { price: 500, qty: 1 }], 0], expect: 2500 },
            { args: [[{ price: 1000, qty: 2 }, { price: 500, qty: 1 }], 10], expect: 2250 },
            { args: [[], 50], expect: 0 },
            { args: [[{ price: 333, qty: 1 }], 50], expect: 167 },
          ],
          hint: '`reduce((s, i) => s + i.price * i.qty, 0)` дараа нь `* (1 - discount / 100)` ба `Math.round`.',
          solution: 'function cartTotal(items, discount) {\n  const sum = items.reduce((s, i) => s + i.price * i.qty, 0)\n  return Math.round(sum * (1 - discount / 100))\n}',
        },
        {
          t: 'code',
          q: 'Бүлэглэх',
          brief: 'Объектуудын массив ба талбарын нэр авч тухайн талбарын утгаар бүлэглэсэн объект буцаах `groupBy(items, key)` бич.',
          fn: 'groupBy',
          starter: 'function groupBy(items, key) {\n  \n}\n',
          cases: [
            { args: [[{ c: 'UB', n: 'A' }, { c: 'DA', n: 'B' }, { c: 'UB', n: 'C' }], 'c'], expect: { UB: [{ c: 'UB', n: 'A' }, { c: 'UB', n: 'C' }], DA: [{ c: 'DA', n: 'B' }] } },
            { args: [[], 'c'], expect: {} },
          ],
          hint: '`reduce((acc, it) => { (acc[it[key]] ??= []).push(it); return acc }, {})`',
          solution: 'function groupBy(items, key) {\n  return items.reduce((acc, it) => {\n    (acc[it[key]] ??= []).push(it)\n    return acc\n  }, {})\n}',
        },
        {
          t: 'code',
          q: 'Давхардалгүй, эрэмбэлсэн',
          brief: 'Тоонуудын массиваас давхардлыг арилгаж **өсөх** эрэмбээр буцаах `uniqueSorted(nums)` бич. Эх массивыг өөрчлөхгүй.',
          fn: 'uniqueSorted',
          starter: 'function uniqueSorted(nums) {\n  \n}\n',
          cases: [
            { args: [[3, 1, 3, 10, 2, 1]], expect: [1, 2, 3, 10] },
            { args: [[]], expect: [] },
            { args: [[5, -1, 5]], expect: [-1, 5] },
          ],
          hint: '`[...new Set(nums)].sort((a, b) => a - b)` — харьцуулах функцийг мартуузай!',
          solution: 'function uniqueSorted(nums) {\n  return [...new Set(nums)].sort((a, b) => a - b)\n}',
        },
        {
          t: 'code',
          q: 'Нэг удаа л ажиллах функц (closure)',
          brief: 'Функц `fn` авч шинэ функц буцаах `once(fn)` бич: эхний дуудлагад `fn`-ийн үр дүнг буцааж, дараагийн бүх дуудлагад **тэр л** үр дүнг (fn-ийг дахин дуудахгүйгээр) буцаана. Тест: `once(x => x * 2)`-оор үүсгэсэн функцийг `[3, 10]` аргументаар дараалан дуудахад `[6, 6]`.',
          fn: 'testOnce',
          starter: 'function once(fn) {\n  \n}\n\n// тест — өөрчлөх шаардлагагүй\nfunction testOnce(a, b) {\n  const f = once(x => x * 2)\n  return [f(a), f(b)]\n}\n',
          cases: [
            { args: [3, 10], expect: [6, 6] },
            { args: [0, 5], expect: [0, 0] },
          ],
          hint: 'Closure-д `called` (boolean) ба `result` хадгал. `result`-ийг undefined-аар шалгавал 0 гэх мэт утгад алдана.',
          solution: 'function once(fn) {\n  let called = false\n  let result\n  return (...args) => {\n    if (!called) {\n      called = true\n      result = fn(...args)\n    }\n    return result\n  }\n}\n\nfunction testOnce(a, b) {\n  const f = once(x => x * 2)\n  return [f(a), f(b)]\n}',
        },
        {
          t: 'code',
          q: 'Дахин оролдох (async)',
          brief:
            '`retry(fn, times)` — async `fn`-ийг амжилттай болтол дээд тал нь `times` удаа дуудаж, амжилттай үр дүнг буцаа; бүгд амжилтгүй бол сүүлийн алдааг шид. ' +
            'Тест функц: эхний `failures` удаа алдаа шиддэг функцээр шалгаж `[үр дүн эсвэл "алдаа", оролдлогын тоо]` буцаана.',
          fn: 'testRetry',
          starter:
            'async function retry(fn, times) {\n  \n}\n\n// тест — өөрчлөх шаардлагагүй\nasync function testRetry(failures, times) {\n  let calls = 0\n  const flaky = async () => { calls++; if (calls <= failures) throw new Error("fail"); return "ok" }\n  try { return [await retry(flaky, times), calls] } catch { return ["алдаа", calls] }\n}\n',
          cases: [
            { args: [0, 3], expect: ['ok', 1] },
            { args: [2, 3], expect: ['ok', 3] },
            { args: [5, 3], expect: ['алдаа', 3] },
          ],
          hint: '`for (let i = 0; i < times; i++) { try { return await fn() } catch (e) { last = e } }` дараа нь `throw last`.',
          solution:
            'async function retry(fn, times) {\n  let last\n  for (let i = 0; i < times; i++) {\n    try {\n      return await fn()\n    } catch (e) {\n      last = e\n    }\n  }\n  throw last\n}\n\nasync function testRetry(failures, times) {\n  let calls = 0\n  const flaky = async () => { calls++; if (calls <= failures) throw new Error("fail"); return "ok" }\n  try { return [await retry(flaky, times), calls] } catch { return ["алдаа", calls] }\n}',
        },
      ],
    },
  ],
}
