// Нэгж 15 — Компонент, API ба архитектурын хэв маяг
// diagramMap: u15l2 → architecture (section 0-ийн дараа)

export default {
  id: 'u15',
  town: 'Хэв маягийн гудамж',
  title: 'API ба архитектурын хэв маяг',
  blurb: 'Модуль ба компонент, REST API зохиох, гэрээ ба хувилбар; давхаргат, MVC, монолит, microservice, event-driven архитектур.',
  hue: 185,
  icon: '🏙️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u15l1',
      kind: 'lesson',
      icon: '🔌',
      title: 'Компонент ба API зохиох',
      subtitle: 'Модуль, interface, REST дизайн, статус, pagination, алдааны формат',
      teach: {
        lead: '**Компонент** бол тодорхой үүрэгтэй, **interface**-ээрээ л бусадтай харьцдаг хэсэг. Сервис хоорондын interface нь ихэвчлэн **API**.',
        sections: [
          {
            h: 'REST дизайн',
            table: {
              head: ['Үйлдэл', 'Method + зам', 'Амжилттай хариу'],
              rows: [
                ['Жагсаалт', '`GET /orders?status=paid&page=2`', '200 + массив'],
                ['Нэгийг авах', '`GET /orders/42`', '200 / 404'],
                ['Үүсгэх', '`POST /orders`', '201 + `Location: /orders/43`'],
                ['Хэсэгчлэн засах', '`PATCH /orders/42`', '200'],
                ['Устгах', '`DELETE /orders/42`', '204'],
                ['Үүрлэсэн', '`GET /users/7/orders`', '200'],
              ],
            },
            list: [
              'Нөөцийг **нэр үгээр**, олон тоогоор (`/orders`), үйлдлийг **method**-оор. `/getOrders`, `/deleteOrder?id=` биш.',
              'Том жагсаалтад **pagination** (`?limit=20&cursor=…`), шүүлт, эрэмбэ query-ээр.',
            ],
          },
          {
            h: 'Алдааны нийтлэг формат',
            code: {
              lang: 'text',
              run: false,
              src: `HTTP/1.1 422 Unprocessable Entity
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Захиалгын мэдээлэл буруу",
    "fields": { "qty": "1-ээс их байх ёстой" }
  }
}`,
            },
            p: ['Бүх endpoint **ижил** хэлбэрээр алдаа буцаавал frontend нэг газар зохицуулна.'],
          },
          {
            h: 'Гэрээ (contract)',
            list: [
              'API-г **OpenAPI** (Swagger)-аар тодорхойлж, баримт, client код, тестийг автоматаар үүсгэ.',
              'Оролтыг хил дээр нь **шалга** (zod, pydantic) — дотор нь итгэлтэй өгөгдөл.',
              'Өөрчлөлт хийхдээ backward compatibility-г хадгал (Нэгж 6).',
              'Өөр нэг сонголт: **GraphQL** — client яг хэрэгтэй талбаруудаа асууна; **gRPC** — сервис хооронд хурдан, хатуу төрөлтэй.',
            ],
          },
        ],
        terms: [
          ['Interface', 'Компонентын гаднаас харагдах гэрээ.'],
          ['REST', 'Нөөц + HTTP method-д суурилсан API хэв маяг.'],
          ['Pagination', 'Том жагсаалтыг хуудаслах.'],
          ['OpenAPI', 'REST API-г тодорхойлох стандарт формат.'],
          ['Validation', 'Оролтын зөв эсэхийг шалгах.'],
        ],
        recap: ['Нэр үг + method; зөв статус.', 'Нэг хэлбэрийн алдаа; pagination.', 'Гэрээ (OpenAPI) + хил дээр validation.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Үйлдлийг REST endpoint-тэй нь холбо',
          pairs: [
            ['Шинэ бүтээгдэхүүн нэмэх', 'POST /products'],
            ['Бүтээгдэхүүний үнийг өөрчлөх', 'PATCH /products/9'],
            ['Хэрэглэгчийн сэтгэгдлүүд', 'GET /users/3/comments'],
            ['Бүтээгдэхүүн устгах', 'DELETE /products/9'],
          ],
        },
        {
          t: 'choice',
          q: 'Аль endpoint REST-ийн зарчимд хамгийн нийцтэй вэ?',
          options: ['`GET /orders?status=paid`', '`POST /getPaidOrders`', '`GET /orders/delete/5`', '`POST /orderList?action=paid`'],
          a: 0,
          why: 'Нөөц + шүүлтийг query-ээр.',
        },
        {
          t: 'choice',
          q: 'Амжилттай устгасан, буцаах агуулгагүй үед?',
          options: ['204 No Content', '200 + "OK" мөр', '201 Created', '404'],
          a: 0,
          why: '204 — амжилттай, body-гүй.',
        },
        {
          t: 'tf',
          q: 'Endpoint бүр өөр өөр хэлбэрээр алдаа буцаах нь уян хатан тул сайн.',
          a: false,
          why: 'Нийтлэг формат — нэг газар зохицуулна.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u15l2',
      kind: 'lesson',
      icon: '🏗️',
      title: 'Архитектурын хэв маягууд',
      subtitle: 'Layered, MVC, монолит, modular monolith, microservice, event-driven',
      teach: {
        lead: 'Архитектур бол **өөрчлөхөд үнэтэй** шийдвэрүүд: систем ямар хэсгүүдэд хуваагдах, тэд хэрхэн харилцах.',
        sections: [
          {
            h: 'Давхаргат (layered) ба MVC',
            code: {
              lang: 'text',
              run: false,
              src: `Presentation   — route / controller, HTML/JSON     (HTTP-ийг мэднэ)
Business       — service: дүрэм, тооцоо            (HTTP, SQL-ийг мэдэхгүй)
Data access    — repository: SQL, ORM              (дүрмийг мэдэхгүй)
Database`,
            },
            p: ['Давхарга бүр зөвхөн **доод** давхаргаа дуудна. **MVC** — Model (өгөгдөл, дүрэм), View (харагдах), Controller (оролтыг хүлээж Model, View-г зохицуулна): Rails, Django, Laravel.'],
          },
          {
            h: 'Монолит ба microservice',
            table: {
              head: ['', 'Монолит / modular monolith', 'Microservices'],
              rows: [
                ['Байршуулалт', 'Нэг апп', 'Сервис бүр тусдаа'],
                ['Харилцаа', 'Функц дуудлага (хурдан, найдвартай)', 'Сүлжээ (HTTP, queue) — удаашрал, алдаа'],
                ['Өгөгдөл', 'Нэг DB, транзакц хялбар', 'Сервис бүр өөрийн DB, нийцлийг хадгалах хэцүү'],
                ['Масштаб', 'Бүгдийг хамт', 'Хэсэг бүрийг тусад нь'],
                ['Тохиромжтой', 'Жижиг/дунд баг, ихэнх бүтээгдэхүүн', 'Олон бие даасан баг, өөр өөр ачаалал'],
              ],
            },
            note: '**Modular monolith** — нэг апп, гэхдээ дотроо хатуу хил хязгаартай модулиуд. Хожим хэрэгтэй бол модулийг сервис болгон салгахад хялбар.',
          },
          {
            h: 'Event-driven',
            list: [
              'Сервис «**OrderPaid**» гэсэн **үйл явдал** нийтэлнэ (Kafka, RabbitMQ, SQS); сонирхсон сервисүүд захиална.',
              'Давуу: сул холбоос, нэг сервис унасан ч бусад нь ажиллана, ачааллыг тэгшилнэ.',
              'Сул: урсгалыг дагахад хэцүү, **eventual consistency**, давхар мессежийг даах (**idempotent** consumer).',
            ],
          },
        ],
        terms: [
          ['Layered architecture', 'Presentation → business → data давхаргууд.'],
          ['MVC', 'Model–View–Controller.'],
          ['Monolith', 'Нэг байршуулалттай апп.'],
          ['Microservice', 'Бие даан байршдаг жижиг сервис.'],
          ['Event-driven', 'Үйл явдал нийтэлж/захиалж харилцах.'],
          ['Eventual consistency', 'Өгөгдөл хэсэг хугацааны дараа нийцтэй болох.'],
        ],
        recap: ['Давхарга бүр доошоо л хамаарна.', 'Монолит (modular)-оор эхэл; microservice — баг/ачааллын шалтгаантай.', 'Event-driven: сул холбоос, гэхдээ eventual consistency.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Кодыг давхаргатай нь холбо',
          pairs: [
            ['`router.post("/orders", …)`', 'Presentation'],
            ['«Нөөцгүй бол захиалга үүсгэхгүй» дүрэм', 'Business'],
            ['`SELECT * FROM orders WHERE id = $1`', 'Data access'],
          ],
        },
        {
          t: 'choice',
          q: '4 хүний стартап. Аль архитектураар эхлэх нь зөв бэ?',
          options: ['Modular monolith', '30 microservice', 'Сервис бүр өөр хэлээр', 'Event-driven бүх зүйл'],
          a: 0,
          why: 'Энгийн, хурдан; хэрэгцээ гарвал салгана.',
        },
        {
          t: 'tf',
          q: 'Microservice-д сервисүүд нэг өгөгдлийн сангийн хүснэгтүүдийг шууд хуваалцах нь зөв практик.',
          a: false,
          why: 'Сервис бүр өөрийн өгөгдлийг эзэмшиж, API/event-ээр харилцана.',
        },
        {
          t: 'choice',
          q: 'Event consumer нэг мессежийг хоёр удаа хүлээн авч болзошгүй. Юу хийх вэ?',
          options: ['Consumer-ийг idempotent болгох (event id-гаар давхардлыг шалгах)', 'Үл тоох', 'Queue хэрэглэхгүй байх', 'Мессеж бүрийг 2 дахин боловсруулах'],
          a: 0,
          why: 'At-least-once хүргэлт түгээмэл.',
        },
        {
          t: 'bughunt',
          q: 'Давхаргын зарчмыг зөрчсөн мөрийг ол (business давхарга)',
          lines: ['// services/order.js', 'export async function placeOrder(repo, input) {', "  if (input.qty < 1) throw new Error('qty')", '  const order = await repo.create(input)', '  return res.status(201).json(order)', '}'],
          bug: 4,
          why: 'Business давхарга HTTP (`res`)-ийг мэдэх ёсгүй — order-оо буцаагаад controller статусыг шийднэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u15c1',
      kind: 'code',
      icon: '⌨️',
      title: 'API ба архитектурын код',
      subtitle: 'Validation, pagination, idempotent consumer, pub/sub',
      teach: {
        lead: 'Сервисийн хил дээр болон event-ийн урсгалд хэрэгтэй логикууд.',
        sections: [
          {
            h: 'Оролт шалгах',
            code: { lang: 'js', src: "const errors = {}\nconst input = { name: '', qty: 0 }\nif (!input.name) errors.name = 'required'\nif (!(input.qty >= 1)) errors.qty = 'min 1'\nconsole.log(errors)" },
          },
        ],
        terms: [['Cursor pagination', 'Сүүлийн элементийн id-аас үргэлжлүүлэх хуудаслалт.']],
        recap: ['Хил дээр шалга, нийтлэг алдааны хэлбэр.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Захиалгын validation',
          brief: '`validateOrder(input)` — алдаануудыг `{ field: message }` объектоор буцаа (алдаагүй бол `{}`): `productId` эерэг бүхэл тоо биш бол `"invalid"`; `qty` 1–99 хоорондох бүхэл биш бол `"range"`; `email` нь `@`-гүй эсвэл байхгүй бол `"invalid"`.',
          fn: 'validateOrder',
          starter: 'function validateOrder(input) {\n  \n}\n',
          cases: [
            { args: [{ productId: 7, qty: 2, email: 'a@b.mn' }], expect: {} },
            { args: [{ productId: -1, qty: 120, email: 'ab.mn' }], expect: { productId: 'invalid', qty: 'range', email: 'invalid' } },
            { args: [{ productId: 3, qty: 1.5 }], expect: { qty: 'range', email: 'invalid' } },
          ],
          hint: '`Number.isInteger(x) && x > 0`; `typeof email === "string" && email.includes("@")`.',
          solution:
            "function validateOrder(input) {\n  const e = {}\n  if (!(Number.isInteger(input.productId) && input.productId > 0)) e.productId = 'invalid'\n  if (!(Number.isInteger(input.qty) && input.qty >= 1 && input.qty <= 99)) e.qty = 'range'\n  if (!(typeof input.email === 'string' && input.email.includes('@'))) e.email = 'invalid'\n  return e\n}",
        },
        {
          t: 'code',
          q: 'Cursor pagination',
          brief: '`paginate(items, limit, cursor)` — `items` нь `id`-аар өсөхөөр эрэмбэлэгдсэн. `cursor` (сүүлд харсан id, эсвэл `null`)-оос **хойшхи** `limit` элементийг ав. `{ data, nextCursor }` буцаа; дараагийн хуудас байхгүй бол `nextCursor: null`.',
          fn: 'paginate',
          starter: 'function paginate(items, limit, cursor) {\n  \n}\n',
          cases: [
            { args: [[{ id: 1 }, { id: 2 }, { id: 3 }, { id: 5 }], 2, null], expect: { data: [{ id: 1 }, { id: 2 }], nextCursor: 2 } },
            { args: [[{ id: 1 }, { id: 2 }, { id: 3 }, { id: 5 }], 2, 2], expect: { data: [{ id: 3 }, { id: 5 }], nextCursor: null } },
            { args: [[{ id: 1 }], 5, null], expect: { data: [{ id: 1 }], nextCursor: null } },
          ],
          hint: '`filter(i => cursor === null || i.id > cursor)` → slice; илүү үлдсэн эсэхийг шалга.',
          solution:
            'function paginate(items, limit, cursor) {\n  const rest = items.filter(i => cursor === null || i.id > cursor)\n  const data = rest.slice(0, limit)\n  const nextCursor = rest.length > limit ? data[data.length - 1].id : null\n  return { data, nextCursor }\n}',
        },
        {
          t: 'code',
          q: 'Idempotent consumer',
          brief: '`consume(events)` — `{ id, type, amount }` event-үүд (ижил `id` давтагдаж болно). `type === "credit"` бол дансанд нэм, `"debit"` бол хас. Нэг `id`-г **нэг л удаа** тооцож эцсийн үлдэгдлийг (0-ээс эхэлнэ) буцаа.',
          fn: 'consume',
          starter: 'function consume(events) {\n  \n}\n',
          cases: [
            { args: [[{ id: 'e1', type: 'credit', amount: 100 }, { id: 'e2', type: 'debit', amount: 30 }, { id: 'e1', type: 'credit', amount: 100 }]], expect: 70 },
            { args: [[]], expect: 0 },
          ],
          hint: 'Боловсруулсан id-уудыг `Set`-д.',
          solution:
            "function consume(events) {\n  const seen = new Set()\n  let balance = 0\n  for (const e of events) {\n    if (seen.has(e.id)) continue\n    seen.add(e.id)\n    balance += e.type === 'credit' ? e.amount : -e.amount\n  }\n  return balance\n}",
        },
        {
          t: 'code',
          q: 'Topic pub/sub',
          brief: '`route(subscriptions, events)` — `subscriptions`: `{ service: ["order.*", "user.created"] }`. `*` нь цэгийн дараах **нэг** сегментийг орлоно. Event бүрийн (`"order.paid"` гэх мэт) хувьд түүнийг хүлээн авах сервисүүдийн нэрийг (subscriptions-ийн дарааллаар) `{ event: [services] }` болго.',
          fn: 'route',
          starter: 'function route(subscriptions, events) {\n  \n}\n',
          cases: [
            {
              args: [{ mail: ['order.*', 'user.created'], stock: ['order.paid'], audit: ['*.*'] }, ['order.paid', 'user.created', 'user.deleted']],
              expect: { 'order.paid': ['mail', 'stock', 'audit'], 'user.created': ['mail', 'audit'], 'user.deleted': ['audit'] },
            },
          ],
          hint: 'Хоёуланг `split(".")`; урт тэнцүү, сегмент бүр `*` эсвэл тэнцүү.',
          solution:
            "function route(subscriptions, events) {\n  const match = (pat, ev) => {\n    const a = pat.split('.'), b = ev.split('.')\n    return a.length === b.length && a.every((s, i) => s === '*' || s === b[i])\n  }\n  const out = {}\n  for (const ev of events) {\n    out[ev] = Object.keys(subscriptions).filter(svc => subscriptions[svc].some(p => match(p, ev)))\n  }\n  return out\n}",
        },
      ],
    },
  ],
}
