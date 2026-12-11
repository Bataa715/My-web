// Нэгж 14 — Зохиомжийн зарчим, хэв маяг, загварчлал

export default {
  id: 'u14',
  town: 'Архитектурын хот',
  title: 'Зохиомж: SOLID, хэв маяг, UML',
  blurb: 'Coupling ба cohesion, SOLID зарчмууд, түгээмэл design pattern-ууд (strategy, observer, factory, adapter), UML ба ER диаграм.',
  hue: 220,
  icon: '🏛️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u14l1',
      kind: 'lesson',
      icon: '🧱',
      title: 'Зохиомжийн зарчим ба SOLID',
      subtitle: 'Coupling, cohesion, SRP, OCP, LSP, ISP, DIP, composition',
      teach: {
        lead: 'Сайн зохиомжийн зорилго нэг: **өөрчлөхөд хялбар** код. Үүний хоёр хэмжүүр — **coupling** (модулиуд хоорондоо хэр хамааралтай) бага, **cohesion** (модуль доторх зүйлс хэр нэг зорилготой) өндөр.',
        sections: [
          {
            h: 'SOLID',
            table: {
              head: ['Зарчим', 'Утга', 'Зөрчлийн шинж'],
              rows: [
                ['**S** — Single responsibility', 'Модуль өөрчлөгдөх **нэг** шалтгаантай', '`UserService` нь имэйл илгээж, PDF үүсгэж, DB-д бичдэг'],
                ['**O** — Open/closed', 'Шинэ төрөл нэмэхэд хуучин кодыг засахгүй, **өргөтгөнө**', 'Шинэ төлбөрийн арга бүрт урт `switch` засах'],
                ['**L** — Liskov substitution', 'Дэд төрөл эцгийнхээ оронд асуудалгүй орно', '`Square extends Rectangle` — setWidth нь өндрийг ч өөрчилнө'],
                ['**I** — Interface segregation', 'Хэрэглэгчид хэрэггүй аргуудыг албадахгүй', '20 аргатай interface-ийн 2-ыг л хэрэглэх'],
                ['**D** — Dependency inversion', 'Нарийн хэрэгжүүлэлтээс биш **хийсвэрээс** хамаарах', 'Бизнесийн логик дотор `new PostgresClient()`'],
              ],
            },
          },
          {
            h: 'Dependency injection',
            code: {
              lang: 'js',
              src: "// ✗ Хатуу холбоос — тестлэхэд жинхэнэ имэйл илгээнэ\n// class Signup { run(u) { new SmtpMailer().send(u.email, 'Welcome') } }\n\n// ✓ Хамаарлыг гаднаас өгнө\nclass Signup {\n  constructor(mailer) { this.mailer = mailer }\n  run(user) { this.mailer.send(user.email, 'Тавтай морил') }\n}\nconst fakeMailer = { sent: [], send(to, msg) { this.sent.push([to, msg]) } }\nnew Signup(fakeMailer).run({ email: 'bat@example.com' })\nconsole.log(fakeMailer.sent)",
            },
            p: ['Ингэснээр тестэд **fake**, production-д жинхэнэ mailer өгнө — `Signup` өөрчлөгдөхгүй.'],
          },
          {
            h: 'Бусад зарчим',
            list: [
              '**Composition over inheritance** — «нь (is-a)» биш «-тай (has-a)»: гүн удамшлын модноос илүү жижиг объектуудыг нийлүүл.',
              '**Law of Demeter** — `order.customer.address.city.name` гинж нь хэт их мэдлэг; `order.shippingCity()`.',
              '**Separation of concerns** — UI, бизнесийн логик, өгөгдлийн хандалтыг салга.',
            ],
            note: 'Зарчим бол **хэрэгсэл**, хууль биш. 50 мөрийн скриптэд 6 давхарга хийх нь мөн муу зохиомж.',
          },
        ],
        terms: [
          ['Coupling', 'Модулиудын хоорондын хамаарлын хэмжээ.'],
          ['Cohesion', 'Модуль доторх зүйлсийн нэг зорилготой байдал.'],
          ['SOLID', 'OOP зохиомжийн 5 зарчим.'],
          ['Dependency injection', 'Хамаарлыг гаднаас дамжуулж өгөх.'],
          ['Composition', 'Объектуудыг нийлүүлж шинэ зан төлөв бий болгох.'],
        ],
        recap: ['Coupling бага, cohesion өндөр.', 'SRP, OCP, LSP, ISP, DIP.', 'DI → тестлэх боломжтой; composition > inheritance.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Зөрчлийг зарчимтай нь холбо',
          pairs: [
            ['Нэг класс тайлан үүсгэж, имэйл илгээж, DB-д бичдэг', 'Single responsibility'],
            ['Шинэ хүргэлтийн төрөл бүрт `switch`-ийг засах', 'Open/closed'],
            ['Бизнесийн логик дотор `new MySqlClient()`', 'Dependency inversion'],
            ['Принтер interface-д `fax()`, `scan()` албадах', 'Interface segregation'],
          ],
        },
        {
          t: 'choice',
          q: 'Dependency injection-ий гол ашиг?',
          options: ['Хамаарлыг fake-ээр сольж тестлэх, хэрэгжүүлэлтийг солих', 'Код илүү богино', 'Хурдан ажиллана', 'Класс хэрэггүй болно'],
          a: 0,
          why: 'Хамаарал гаднаас ирдэг тул сольж болно.',
        },
        {
          t: 'tf',
          q: 'Cohesion өндөр, coupling бага байх нь сайн зохиомжийн шинж.',
          a: true,
          why: 'Модуль дотроо нягт, хоорондоо сул.',
        },
        {
          t: 'choice',
          q: '`invoice.customer.account.address.city` гэсэн гинж ямар зарчмыг зөрчиж байна вэ?',
          options: ['Law of Demeter', 'DRY', 'YAGNI', 'Liskov'],
          a: 0,
          why: 'Хэт олон объектын дотоод бүтцийг мэдэж байна.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u14l2',
      kind: 'lesson',
      icon: '🧩',
      title: 'Design patterns',
      subtitle: 'Strategy, Observer, Factory, Adapter, Singleton, Decorator',
      teach: {
        lead: '**Design pattern** — давтагддаг зохиомжийн асуудлын батлагдсан шийдлийн **нэр**. Нэр нь багт «энд Strategy хэрэглэе» гэж богино ярих боломж өгнө.',
        sections: [
          {
            h: 'Strategy — алгоритмыг солих',
            code: {
              lang: 'js',
              src: "const shipping = {\n  standard: (kg) => 5000 + kg * 500,\n  express:  (kg) => 15000 + kg * 1000,\n  pickup:   () => 0,\n}\nfunction quote(method, kg) {\n  const calc = shipping[method]\n  if (!calc) throw new Error('Unknown method ' + method)\n  return calc(kg)\n}\nconsole.log(quote('standard', 2), quote('express', 2), quote('pickup', 9))",
            },
            p: ['Шинэ арга нэмэхэд `quote`-г засахгүй — **Open/closed**.'],
          },
          {
            h: 'Observer — үйл явдалд захиалах',
            code: {
              lang: 'js',
              src: "class Emitter {\n  constructor() { this.handlers = {} }\n  on(evt, fn) { (this.handlers[evt] ||= []).push(fn) }\n  emit(evt, data) { (this.handlers[evt] || []).forEach(fn => fn(data)) }\n}\nconst orders = new Emitter()\norders.on('paid', o => console.log('Имэйл:', o.id))\norders.on('paid', o => console.log('Агуулах:', o.id))\norders.emit('paid', { id: 512 })",
            },
            p: ['Захиалгын модуль имэйл, агуулахын тухай **мэдэхгүй** — сул холбоос. DOM event, Node EventEmitter, Redux бүгд ийм.'],
          },
          {
            h: 'Бусад түгээмэл',
            table: {
              head: ['Pattern', 'Асуудал', 'Жишээ'],
              rows: [
                ['**Factory**', 'Ямар объект үүсгэхийг нэг газар шийдэх', '`createNotifier("sms" | "email")`'],
                ['**Adapter**', 'Таарахгүй interface-ийг тааруулах', 'Шинэ төлбөрийн API-г хуучин `pay(amount)` хэлбэрт'],
                ['**Decorator**', 'Объектыг өөрчлөхгүйгээр зан төлөв нэмэх', '`withLogging(fn)`, `withRetry(fn)`, Express middleware'],
                ['**Singleton**', 'Ганц л instance', 'DB connection pool, тохиргоо (⚠️ далд глобал төлөв, тестэд хэцүү)'],
                ['**Repository**', 'Өгөгдлийн хандалтыг бизнесийн логикоос салгах', '`userRepo.findByEmail()`'],
              ],
            },
          },
        ],
        terms: [
          ['Design pattern', 'Давтагддаг асуудлын нэртэй, батлагдсан шийдэл.'],
          ['Strategy', 'Алгоритмуудыг сольж болохоор тусгаарлах.'],
          ['Observer', 'Үйл явдалд олон захиалагч бүртгэх.'],
          ['Adapter', 'Interface-ийг хөрвүүлэгч.'],
          ['Decorator', 'Функц/объектыг ороож зан төлөв нэмэх.'],
        ],
        recap: ['Strategy — солих; Observer — мэдэгдэх; Factory — үүсгэх.', 'Adapter — тааруулах; Decorator — ороох.', 'Pattern-ийг хэрэгцээ гарахад, албадаж биш.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Асуудлыг pattern-тай нь холбо',
          pairs: [
            ['Хөнгөлөлтийн олон төрлийг сольж хэрэглэх', 'Strategy'],
            ['Захиалга төлөгдөхөд олон модульд мэдэгдэх', 'Observer'],
            ['Гадны SDK-ийн interface-ийг өөрийнхөөр ороох', 'Adapter'],
            ['Функц бүрт лог нэмэх wrapper', 'Decorator'],
          ],
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "const withLog = fn => (...args) => {\n  const r = fn(...args)\n  console.log('called', r)\n  return r\n}\nconst add = withLog((a, b) => a + b)\nconsole.log(add(2, 3) * 2)",
          options: ['called 5\n10', '10\ncalled 5', 'called 10', '5'],
          a: 0,
          why: 'Decorator эхлээд лог хэвлээд 5-ыг буцаана, дараа нь 5 · 2.',
        },
        {
          t: 'tf',
          q: 'Singleton-ийг аль болох олон газар хэрэглэх нь сайн зохиомж.',
          a: false,
          why: 'Далд глобал төлөв — тестэд хэцүү, coupling өсгөнө.',
        },
        {
          t: 'choice',
          q: 'Express-ийн `app.use(auth)` middleware аль pattern-д ойр вэ?',
          options: ['Decorator / chain', 'Singleton', 'Factory', 'Adapter'],
          a: 0,
          why: 'Хүсэлтийн боловсруулалтыг давхарлан ороож зан төлөв нэмнэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u14l3',
      kind: 'lesson',
      icon: '📐',
      title: 'Загварчлал: UML ба ERD',
      subtitle: 'Use case, class, sequence, state диаграм; ER диаграм, cardinality',
      teach: {
        lead: 'Диаграм бол **ярилцлагын хэрэгсэл**: код бичихээс өмнө санаагаа шалгаж, багтайгаа нэг ойлголтод хүрэхэд тусална. Бүх диаграмыг зурах шаардлагагүй — асуултад хариулдгийг нь.',
        sections: [
          {
            h: 'Түгээмэл диаграмууд',
            table: {
              head: ['Диаграм', 'Асуулт', 'Хэзээ'],
              rows: [
                ['**Use case**', 'Хэн системээр юу хийдэг вэ?', 'Шаардлага, хүрээ'],
                ['**Class**', 'Ямар объект, ямар шинж, хоорондоо ямар холбоотой?', 'Домэйн загвар'],
                ['**Sequence**', 'Нэг үйлдэлд хэн хэнд ямар дарааллаар мессеж илгээх вэ?', 'API урсгал, нэвтрэлт, төлбөр'],
                ['**State**', 'Объект ямар төлөвүүдээр, ямар үйл явдлаар шилжих вэ?', 'Захиалга, тасалбар'],
                ['**ERD**', 'Ямар хүснэгт, ямар холбоо?', 'Өгөгдлийн сан'],
              ],
            },
          },
          {
            h: 'Sequence — нэвтрэлт',
            code: {
              lang: 'text',
              run: false,
              src: `Хөтөч          API             DB
  |-- POST /login -->|              |
  |                  |-- SELECT user ->|
  |                  |<-- hash ------|
  |                  | bcrypt.compare |
  |<-- 200 + cookie -|              |`,
            },
          },
          {
            h: 'Холбоосын төрөл (cardinality)',
            table: {
              head: ['Төрөл', 'Жишээ', 'Хүснэгтэд'],
              rows: [
                ['**1 : 1**', 'Хэрэглэгч — профайл', 'FK + UNIQUE'],
                ['**1 : N**', 'Хэрэглэгч — захиалгууд', '`orders.user_id` FK'],
                ['**N : M**', 'Оюутан — хичээлүүд', 'Холбох хүснэгт `enrollments(student_id, course_id)`'],
              ],
            },
          },
          {
            h: 'State — захиалга',
            code: {
              lang: 'text',
              run: false,
              src: `pending --pay--> paid --ship--> shipped --deliver--> delivered
   |                |
   +--cancel--> cancelled <--cancel--+`,
            },
            p: ['Ийм диаграм нь «shipped захиалгыг цуцлах боломжтой юу?» гэх асуултад шууд хариулж, кодын **төлөвийн машин** болно.'],
          },
        ],
        terms: [
          ['UML', 'Программ хангамжийг загварчлах стандарт хэл.'],
          ['Sequence diagram', 'Объектуудын хоорондох мессежийн дараалал.'],
          ['State machine', 'Төлөвүүд ба шилжилтийн дүрмүүд.'],
          ['ERD', 'Entity-relationship диаграм.'],
          ['Cardinality', 'Холбоосын тоон харьцаа (1:1, 1:N, N:M).'],
        ],
        recap: ['Диаграм — асуултад хариулах хэрэгсэл.', 'Sequence — урсгал; state — төлөв; ERD — хүснэгт.', 'N:M → холбох хүснэгт.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Асуултыг диаграмтай нь холбо',
          pairs: [
            ['Төлбөр хийхэд хэн хэнийг ямар дарааллаар дуудах вэ?', 'Sequence'],
            ['Захиалга ямар төлөвүүдээр шилжих вэ?', 'State'],
            ['Ямар хүснэгт, ямар FK?', 'ERD'],
            ['Хэрэглэгчийн ямар бүлэг юу хийж чадах вэ?', 'Use case'],
          ],
        },
        {
          t: 'choice',
          q: 'Нэг нийтлэл олон tag-тай, нэг tag олон нийтлэлд. Өгөгдлийн санд?',
          options: ['`post_tags(post_id, tag_id)` холбох хүснэгт', '`posts.tag_id` нэг багана', '`tags.post_id` нэг багана', 'Tag-уудыг таслалаар нэг мөрөнд'],
          a: 0,
          why: 'N:M холбоос.',
        },
        {
          t: 'match',
          q: 'Холбоосыг cardinality-тай нь холбо',
          pairs: [
            ['Улс — нийслэл', '1 : 1'],
            ['Захиалагч — захиалгууд', '1 : N'],
            ['Жүжигчин — кинонууд', 'N : M'],
          ],
        },
        {
          t: 'tf',
          q: 'Төсөл бүрт UML-ийн бүх төрлийн диаграмыг зурах ёстой.',
          a: false,
          why: 'Тодорхой асуултад хариулах диаграмыг л.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u14c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Pattern-уудын код',
      subtitle: 'Strategy хөнгөлөлт, observer, төлөвийн машин, adapter',
      teach: {
        lead: 'Pattern-уудыг жижиг, тестлэгдэх функцүүдээр хэрэгжүүлье.',
        sections: [
          {
            h: 'Объект — strategy-ийн хүснэгт',
            code: { lang: 'js', src: "const ops = { add: (a, b) => a + b, mul: (a, b) => a * b }\nconsole.log(ops.add(2, 3), ops['mul'](2, 3))" },
          },
        ],
        terms: [['Lookup table', 'Нөхцөлийн оронд объектоос функц сонгох.']],
        recap: ['switch-ийн оронд объект; төлөв → шилжилтийн хүснэгт.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Strategy: хөнгөлөлт',
          brief: '`applyDiscount(total, code)` — `"PCT10"` → 10% хасна; `"MINUS5000"` → 5000 хасна; `"FREESHIP"` → өөрчлөхгүй; мэдэхгүй код → өөрчлөхгүй. Үр дүн 0-ээс бага болохгүй. Нөхцөлийн гинжийн оронд **strategy объект** ашигла.',
          fn: 'applyDiscount',
          starter: 'function applyDiscount(total, code) {\n  \n}\n',
          cases: [
            { args: [20000, 'PCT10'], expect: 18000 },
            { args: [20000, 'MINUS5000'], expect: 15000 },
            { args: [3000, 'MINUS5000'], expect: 0 },
            { args: [20000, 'WHAT'], expect: 20000 },
          ],
          hint: '`const rules = { PCT10: t => t * 0.9, … }`; `(rules[code] || (t => t))(total)`.',
          solution:
            'function applyDiscount(total, code) {\n  const rules = {\n    PCT10: t => t * 0.9,\n    MINUS5000: t => t - 5000,\n    FREESHIP: t => t,\n  }\n  const rule = rules[code] || (t => t)\n  return Math.max(0, rule(total))\n}',
        },
        {
          t: 'code',
          q: 'Observer',
          brief: '`simulate(ops)` — дотроо event emitter хэрэгжүүл. `ops` нь `["on", event, name]` (name нэртэй захиалагч нэмэх), `["off", event, name]` (хасах), `["emit", event]` (бүх захиалагч дуудах). Захиалагч бүр дуудагдахдаа `"name:event"` мөрийг гаралтын массивт нэмнэ. Гаралтыг буцаа.',
          fn: 'simulate',
          starter: 'function simulate(ops) {\n  \n}\n',
          cases: [
            { args: [[['on', 'paid', 'mail'], ['on', 'paid', 'stock'], ['emit', 'paid'], ['off', 'paid', 'mail'], ['emit', 'paid'], ['emit', 'refund']]], expect: ['mail:paid', 'stock:paid', 'stock:paid'] },
          ],
          hint: '`const subs = {}`; `(subs[e] ||= []).push(name)`; off — filter.',
          solution:
            "function simulate(ops) {\n  const subs = {}\n  const out = []\n  for (const [op, evt, name] of ops) {\n    if (op === 'on') (subs[evt] ||= []).push(name)\n    else if (op === 'off') subs[evt] = (subs[evt] || []).filter(n => n !== name)\n    else if (op === 'emit') for (const n of subs[evt] || []) out.push(`${n}:${evt}`)\n  }\n  return out\n}",
        },
        {
          t: 'code',
          q: 'Төлөвийн машин',
          brief: '`runOrder(events)` — захиалга `"pending"`-ээс эхэлнэ. Шилжилт: pending –pay→ paid, paid –ship→ shipped, shipped –deliver→ delivered, pending эсвэл paid –cancel→ cancelled. Зөвшөөрөгдөөгүй үйл явдал ирвэл `"invalid:<event>"` буцаа. Эс бөгөөс эцсийн төлөвийг буцаа.',
          fn: 'runOrder',
          starter: 'function runOrder(events) {\n  \n}\n',
          cases: [
            { args: [['pay', 'ship', 'deliver']], expect: 'delivered' },
            { args: [['pay', 'cancel']], expect: 'cancelled' },
            { args: [['pay', 'ship', 'cancel']], expect: 'invalid:cancel' },
            { args: [[]], expect: 'pending' },
          ],
          hint: '`const T = { pending: { pay: "paid", cancel: "cancelled" }, … }`.',
          solution:
            "function runOrder(events) {\n  const T = {\n    pending: { pay: 'paid', cancel: 'cancelled' },\n    paid: { ship: 'shipped', cancel: 'cancelled' },\n    shipped: { deliver: 'delivered' },\n  }\n  let state = 'pending'\n  for (const e of events) {\n    const next = T[state] && T[state][e]\n    if (!next) return 'invalid:' + e\n    state = next\n  }\n  return state\n}",
        },
        {
          t: 'code',
          q: 'Adapter',
          brief: '`adaptPayment(res)` — шинэ провайдерын хариуг `{ ok: true|false, amount, id }` болго. Шинэ хариу: `{ status: "SUCCEEDED"|"FAILED", amount_cents: 150000, transaction: { ref: "tx_1" } }`. `amount` нь төгрөг (cents / 100), `ok` нь status === "SUCCEEDED".',
          fn: 'adaptPayment',
          starter: 'function adaptPayment(res) {\n  \n}\n',
          cases: [
            { args: [{ status: 'SUCCEEDED', amount_cents: 150000, transaction: { ref: 'tx_1' } }], expect: { ok: true, amount: 1500, id: 'tx_1' } },
            { args: [{ status: 'FAILED', amount_cents: 999, transaction: { ref: 'tx_2' } }], expect: { ok: false, amount: 9.99, id: 'tx_2' } },
          ],
          hint: 'Шинэ объект буцаа — бусад код зөвхөн хуучин хэлбэрийг мэднэ.',
          solution: "function adaptPayment(res) {\n  return { ok: res.status === 'SUCCEEDED', amount: res.amount_cents / 100, id: res.transaction.ref }\n}",
        },
      ],
    },
  ],
}
