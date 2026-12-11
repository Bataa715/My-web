// Нэгж 10 — Software stack ба Модуль 2-ын шалгалт
// diagramMap: u10l2 → stack-layers (section 0-ийн дараа)

const q = (text, options, a) => ({ q: text, options, a })

export default {
  id: 'u10',
  town: 'Стекийн цамхаг',
  title: 'Software stack ба Модуль 2-ын шалгалт',
  blurb: 'Frontend, backend, өгөгдлийн сан, дэд бүтэц; түгээмэл стекүүд; өгөгдлийн сан сонгох; стек сонгох шалгуур.',
  hue: 280,
  icon: '🗼',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u10l1',
      kind: 'lesson',
      icon: '🥞',
      title: 'Стекийн бүрэлдэхүүн',
      subtitle: 'Frontend, backend, өгөгдлийн сан, дэд бүтэц; SQL vs NoSQL',
      teach: {
        lead: '**Software stack** гэдэг нь апп-ыг ажиллуулахад хамт хэрэглэгддэг технологиудын багц. Full stack хөгжүүлэгч бүх давхаргыг ойлгож, хооронд нь холбож чаддаг.',
        sections: [
          {
            h: 'Давхаргууд',
            table: {
              head: ['Давхарга', 'Үүрэг', 'Технологи'],
              rows: [
                ['**Frontend**', 'Хэрэглэгчийн харах, харьцах хэсэг', 'HTML, CSS, JS; React, Vue, Svelte'],
                ['**Backend**', 'Бизнесийн логик, auth, API', 'Node (Express, Nest), Python (Flask, Django), Go, Java (Spring)'],
                ['**Өгөгдлийн сан**', 'Өгөгдлийг найдвартай хадгалах', 'PostgreSQL, MySQL, MongoDB, Redis'],
                ['**Дэд бүтэц**', 'Ажиллуулах, байршуулах, ажиглах', 'Linux, Docker, Nginx, cloud, CI/CD'],
              ],
            },
          },
          {
            h: 'SQL ба NoSQL',
            table: {
              head: ['', 'Relational (SQL)', 'Document (NoSQL)', 'Key-value'],
              rows: [
                ['Жишээ', 'PostgreSQL, MySQL', 'MongoDB, Firestore', 'Redis'],
                ['Бүтэц', 'Хүснэгт, тогтсон schema, JOIN', 'JSON баримт, уян schema', 'Түлхүүр → утга'],
                ['Давуу', 'Нарийн холбоо, транзакц (ACID)', 'Уян, хэвтээ масштаблахад хялбар', 'Маш хурдан, кэш, session'],
                ['Тохиромжтой', 'Захиалга, санхүү, ихэнх апп', 'Каталог, контент, бүтэц нь олон янз өгөгдөл', 'Кэш, rate limit, queue'],
              ],
            },
            note: 'Эргэлзвэл **PostgreSQL**-ээр эхэл — ихэнх апп-д хангалттай, JSON багана ч дэмждэг.',
          },
          {
            h: 'Хүсэлтийн аялал',
            numbered: [
              'Хэрэглэгч React апп дээр «Захиалах» дарна → `fetch("/api/orders", { method: "POST" })`.',
              'Backend хүсэлтийг шалгаж (auth, validation), бизнесийн дүрмийг хэрэгжүүлнэ.',
              'PostgreSQL-д транзакцаар бичнэ; Redis-ийн кэшийг шинэчилнэ.',
              'JSON хариу → frontend төлөвөө шинэчилж дэлгэцийг зурна.',
            ],
          },
        ],
        terms: [
          ['Stack', 'Хамт хэрэглэгддэг технологиудын багц.'],
          ['ACID', 'Транзакцын атомлаг, нийцтэй, тусгаарлагдсан, удаан хадгалагдах шинж.'],
          ['Schema', 'Өгөгдлийн бүтцийн тодорхойлолт.'],
          ['Cache', 'Хурдан хандахын тулд түр хадгалсан хуулбар.'],
        ],
        recap: ['Frontend → backend → DB, бүгд дэд бүтэц дээр.', 'SQL: холбоо + транзакц; document: уян; key-value: хурд.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Технологийг давхаргатай нь холбо',
          pairs: [
            ['React', 'Frontend'],
            ['Flask', 'Backend'],
            ['PostgreSQL', 'Өгөгдлийн сан'],
            ['Docker', 'Дэд бүтэц'],
          ],
        },
        {
          t: 'choice',
          q: 'Банкны гүйлгээ — нэг данснаас хасаж нөгөөд нэмэх нь хоёулаа болох эсвэл аль нь ч болохгүй байх ёстой. Аль нь хамгийн тохиромжтой?',
          options: ['Relational DB-ийн транзакц', 'Redis', 'Файлд бичих', 'localStorage'],
          a: 0,
          why: 'ACID транзакц.',
        },
        {
          t: 'choice',
          q: 'Хэрэглэгч бүрийн минутад илгээх хүсэлтийн тоог хурдан тоолох (rate limit)?',
          options: ['Redis', 'PostgreSQL-ийн JOIN', 'CSV файл', 'Frontend state'],
          a: 0,
          why: 'Санах ойд, хугацаатай түлхүүр (TTL).',
        },
        {
          t: 'tf',
          q: 'Frontend дээр validation хийсэн бол backend дээр дахин шалгах шаардлагагүй.',
          a: false,
          why: 'API-г шууд дуудаж frontend-ийг тойрч болно.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u10l2',
      kind: 'lesson',
      icon: '🧭',
      title: 'Стек сонгох',
      subtitle: 'LAMP, MERN, Next.js + Postgres, Django; шалгуурууд',
      teach: {
        lead: '«Хамгийн шилдэг» стек гэж байхгүй — **баг, бүтээгдэхүүн, хугацаа**-д тохирох нь байдаг. Ихэнх тохиолдолд «уйтгартай», батлагдсан технологи ялдаг.',
        sections: [
          {
            h: 'Түгээмэл стекүүд',
            table: {
              head: ['Стек', 'Бүрэлдэхүүн', 'Онцлог'],
              rows: [
                ['**LAMP**', 'Linux, Apache, MySQL, PHP', 'Хуучин, маш өргөн (WordPress)'],
                ['**MERN**', 'MongoDB, Express, React, Node', 'Бүхэлдээ JavaScript'],
                ['**Next.js + PostgreSQL**', 'React framework (SSR, API route) + SQL', 'Орчин үеийн full stack, Vercel'],
                ['**Django / Flask + PostgreSQL**', 'Python backend + SQL', 'Өгөгдөл, ML-тэй ойр, admin бэлэн (Django)'],
                ['**JAMstack**', 'Статик frontend + API + CDN', 'Хурдан, хямд, контент сайт'],
              ],
            },
          },
          {
            h: 'Сонгох шалгуур',
            numbered: [
              '**Багийн мэдлэг** — сайн мэддэг технологи нь шинэ, «гоё»-оос хурдан.',
              '**Бүтээгдэхүүний шаардлага** — real-time (WebSocket), их өгөгдөл, SEO (SSR), мобайл.',
              '**Экосистем ба нийгэмлэг** — сан, баримт, хариулт, ажилд авах боломж.',
              '**Ажиллуулах зардал** — hosting, лиценз, арчилгаа.',
              '**Урт хугацааны дэмжлэг** — LTS, идэвхтэй хөгжүүлэлт.',
            ],
            note: '**Монолитоор эхэл.** Microservice, Kubernetes нь том баг, тодорхой хэрэгцээ гарсны дараа.',
          },
        ],
        terms: [
          ['LAMP / MERN', 'Түгээмэл стекүүдийн товчлол.'],
          ['SSR', 'Server-side rendering — HTML-ийг сервер дээр бэлдэх.'],
          ['LTS', 'Long-term support — урт хугацаанд дэмжигдэх хувилбар.'],
          ['Boring technology', 'Батлагдсан, сайн ойлгогдсон технологи.'],
        ],
        recap: ['Баг, шаардлага, экосистем, зардал, LTS.', 'Монолит + PostgreSQL — ихэнхэд хангалттай эхлэл.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Стекийг бүрэлдэхүүнтэй нь холбо',
          pairs: [
            ['MERN', 'MongoDB + Express + React + Node'],
            ['LAMP', 'Linux + Apache + MySQL + PHP'],
            ['JAMstack', 'Статик frontend + API + CDN'],
          ],
        },
        {
          t: 'choice',
          q: '3 хүний баг Python сайн мэддэг, админ самбартай дотоод систем 2 сард хийх ёстой. Хамгийн боломжит сонголт?',
          options: ['Django + PostgreSQL', 'Rust + микросервис + Kubernetes', 'Шинэ, туршаагүй framework', 'Go + Cassandra'],
          a: 0,
          why: 'Багийн мэдлэг + бэлэн admin.',
        },
        {
          t: 'tf',
          q: 'Шинэ стартап эхний өдрөөсөө microservice архитектураар эхлэх нь хамгийн зөв.',
          a: false,
          why: 'Нэмэлт нарийн төвөгтэй байдал; монолитоор эхэлж, хэрэгцээ гарахад хуваа.',
        },
        {
          t: 'multi',
          q: 'Стек сонгох чухал шалгуур?',
          options: ['Багийн мэдлэг', 'Экосистем', 'Ажиллуулах зардал', 'Twitter дээр хэр их ярьж байгаа'],
          a: [0, 1, 2],
          why: 'Хайп бол шалгуур биш.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u10c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Стекийн код',
      subtitle: 'package.json-оос стек таних, давхаргаар бүлэглэх',
      teach: {
        lead: 'GitHub, Vercel зэрэг нь төслийн файлуудыг уншаад framework-ийг **автоматаар** таньдаг.',
        sections: [
          {
            h: 'Объектын түлхүүр шалгах',
            code: { lang: 'js', src: "const pkg = { dependencies: { react: '^18.3.1', express: '^4.19.0' } }\nconst all = { ...pkg.dependencies, ...pkg.devDependencies }\nconsole.log('react' in all, 'vue' in all)" },
          },
        ],
        terms: [['in', 'Объектод түлхүүр байгаа эсэх.']],
        recap: ['spread-ээр нэгтгээд `in`-ээр шалга.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Стек таних',
          brief: '`detectStack(pkg)` — `dependencies` ба `devDependencies`-ийг (байхгүй байж болно) хамтад нь харж `{ frontend, backend, db }` буцаа. frontend: `next` → "Next.js", эсвэл `react` → "React", эсвэл `vue` → "Vue"; backend: `next` → "Next.js", эсвэл `express` → "Express", эсвэл `fastify` → "Fastify"; db: `pg` → "PostgreSQL", эсвэл `mongoose` → "MongoDB", эсвэл `mysql2` → "MySQL". Олдохгүй бол `null`. Эрэмбээр нь эхний таарсныг ав.',
          fn: 'detectStack',
          starter: 'function detectStack(pkg) {\n  \n}\n',
          cases: [
            { args: [{ dependencies: { react: '^18', express: '^4', mongoose: '^8' } }], expect: { frontend: 'React', backend: 'Express', db: 'MongoDB' } },
            { args: [{ dependencies: { next: '15', react: '19', pg: '8' } }], expect: { frontend: 'Next.js', backend: 'Next.js', db: 'PostgreSQL' } },
            { args: [{ devDependencies: { vue: '3' } }], expect: { frontend: 'Vue', backend: null, db: null } },
          ],
          hint: '`const pick = (list) => { for (const [k, v] of list) if (k in all) return v; return null }`',
          solution:
            "function detectStack(pkg) {\n  const all = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) }\n  const pick = (list) => {\n    for (const [k, v] of list) if (k in all) return v\n    return null\n  }\n  return {\n    frontend: pick([['next', 'Next.js'], ['react', 'React'], ['vue', 'Vue']]),\n    backend: pick([['next', 'Next.js'], ['express', 'Express'], ['fastify', 'Fastify']]),\n    db: pick([['pg', 'PostgreSQL'], ['mongoose', 'MongoDB'], ['mysql2', 'MySQL']]),\n  }\n}",
        },
        {
          t: 'code',
          q: 'Давхаргаар бүлэглэх',
          brief: '`groupByLayer(files)` — файлын замуудыг `{ frontend: [], backend: [], db: [] }` болго: `src/components/` эсвэл `.css` → frontend; `src/api/` эсвэл `server/` → backend; `.sql` эсвэл `migrations/` → db. Аль нь ч биш бол алгас.',
          fn: 'groupByLayer',
          starter: 'function groupByLayer(files) {\n  \n}\n',
          cases: [
            {
              args: [['src/components/Cart.jsx', 'src/api/orders.js', 'migrations/001_init.sql', 'styles/main.css', 'README.md', 'server/index.js']],
              expect: { frontend: ['src/components/Cart.jsx', 'styles/main.css'], backend: ['src/api/orders.js', 'server/index.js'], db: ['migrations/001_init.sql'] },
            },
          ],
          hint: 'Эхлээд db (.sql), дараа нь backend, frontend гэж шалгаж болно.',
          solution:
            "function groupByLayer(files) {\n  const out = { frontend: [], backend: [], db: [] }\n  for (const f of files) {\n    if (f.endsWith('.sql') || f.includes('migrations/')) out.db.push(f)\n    else if (f.includes('src/api/') || f.startsWith('server/')) out.backend.push(f)\n    else if (f.includes('src/components/') || f.endsWith('.css')) out.frontend.push(f)\n  }\n  return out\n}",
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u10b1',
      kind: 'boss',
      icon: '🗼',
      title: 'Модуль 2 — Эцсийн шалгалт',
      subtitle: 'Вэб, cloud, аюулгүй байдал, баг, Git, build, стек',
      teach: {
        lead: 'Модуль 2-ын бүх сэдвийг шалгана.',
        sections: [
          {
            h: 'Дүгнэлт',
            list: [
              'HTTP: method, статус, cookie, stateless; DNS, TLS.',
              'Cloud: IaaS/PaaS/SaaS/serverless; scale out; shared responsibility.',
              'OWASP: injection, XSS, CSRF, IDOR.',
              'Баг: squad, review, pair.',
              'Git: гурван бүс, branch, merge/rebase, revert; npm, build pipeline.',
              'Стек: давхарга, SQL vs NoSQL, сонгох шалгуур.',
            ],
          },
        ],
        terms: [],
        recap: ['Модуль 2 = вэб ба хэрэгсэл.'],
      },
      exercises: [
        { t: 'choice', q: 'Хуваалцсан branch дээрх алдаатай commit-ийг буцаах?', options: ['git revert', 'git reset --hard + force push', 'Файлыг устгах', 'git stash'], a: 0, why: 'Түүхийг дахин бичихгүй.' },
        { t: 'choice', q: 'Production-д хэрэггүй, зөвхөн тестэд хэрэгтэй багц?', options: ['devDependencies', 'dependencies', 'peerDependencies', 'scripts'], a: 0, why: 'dev.' },
        { t: 'match', q: 'Холбо', pairs: [['Redis', 'Кэш / session'], ['PostgreSQL', 'Транзакцтай relational'], ['CDN', 'Статик файл ойроос'], ['Load balancer', 'Ачаалал хуваах']] },
        { t: 'tf', q: 'HTTP протокол өмнөх хүсэлтүүдийг өөрөө санадаг.', a: false, why: 'Stateless — cookie/token.' },
        { t: 'order', q: 'Git урсгал', items: ['git switch -c feat/a', 'git add .', 'git commit -m "…"', 'git push -u origin feat/a'], why: 'Branch → stage → commit → push.' },
        {
          t: 'speed',
          q: 'Модуль 2 спид',
          seconds: 60,
          target: 8,
          questions: [
            q('Домэйн → IP?', ['DNS', 'TLS', 'CDN', 'SQL'], 0),
            q('Нэвтрээгүй статус?', ['401', '404', '500', '201'], 0),
            q('Хэрэглэгчийн оролтыг SQL-д залгах?', ['Injection', 'XSS', 'CSRF', 'CORS'], 0),
            q('Git-ийн дараагийн commit-д орох бүс?', ['Staging', 'Remote', 'Stash', 'HEAD'], 0),
            q('Git push-ийн дараа нээх?', ['Pull request', 'Merge conflict', 'Rebase', 'Tag'], 0),
            q('Хөтчөөр нээгээд ашигладаг имэйл?', ['SaaS', 'IaaS', 'PaaS', 'FaaS'], 0),
            q('Олон машин нэмж масштаблах?', ['Horizontal', 'Vertical', 'Diagonal', 'Static'], 0),
            q('React аль давхарга?', ['Frontend', 'Backend', 'DB', 'Infra'], 0),
            q('ACID транзакц?', ['PostgreSQL', 'Redis кэш', 'localStorage', 'CSV'], 0),
            q('Lock файлаас яг таг суулгах?', ['npm ci', 'npm update', 'npm audit', 'npm init'], 0),
          ],
          why: 'Модуль 2-ын суурь.',
        },
      ],
    },
  ],
}
