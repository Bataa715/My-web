// Нэгж 20 — Capstone төсөл ба курсийн эцсийн шалгалт

const q = (text, options, a) => ({ q: text, options, a })

export default {
  id: 'u20',
  town: 'Эцсийн даваа',
  title: 'Capstone ба эцсийн шалгалт',
  blurb: 'Бүх мэдлэгээ нэгтгэж full stack төслийг төлөвлөх, бүтээх, гаргах; дараа нь курсийн эцсийн шалгалт.',
  hue: 350,
  icon: '🏔️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u20l1',
      kind: 'lesson',
      icon: '🏁',
      title: 'Capstone: төслийг эхнээс нь дуустал',
      subtitle: 'Санаа → MVP → schema ба API → бүтээх → тест → deploy → давталт',
      teach: {
        lead: 'Энэ курсийн бүх сэдэв нэг төсөлд нийлдэг. Доорх төлөвлөгөөгөөр **өөрийн** full stack төслийг хийж, портфолиодоо нэм.',
        sections: [
          {
            h: '1. Асуудал ба MVP',
            list: [
              'Бодит хэрэглэгчтэй асуудал сонго (жишээ: клубын арга хэмжээний бүртгэл, жижиг дэлгүүрийн захиалга, сургалтын ирц).',
              '3–5 **user story** + хүлээн авах шалгуур; **MoSCoW** — Must-ийг л MVP-д.',
              'Хүрээг бичгээр: «Энэ удаа хийхгүй» жагсаалт.',
            ],
          },
          {
            h: '2. Зохиомж',
            code: {
              lang: 'text',
              run: false,
              src: `Хүснэгт:  users(id, email UNIQUE, password_hash, created_at)
          events(id, title, starts_at, capacity, owner_id → users)
          registrations(user_id → users, event_id → events, PRIMARY KEY(user_id, event_id))

API:      POST   /api/auth/signup | /login
          GET    /api/events?from=…           (pagination)
          POST   /api/events                  (owner)
          POST   /api/events/:id/register     (capacity шалгах — транзакц)
          DELETE /api/events/:id/register`,
            },
            p: ['Стек: мэддэгээ — жишээ нь Next.js + PostgreSQL эсвэл Flask + SQLite → PostgreSQL. Modular monolith.'],
          },
          {
            h: '3. Бүтээх дараалал',
            numbered: [
              'Repo, README, `.gitignore`, `.env.example`, lint/format, CI (lint + test).',
              '**Хамгийн нимгэн босоо зүсэлт** — нэг story-г UI → API → DB хүртэл ажиллуулаад deploy хий.',
              'Story бүрийг тусдаа branch, жижиг PR-аар; бизнесийн дүрэмд unit тест, API-д integration тест.',
              'Аюулгүй байдал: hash, parameterized query, эрхийн шалгалт, rate limit, validation.',
              'Хүртээмж ба мобайл: semantic HTML, гараар, responsive.',
              'Ажиглалт: бүтэцтэй лог, алдааны мэдэгдэл.',
            ],
          },
          {
            h: '4. Гаргах ба давтах',
            list: [
              '5 хүнд туршуулж ажигла — хаана гацаж байна?',
              'Санал → backlog → дараагийн давталт.',
              'README-д: асуудал, live холбоос, архитектур, сонирхолтой шийдэл, дараагийн алхам.',
            ],
            note: 'Төгс биш, **дууссан** төсөл нь хагас хийгдсэн «төгс» төслөөс үнэтэй.',
          },
        ],
        terms: [
          ['Capstone', 'Бүх мэдлэгийг нэгтгэсэн төгсгөлийн төсөл.'],
          ['Vertical slice', 'Нэг боломжийг бүх давхаргаар нимгэнээр хэрэгжүүлэх.'],
          ['MVP', 'Таамаглал шалгах хамгийн жижиг бүтээгдэхүүн.'],
        ],
        recap: ['Асуудал → story → MVP.', 'Schema + API → нимгэн босоо зүсэлт → deploy.', 'Тест, аюулгүй байдал, a11y, лог → хэрэглэгчийн санал → давталт.'],
      },
      exercises: [
        {
          t: 'order',
          q: 'Capstone-ийн алхмуудыг эрэмбэл',
          items: ['Асуудал ба user story', 'MVP-ийн хүрээ (MoSCoW)', 'Schema ба API зохиох', 'Нимгэн босоо зүсэлтийг deploy хийх', 'Story бүрийг PR + тесттэй нэмэх', 'Хэрэглэгчээр туршуулж давтах'],
          why: 'Эрт deploy, жижиг алхам, санал.',
        },
        {
          t: 'choice',
          q: 'Арга хэмжээнд 50 суудал. Хоёр хүн сүүлийн суудлыг зэрэг бүртгүүлэхээс яаж хамгаалах вэ?',
          options: ['DB транзакц дотор capacity шалгаж бүртгэх (эсвэл түгжээ/constraint)', 'Frontend дээр товчийг идэвхгүй болгох', 'Хүсэлтийн хооронд 1 секунд хүлээх', 'Excel-д гараар хөтлөх'],
          a: 0,
          why: 'Race condition-ийг өгөгдлийн сангийн түвшинд.',
        },
        {
          t: 'tf',
          q: 'Бүх боломжийг бүрэн дуусгасны дараа л анх deploy хийх нь эрсдэл багатай.',
          a: false,
          why: 'Эрт deploy хийвэл орчны асуудлууд эрт илэрнэ.',
        },
        {
          t: 'multi',
          q: 'Capstone-ийн repo-д юу байх ёстой вэ?',
          options: ['README + live холбоос', 'CI (lint + test)', '`.env.example`', 'Жинхэнэ `.env` нууц утгатай'],
          a: [0, 1, 2],
          why: 'Нууцыг хэзээ ч commit хийхгүй.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u20b1',
      kind: 'boss',
      icon: '🌑',
      title: 'Курсийн эцсийн шалгалт',
      subtitle: 'Бүх 5 модулийн гол ойлголтууд',
      teach: {
        lead: 'Процесс, вэб ба хэрэгсэл, программчлалын суурь, архитектур, мэргэжлийн практик — бүгдийг шалгана.',
        sections: [
          {
            h: 'Давтах',
            list: [
              'SDLC, тест, шаардлага, аргачлал, SemVer.',
              'HTTP, cloud, OWASP, Git, build, стек.',
              'Хэл, логик, алгоритм, өгөгдлийн бүтэц, Big-O.',
              'SOLID, pattern, REST, архитектур, CI/CD, production.',
              'Debugging, refactor, карьер, ёс зүй, a11y.',
            ],
          },
        ],
        terms: [],
        recap: ['Бүх курс.'],
      },
      exercises: [
        { t: 'choice', q: 'Алдааг засах хамгийн хямд шат?', options: ['Шаардлага', 'Production', 'Тест', 'Арчилгаа'], a: 0, why: 'Эрт олбол хямд.' },
        { t: 'choice', q: '`"SELECT … WHERE id = " + id` асуудал?', options: ['SQL injection', 'XSS', 'CSRF', 'Memory leak'], a: 0, why: 'Parameterized query.' },
        { t: 'predict', q: 'Юу хэвлэх вэ?', code: "const m = new Map([['a', 1]])\nm.set('a', 2).set('b', 3)\nconsole.log(m.size, m.get('a'))", options: ['2 2', '3 2', '2 1', '3 1'], a: 0, why: 'Ижил түлхүүрийг дарж бичнэ.' },
        { t: 'match', q: 'Холбо', pairs: [['V-model', 'Шат бүр өөрийн тесттэй'], ['Strategy', 'Алгоритмыг солих'], ['Canary', 'Хэсэг хэрэглэгчдэд эхлээд'], ['Characterization тест', 'Одоогийн зан төлөвийг бэхлэх']] },
        { t: 'tf', q: 'Microservice бол ямар ч төслийн эхлэлд хамгийн тохиромжтой.', a: false, why: 'Modular monolith-оор эхэл.' },
        { t: 'order', q: 'Хүсэлтийн зам', items: ['DNS', 'TLS handshake', 'Load balancer', 'App', 'DB'], why: 'Гаднаас дотогш.' },
        {
          t: 'bughunt',
          q: 'Алдаатай мөр',
          lines: ['async function getOrder(req, res) {', '  const order = await repo.find(req.params.id)', '  if (!order) return res.status(404).end()', "  if (order.userId !== req.user.id) return res.status(403).end()", '  res.status(201).json(order)', '}'],
          bug: 4,
          why: 'GET амжилттай бол 200; 201 нь шинээр үүсгэсэн үед.',
        },
        {
          t: 'speed',
          q: 'Эцсийн спид',
          seconds: 90,
          target: 10,
          questions: [
            q('Breaking change → ?', ['MAJOR', 'MINOR', 'PATCH', 'BUILD'], 0),
            q('Backlog эрэмбэлэгч?', ['Product Owner', 'Scrum Master', 'QA', 'CTO'], 0),
            q('Хамгийн олон тест?', ['Unit', 'E2E', 'Manual', 'Load'], 0),
            q('HTTP төлөвгүй тул?', ['Cookie/token', 'TCP', 'DNS', 'CDN'], 0),
            q('Push хийсэн commit буцаах?', ['git revert', 'git reset --hard', 'git rm', 'git clean'], 0),
            q('O(1) хайлт?', ['Map', 'Array.find', 'Sort', 'Nested loop'], 0),
            q('LIFO?', ['Stack', 'Queue', 'Heap', 'Graph'], 0),
            q('Хамаарлыг гаднаас өгөх?', ['DI', 'GC', 'JIT', 'ORM'], 0),
            q('Удаан ажлыг ард нь?', ['Queue', 'CDN', 'DNS', 'Proxy'], 0),
            q('Incident-ийн дараа?', ['Blameless postmortem', 'Буруутан', 'Мартах', 'Шинэ feature'], 0),
            q('Хэрэглэгчийн оролтыг харуулах?', ['textContent', 'innerHTML', 'eval', 'document.write'], 0),
            q('Нууц хаана?', ['Env', 'Git', 'README', 'Client код'], 0),
          ],
          why: 'Курсийн гол ойлголтууд.',
        },
      ],
    },
  ],
}
