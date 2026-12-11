// Нэгж 7 — Вэб, cloud ба вэбийн аюулгүй байдал
// diagramMap: u7l1 → client-server (lead-ийн дараа)

export default {
  id: 'u7',
  town: 'Вэбийн хаалга',
  title: 'Вэб, cloud ба аюулгүй байдал',
  blurb: 'Хүсэлт хөтчөөс сервер хүртэл хэрхэн явдаг, HTTP, DNS, cookie ба session; cloud-ийн үйлчилгээний загварууд; OWASP-ийн гол эрсдэлүүд.',
  hue: 200,
  icon: '🌐',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u7l1',
      kind: 'lesson',
      icon: '🖥️',
      title: 'Client–server ба HTTP',
      subtitle: 'URL, DNS, TCP/TLS, хүсэлт ба хариу, cookie, stateless',
      teach: {
        lead: 'Вэб бол **client** (хөтөч, апп) **хүсэлт** илгээж, **server** **хариу** буцаадаг загвар. Хаягаа бичээд Enter дарахад юу болдгийг алхам алхмаар ойлгох нь бүх вэб хөгжүүлэлтийн суурь.',
        sections: [
          {
            h: 'Enter дарахад',
            numbered: [
              '**URL задлах**: `https://shop.mn:443/items?page=2#top` → протокол, host, порт, зам, query, fragment.',
              '**DNS**: `shop.mn` → IP хаяг (кэш → resolver → root → .mn → shop.mn-ийн nameserver).',
              '**TCP холболт** (3-way handshake), дараа нь **TLS** — сертификат шалгаж, шифрлэсэн суваг тогтооно.',
              '**HTTP хүсэлт** илгээнэ; сервер боловсруулаад (DB, бусад сервис) **хариу** буцаана.',
              'Хөтөч HTML-ийг задлаж, CSS/JS/зураг зэргийг **нэмэлт хүсэлтээр** татаж, хуудсыг зурна.',
            ],
          },
          {
            h: 'HTTP мессеж',
            code: {
              lang: 'text',
              run: false,
              src: `POST /api/orders HTTP/1.1          ← method, зам
Host: shop.mn
Content-Type: application/json
Cookie: sid=a81f...

{"itemId": 7, "qty": 2}            ← body

HTTP/1.1 201 Created               ← статус
Content-Type: application/json
Set-Cookie: cart=; Max-Age=0

{"id": 512, "status": "pending"}`,
            },
            table: {
              head: ['Method', 'Утга', 'Идемпотент?'],
              rows: [
                ['GET', 'Унших', 'Тийм'],
                ['POST', 'Шинээр үүсгэх / үйлдэл', 'Үгүй'],
                ['PUT', 'Бүхэлд нь солих', 'Тийм'],
                ['PATCH', 'Хэсэгчлэн өөрчлөх', 'Үргэлж биш'],
                ['DELETE', 'Устгах', 'Тийм'],
              ],
            },
            note: '**Идемпотент** = олон удаа давтахад үр дүн нэг л удаа хийсэнтэй адил. Сүлжээ тасарвал GET/PUT-ийг давтан илгээж болно, POST-ийг болгоомжтой.',
          },
          {
            h: 'Статус код',
            list: [
              '**2xx** амжилт: 200 OK, 201 Created, 204 No Content.',
              '**3xx** чиглүүлэлт: 301 бүрмөсөн, 302/307 түр, 304 Not Modified (кэш).',
              '**4xx** client-ийн алдаа: 400 буруу хүсэлт, 401 нэвтрээгүй, 403 эрхгүй, 404 олдсонгүй, 429 хэт олон хүсэлт.',
              '**5xx** серверийн алдаа: 500, 502 Bad Gateway, 503 түр ажиллахгүй.',
            ],
          },
          {
            h: 'Stateless ба session',
            p: [
              'HTTP **stateless** — хүсэлт бүр бие даасан, сервер өмнөх хүсэлтийг «санахгүй». Нэвтэрсэн төлөвийг хадгалахын тулд **cookie** (жишээ нь `sid`) эсвэл **token** (`Authorization: Bearer …`) ашиглана.',
              'Cookie-ийн аюулгүй тохиргоо: `HttpOnly` (JS уншихгүй), `Secure` (зөвхөн HTTPS), `SameSite=Lax` (бусад сайтаас илгээгдэхгүй).',
            ],
          },
        ],
        terms: [
          ['DNS', 'Домэйн нэрийг IP хаяг руу хөрвүүлэх систем.'],
          ['TLS', 'HTTPS-ийн шифрлэлтийн протокол.'],
          ['Stateless', 'Хүсэлт бүр өмнөхөөсөө хамааралгүй.'],
          ['Idempotent', 'Давтан хийхэд үр дүн өөрчлөгдөхгүй.'],
          ['Cookie', 'Хөтөч хадгалж хүсэлт бүрт илгээдэг жижиг өгөгдөл.'],
        ],
        recap: ['URL → DNS → TCP/TLS → HTTP → render.', '2xx/3xx/4xx/5xx.', 'HTTP stateless — cookie/token-оор төлөв.'],
      },
      exercises: [
        {
          t: 'order',
          q: 'Хаяг бичээд Enter дарахаас хуудас харагдах хүртэлх дараалал',
          items: ['DNS-ээр IP олох', 'TCP холболт тогтоох', 'TLS handshake', 'HTTP хүсэлт илгээх', 'Хариуг задалж хуудсыг зурах'],
          why: 'Нэр → холболт → шифр → хүсэлт → render.',
        },
        {
          t: 'match',
          q: 'Статус кодыг утгатай нь холбо',
          pairs: [
            ['201', 'Шинээр үүссэн'],
            ['401', 'Нэвтрээгүй'],
            ['403', 'Нэвтэрсэн ч эрхгүй'],
            ['503', 'Сервер түр ажиллахгүй'],
          ],
        },
        {
          t: 'choice',
          q: 'Хэрэглэгчийн профайлыг бүхэлд нь шинэ өгөгдлөөр солих хүсэлт?',
          options: ['PUT', 'GET', 'POST', 'OPTIONS'],
          a: 0,
          why: 'PUT — бүхэлд нь солих, идемпотент.',
        },
        {
          t: 'tf',
          q: '`HttpOnly` cookie-г хуудасны JavaScript `document.cookie`-оор уншиж чадахгүй.',
          a: true,
          why: 'XSS-ээр session хулгайлахаас хамгаална.',
        },
        {
          t: 'choice',
          q: '`https://api.shop.mn/v1/items?sort=price` дахь `sort=price` юу вэ?',
          options: ['Query string', 'Host', 'Path', 'Fragment'],
          a: 0,
          why: '`?`-ийн дараах хэсэг.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u7l2',
      kind: 'lesson',
      icon: '☁️',
      title: 'Cloud',
      subtitle: 'IaaS, PaaS, SaaS, serverless, region, масштаблах, зардал',
      teach: {
        lead: '**Cloud** = серверээ өөрөө худалдаж авахын оронд **түрээсэлж**, хэрэгтэй үедээ хэмжээг нь өөрчилж, ашигласнаараа төлөх.',
        sections: [
          {
            h: 'Үйлчилгээний загварууд',
            table: {
              head: ['Загвар', 'Та удирдана', 'Провайдер удирдана', 'Жишээ'],
              rows: [
                ['**IaaS**', 'OS, runtime, апп, өгөгдөл', 'Сервер, сүлжээ, хадгалалт', 'AWS EC2, GCP Compute Engine'],
                ['**PaaS**', 'Апп ба өгөгдөл', 'OS, runtime, масштаб', 'Vercel, Heroku, Render'],
                ['**SaaS**', 'Зөвхөн хэрэглээ', 'Бүгд', 'Gmail, Notion, Slack'],
                ['**Serverless / FaaS**', 'Функцийн код', 'Бүгд, хүсэлтээр асаана', 'AWS Lambda, Vercel Functions'],
              ],
            },
          },
          {
            h: 'Масштаблах',
            list: [
              '**Vertical** (scale up) — илүү том машин (CPU, RAM). Энгийн, гэхдээ дээд хязгаартай.',
              '**Horizontal** (scale out) — олон машин + **load balancer**. Сервер **stateless** байх хэрэгтэй (session-ийг Redis/DB-д).',
              '**Auto-scaling** — ачааллаар машины тоог автоматаар өөрчлөх.',
            ],
          },
          {
            h: 'Region, хүртээмж ба зардал',
            list: [
              '**Region** (жишээ нь Сөүл) доторх хэд хэдэн **availability zone** — нэг дата төв унавал нөгөө нь ажиллана.',
              '**CDN** — статик файлыг хэрэглэгчид ойр серверээс түгээнэ.',
              'Зардал: ажиллаж буй цаг + хадгалалт + **гарах traffic**. Хэрэглэхгүй орчныг унтраа, төсвийн анхааруулга тохируул.',
              '**Shared responsibility** — провайдер дэд бүтцийг, та тохиргоо, нууц, өгөгдлийн хандалтыг хариуцна.',
            ],
          },
        ],
        terms: [
          ['IaaS / PaaS / SaaS', 'Дэд бүтэц / платформ / программыг үйлчилгээ болгох.'],
          ['Serverless', 'Сервер удирдахгүй, хүсэлтээр ажиллах функц.'],
          ['Horizontal scaling', 'Олон машин нэмж ачаалал хуваах.'],
          ['Availability zone', 'Region доторх тусгаар дата төв.'],
          ['CDN', 'Агуулгыг дэлхий даяар ойроос түгээх сүлжээ.'],
        ],
        recap: ['IaaS → PaaS → SaaS: таны хариуцах зүйл багасна.', 'Scale out-д stateless сервер.', 'Shared responsibility — тохиргоо таных.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Үйлчилгээг загвартай нь холбо',
          pairs: [
            ['Virtual machine түрээслээд Ubuntu суулгах', 'IaaS'],
            ['Git push хийхэд автоматаар байршуулдаг платформ', 'PaaS'],
            ['Хөтчөөр нээгээд шууд ашигладаг имэйл', 'SaaS'],
            ['Зураг upload хийхэд асдаг жижиг функц', 'Serverless'],
          ],
        },
        {
          t: 'choice',
          q: '3 сервер load balancer-ийн ард байна. Нэвтэрсэн session-ийг хаана хадгалах вэ?',
          options: ['Бүх серверт нийтлэг Redis/DB-д', 'Тус бүрийн санах ойд', 'Load balancer-ийн лог файлд', 'Хэрэглэгчийн localStorage-д нууц үгтэй нь'],
          a: 0,
          why: 'Аль ч сервер дараагийн хүсэлтийг хүлээн авч болно.',
        },
        {
          t: 'tf',
          q: 'Cloud провайдер таны S3 bucket-ийг public болгосон тохиргооны алдааг хариуцна.',
          a: false,
          why: 'Shared responsibility: тохиргоо, хандалтын эрх хэрэглэгчийнх.',
        },
        {
          t: 'choice',
          q: 'Vertical scaling-ийн гол сул тал?',
          options: ['Нэг машины дээд хязгаартай, нэг цэгийн эвдрэл', 'Код stateless байх шаардлагатай', 'Load balancer хэрэгтэй', 'Хэрэгжүүлэхэд хамгийн хэцүү'],
          a: 0,
          why: 'Хамгийн том машин ч хязгаартай; тэр унавал бүх систем унана.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u7l3',
      kind: 'lesson',
      icon: '🛡️',
      title: 'Вэбийн аюулгүй байдал',
      subtitle: 'OWASP: injection, XSS, CSRF, эвдэрхий auth, нууц, HTTPS',
      teach: {
        lead: 'Аюулгүй байдал бол «сүүлд нэмэх» зүйл биш. **OWASP Top 10** нь вэб апп-ын хамгийн түгээмэл эмзэг байдлуудын жагсаалт. Гол дүрэм: **хэрэглэгчийн оролтод хэзээ ч итгэхгүй**.',
        sections: [
          {
            h: 'Injection',
            code: {
              lang: 'js',
              run: false,
              src: `// ✗ Аюултай — оролтыг SQL-д шууд залгаж байна
db.query("SELECT * FROM users WHERE email = '" + email + "'")
// email = "' OR '1'='1" → бүх хэрэглэгч буцна

// ✓ Parameterized query — өгөгдөл ба код тусдаа
db.query('SELECT * FROM users WHERE email = $1', [email])`,
            },
          },
          {
            h: 'XSS ба CSRF',
            table: {
              head: ['', 'XSS (Cross-site scripting)', 'CSRF (Cross-site request forgery)'],
              rows: [
                ['Юу болох', 'Халдагчийн script таны сайт дээр бусдын хөтчид ажиллана', 'Өөр сайт хэрэглэгчийн нэрийн өмнөөс хүсэлт илгээнэ'],
                ['Жишээ', 'Сэтгэгдэлд `<script>` оруулж cookie хулгайлах', 'Нууц `<form>` нь /transfer руу автоматаар POST'],
                ['Хамгаалалт', 'Гаралтыг escape (`textContent`, React автоматаар), CSP, HttpOnly cookie', '`SameSite` cookie, CSRF token, Origin шалгах'],
              ],
            },
          },
          {
            h: 'Нэвтрэлт ба нууц',
            list: [
              'Нууц үгийг **хэзээ ч** энгийн текстээр хадгалахгүй — `bcrypt`/`argon2` hash (salt-тай).',
              'Нэвтрэх оролдлогод **rate limit**, сонголтоор 2FA.',
              '**Authorization**-ийг сервер дээр шалга: `/orders/42`-ийг хүссэн хэрэглэгч уг захиалгын эзэн мөн үү? (IDOR)',
              'API түлхүүр, нууц үгийг **код/репод бүү бич** — орчны хувьсагч, secret manager.',
              'Хамаарлаа шинэчил (`npm audit`), бүх зүйлийг **HTTPS**-ээр.',
            ],
            note: 'Алдааны мессежинд stack trace, SQL зэрэг дотоод мэдээлэл production-д бүү харуул.',
          },
        ],
        terms: [
          ['OWASP Top 10', 'Вэбийн хамгийн түгээмэл 10 эрсдэлийн жагсаалт.'],
          ['SQL injection', 'Оролтоор SQL кодыг өөрчлөх халдлага.'],
          ['XSS', 'Бусдын хөтөчид хортой script ажиллуулах.'],
          ['CSRF', 'Хэрэглэгчийн нэрийн өмнөөс хүсэлт хуурамчаар илгээх.'],
          ['IDOR', 'ID өөрчлөөд бусдын өгөгдөлд хандах эмзэг байдал.'],
          ['Hash', 'Буцаах боломжгүй нэг чиглэлтэй хувиргалт.'],
        ],
        recap: ['Оролтод итгэхгүй: parameterized query, escape.', 'XSS ↔ escape/CSP; CSRF ↔ SameSite/token.', 'Нууц үг hash, нууц түлхүүр env-д, эрхийг сервер дээр шалга.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Халдлагыг хамгаалалттай нь холбо',
          pairs: [
            ['SQL injection', 'Parameterized query'],
            ['XSS', 'Гаралтыг escape хийх'],
            ['CSRF', 'SameSite cookie / CSRF token'],
            ['Brute force нэвтрэлт', 'Rate limit'],
          ],
        },
        {
          t: 'bughunt',
          q: 'Аюулгүй байдлын алдаатай мөрийг ол',
          lines: [
            "app.get('/orders/:id', auth, async (req, res) => {",
            '  const order = await db.orders.find(req.params.id)',
            '  if (!order) return res.status(404).end()',
            '  res.json(order)',
            '})',
          ],
          bug: 3,
          why: 'Захиалга нэвтэрсэн хэрэглэгчийнх эсэхийг (`order.userId === req.user.id`) шалгалгүй буцааж байна — IDOR.',
        },
        {
          t: 'choice',
          q: 'Хэрэглэгчийн сэтгэгдлийг хуудсанд харуулах аюулгүй арга?',
          options: ['`el.textContent = comment`', '`el.innerHTML = comment`', '`document.write(comment)`', '`eval(comment)`'],
          a: 0,
          why: 'textContent нь HTML болгож задлахгүй.',
        },
        {
          t: 'tf',
          q: 'Нууц үгийг шифрлэж (encrypt) хадгалвал hash хийхээс илүү аюулгүй.',
          a: false,
          why: 'Шифрийг түлхүүрээр буцааж тайлж болно; нууц үгэнд нэг чиглэлтэй, удаан hash (bcrypt/argon2) хэрэглэнэ.',
        },
        {
          t: 'multi',
          q: 'Аль нь зөв практик вэ?',
          options: ['API түлхүүрийг `.env`-д, `.gitignore`-той', 'Production-д алдааны stack trace-ийг хэрэглэгчид харуулах', 'Хамаарлыг тогтмол `npm audit` хийх', 'Эрхийг зөвхөн frontend дээр шалгах'],
          a: [0, 2],
          why: 'Frontend-ийн шалгалтыг тойрч болно — сервер дээр шалга.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u7c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Вэбийн код',
      subtitle: 'Query задлах, cookie задлах, route тааруулах, HTML escape',
      teach: {
        lead: 'Express, Flask зэрэг framework-ийн ард байдаг жижиг логикуудыг өөрөө бичье.',
        sections: [
          {
            h: 'Стандарт хэрэгсэл',
            code: { lang: 'js', src: "const u = new URL('https://shop.mn/items?page=2&sort=price')\nconsole.log(u.pathname, u.searchParams.get('page'))\nconsole.log(decodeURIComponent('%D0%B0%D0%BC'))" },
          },
        ],
        terms: [['decodeURIComponent', '`%XX` кодчиллыг буцааж тайлах.']],
        recap: ['split, decodeURIComponent, regex.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Query string задлах',
          brief: '`parseQuery(qs)` — `"?a=1&b=hello%20world&flag"` → `{ a: "1", b: "hello world", flag: "" }`. Эхний `?` байж болно, хоосон мөр → `{}`.',
          fn: 'parseQuery',
          starter: 'function parseQuery(qs) {\n  \n}\n',
          cases: [
            { args: ['?a=1&b=hello%20world&flag'], expect: { a: '1', b: 'hello world', flag: '' } },
            { args: ['x=5'], expect: { x: '5' } },
            { args: [''], expect: {} },
          ],
          hint: "`qs.replace(/^\\?/, '').split('&').filter(Boolean)` → `indexOf('=')`.",
          solution:
            "function parseQuery(qs) {\n  const out = {}\n  for (const part of qs.replace(/^\\?/, '').split('&').filter(Boolean)) {\n    const i = part.indexOf('=')\n    const k = i < 0 ? part : part.slice(0, i)\n    const v = i < 0 ? '' : part.slice(i + 1)\n    out[decodeURIComponent(k)] = decodeURIComponent(v)\n  }\n  return out\n}",
        },
        {
          t: 'code',
          q: 'Cookie header задлах',
          brief: '`parseCookies(header)` — `"sid=abc; theme=dark; lang=mn"` → `{ sid: "abc", theme: "dark", lang: "mn" }`. Хоосон зай тайрна.',
          fn: 'parseCookies',
          starter: 'function parseCookies(header) {\n  \n}\n',
          cases: [
            { args: ['sid=abc; theme=dark; lang=mn'], expect: { sid: 'abc', theme: 'dark', lang: 'mn' } },
            { args: ['token=a=b'], expect: { token: 'a=b' } },
            { args: [''], expect: {} },
          ],
          hint: 'Утга дотор `=` байж болно — зөвхөн эхний `=`-ээр хуваа.',
          solution:
            "function parseCookies(header) {\n  const out = {}\n  for (const part of header.split(';')) {\n    const p = part.trim()\n    if (!p) continue\n    const i = p.indexOf('=')\n    out[p.slice(0, i)] = p.slice(i + 1)\n  }\n  return out\n}",
        },
        {
          t: 'code',
          q: 'Route тааруулах',
          brief: '`matchRoute(pattern, path)` — `"/users/:id/posts/:postId"` ба `"/users/7/posts/12"` → `{ id: "7", postId: "12" }`. Таарахгүй (сегментийн тоо эсвэл тогтмол хэсэг зөрвөл) → `null`.',
          fn: 'matchRoute',
          starter: 'function matchRoute(pattern, path) {\n  \n}\n',
          cases: [
            { args: ['/users/:id/posts/:postId', '/users/7/posts/12'], expect: { id: '7', postId: '12' } },
            { args: ['/users/:id', '/users/7/posts'], expect: null },
            { args: ['/about', '/about'], expect: {} },
            { args: ['/users/:id', '/items/7'], expect: null },
          ],
          hint: 'Хоёуланг `split("/")`; `:`-ээр эхэлсэн бол параметр, үгүй бол яг тэнцүү байх ёстой.',
          solution:
            "function matchRoute(pattern, path) {\n  const a = pattern.split('/')\n  const b = path.split('/')\n  if (a.length !== b.length) return null\n  const params = {}\n  for (let i = 0; i < a.length; i++) {\n    if (a[i].startsWith(':')) params[a[i].slice(1)] = b[i]\n    else if (a[i] !== b[i]) return null\n  }\n  return params\n}",
        },
        {
          t: 'code',
          q: 'HTML escape',
          brief: '`escapeHtml(s)` — `& < > " \'` тэмдэгтүүдийг `&amp; &lt; &gt; &quot; &#39;` болго (XSS-ээс хамгаалах).',
          fn: 'escapeHtml',
          starter: 'function escapeHtml(s) {\n  \n}\n',
          cases: [
            { args: ['<script>alert("x")</script>'], expect: '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;' },
            { args: ["Tom & Jerry's"], expect: 'Tom &amp; Jerry&#39;s' },
          ],
          hint: '`&`-ийг ЭХЭЛЖ солих эсвэл нэг replace-д map ашигла.',
          solution:
            "function escapeHtml(s) {\n  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }\n  return s.replace(/[&<>\"']/g, c => map[c])\n}",
        },
      ],
    },
  ],
}
