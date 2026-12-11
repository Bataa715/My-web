// Нэгж 16 — Орчин, CI/CD, production ба Модуль 4-ийн шалгалт
// diagramMap: u16l1 → pipeline (mode env), section 0-ийн дараа

const q = (text, options, a) => ({ q: text, options, a })

export default {
  id: 'u16',
  town: 'Байршуулалтын бааз',
  title: 'Орчин, CI/CD ба production',
  blurb: 'Dev/test/staging/prod орчин, тохиргоо ба нууц, Docker, CI/CD; production-ийн бүрэлдэхүүн: reverse proxy, load balancer, кэш, queue, лог, monitoring, incident.',
  hue: 5,
  icon: '🚀',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u16l1',
      kind: 'lesson',
      icon: '🧪',
      title: 'Орчин ба CI/CD',
      subtitle: 'Dev, test, staging, prod; env тохиргоо; Docker; pipeline',
      teach: {
        lead: 'Код таны компьютерээс хэрэглэгчид хүрэх хүртэл хэд хэдэн **орчин**-оор дамждаг. Зорилго: production-д гарахаас өмнө аль болох **бодит нөхцөлд** шалгах.',
        sections: [
          {
            h: 'Орчнууд',
            table: {
              head: ['Орчин', 'Зорилго', 'Өгөгдөл'],
              rows: [
                ['**Development**', 'Хөгжүүлэгчийн компьютер', 'Хуурамч / seed'],
                ['**Test / CI**', 'Автомат тест', 'Тест бүрт цэвэр'],
                ['**Staging**', 'Production-тэй аль болох ижил, эцсийн шалгалт', 'Нууцлалыг хадгалсан хуулбар'],
                ['**Production**', 'Бодит хэрэглэгчид', 'Жинхэнэ'],
              ],
            },
          },
          {
            h: 'Тохиргоо ба нууц',
            code: {
              lang: 'js',
              run: false,
              src: `// config.js — орчноос хамаарах бүх зүйл env хувьсагчаас
const config = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: required('DATABASE_URL'),
  logLevel: process.env.LOG_LEVEL ?? 'info',
}
function required(name) {
  const v = process.env[name]
  if (!v) throw new Error(\`Missing env \${name}\`)   // эхлэхдээ унах нь дээр
  return v
}`,
            },
            list: [
              'Нэг **build**-ийг бүх орчинд — зөвхөн **тохиргоо** өөр (12-factor app).',
              'Нууц (DB нууц үг, API түлхүүр) — `.env` (git-д биш), production-д secret manager / платформын env.',
              '**Feature flag** — кодыг байршуулаад боломжийг тохиргоогоор асаах/унтраах.',
            ],
          },
          {
            h: 'Docker',
            code: {
              lang: 'text',
              run: false,
              src: `FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "server.js"]`,
            },
            p: ['**Image** = апп + runtime + хамаарал багцалсан загвар; **container** = түүний ажиллаж буй instance. «Миний компьютер дээр ажилладаг» асуудлыг арилгана.'],
          },
          {
            h: 'CI/CD',
            list: [
              '**Continuous Integration** — push/PR бүрт автоматаар build + тест. Main үргэлж ногоон.',
              '**Continuous Delivery** — main бүр байршуулахад бэлэн; production руу товч дарж.',
              '**Continuous Deployment** — тест давбал автоматаар production руу.',
              'Ийм pipeline: lint → test → build image → staging deploy → smoke test → production (canary) → monitoring.',
            ],
          },
        ],
        terms: [
          ['Staging', 'Production-тэй ижил, эцсийн шалгалтын орчин.'],
          ['Environment variable', 'Орчноос өгөгдөх тохиргооны утга.'],
          ['Feature flag', 'Боломжийг тохиргоогоор асаах/унтраах.'],
          ['Container', 'Тусгаарлагдсан, зөөврийн ажиллах орчин.'],
          ['CI / CD', 'Тасралтгүй нэгтгэх / хүргэх-байршуулах.'],
        ],
        recap: ['Dev → test → staging → prod.', 'Нэг build, өөр тохиргоо; нууц env-д.', 'Docker image; CI ногоон main; CD автомат хүргэлт.'],
      },
      exercises: [
        {
          t: 'order',
          q: 'CI/CD pipeline-ийг эрэмбэл',
          items: ['Lint ба unit тест', 'Docker image build', 'Staging-д байршуулах', 'Smoke тест', 'Production (canary)'],
          why: 'Хямд шалгалт эхэнд, бодит орчин сүүлд.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['Continuous Integration', 'PR бүрт автомат build + тест'],
            ['Continuous Deployment', 'Тест давбал автоматаар production'],
            ['Feature flag', 'Кодыг гаргаад боломжийг дараа асаах'],
            ['Staging', 'Production-тэй ижил шалгалтын орчин'],
          ],
        },
        {
          t: 'tf',
          q: 'Staging ба production-д тус тусдаа өөр build хийх нь зөв, учир нь орчин өөр.',
          a: false,
          why: 'Нэг build, өөр тохиргоо — шалгасан зүйлээ л гаргана.',
        },
        {
          t: 'choice',
          q: '`DATABASE_URL` тохируулаагүй үед апп юу хийх нь хамгийн зөв бэ?',
          options: ['Эхлэхдээ тодорхой мессежтэй унах', 'localhost руу холбогдохыг оролдох', 'Чимээгүй ажиллаж хүсэлт бүр дээр алдаа өгөх', 'Нууц үгийг кодонд хатуу бичих'],
          a: 0,
          why: 'Fail fast — асуудал deploy үед шууд илэрнэ.',
        },
        {
          t: 'choice',
          q: 'Docker image ба container-ийн ялгаа?',
          options: ['Image — загвар; container — түүний ажиллаж буй instance', 'Ижил зүйл', 'Container — загвар; image — instance', 'Image зөвхөн Windows-д'],
          a: 0,
          why: 'Нэг image-ээс олон container.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u16l2',
      kind: 'lesson',
      icon: '🏭',
      title: 'Production-ийн бүрэлдэхүүн ба ажиглалт',
      subtitle: 'Reverse proxy, load balancer, кэш, queue, rate limit; лог, metric, alert, incident',
      teach: {
        lead: 'Production систем бол зөвхөн таны апп биш — түүнийг **хурдан, найдвартай, аюулгүй** байлгах олон бүрэлдэхүүн.',
        sections: [
          {
            h: 'Бүрэлдэхүүнүүд',
            table: {
              head: ['Бүрэлдэхүүн', 'Үүрэг', 'Жишээ'],
              rows: [
                ['**DNS + CDN**', 'Нэр шийдэх, статикийг ойроос', 'Cloudflare'],
                ['**Reverse proxy**', 'TLS, gzip, routing, статик файл', 'Nginx, Caddy'],
                ['**Load balancer**', 'Хүсэлтийг эрүүл серверүүдэд хуваах (health check)', 'ALB, HAProxy'],
                ['**App серверүүд**', 'Stateless бизнесийн логик', 'Node, Flask'],
                ['**Кэш**', 'Давтагдах үр дүнг санах ойд', 'Redis'],
                ['**Queue + worker**', 'Удаан ажлыг ард нь (имэйл, PDF, зураг)', 'RabbitMQ, SQS, BullMQ'],
                ['**DB + replica + backup**', 'Өгөгдөл, унших ачаалал, сэргээх', 'PostgreSQL'],
              ],
            },
            note: '**Rate limiting** — нэг хэрэглэгч/IP минутад N хүсэлт; brute force ба хэт ачааллаас хамгаална.',
          },
          {
            h: 'Ажиглалт (observability)',
            list: [
              '**Лог** — юу болсон: бүтэцтэй JSON (`level`, `requestId`, `userId`), нууц мэдээлэлгүй.',
              '**Metric** — хэр их/хурдан: хүсэлт/сек, **алдааны хувь**, **latency p95/p99**, CPU, санах ой.',
              '**Trace** — нэг хүсэлт олон сервисээр хэрхэн явсан.',
              '**Alert** — хэрэглэгчид мэдрэгдэх **шинж тэмдэг** дээр (алдаа > 2% 5 минут) — CPU 80% дээр биш.',
              '**SLO** — зорилт: «сарын 99.9% хүсэлт 500 мс-ээс хурдан, амжилттай».',
            ],
          },
          {
            h: 'Incident',
            numbered: [
              '**Илрүүлэх** — alert, хэрэглэгчийн мэдэгдэл.',
              '**Нөлөөллийг багасгах** — эхлээд **rollback**, feature flag унтраах; шалтгааныг дараа.',
              '**Харилцах** — статус хуудас, багт тогтмол мэдээлэл.',
              '**Засах** ба шалгах.',
              '**Postmortem** — **буруутан хайхгүй** (blameless): юу болсон, яагаад, давтахгүйн тулд ямар системийн өөрчлөлт.',
            ],
          },
        ],
        terms: [
          ['Reverse proxy', 'Client ба апп-ын хооронд хүсэлтийг хүлээн авч дамжуулагч.'],
          ['Health check', 'Сервер эрүүл эсэхийг тогтмол шалгах endpoint.'],
          ['Latency p95', '95% хүсэлт энэ хугацаанаас хурдан.'],
          ['SLO', 'Үйлчилгээний түвшний зорилт.'],
          ['Postmortem', 'Incident-ийн дараах шалтгааны шинжилгээ.'],
          ['Rate limiting', 'Хүсэлтийн тоог хугацаагаар хязгаарлах.'],
        ],
        recap: ['Proxy → LB → stateless app → кэш/queue/DB.', 'Лог, metric, trace; шинж тэмдэг дээр alert.', 'Incident: rollback эхлээд, blameless postmortem.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Асуудлыг бүрэлдэхүүнтэй нь холбо',
          pairs: [
            ['Бүртгүүлэхэд имэйл илгээх нь 3 секунд хүлээлгэдэг', 'Queue + worker'],
            ['Нэг бүтээгдэхүүний хуудсыг секундэд 1000 удаа DB-ээс уншдаг', 'Кэш (Redis)'],
            ['Нэг сервер унавал хүсэлтүүд алдаа өгдөг', 'Load balancer + health check'],
            ['Нэг IP нэвтрэх оролдлогыг минутад 500 удаа', 'Rate limiting'],
          ],
        },
        {
          t: 'order',
          q: 'Incident-д хариу өгөх дарааллыг эрэмбэл',
          items: ['Alert-ээр илрүүлэх', 'Rollback / flag унтрааж нөлөөллийг багасгах', 'Статусаа мэдээлэх', 'Үндсэн шалтгааныг засах', 'Blameless postmortem'],
          why: 'Хэрэглэгчийг эхэлж хамгаал.',
        },
        {
          t: 'choice',
          q: 'Аль alert хамгийн утга учиртай вэ?',
          options: ['5 минутын турш checkout-ийн алдаа 2%-иас давсан', 'Нэг серверийн CPU 70%', 'Лог файл 1 GB болсон', 'Шинэ хэрэглэгч бүртгүүлсэн'],
          a: 0,
          why: 'Хэрэглэгчид мэдрэгдэх шинж тэмдэг.',
        },
        {
          t: 'tf',
          q: 'Postmortem-ийн гол зорилго нь алдаа гаргасан хүнийг олж хариуцлага тооцох.',
          a: false,
          why: 'Blameless — системийг сайжруулах.',
        },
        {
          t: 'multi',
          q: 'Production лог-д юу байх ёсгүй вэ?',
          options: ['Нууц үг', 'Картын бүтэн дугаар', 'Request ID', 'Access token'],
          a: [0, 1, 3],
          why: 'Request ID нь хүсэлтийг дагахад хэрэгтэй.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u16c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Production-ийн код',
      subtitle: 'Load balancer, rate limiter, p95, лог шүүх',
      teach: {
        lead: 'Nginx, Redis, Grafana зэрэг хэрэгслийн ард ажилладаг алгоритмууд.',
        sections: [
          {
            h: 'Percentile',
            code: { lang: 'js', src: "const ms = [120, 80, 95, 300, 110, 90, 1500, 100, 105, 98]\nconst sorted = [...ms].sort((a, b) => a - b)\nconsole.log('median', sorted[Math.ceil(0.5 * sorted.length) - 1], 'p90', sorted[Math.ceil(0.9 * sorted.length) - 1])" },
          },
        ],
        terms: [['Nearest-rank percentile', '`sorted[ceil(p · n) − 1]`.']],
        recap: ['Дундаж хуурдаг — p95/p99 хар.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Round-robin load balancer',
          brief: '`balance(servers, n)` — `{ name, healthy }` серверүүдээс зөвхөн **эрүүл**-үүдэд нь `n` хүсэлтийг ээлжээр хуваарил. Хүсэлт бүрийн серверийн нэрийн массивыг буцаа. Эрүүл сервер байхгүй бол `[]`.',
          fn: 'balance',
          starter: 'function balance(servers, n) {\n  \n}\n',
          cases: [
            { args: [[{ name: 'a', healthy: true }, { name: 'b', healthy: false }, { name: 'c', healthy: true }], 5], expect: ['a', 'c', 'a', 'c', 'a'] },
            { args: [[{ name: 'a', healthy: false }], 3], expect: [] },
          ],
          hint: 'Эхлээд filter, дараа нь `i % up.length`.',
          solution:
            'function balance(servers, n) {\n  const up = servers.filter(s => s.healthy).map(s => s.name)\n  if (!up.length) return []\n  return Array.from({ length: n }, (_, i) => up[i % up.length])\n}',
        },
        {
          t: 'code',
          q: 'Fixed window rate limiter',
          brief: '`rateLimit(timestamps, limit, windowMs)` — хүсэлтийн цагууд (мс, өсөхөөр). Цонх бүр `Math.floor(t / windowMs)`. Цонх бүрт эхний `limit` хүсэлт `true` (зөвшөөрөх), бусад нь `false`. Boolean массив буцаа.',
          fn: 'rateLimit',
          starter: 'function rateLimit(timestamps, limit, windowMs) {\n  \n}\n',
          cases: [
            { args: [[0, 100, 200, 900, 1000, 1500], 2, 1000], expect: [true, true, false, false, true, true] },
            { args: [[], 5, 1000], expect: [] },
          ],
          hint: '`Map`: цонх → тоо.',
          solution:
            'function rateLimit(timestamps, limit, windowMs) {\n  const counts = new Map()\n  return timestamps.map(t => {\n    const w = Math.floor(t / windowMs)\n    const c = (counts.get(w) || 0) + 1\n    counts.set(w, c)\n    return c <= limit\n  })\n}',
        },
        {
          t: 'code',
          q: 'Latency percentile',
          brief: '`percentile(values, p)` — nearest-rank арга: эрэмбэлээд `sorted[Math.ceil(p / 100 * n) - 1]`. Хоосон бол `null`. Анхны массивыг бүү өөрчил.',
          fn: 'percentile',
          starter: 'function percentile(values, p) {\n  \n}\n',
          cases: [
            { args: [[120, 80, 95, 300, 110, 90, 1500, 100, 105, 98], 95], expect: 1500 },
            { args: [[120, 80, 95, 300, 110, 90, 1500, 100, 105, 98], 50], expect: 100 },
            { args: [[], 99], expect: null },
          ],
          hint: '`[...values].sort((a, b) => a - b)`.',
          solution:
            'function percentile(values, p) {\n  if (!values.length) return null\n  const s = [...values].sort((a, b) => a - b)\n  return s[Math.max(0, Math.ceil((p / 100) * s.length) - 1)]\n}',
        },
        {
          t: 'code',
          q: 'Лог шинжлэх',
          brief: '`errorRate(lines)` — мөр бүр `"2026-01-05T10:00:01Z 200 GET /api/items 34ms"` хэлбэртэй. 5xx статустай мөрийн **хувийг** (0–100, 1 орны нарийвчлалтай тоо) буцаа. Хоосон бол 0.',
          fn: 'errorRate',
          starter: 'function errorRate(lines) {\n  \n}\n',
          cases: [
            { args: [['t 200 GET / 5ms', 't 500 GET /a 9ms', 't 404 GET /b 3ms', 't 503 POST /c 30ms', 't 201 POST /d 12ms', 't 200 GET / 4ms']], expect: 33.3 },
            { args: [[]], expect: 0 },
          ],
          hint: '`line.split(" ")[1]` — статус; `Math.round(x * 10) / 10`.',
          solution:
            "function errorRate(lines) {\n  if (!lines.length) return 0\n  const bad = lines.filter(l => l.split(' ')[1].startsWith('5')).length\n  return Math.round((bad / lines.length) * 1000) / 10\n}",
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u16b1',
      kind: 'boss',
      icon: '🔥',
      title: 'Модуль 4 — Эцсийн шалгалт',
      subtitle: 'Зохиомж, pattern, API, архитектур, орчин, production',
      teach: {
        lead: 'Модуль 4-ийн бүх сэдвийг шалгана.',
        sections: [
          {
            h: 'Дүгнэлт',
            list: [
              'Coupling/cohesion, SOLID, DI, composition.',
              'Strategy, Observer, Factory, Adapter, Decorator; UML, ERD, state machine.',
              'REST дизайн, статус, алдааны формат, validation.',
              'Layered/MVC, монолит vs microservice, event-driven.',
              'Орчин, env, Docker, CI/CD; proxy, LB, кэш, queue; лог, metric, alert, postmortem.',
            ],
          },
        ],
        terms: [],
        recap: ['Модуль 4 = архитектур ба production.'],
      },
      exercises: [
        { t: 'choice', q: 'Тестэд fake mailer өгөх боломж олгох техник?', options: ['Dependency injection', 'Singleton', 'Inheritance', 'Global variable'], a: 0, why: 'DI.' },
        { t: 'choice', q: 'Олон захиалагчид үйл явдлыг мэдэгдэх?', options: ['Observer', 'Adapter', 'Factory', 'Strategy'], a: 0, why: 'Observer.' },
        { t: 'match', q: 'Холбо', pairs: [['POST /orders', '201'], ['DELETE /orders/1', '204'], ['Validation алдаа', '422'], ['Rate limit', '429']] },
        { t: 'tf', q: 'Business давхарга HTTP response объектыг шууд ашиглах нь зөв.', a: false, why: 'Давхаргын хил.' },
        { t: 'order', q: 'Хүсэлтийн зам', items: ['DNS / CDN', 'Reverse proxy', 'Load balancer', 'App сервер', 'Өгөгдлийн сан'], why: 'Гаднаас дотогш.' },
        {
          t: 'speed',
          q: 'Модуль 4 спид',
          seconds: 60,
          target: 8,
          questions: [
            q('Нэг өөрчлөгдөх шалтгаан?', ['SRP', 'OCP', 'LSP', 'DIP'], 0),
            q('Interface тааруулах?', ['Adapter', 'Observer', 'Singleton', 'Strategy'], 0),
            q('N:M холбоо?', ['Холбох хүснэгт', 'Нэг FK', 'JSON мөр', 'Index'], 0),
            q('Анхны архитектур (жижиг баг)?', ['Modular monolith', '50 microservice', 'Serverless бүгд', 'Mainframe'], 0),
            q('Удаан имэйл илгээлт?', ['Queue + worker', 'CDN', 'DNS', 'Index'], 0),
            q('Эцсийн шалгалтын орчин?', ['Staging', 'Dev', 'Local', 'Sandbox'], 0),
            q('Нэг хүсэлтийг олон сервисээр дагах?', ['Trace', 'Metric', 'Backup', 'Lint'], 0),
            q('Incident-д эхний алхам?', ['Нөлөөллийг багасгах', 'Буруутан хайх', 'Шинэ боломж', 'Refactor'], 0),
            q('Нууц хаана?', ['Env / secret manager', 'Git', 'README', 'Frontend код'], 0),
            q('Image-ийн ажиллаж буй instance?', ['Container', 'Volume', 'Registry', 'Layer'], 0),
          ],
          why: 'Модуль 4-ийн суурь.',
        },
      ],
    },
  ],
}
