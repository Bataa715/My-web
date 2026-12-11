// Нэгж 21 — HTML: вэб хуудасны бүтэц
// Онол → ажиллуулж болох жишээ → шууд HTML дасгал (livehtml) → кодын даалгавар.

const q = (text, options, a) => ({ q: text, options, a })

export default {
  id: 'u21',
  town: 'HTML-ийн хот',
  title: 'HTML — вэб хуудасны бүтэц',
  blurb:
    'Вэб хуудас бүр HTML-ээр эхэлдэг. Элемент ба attribute, текст, холбоос, зураг, семантик бүтэц, хүснэгт, ' +
    'маягт — бүгдийг шууд браузерт бичиж үзээд сурна.',
  hue: 18,
  icon: '🧱',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u21l1',
      kind: 'lesson',
      icon: '🧱',
      title: 'HTML баримтын бүтэц',
      subtitle: 'Элемент, таг, attribute, үүрлэлт, doctype',
      teach: {
        lead:
          '**HTML** (HyperText Markup Language) нь хуудасны **бүтэц ба утгыг** тодорхойлдог тэмдэглэгээний хэл. ' +
          'Энэ нь программчлалын хэл биш — тооцоолол хийдэггүй, харин «энэ гарчиг, энэ догол мөр, энэ холбоос» гэж ' +
          'браузерт хэлдэг. Харагдах байдлыг **CSS**, үйлдлийг **JavaScript** хариуцна.',
        sections: [
          {
            h: 'Элемент = нээх таг + агуулга + хаах таг',
            p: [
              '`<p>Сайн уу</p>` — `<p>` нээх таг, `</p>` хаах таг, хоорондох нь агуулга. Бүхлээрээ **элемент** гэнэ.',
              'Зарим элемент агуулгагүй тул хаах таггүй — **void element**: `<img>`, `<br>`, `<input>`, `<meta>`, `<link>`, `<hr>`.',
              '**Attribute** нь нээх таг дотор бичигдэж элементэд нэмэлт мэдээлэл өгнө: `<a href="https://example.com">`. ' +
                'Хэлбэр нь `нэр="утга"`. `id` (хуудсанд **ганц**), `class` (олон элементэд давтагдана), `lang`, `title` зэрэг нь бүх элементэд байж болно.',
            ],
          },
          {
            h: 'Хуудасны араг яс',
            code: {
              lang: 'html',
              run: false,
              src: `<!DOCTYPE html>
<html lang="mn">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Миний хуудас</title>
  </head>
  <body>
    <h1>Сайн уу!</h1>
    <p>Энэ бол миний анхны хуудас.</p>
  </body>
</html>`,
            },
            list: [
              '`<!DOCTYPE html>` — браузерт «орчин үеийн HTML5 стандартаар уншаарай» гэж хэлнэ.',
              '`<html lang="mn">` — **root** элемент; `lang` нь дэлгэц уншигч, хайлтын системд хэлийг заана.',
              '`<head>` — харагдахгүй мэдээлэл: тэмдэгтийн кодчилол, гарчиг, CSS холбоос, мета.',
              '`<meta charset="UTF-8">` — кирилл үсэг зөв харагдахад **заавал** хэрэгтэй.',
              '`<meta name="viewport">` — утсан дээр зөв масштабтай харагдуулна.',
              '`<body>` — хуудсан дээр харагдах бүх агуулга.',
            ],
          },
          {
            h: 'Үүрлэлт (nesting) ба DOM мод',
            diagram: 'dom-tree',
            p: [
              'Элементүүд бие биеэ **агуулж** мод үүсгэнэ. Дотор нь нээсэн элементийг **эхэлж** хаана: ' +
                '`<p><strong>чухал</strong></p>` зөв, `<p><strong>чухал</p></strong>` буруу.',
              'Браузер HTML-ийг уншаад **DOM (Document Object Model)** гэдэг объектын мод болгож санах ойд хадгалдаг. ' +
                'JavaScript яг энэ модтой ажилладаг тул бүтэц зөв байх нь чухал.',
            ],
            note: 'Браузер алдаатай HTML-ийг «засаж» харуулахыг оролддог — тиймээс алдаа нүдэнд үл харагдаж болно. HTML-ээ validator (validator.w3.org) эсвэл editor-ийн lint-ээр шалгаж байгаарай.',
          },
          {
            h: 'Тайлбар ба хоосон зай',
            p: [
              '`<!-- тайлбар -->` нь хуудсан дээр харагдахгүй. Хэд хэдэн хоосон зай, мөр шилжилтийг браузер **нэг зай** болгож шахдаг — ' +
                'шинэ мөр хэрэгтэй бол шинэ догол мөр (`<p>`) эсвэл `<br>` ашигла.',
            ],
          },
        ],
        terms: [
          ['Элемент', 'Нээх таг, агуулга, хаах таг — HTML-ийн бүтцийн нэгж.'],
          ['Attribute', 'Нээх таг дотор `нэр="утга"` хэлбэрээр өгөх нэмэлт мэдээлэл.'],
          ['Void element', 'Хаах таггүй элемент: img, br, input, meta, link, hr.'],
          ['DOCTYPE', 'Баримтыг HTML5 стандартаар уншуулах заавар.'],
          ['DOM', 'Браузерын HTML-ээс үүсгэсэн объектын мод; JavaScript түүнтэй ажилладаг.'],
        ],
        recap: [
          'HTML = **бүтэц ба утга**; CSS = харагдах байдал; JS = үйлдэл.',
          'Элемент = `<таг attribute="утга">агуулга</таг>`; void элемент хаагдахгүй.',
          'Араг яс: doctype → html → head (meta, title) → body.',
          'Үүрлэсэн элементийг **дотроос нь** эхэлж хаана; браузер үүнийг DOM мод болгоно.',
        ],
      },
      exercises: [
        {
          t: 'codeorder',
          q: 'HTML хуудасны араг ясыг зөв дараалалд оруул',
          lines: ['<!DOCTYPE html>', '<html lang="mn">', '<head>', '  <title>Хуудас</title>', '</head>', '<body>', '  <h1>Сайн уу</h1>', '</body>', '</html>'],
          why: 'doctype → `<html>` → `<head>` (гарчиг) → `<body>` (харагдах агуулга) → хаах тагууд эсрэг дарааллаар.',
        },
        {
          t: 'livehtml',
          q: 'Анхны хуудсаа бич',
          brief: '`<body>` дотор «Миний хуудас» гэсэн **`h1`** гарчиг, түүний доор дор хаяж нэг **`p`** догол мөр нэм.',
          starter: '<body>\n  <!-- энд бич -->\n</body>',
          checks: [
            { label: '`h1` элемент байна', exists: 'h1' },
            { label: '`h1` дотор «Миний хуудас»', text: 'h1', contains: 'Миний хуудас' },
            { label: '`p` догол мөр байна', exists: 'p' },
          ],
          hint: '`<h1>Миний хуудас</h1>` дараа нь `<p>…</p>`',
          solution: '<body>\n  <h1>Миний хуудас</h1>\n  <p>Сайн уу, энэ бол миний анхны хуудас.</p>\n</body>',
          why: 'Нээх ба хаах таг агуулгаа тойрно. `h1` нь хуудасны гол гарчиг, `p` нь текстийн догол мөр.',
        },
        {
          t: 'bughunt',
          q: 'Үүрлэлтийн алдаатай мөрийг ол',
          lines: ['<ul>', '  <li>Нэг</li>', '  <li><strong>Хоёр</li></strong>', '  <li>Гурав</li>', '</ul>'],
          bug: 2,
          why: '`<strong>`-ийг `<li>` дотор нээсэн тул **эхлээд** `</strong>`, дараа нь `</li>` хаана: `<li><strong>Хоёр</strong></li>`.',
        },
        {
          t: 'multi',
          q: 'Аль нь void (хаах таггүй) элемент вэ?',
          options: ['<img>', '<br>', '<input>', '<p>', '<div>'],
          a: [0, 1, 2],
          why: '`img`, `br`, `input` агуулгагүй тул хаах таггүй. `p`, `div` агуулга тойрдог.',
        },
        {
          t: 'choice',
          q: 'Монгол (кирилл) үсэг «????» болж харагдаж байна. Юуг шалгах вэ?',
          options: ['`<meta charset="UTF-8">` байгаа эсэх', '`<title>` элементийг', '`lang` attribute-ийг заавал устгах', 'CSS файлын нэрийг'],
          a: 0,
          why: 'Тэмдэгтийн кодчилол заагаагүй бол браузер буруу кодчилолоор уншиж болно. `UTF-8` бүх хэлийг дэмжинэ.',
        },
        {
          t: 'match',
          q: 'Хэсгийг үүрэгтэй нь холбо',
          pairs: [
            ['<head>', 'Харагдахгүй мэдээлэл: meta, title, CSS холбоос'],
            ['<body>', 'Хуудсан дээр харагдах агуулга'],
            ['<!DOCTYPE html>', 'HTML5 стандартаар уншуулах заавар'],
            ['<html lang="mn">', 'Root элемент, хуудасны хэл'],
          ],
        },
        {
          t: 'tf',
          q: '`id` attribute-ийн нэг утгыг нэг хуудсанд хэд хэдэн элементэд өгч болно.',
          a: false,
          why: '`id` хуудсанд **ганц** байх ёстой. Олон элементэд давтах бол `class` ашигла.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u21l2',
      kind: 'lesson',
      icon: '🔗',
      title: 'Текст, холбоос, жагсаалт, зураг',
      subtitle: 'h1–h6, p, a, ul/ol, img, зам (path)',
      teach: {
        lead: 'Ихэнх хуудас гарчиг, догол мөр, холбоос, жагсаалт, зургаас бүтдэг. Тэдгээрийг **утгаар нь** зөв сонгох нь хайлтын систем ба дэлгэц уншигчид чухал.',
        sections: [
          {
            h: 'Гарчиг ба текст',
            list: [
              '`<h1>`…`<h6>` — гарчгийн **шатлал**. Хуудсанд ихэвчлэн нэг `h1`; түвшин алгасахгүй (`h2`-ийн дараа шууд `h4` биш).',
              '`<p>` — догол мөр. `<br>` — мөр таслах (догол мөр хуваахад биш, шүлэг/хаяг шиг газарт).',
              '`<strong>` — **чухал** (утгын хувьд), `<em>` — *онцлох*; `<b>`/`<i>` нь зөвхөн харагдацын.',
              '`<code>`, `<pre>` — код; `<blockquote>` — ишлэл.',
            ],
            note: 'Гарчгийг томоор харуулах гэж `h1` сонгодоггүй — хэмжээг CSS тохируулна. Гарчгийн түвшин нь **бүтцийг** илэрхийлнэ.',
          },
          {
            h: 'Холбоос — <a>',
            code: {
              lang: 'html',
              run: false,
              src: `<a href="https://developer.mozilla.org">MDN баримт</a>     <!-- бүтэн (absolute) хаяг -->
<a href="about.html">Бидний тухай</a>                       <!-- харьцангуй (relative) -->
<a href="../index.html">Нүүр</a>                            <!-- нэг хавтас дээш -->
<a href="#contact">Холбоо барих хэсэг рүү</a>              <!-- id="contact" элемент рүү -->
<a href="mailto:hello@example.com">Имэйл бичих</a>
<a href="https://example.com" target="_blank" rel="noopener">Шинэ цонхонд</a>`,
            },
            p: [
              'Холбоосын текст нь **утгатай** байх ёстой: «энд дар» биш, «MDN баримт». Дэлгэц уншигч холбоосуудыг жагсааж уншдаг.',
              '`target="_blank"` хэрэглэвэл `rel="noopener"` нэм — шинэ таб хуучин хуудсыг удирдахаас сэргийлнэ.',
            ],
          },
          {
            h: 'Жагсаалт',
            list: [
              '`<ul>` — эрэмбэгүй (цэгтэй), `<ol>` — дугаартай, тэдгээрийн хүүхэд заавал `<li>`.',
              'Жагсаалт дотор жагсаалт үүрлэж болно (цэсний дэд хэсэг).',
              '`<dl>`, `<dt>`, `<dd>` — нэр томьёо ба тайлбар.',
            ],
          },
          {
            h: 'Зураг ба зам',
            code: {
              lang: 'html',
              run: false,
              src: `<img src="images/cat.jpg" alt="Цонхны тавцан дээр унтаж буй саарал муур" width="400" height="300">`,
            },
            list: [
              '`alt` — зураг ачаалагдахгүй эсвэл хүн харж чадахгүй үед уншигдах **тайлбар**. Чимэглэлийн зурагт `alt=""` (хоосон).',
              '`width`, `height` өгвөл хуудас ачаалах үед агуулга «үсрэхгүй».',
              '**Харьцангуй зам**: `images/cat.jpg` — одоогийн файлтай ижил хавтас дахь `images`; `../` — нэг дээш; `/img/a.png` — сайтын root-оос.',
            ],
          },
        ],
        terms: [
          ['Absolute URL', '`https://…` гэж бүтэн бичсэн хаяг.'],
          ['Relative URL', 'Одоогийн хуудаснаас харьцангуй зам: `about.html`, `../img/a.png`.'],
          ['alt', 'Зургийн текстэн тайлбар — хүртээмж ба SEO-д чухал.'],
          ['Fragment (#id)', 'Хуудасны тодорхой id-тай элемент рүү үсрэх холбоос.'],
        ],
        recap: [
          'Гарчиг = **бүтэц** (h1 → h6, алгасахгүй); хэмжээг CSS тохируулна.',
          '`<a href>` absolute, relative, `#id`, `mailto:`; текст нь утгатай байх.',
          '`ul`/`ol` → `li`; зураг бүрт **alt**.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          q: 'Цэс ба зураг',
          brief: '3 элементтэй **`ul`** цэс хий — элемент бүр `a` холбоос агуулна. Мөн **`alt`** тайлбартай **`img`** нэм.',
          starter: '<body>\n  <nav>\n    <!-- ul > li > a -->\n  </nav>\n  <!-- img -->\n</body>',
          checks: [
            { label: '`ul` дотор 3+ `li`', exists: 'ul li', min: 3 },
            { label: 'Цэсний холбоосууд (`li a`)', exists: 'li a', min: 3 },
            { label: '`img` байна', exists: 'img' },
            { label: '`img` хоосон биш `alt`-тай', attr: { sel: 'img', name: 'alt', nonEmpty: true } },
          ],
          hint: '`<ul><li><a href="index.html">Нүүр</a></li> …</ul>` ба `<img src="logo.png" alt="Сайтын лого">`',
          solution:
            '<body>\n  <nav>\n    <ul>\n      <li><a href="index.html">Нүүр</a></li>\n      <li><a href="about.html">Тухай</a></li>\n      <li><a href="#contact">Холбоо барих</a></li>\n    </ul>\n  </nav>\n  <img src="logo.png" alt="Сайтын лого">\n</body>',
          why: 'Цэс бол утгаараа холбоосуудын **жагсаалт** тул `ul > li > a` бүтэц зөв. `alt` нь зураг харагдахгүй үед түүний утгыг дамжуулна.',
        },
        {
          t: 'choice',
          q: '`pages/about.html` хуудаснаас сайтын root дахь `index.html` руу харьцангуй холбоос аль нь вэ?',
          options: ['`index.html`', '`../index.html`', '`./pages/index.html`', '`#index`'],
          a: 1,
          why: '`../` нь `pages` хавтаснаас нэг дээш гарна → root дахь `index.html`.',
        },
        {
          t: 'tf',
          q: 'Текстийг томоор харуулахын тулд `<h1>` ашиглах нь зөв арга.',
          a: false,
          why: 'Гарчгийн түвшин нь **бүтцийг** заана. Хэмжээ, өнгийг CSS-ээр тохируулна.',
        },
        {
          t: 'choice',
          q: 'Аль холбоосын текст хамгийн зөв бэ?',
          options: ['«Энд дарна уу»', '«Холбоос»', '«2026 оны тайланг татах (PDF)»', '«…»'],
          a: 2,
          why: 'Дэлгэц уншигч ба хайлтын систем холбоосыг текстээр нь ойлгоно — **хаашаа** очихыг хэл.',
        },
        {
          t: 'match',
          q: 'Тагийг утгатай нь холбо',
          pairs: [
            ['<strong>', 'Утгын хувьд чухал текст'],
            ['<ol>', 'Дугаартай жагсаалт'],
            ['<blockquote>', 'Урт ишлэл'],
            ['<br>', 'Мөр таслах'],
          ],
        },
        {
          t: 'choice',
          q: 'Зөвхөн чимэглэлийн (утгагүй) зурагт alt-ыг яаж бичих вэ?',
          options: ['`alt=""` — хоосон', '`alt`-ийг огт бичихгүй', '`alt="image"`', '`alt="decoration"`'],
          a: 0,
          why: 'Хоосон `alt=""` гэвэл дэлгэц уншигч тэр зургийг алгасна. `alt`-ийг огт орхивол файлын нэрийг уншиж магадгүй.',
        },
        {
          t: 'bughunt',
          q: 'Аюулгүй байдлын дутуу мөрийг ол',
          lines: ['<p>Манай хамтрагчид:</p>', '<a href="https://partner.example" target="_blank">Хамтрагч</a>', '<a href="about.html">Тухай</a>'],
          bug: 1,
          why: '`target="_blank"` үед `rel="noopener"` нэм — эс бөгөөс шинэ хуудас `window.opener`-ээр анхны хуудсыг өөрчилж болно.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u21l3',
      kind: 'lesson',
      icon: '🏛️',
      title: 'Семантик HTML ба хүртээмж',
      subtitle: 'header, nav, main, article, section, aside, footer, a11y',
      teach: {
        lead:
          '**Семантик** элемент нь агуулгын **утгыг** хэлдэг: «энэ бол навигаци», «энэ бол гол агуулга». `div` бол утгагүй хайрцаг. ' +
          'Зөв семантик нь хайлтын систем (SEO), дэлгэц уншигч (хүртээмж) болон бусад хөгжүүлэгчид кодыг ойлгоход тусалдаг.',
        sections: [
          {
            h: 'Хуудасны landmark элементүүд',
            code: {
              lang: 'html',
              run: false,
              src: `<body>
  <header>
    <a href="/">Лого</a>
    <nav aria-label="Үндсэн цэс">…</nav>
  </header>
  <main>
    <article>
      <h1>Нийтлэлийн гарчиг</h1>
      <section>
        <h2>Эхний хэсэг</h2>
        <p>…</p>
      </section>
      <figure>
        <img src="chart.png" alt="2026 оны борлуулалтын график">
        <figcaption>Зураг 1. Сарын борлуулалт</figcaption>
      </figure>
    </article>
    <aside>Холбоотой нийтлэлүүд</aside>
  </main>
  <footer>© 2026</footer>
</body>`,
            },
            table: {
              head: ['Элемент', 'Утга'],
              rows: [
                ['`header`', 'Хуудас/хэсгийн толгой: лого, гарчиг, цэс'],
                ['`nav`', 'Гол навигацийн холбоосууд'],
                ['`main`', 'Хуудасны **гол** агуулга — хуудсанд нэг л байна'],
                ['`article`', 'Бие даан утгатай агуулга: нийтлэл, пост, бүтээгдэхүүний карт'],
                ['`section`', 'Гарчигтай сэдвийн бүлэг'],
                ['`aside`', 'Гол агуулгатай холбоотой, гэхдээ туслах мэдээлэл'],
                ['`footer`', 'Хөл: зохиогч, холбоо барих, copyright'],
                ['`figure` / `figcaption`', 'Зураг, график, кодын жишээ ба тайлбар'],
              ],
            },
          },
          {
            h: 'div ба span хэзээ?',
            p: [
              'Утгатай элемент байхгүй, зөвхөн **загварчлах** зорилгоор бүлэглэх бол `div` (блок) эсвэл `span` (мөр дотор). ' +
                'Гэхдээ товчлуурыг `div`-ээр хийж болохгүй — `<button>` гарнаас удирдагдах, focus авах, дэлгэц уншигчид «товч» гэж зарлагдах зэргийг үнэгүй өгдөг.',
            ],
          },
          {
            h: 'Хүртээмж (accessibility, a11y)',
            list: [
              'Бүх зурагт утгатай `alt`; бүх input-д `<label>`.',
              'Гарнаас (Tab, Enter, Space) бүх зүйл ажиллах ёстой — тиймээс `button`, `a`, `input` гэх мэт жинхэнэ элемент хэрэглэ.',
              'Өнгөөр л мэдээлэл өгөхгүй (улаан = алдаа гэхээс гадна текстээр бич); текст ба дэвсгэрийн **контраст** хангалттай.',
              '`aria-*` attribute нь семантик элемент байхгүй үед л нэмэлт тайлбар өгнө — «эхлээд жинхэнэ HTML».',
            ],
            note: 'Хүртээмжтэй хуудас бүх хүнд илүү ойлгомжтой: удаан интернэт, жижиг дэлгэц, гэмтсэн хулгана — бүгдэд ашигтай.',
          },
        ],
        terms: [
          ['Семантик элемент', 'Агуулгын утгыг илэрхийлдэг элемент (nav, main, article…).'],
          ['Landmark', 'Дэлгэц уншигчийн үсрэн шилжих хуудасны гол хэсгүүд.'],
          ['a11y', 'Accessibility — хүртээмж (a + 11 үсэг + y).'],
          ['ARIA', 'Нэмэлт хүртээмжийн attribute-ууд (aria-label г.м.).'],
        ],
        recap: [
          'Утгаар нь сонго: header, nav, **main (нэг)**, article, section, aside, footer.',
          '`div`/`span` — утгагүй бүлэглэл; товчинд **`button`**.',
          'Хүртээмж: alt, label, гар, контраст; ARIA сүүлийн сонголт.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          q: 'Семантик хуудасны бүтэц',
          brief: '`header` (дотор нь `nav`), **`main`** (дотор нь нэг `article`, түүнд `h2`) ба `footer` бүхий хуудас бич.',
          starter: '<body>\n  <!-- header > nav, main > article > h2, footer -->\n</body>',
          checks: [
            { label: '`header nav` байна', exists: 'header nav' },
            { label: '`main article` байна', exists: 'main article' },
            { label: '`article` дотор `h2`', exists: 'article h2' },
            { label: '`footer` байна', exists: 'footer' },
          ],
          hint: '`<header><nav>…</nav></header><main><article><h2>…</h2></article></main><footer>…</footer>`',
          solution:
            '<body>\n  <header>\n    <nav><a href="/">Нүүр</a></nav>\n  </header>\n  <main>\n    <article>\n      <h2>Мэдээ</h2>\n      <p>Агуулга…</p>\n    </article>\n  </main>\n  <footer>© 2026</footer>\n</body>',
          why: 'Landmark элементүүд нь дэлгэц уншигчид хуудасны хэсгүүд рүү шууд үсрэх боломж өгнө.',
        },
        {
          t: 'choice',
          q: 'Блог дахь нэг пост (гарчиг, огноо, агуулгатай, бие даан хуваалцаж болох) аль элемент вэ?',
          options: ['`<section>`', '`<article>`', '`<aside>`', '`<div>`'],
          a: 1,
          why: '`article` — тусдаа авахад утгатай агуулга. `section` бол том агуулга доторх сэдвийн бүлэг.',
        },
        {
          t: 'tf',
          q: 'Нэг хуудсанд хэд хэдэн `<main>` элемент байж болно.',
          a: false,
          why: '`main` нь хуудасны **гол** агуулга тул нэг л харагдах `main` байна.',
        },
        {
          t: 'choice',
          q: '`<div onclick="save()">Хадгалах</div>` юугаараа муу вэ?',
          options: ['div-д onclick ажилладаггүй', 'Гарнаас (Tab/Enter) ажиллахгүй, дэлгэц уншигч товч гэж мэдэхгүй', 'Хэт удаан ачаална', 'Ямар ч асуудалгүй'],
          a: 1,
          why: '`<button>` нь focus, Enter/Space, «товч» гэх утгыг үнэгүй өгдөг. div-д эдгээрийг өөрөө хийх хэрэгтэй болно.',
        },
        {
          t: 'match',
          q: 'Агуулгыг тохирох элементтэй холбо',
          pairs: [
            ['Сайтын гол цэс', '<nav>'],
            ['«Холбоотой нийтлэлүүд» хажуугийн хэсэг', '<aside>'],
            ['Зураг ба түүний тайлбар', '<figure> + <figcaption>'],
            ['Copyright, холбоо барих', '<footer>'],
          ],
        },
        {
          t: 'multi',
          q: 'Хүртээмжийг сайжруулах алхмууд аль нь вэ?',
          options: ['Зураг бүрт утгатай alt', 'Input бүрт label', 'Алдааг зөвхөн улаан өнгөөр харуулах', 'Товчинд <button> ашиглах', 'Бүх элементэд aria-label нэмэх'],
          a: [0, 1, 3],
          why: 'Өнгө дангаараа хангалтгүй; ARIA-г зөвхөн семантик элемент хүрэлцэхгүй үед нэмнэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u21l4',
      kind: 'lesson',
      icon: '📊',
      title: 'Хүснэгт',
      subtitle: 'table, thead, tbody, tr, th, td, caption, colspan',
      teach: {
        lead: 'Хүснэгт бол **хоёр хэмжээст өгөгдөл**-д (хуваарь, үнийн жагсаалт, дүн) зориулагдсан. Хуудасны layout хийхэд хүснэгт ашиглахгүй — үүнд CSS Grid/Flexbox бий.',
        sections: [
          {
            h: 'Бүтэц',
            code: {
              lang: 'html',
              run: false,
              src: `<table>
  <caption>Хичээлийн хуваарь</caption>
  <thead>
    <tr><th scope="col">Өдөр</th><th scope="col">Хичээл</th><th scope="col">Цаг</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Даваа</th><td>Python</td><td>09:00</td></tr>
    <tr><th scope="row">Мягмар</th><td colspan="2">Чөлөөт өдөр</td></tr>
  </tbody>
</table>`,
            },
            list: [
              '`<tr>` — мөр; `<td>` — өгөгдлийн нүд; `<th>` — **толгой** нүд.',
              '`<thead>`, `<tbody>`, `<tfoot>` — мөрүүдийг бүлэглэнэ (урт хүснэгт хэвлэхэд толгой давтагдана).',
              '`<caption>` — хүснэгтийн гарчиг; `scope="col|row"` — дэлгэц уншигчид аль толгой аль нүдийг тайлбарлахыг хэлнэ.',
              '`colspan="2"` — 2 багана нэгтгэнэ, `rowspan` — мөр нэгтгэнэ.',
            ],
          },
        ],
        terms: [
          ['th', 'Толгой нүд — багана/мөрийн нэр.'],
          ['colspan / rowspan', 'Нүдийг хэд хэдэн багана/мөрөөр сунгах.'],
          ['caption', 'Хүснэгтийн гарчиг.'],
        ],
        recap: ['Хүснэгт = **өгөгдөлд**, layout-д биш.', 'table → thead/tbody → tr → th/td; caption, scope.', 'colspan/rowspan — нүд нэгтгэх.'],
      },
      exercises: [
        {
          t: 'livehtml',
          q: 'Үнийн хүснэгт',
          brief: '**`caption`**-тай, `thead` дотор 2 `th` (Бараа, Үнэ), `tbody` дотор дор хаяж **3 мөр** бүхий хүснэгт бич.',
          starter: '<table>\n  <!-- caption, thead, tbody -->\n</table>',
          checks: [
            { label: '`caption` байна', exists: 'table caption' },
            { label: '`thead` дотор 2+ `th`', exists: 'thead th', min: 2 },
            { label: '`tbody` дотор 3+ мөр', exists: 'tbody tr', min: 3 },
          ],
          hint: '`<thead><tr><th>Бараа</th><th>Үнэ</th></tr></thead>` дараа нь `<tbody>` дотор `<tr><td>…</td><td>…</td></tr>` ×3',
          solution:
            '<table>\n  <caption>Үнийн жагсаалт</caption>\n  <thead><tr><th>Бараа</th><th>Үнэ</th></tr></thead>\n  <tbody>\n    <tr><td>Дэвтэр</td><td>2500₮</td></tr>\n    <tr><td>Үзэг</td><td>800₮</td></tr>\n    <tr><td>Цүнх</td><td>45000₮</td></tr>\n  </tbody>\n</table>',
          why: 'Толгой нүдийг `th`-ээр тэмдэглэвэл дэлгэц уншигч нүд бүрийг «Үнэ: 800₮» гэж уншдаг.',
        },
        {
          t: 'choice',
          q: 'Хуудсыг хоёр багана болгох (зүүн цэс, баруун агуулга) хамгийн зөв арга аль нь вэ?',
          options: ['`<table>` ашиглах', 'CSS Grid эсвэл Flexbox', '`<frameset>`', '`<br>`-ээр зай гаргах'],
          a: 1,
          why: 'Хүснэгт нь өгөгдөлд. Layout-д CSS Grid/Flexbox — уян хатан, responsive.',
        },
        {
          t: 'blank',
          q: 'Нэг нүдийг гурван багана дамнуулахын тулд `<td ___="3">` гэж бичнэ.',
          bank: ['colspan', 'rowspan', 'span', 'cols'],
          a: 'colspan',
          why: '`colspan` — багана, `rowspan` — мөр нэгтгэнэ.',
        },
        {
          t: 'predict',
          q: 'Хэдэн өгөгдлийн нүд (td) харагдах вэ?',
          code: '<table>\n  <tr><th>A</th><th>B</th></tr>\n  <tr><td>1</td><td>2</td></tr>\n  <tr><td colspan="2">3</td></tr>\n</table>',
          options: ['2', '3', '4', '5'],
          a: 1,
          norun: true,
          why: '`td` нь 1, 2, 3 — гурав. `th` бол толгой нүд, тоонд орохгүй; colspan нь нүдний тоог бус өргөнийг өөрчилнө.',
        },
        {
          t: 'tf',
          q: '`<th scope="col">` нь дэлгэц уншигчид тухайн толгой нүд **баганыг** тайлбарлаж буйг хэлнэ.',
          a: true,
          why: '`scope="col"` — багана, `scope="row"` — мөрийн толгой.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u21l5',
      kind: 'lesson',
      icon: '📝',
      title: 'Маягт (form)',
      subtitle: 'input төрлүүд, label, name, validation, GET vs POST',
      teach: {
        lead: 'Маягт нь хэрэглэгчээс өгөгдөл авах гол хэрэгсэл — нэвтрэх, бүртгүүлэх, хайх, захиалах. HTML нь браузерт **шалгалт (validation)**, тохирох гар (утсан дээр) зэргийг үнэгүй өгдөг.',
        sections: [
          {
            h: 'Маягтын бүтэц',
            code: {
              lang: 'html',
              run: false,
              src: `<form action="/signup" method="post">
  <label for="email">Имэйл</label>
  <input id="email" name="email" type="email" required>

  <label for="age">Нас</label>
  <input id="age" name="age" type="number" min="13" max="120">

  <label for="pw">Нууц үг</label>
  <input id="pw" name="password" type="password" minlength="8" required>

  <label><input type="checkbox" name="terms" required> Нөхцөлийг зөвшөөрч байна</label>

  <button type="submit">Бүртгүүлэх</button>
</form>`,
            },
            list: [
              '`action` — өгөгдөл илгээх хаяг; `method` — `get` эсвэл `post`.',
              '`name` — серверт очих **түлхүүр**. `name`-гүй талбар илгээгдэхгүй!',
              '`<label for="id">` ↔ `<input id="id">` — label дээр дарахад талбар идэвхжинэ, дэлгэц уншигч нэрийг нь уншина.',
              '`<button type="submit">` маягтыг илгээнэ; `type="button"` илгээхгүй.',
            ],
          },
          {
            h: 'Input төрлүүд ба validation',
            table: {
              head: ['Төрөл / attribute', 'Юу өгөх вэ'],
              rows: [
                ['`email`, `url`, `tel`', 'Формат шалгалт, утсанд тохирох гар'],
                ['`number` + `min`/`max`/`step`', 'Тоон хязгаар'],
                ['`date`, `time`, `color`, `range`', 'Браузерын сонгогч'],
                ['`required`', 'Хоосон бол илгээхгүй'],
                ['`minlength`, `maxlength`', 'Текстийн урт'],
                ['`pattern="[0-9]{8}"`', 'Regex-ээр шалгах (жишээ: 8 оронтой утас)'],
                ['`select > option`, `textarea`', 'Сонголт, урт текст'],
              ],
            },
            note: 'Браузерын шалгалт нь хэрэглэгчид **тав тухтай** боловч **аюулгүй байдлын** хамгаалалт биш — хэн ч HTML-ийг алгасаад шууд сервер рүү хүсэлт илгээж чадна. Сервер дээр **заавал** дахин шалга.',
          },
          {
            h: 'GET ба POST',
            table: {
              head: ['', 'GET', 'POST'],
              rows: [
                ['Өгөгдөл хаана', 'URL дээр: `/search?q=python`', 'Хүсэлтийн биед (body)'],
                ['Хэзээ', 'Хайлт, шүүлт — өгөгдөл **уншиж** авах', 'Бүртгэл, захиалга — өгөгдөл **өөрчлөх**'],
                ['Bookmark хийж болох', 'Тийм', 'Үгүй'],
                ['Нууц үг', '**Хэзээ ч** үгүй (түүх, лог-д үлдэнэ)', 'Тийм (HTTPS-ээр)'],
              ],
            },
          },
        ],
        terms: [
          ['name', 'Талбарын утгыг серверт илгээх түлхүүр.'],
          ['label', 'Талбарын нэр; `for` ↔ `id`-ээр холбогдоно.'],
          ['Client-side validation', 'Браузерын шалгалт — тав тухад, хамгаалалтад биш.'],
          ['GET / POST', 'Унших (URL-д) / өөрчлөх (body-д) хүсэлтийн аргууд.'],
        ],
        recap: [
          'Талбар бүрт **name** ба **label**.',
          'Төрөл (email, number…) + required, min/max, pattern = үнэгүй шалгалт.',
          'GET — уншихад, POST — өөрчлөхөд; нууц үг хэзээ ч GET-ээр биш.',
          'Серверт **заавал** дахин шалгана.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          q: 'Нэвтрэх маягт',
          brief: '`method="post"` маягт: `label`-тай **email** талбар (required), `label`-тай **password** талбар (minlength 8), **submit** товч.',
          starter: '<form>\n  <!-- email, password, submit -->\n</form>',
          checks: [
            { label: 'Маягт `method="post"`', attr: { sel: 'form', name: 'method', value: 'post' } },
            { label: '`type="email"` талбар', exists: 'input[type="email"][required]' },
            { label: '`type="password"` minlength-тэй', exists: 'input[type="password"][minlength]' },
            { label: '2+ `label`', exists: 'label', min: 2 },
            { label: 'Submit товч', exists: 'button[type="submit"], input[type="submit"]' },
          ],
          hint: '`<label for="e">Имэйл</label><input id="e" name="email" type="email" required>`',
          solution:
            '<form method="post">\n  <label for="e">Имэйл</label>\n  <input id="e" name="email" type="email" required>\n  <label for="p">Нууц үг</label>\n  <input id="p" name="password" type="password" minlength="8" required>\n  <button type="submit">Нэвтрэх</button>\n</form>',
          why: 'Нууц үгтэй маягтыг POST-оор илгээнэ; `type="email"` нь формат шалгалт ба тохирох гарыг өгнө.',
        },
        {
          t: 'choice',
          q: 'Маягт илгээгдсэн ч сервер нэг талбарын утгыг хүлээж аваагүй. Хамгийн магадлалтай шалтгаан?',
          options: ['Талбарт `name` attribute байхгүй', 'Талбарт `id` байхгүй', 'Label буруу өнгөтэй', '`placeholder` байхгүй'],
          a: 0,
          why: 'Серверт `name=утга` хэлбэрээр очдог — `name`-гүй талбар илгээгдэхгүй.',
        },
        {
          t: 'tf',
          q: '`required`, `pattern` зэрэг браузерын шалгалт байгаа бол серверт дахин шалгах шаардлагагүй.',
          a: false,
          why: 'Хэн ч браузерыг алгасаж хүсэлт илгээж чадна (curl, Postman). Сервер **заавал** шалгана.',
        },
        {
          t: 'match',
          q: 'Талбарыг тохирох төрөлтэй холбо',
          pairs: [
            ['Төрсөн огноо', 'type="date"'],
            ['Утасны дугаар', 'type="tel"'],
            ['Тоо ширхэг (1–10)', 'type="number" min="1" max="10"'],
            ['Урт сэтгэгдэл', '<textarea>'],
          ],
        },
        {
          t: 'choice',
          q: 'Хайлтын маягт (`/search?q=…`) аль method-оор илгээх нь зөв бэ?',
          options: ['GET', 'POST', 'PUT', 'DELETE'],
          a: 0,
          why: 'Хайлт өгөгдөл өөрчлөхгүй; GET бол URL-ийг хуваалцах, bookmark хийх боломжтой.',
        },
        {
          t: 'blank',
          q: 'Label дээр дарахад талбар идэвхжихийн тулд `<label for="x">` нь талбарын `___="x"`-тэй таарах ёстой.',
          bank: ['id', 'name', 'class', 'value'],
          a: 'id',
          why: '`for` нь **id**-г заадаг. (`name` бол серверт очих түлхүүр.)',
        },
        {
          t: 'bughunt',
          q: 'Энэ маягтын аль мөр нууц үгийг аюулгүй бус болгож байна вэ?',
          lines: ['<form action="/login" method="get">', '  <input name="user" required>', '  <input name="password" type="password" required>', '  <button>Нэвтрэх</button>', '</form>'],
          bug: 0,
          why: '`method="get"` бол нууц үг URL-д (`/login?password=…`) орж түүх, серверийн лог-д үлдэнэ. `post` ашигла.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u21l6',
      kind: 'code',
      icon: '⌨️',
      title: 'HTML-тэй ажиллах код',
      subtitle: 'Escape, жагсаалт үүсгэх, slug, link шалгах',
      teach: {
        lead: 'Вэб хөгжүүлэгч HTML-ийг ихэвчлэн **өгөгдлөөс** үүсгэдэг. Үүнд хамгийн чухал дүрэм: хэрэглэгчийн текстийг HTML-д оруулахаас өмнө **escape** хийх (XSS халдлагаас сэргийлэх).',
        sections: [
          {
            h: 'Escape — < > & " тэмдэгтүүдийг хувиргах',
            code: {
              lang: 'js',
              src: "const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;')\n\nconst comment = '<script>alert(1)</script>'\nconsole.log(escapeHtml(comment))   // таг биш, энгийн текст болж харагдана",
            },
            note: '`&`-ийг **хамгийн түрүүнд** хувирга — эс бөгөөс `&lt;`-ийн `&` дахин хувирна.',
          },
          {
            h: 'Өгөгдлөөс жагсаалт',
            code: {
              lang: 'js',
              src: "const items = ['HTML', 'CSS', 'JS']\nconst html = '<ul>' + items.map(x => `<li>${x}</li>`).join('') + '</ul>'\nconsole.log(html)",
            },
          },
        ],
        terms: [
          ['XSS', 'Cross-site scripting — хэрэглэгчийн текстээр хор хөнөөлтэй скрипт оруулах халдлага.'],
          ['Escape', 'Тусгай тэмдэгтийг (`<` → `&lt;`) текст болгон харуулах хувиргалт.'],
          ['Slug', 'URL-д тохирох жижиг үсэг, зураастай нэр: `my-first-post`.'],
        ],
        recap: ['Хэрэглэгчийн текстийг HTML-д **escape** хийж оруул.', '`map` + `join("")` — өгөгдлөөс HTML.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'HTML escape',
          brief: '`escapeHtml(s)` функц бич: `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`.',
          fn: 'escapeHtml',
          starter: 'function escapeHtml(s) {\n  \n}\n',
          cases: [
            { args: ['<b>hi</b>'], expect: '&lt;b&gt;hi&lt;/b&gt;' },
            { args: ['Tom & Jerry'], expect: 'Tom &amp; Jerry' },
            { args: ['say "hi"'], expect: 'say &quot;hi&quot;' },
            { args: ['&lt;'], expect: '&amp;lt;' },
          ],
          hint: '`s.replace(/&/g, "&amp;")` эхлээд, дараа нь `<`, `>`, `"`.',
          solution: "function escapeHtml(s) {\n  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;')\n}",
        },
        {
          t: 'code',
          q: 'Жагсаалт үүсгэх',
          brief: 'Мөрүүдийн массив ба `ordered` (boolean) авч `<ul>` эсвэл `<ol>` HTML мөр буцаах `listHtml(items, ordered)` бич. Хоосон бол `""`.',
          fn: 'listHtml',
          starter: 'function listHtml(items, ordered) {\n  \n}\n',
          cases: [
            { args: [['a', 'b'], false], expect: '<ul><li>a</li><li>b</li></ul>' },
            { args: [['x'], true], expect: '<ol><li>x</li></ol>' },
            { args: [[], false], expect: '' },
          ],
          hint: 'Таг = ordered ? "ol" : "ul"; `items.map(x => "<li>" + x + "</li>").join("")`',
          solution: "function listHtml(items, ordered) {\n  if (!items.length) return ''\n  const tag = ordered ? 'ol' : 'ul'\n  return `<${tag}>` + items.map(x => `<li>${x}</li>`).join('') + `</${tag}>`\n}",
        },
        {
          t: 'code',
          q: 'URL slug',
          brief: 'Гарчгийг URL slug болго: жижиг үсэг, латин үсэг/тооноос бусдыг `-` болгож, давхар `-`-ийг нэг болгоод, эхлэл/төгсгөлийн `-`-ийг хас. `slugify("Hello, World!") → "hello-world"`',
          fn: 'slugify',
          starter: 'function slugify(title) {\n  \n}\n',
          cases: [
            { args: ['Hello, World!'], expect: 'hello-world' },
            { args: ['  CSS   Grid 101  '], expect: 'css-grid-101' },
            { args: ['---'], expect: '' },
          ],
          hint: '`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")`',
          solution: "function slugify(title) {\n  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')\n}",
        },
        {
          t: 'code',
          q: 'Гадаад холбоос уу?',
          brief: '`isExternal(href, host)` — `http://` эсвэл `https://`-ээр эхэлсэн бөгөөд host нь өгсөн `host`-оос **өөр** бол `true`. Харьцангуй зам, `#`, `mailto:` бол `false`.',
          fn: 'isExternal',
          starter: 'function isExternal(href, host) {\n  \n}\n',
          cases: [
            { args: ['https://google.com/search', 'mysite.mn'], expect: true },
            { args: ['https://mysite.mn/about', 'mysite.mn'], expect: false },
            { args: ['about.html', 'mysite.mn'], expect: false },
            { args: ['mailto:a@b.mn', 'mysite.mn'], expect: false },
          ],
          hint: '`/^https?:\\/\\//.test(href)` шалгаад `new URL(href).host !== host`.',
          solution: 'function isExternal(href, host) {\n  if (!/^https?:\\/\\//.test(href)) return false\n  return new URL(href).host !== host\n}',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u21b1',
      kind: 'boss',
      icon: '👑',
      title: 'HTML — Шалгалт',
      subtitle: 'Бүтэц, текст, семантик, хүснэгт, маягт',
      teach: {
        lead: 'HTML хэсгийн бүх ойлголтыг шалгана. Зүрхээ алдвал дахин эхэлнэ — эхлээд дүгнэлтээ уншаарай.',
        sections: [
          {
            h: 'Дүгнэлт',
            list: [
              'Араг яс: doctype → html(lang) → head(meta charset, viewport, title) → body.',
              'Элементийг дотроос нь хаана; void элемент (img, input, br) хаагдахгүй; id ганц, class давтагдана.',
              'Гарчиг = бүтэц; холбоосын текст утгатай; зураг бүрт alt; target=_blank + rel=noopener.',
              'Семантик: header, nav, main (нэг), article, section, aside, footer; товчинд button.',
              'Хүснэгт өгөгдөлд: thead/tbody, th(scope), caption, colspan.',
              'Маягт: name + label, input төрөл ба validation; GET — унших, POST — өөрчлөх; серверт заавал шалга.',
            ],
          },
        ],
        terms: [],
        recap: ['Бүтэц, утга, хүртээмж, аюулгүй байдал — HTML-ийн дөрвөн тулгуур.'],
      },
      exercises: [
        { t: 'choice', q: 'Кирилл үсэг зөв харагдахад head-д юу заавал байх вэ?', options: ['<meta charset="UTF-8">', '<title>', '<link rel="stylesheet">', '<script>'], a: 0, why: 'Тэмдэгтийн кодчилол.' },
        { t: 'choice', q: 'Хуудасны гол агуулгыг аль элемент тэмдэглэх вэ?', options: ['<section>', '<main>', '<div id="main">', '<body>'], a: 1, why: '`main` — хуудсанд нэг, гол агуулга.' },
        { t: 'tf', q: '`<img>`-д alt өгөхгүй байж болно, учир нь зураг харагддаг.', a: false, why: 'Харж чадахгүй хүн, ачаалагдаагүй зураг — alt шаардлагатай.' },
        { t: 'choice', q: 'Нууц үгтэй маягтын method?', options: ['GET', 'POST', 'HEAD', 'Аль нь ч болно'], a: 1, why: 'GET нь URL-д нууц үг оруулна.' },
        { t: 'multi', q: 'Зөв үүрлэсэн мөрүүдийг сонго', options: ['<p><em>a</em></p>', '<p><em>a</p></em>', '<ul><li>a</li></ul>', '<a><a>b</a></a>'], a: [0, 2], why: 'Дотор нээсэнийг эхэлж хаана; холбоос дотор холбоос байж болохгүй.' },
        { t: 'match', q: 'Холбо', pairs: [['<th>', 'Хүснэгтийн толгой нүд'], ['<label>', 'Талбарын нэр'], ['<nav>', 'Навигаци'], ['<figcaption>', 'Зургийн тайлбар']] },
        { t: 'blank', q: 'Серверт талбарын утгыг илгээх түлхүүр нь `___` attribute.', bank: ['name', 'id', 'class', 'for'], a: 'name', why: '`name=утга` хэлбэрээр очно.' },
        { t: 'choice', q: '`pages/blog/post.html`-ээс `pages/about.html` руу харьцангуй зам?', options: ['about.html', '../about.html', '../../about.html', '/about.html'], a: 1, why: '`blog`-оос нэг дээш = `pages`.' },
        {
          t: 'speed',
          q: 'HTML спид',
          seconds: 60,
          target: 8,
          questions: [
            q('Дугаартай жагсаалт?', ['<ol>', '<ul>', '<dl>', '<li>'], 0),
            q('Хаах таггүй элемент?', ['<input>', '<p>', '<div>', '<span>'], 0),
            q('Хуудсанд ганц байх attribute?', ['id', 'class', 'name', 'title'], 0),
            q('Шинэ таб нээх?', ['target="_blank"', 'rel="tab"', 'href="new"', 'open="tab"'], 0),
            q('Нийтлэлд тохирох элемент?', ['<article>', '<aside>', '<nav>', '<footer>'], 0),
            q('Нүд нэгтгэх (багана)?', ['colspan', 'rowspan', 'merge', 'span'], 0),
            q('Имэйл талбар?', ['type="email"', 'type="mail"', 'type="text@"', 'email="true"'], 0),
            q('Хоосон бол илгээхгүй?', ['required', 'pattern', 'min', 'value'], 0),
            q('Root элемент?', ['<html>', '<body>', '<head>', '<main>'], 0),
            q('Утсанд масштаб?', ['meta viewport', 'meta charset', 'title', 'link'], 0),
          ],
          why: 'HTML-ийн суурь ойлголтууд.',
        },
      ],
    },
  ],
}
