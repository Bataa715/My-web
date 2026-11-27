// Нэгж 22 — Загварын гудамж
// Эх сурвалж: HTML CSS JavaScript / Module 2 (HTML5 Tags and Structural Elements,
//   HTML5 Input Element, Insiders’ Viewpoints: Enhancing UX with HTML5, CSS: Styling HTML, CSS Frameworks)

export default {
  id: 'u22',
  town: 'Загварын гудамж',
  title: 'HTML5 элементүүд ба CSS',
  blurb:
    'Хуудсаа семантик элементүүдээр зохион байгуулж, ухаалаг input талбар нэмээд, CSS-ээр гоёж, ' +
    'Tailwind, Bootstrap зэрэг framework-ийн давуу, сул талыг ялгаж сурна.',
  hue: 290,
  icon: '🎨',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u22l1',
      kind: 'lesson',
      icon: '🏗️',
      title: 'HTML5 бүтцийн элементүүд',
      subtitle: 'div, article, section, header, footer, aside, figure, nav',
      teach: {
        lead:
          'HTML5-ийн tag-ууд **ойлгомжтой нэртэй**: дуу оруулах **audio**, график зурах **canvas** гэх мэт. ' +
          'Энэ хичээлээр хуудсыг **логик хэсгүүдэд** хуваах **бүтцийн (structural)** элементүүдийг үзнэ.',
        sections: [
          {
            h: 'Division-д суурилсан layout ба div',
            p: [
              '**Division-based layout**-д өөрөөр форматлах хэсэг бүрийг **тусдаа division**-д салгана: хуудасны ' +
                'гарчиг, сонгох tab-тай banner, зургийн хэсэг, текст ба thumbnail зургийн блокууд гэх мэт.',
              '`<div>` нь **HTML5-д шинээр нэмэгдээгүй** ч хуудас байрлуулахад сайн эхлэл. Дараа нь түүн дотор ' +
                'HTML5-ийн бүтцийн элементүүдийг ашиглана.',
            ],
          },
          {
            h: 'Семантик утга',
            p: [
              'Ихэнх HTML элемент **семантик утгатай** — агуулж буй өгөгдлийн **үүрэг эсвэл төрлийг** тайлбарладаг. ' +
                'Жишээ нь `<p>` бол текст агуулсан догол мөр.',
              'Харин `<div>` нь агуулгыг **логикоор бүлэглэхээс** өөр **семантик утгагүй**. Тиймээс ерөнхий `div` ' +
                'эсвэл `span`-ий оронд **зориулалтын элементүүдийг** хэрэглэ.',
            ],
          },
          {
            h: 'Бүтцийн гол элементүүд',
            table: {
              head: ['Элемент', 'Зориулалт'],
              rows: [
                ['`<article>`', 'Хуудасны бусад хэсгээс **ялгагдах бие даасан** блок — жишээ нь онлайн мэдээ.'],
                ['`<section>`', 'Баримтын **логик хуваалт** — онлайн гарын авлагын дугаарлагдсан бүлгүүд гэх мэт.'],
                ['`<header>`', 'Хуудас (эсвэл хэсгийн) **толгойнуудыг бүлэглэнэ**.'],
                ['`<footer>`', 'Хуудасны **доод хэсэг**.'],
                ['`<aside>`', 'Гол агуулгатай **холбоотой нэмэлт** мэдээлэл — гол яриаг тасалдуулахгүй.'],
                ['`<figure>`', 'Гол агуулгаас иш татагддаг **бие даасан** хэсэг — график, зураг, кодын хэсэг.'],
                ['`<figcaption>`', '`figure`-ийн агуулгын **тайлбар (caption)**.'],
                ['`<nav>`', '**Навигацийн холбоосуудыг** бүлэглэх тохиромжтой tag.'],
              ],
            },
            example:
              '<article>\n  <header><h1>Шинэ мэдээ</h1></header>\n  <section>\n    <h2>Нэгдүгээр хэсэг</h2>\n    <p>...</p>\n  </section>\n  <aside>Холбоотой холбоосууд</aside>\n  <figure>\n    <img src="chart.png" alt="График">\n    <figcaption>Зураг 1. Борлуулалт</figcaption>\n  </figure>\n  <footer>© 2026</footer>\n</article>',
          },
          {
            h: 'Comment',
            p: [
              'HTML-ийн **comment** нь кодыг юу хийдгийг тайлбарлахад тусалдаг. Хэрэглэгч эх кодыг үзэхгүй бол ' +
                'браузер comment-ыг **харуулахгүй**.',
            ],
            example: '<!-- Энэ бол тайлбар -->',
          },
        ],
        terms: [
          ['Семантик элемент', 'Агуулгын үүрэг/төрлийг илэрхийлдэг элемент — article, nav гэх мэт.'],
          ['div', 'Семантик утгагүй, зөвхөн бүлэглэх ерөнхий контейнер.'],
          ['article', 'Бие даасан, ялгагдах агуулгын блок.'],
          ['section', 'Баримтын логик хуваалт.'],
          ['aside', 'Гол агуулгатай холбоотой нэмэлт мэдээлэл.'],
          ['figure / figcaption', 'Бие даасан зураг/график ба түүний тайлбар.'],
          ['nav', 'Навигацийн холбоосуудын бүлэг.'],
        ],
        recap: [
          '`div` — layout-ын эхлэл, гэхдээ **семантик утгагүй**.',
          '**article** = бие даасан блок; **section** = логик хуваалт; **header/footer** = толгой/хөл.',
          '**aside** = нэмэлт; **figure + figcaption** = зураг ба тайлбар; **nav** = навигаци.',
          'Comment-ыг браузер харуулахгүй — зөвхөн эх кодонд харагдана.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Элементийг зориулалттай нь холбо',
          pairs: [
            ['<article>', 'Бие даасан мэдээ, нийтлэл'],
            ['<section>', 'Гарын авлагын бүлэг'],
            ['<nav>', 'Навигацийн холбоосууд'],
            ['<aside>', 'Холбоотой нэмэлт мэдээлэл'],
            ['<figcaption>', 'Зургийн тайлбар'],
          ],
        },
        {
          t: 'tf',
          q: '<div> tag нь HTML5-д шинээр нэмэгдсэн семантик элемент.',
          a: false,
          why: 'div нь HTML5-ээс өмнө байсан бөгөөд семантик утгагүй.',
        },
        {
          t: 'choice',
          q: 'Видео дээрх графикийг гол агуулгаас иш татах бие даасан хэсэг болгоход аль tag тохирох вэ?',
          options: ['<span>', '<figure>', '<nav>', '<header>'],
          a: 1,
          why: 'figure нь зураг, график, кодын хэсгийг embed хийнэ.',
        },
        {
          t: 'choice',
          q: 'Яагаад div-ийн оронд article, section гэх мэт элемент хэрэглэх нь зүйтэй вэ?',
          options: [
            'Тэд илүү хурдан ачаалдаг',
            'Тэд агуулгын үүрэг/төрлийг илэрхийлдэг семантик утгатай',
            'Тэд CSS шаарддаггүй',
            'div ажиллахаа больсон',
          ],
          a: 1,
          why: 'Dedicated элементүүд нь div-ээс илүү тодорхой утга илэрхийлнэ.',
        },
        {
          t: 'blank',
          q: 'Хуудасны доод хэсгийг ___ элементээр тодорхойлно.',
          bank: ['footer', 'header', 'aside', 'main'],
          a: 'footer',
          why: 'footer = хуудасны доод хэсэг.',
        },
        {
          t: 'tf',
          q: 'Хэрэглэгч эх кодыг үзэхгүй бол браузер HTML comment-ыг харуулдаггүй.',
          a: true,
          why: 'Comment нь зөвхөн хөгжүүлэгчид зориулагдсан.',
        },
        {
          t: 'choice',
          q: 'Онлайн гарын авлагын дугаарлагдсан бүлгүүдийг ялгахад аль элемент тохирох вэ?',
          options: ['<section>', '<figure>', '<aside>', '<footer>'],
          a: 0,
          why: 'section нь logical separation — numbered chapters.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22l2',
      kind: 'lesson',
      icon: '⌨️',
      title: 'HTML5 input-ийн attribute-ууд',
      subtitle: 'color, date, email, number, range, tel, url, datalist',
      teach: {
        lead:
          'HTML5 нь form-д зориулсан **шинэ input төрлүүд** нэмсэн. Тэд **виртуал гарыг тохируулж**, ' +
          '**validation-ийг суулгаж** өгдөг тул хэрэглэгчийн туршлагыг сайжруулна. Гэхдээ бүх браузер ' +
          'бүгдийг нь дэмждэггүй тул **fallback** бэлдэх хэрэгтэй.',
        sections: [
          {
            h: 'Input төрлүүд',
            table: {
              head: ['Төрөл', 'Юу хийдэг вэ'],
              rows: [
                ['`color`', 'Өнгө сонгох цонх. Дэмжихгүй браузерт **энгийн текст талбар** болно.'],
                ['`date`', 'Он, сар, өдөр — **цагийн бүсгүй**. Харагдах байдал браузер бүрт өөр.'],
                ['`datetime-local`', 'Огноо + цаг (AM/PM), **цагийн бүсгүй**; Chrome-д календарь + spinner.'],
                ['`email`', 'Текст талбар мэт харагдах ч **имэйлийн формат** таарахгүй бол санал хүсэлт өгнө.'],
                ['`number`', 'Тоон утга; `min`, `max`, `step` тохируулж болно.'],
                ['`range`', '**Slider** — min, max хооронд. Утгыг харуулахад **нэмэлт JavaScript** хэрэгтэй.'],
                ['`search`', '`text`-ээс голдуу **загвараар** ялгаатай; WebKit браузер саяхны хайлтын түүх харуулна; Safari-д булан нь бөөрөнхий.'],
                ['`tel`', 'Утасны дугаар. **Зөвхөн тоо шаарддаггүй** (+, - тэмдэгт байдаг) — шалгахын тулд өөрөө `pattern` өг.'],
                ['`url`', 'Зөв форматтай **вэб хаяг** эсэхийг шалгана.'],
              ],
            },
            example:
              '<input type="number" min="5" max="10">\n<input type="range" min="0" max="100">\n<input type="tel" pattern="[0-9]{8}">',
          },
          {
            h: 'datalist, placeholder, required',
            list: [
              '`<input list="fruits">` + `<datalist id="fruits">` — **санал болгох** сонголтууд (**auto-complete**). `select`-ээс ялгаатай нь зөвхөн **санал**.',
              '**placeholder** — талбарт формат ямар байхыг **цайвар текстээр** сануулна. Хэрэглэгч бичихгүй бол form placeholder-ыг **илгээхгүй**.',
              '**required** — заавал ямар нэг текст бичих ёстой. Placeholder байсан ч энэ шаардлага хүчинтэй.',
            ],
            example:
              '<input list="fruits" placeholder="Жимс сонго" required>\n<datalist id="fruits">\n  <option value="Алим">\n  <option value="Банана">\n</datalist>',
          },
          {
            h: 'Браузер validation дэмжихгүй бол?',
            numbered: [
              '**JavaScript ба jQuery** library ашиглах.',
              'Цаг хугацааны явцад дэмжлэг нэмэгдэнэ гэж үзээд **эцсийн шалгалтыг сервер талд** хийх.',
              'Form-ийн **submit event handler**-т client талын validation хавсаргаж, илгээх үед **бүх талбарыг** шалгах.',
            ],
          },
          {
            h: 'Мэргэжилтнүүд: HTML5 ба хэрэглэгчийн туршлага',
            list: [
              'Шинэ input талбарууд **тохирох виртуал гар** харуулна — `email` талбарт @ болон .com товчтой гар гарна.',
              'HTML5 **native video** дэмжлэгтэй — хурдан, өндөр чанартай видео, мөн **SEO**-д эерэг.',
              '**Geolocation** дэмжлэг — байршилд суурилсан апп, үйлчилгээнд маш чухал.',
            ],
          },
        ],
        terms: [
          ['datalist', 'Input-д санал болгох сонголтуудын жагсаалт (auto-complete).'],
          ['placeholder', 'Талбарт цайвар өнгөөр харагдах жишээ текст.'],
          ['required', 'Талбарыг заавал бөглөхийг шаардах attribute.'],
          ['pattern', 'Утгыг шалгах regular expression загвар.'],
          ['Fallback validation', 'Браузер дэмжихгүй үед JS эсвэл сервер талд шалгах.'],
        ],
        recap: [
          '`color, date, datetime-local, email, number, range, search, tel, url` — HTML5 input төрлүүд.',
          '`tel` тоо шаарддаггүй — **pattern** өөрөө өг; `range`-ийн утгыг харуулахад JS хэрэгтэй.',
          '**datalist** = санал; **placeholder** = сануулга (илгээгдэхгүй); **required** = заавал.',
          'Дэмжлэггүй үед: **JS/jQuery**, **сервер тал**, эсвэл **submit handler**-т шалгах.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: 'Утасны дугаар оруулах `type="tel"` талбар дангаараа юу хийдэг вэ?',
          options: ['Зөвхөн тоо оруулахыг шаарддаг', 'Энгийн текст талбар өгдөг; шалгахын тулд pattern хэрэгтэй', 'Дугаар руу автоматаар залгадаг', 'Улсын кодыг нэмдэг'],
          a: 1,
          why: 'Утасны дугаарт +, - байж болох тул numeric-only шаарддаггүй.',
        },
        {
          t: 'match',
          q: 'Input төрлийг зориулалттай нь холбо',
          pairs: [
            ['type="range"', 'Min-max хоорондын slider'],
            ['type="email"', 'Имэйлийн формат шалгана'],
            ['type="url"', 'Вэб хаягийн формат шалгана'],
            ['type="color"', 'Өнгө сонгох цонх'],
          ],
        },
        {
          t: 'tf',
          q: 'Хэрэглэгч бичихгүй бол form placeholder текстийг утга болгон илгээдэг.',
          a: false,
          why: 'Placeholder текст submit хийгддэггүй.',
        },
        {
          t: 'choice',
          q: 'datalist ба select-ийн гол ялгаа юу вэ?',
          options: ['datalist-ийн сонголтууд зөвхөн санал', 'datalist зөвхөн тоо хүлээн авдаг', 'select нь auto-complete хийдэг', 'Ялгаагүй'],
          a: 0,
          why: 'Datalist options are only suggestions — auto-complete-д тохиромжтой.',
        },
        {
          t: 'multi',
          q: 'Браузер HTML5 validation-ийг дэмжихгүй үед хэрэглэж болох аргууд',
          options: ['JavaScript ба jQuery library', 'Эцсийн шалгалтыг сервер талд хийх', 'Submit event handler-т client validation хийх', 'Form-ийг бүрмөсөн устгах'],
          a: [0, 1, 2],
          why: 'Видеонд гурван сонголт дурдсан.',
        },
        {
          t: 'blank',
          q: 'Талбарыг заавал бөглүүлэхийн тулд ___ attribute нэмнэ.',
          bank: ['required', 'placeholder', 'pattern', 'list'],
          a: 'required',
          why: 'required = some text must be typed.',
        },
        {
          t: 'choice',
          q: 'range slider-ийн одоогийн утгыг хуудсан дээр харуулахад юу хэрэгтэй вэ?',
          options: ['Нэмэлт JavaScript', 'Зөвхөн CSS', 'datalist', 'Утга автоматаар харагдана'],
          a: 0,
          why: 'Range нь зөвхөн slider харуулна; утгыг харуулахад JS шаардлагатай.',
        },
        {
          t: 'multi',
          q: 'Мэргэжилтнүүдийн дурдсан HTML5-ийн UX давуу талууд',
          options: ['Input төрөлд тохирсон виртуал гар', 'Native video дэмжлэг ба SEO-д эерэг', 'Geolocation дэмжлэг', 'Flash plug-in-ийн шаардлага'],
          a: [0, 1, 2],
          why: 'HTML5 нь plug-in-ээс хамаардаггүй.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22l3',
      kind: 'lesson',
      icon: '🖌️',
      title: 'CSS — HTML-ийг загварчлах',
      subtitle: 'Cascading, selector, base style, нэгж',
      teach: {
        lead:
          '**CSS (Cascading Style Sheets)** бол HTML хуудасны **дээр давхарласан дизайн**. Энэ нь HTML элементүүд ' +
          '**хэрхэн харагдахыг** тодорхойлдог style sheet хэл. HTML5, JavaScript, CSS-ийг хослуулснаар **plug-in ' +
          '(Flash гэх мэт) шаардахгүй** баялаг интерактив хуудас desktop ба гар утсанд харуулж болно.',
        sections: [
          {
            h: 'Яагаад «cascading» вэ?',
            p: [
              'Хөгжүүлэгч CSS-ээр сайтын **хуудас бүрийн элемент бүрт нэгэн жигд** харагдах байдал өгч чаддаг. ' +
                '**Хүүхэд ба удамшсан элементүүд** эцэг элементэд тодорхойлсон загварыг ихэвчлэн **өвлөнө** (үл хамаарах тохиолдол байдаг).',
            ],
          },
          {
            h: 'Өгөгдөл ба дизайныг салгах',
            list: [
              '**Өгөгдлийг HTML**-ээр илгээж, **дизайныг CSS**-ээр түүн дээр хэрэглэнэ.',
              'Онцгой **хүртээмжийн хэрэгцээтэй** хүн дизайнгүйгээр хуудсыг харах боломжтой (жишээ нь **speech synthesizer**).',
              '**Хайлтын систем** дизайнд саадгүйгээр сайтыг индексжүүлнэ.',
            ],
            note:
              'Хүртээмжийн шаардлагыг хангаж чаддаг нь HTML markup-ыг **browser plug-in**-ээс давуу болгодог.',
          },
          {
            h: 'CSS-ээр юуг загварчлах вэ?',
            p: ['**Фонт, текст, өнгө, дэвсгэр, хэмжээ, хүрээ, зай, байршил, визуал эффект, хүснэгт ба жагсаалт.**'],
          },
          {
            h: 'CSS дүрмийн бүтэц ба selector',
            example: 'html-tag-name {\n  property: value;\n}\n\np { color: #333333; }\n#header { font-size: 2em; }\n.note { background-color: #FFFFCC; }',
            table: {
              head: ['Selector', 'Бичлэг', 'Жишээ'],
              rows: [
                ['Tag', 'Tag-ийн нэр', '`a`, `div`, `li`, `label`'],
                ['**id**', 'Өмнө нь **#**', '`#header`'],
                ['**class**', 'Өмнө нь **. (цэг)**', '`.note`'],
              ],
            },
          },
          {
            h: 'Base style-аас эхэл',
            example:
              'body {\n  background-color: #FFFFF0;  /* цагаавтар */\n  color: #000000;             /* хар фонт */\n  margin: 0;\n  padding: 0;                 /* ирмэг цонхны ирмэгтэй таарна */\n  text-align: left;\n  font-size: medium;          /* браузерын үндсэн хэмжээ */\n  font-family: sans-serif;\n}',
            list: [
              '**Өнгө** — Red-Green-Blue (**RGB**) **hexadecimal** утга.',
              '**Хэмжээ** — **px** (пиксел), **em** (фонтын хэмжээ × тоо), эсвэл **%**.',
              'Текст: **left, right, center**; float: **left, right**; босоо: **top, middle, bottom**.',
              'Фонт: тодорхой фонт, **serif / sans-serif / monospace**, эсвэл татаж авдаг фонт.',
            ],
            note: '**Sans-serif** гэдэг нь үсгийн ирмэгт жижиг «сүүл» байхгүй фонт.',
          },
        ],
        terms: [
          ['CSS', 'Cascading Style Sheets — HTML элементийн харагдах байдлыг тодорхойлох хэл.'],
          ['Cascading', 'Загварыг сайтын бүх хуудас, элементэд нэгэн жигд хэрэглэх; хүүхэд элемент өвлөнө.'],
          ['Selector', 'Загварыг аль элементэд хэрэглэхийг заах хэсэг: tag, #id, .class.'],
          ['em', 'Фонтын хэмжээг тоогоор үржүүлсэн харьцангуй нэгж.'],
          ['px', 'Пиксел — тогтмол нэгж.'],
          ['Hex өнгө', 'RGB-г #RRGGBB хэлбэрээр бичих.'],
        ],
        recap: [
          'CSS = HTML-ийн **дээрх дизайн**; HTML5 + JS + CSS → **plug-in-гүй** баялаг апп.',
          '**Өгөгдөл (HTML) ↔ дизайн (CSS)** салангид → хүртээмж, SEO.',
          'Selector: **tag**, **#id**, **.class**.',
          'Base style-ыг **body** дээр тогтоо; өнгө = **hex RGB**, хэмжээ = **px / em / %**.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'CSS selector-ыг бичлэгтэй нь холбо',
          pairs: [
            ['id selector', '#header'],
            ['class selector', '.note'],
            ['tag selector', 'p'],
          ],
        },
        {
          t: 'choice',
          q: 'CSS-ийг ихэвчлэн хаана бичихийг зөвлөдөг вэ?',
          options: ['Tag бүрийн style attribute-д', 'Head хэсэгт', 'Гадаад style sheet файлд', 'JavaScript дотор'],
          a: 2,
          why: 'The preference is to code CSS in external documents.',
        },
        {
          t: 'tf',
          q: 'Өгөгдөл ба дизайныг салгаснаар хайлтын систем сайтыг дизайнд саадгүй индексжүүлнэ.',
          a: true,
          why: 'Machines can index without the design interfering.',
        },
        {
          t: 'choice',
          q: '`em` нэгж юуг илэрхийлдэг вэ?',
          options: ['Пикселийн тоо', 'Фонтын хэмжээг заасан тоогоор үржүүлсэн хэмжээ', 'Дэлгэцийн хувь', 'Миллиметр'],
          a: 1,
          why: 'em = the size of the font multiplied by the specified number.',
        },
        {
          t: 'blank',
          q: 'CSS-д class selector-ийн өмнө ___ тэмдэг тавина.',
          bank: ['.', '#', '@', '$'],
          a: '.',
          why: 'Class = цэг, id = #.',
        },
        {
          t: 'multi',
          q: 'CSS-ээр загварчилж болох зүйлс',
          options: ['Фонт ба текст', 'Өнгө ба дэвсгэр', 'Хүрээ, зай, байршил', 'Серверийн өгөгдлийн сан'],
          a: [0, 1, 2],
          why: 'CSS нь зөвхөн харагдах байдлыг хариуцна.',
        },
        {
          t: 'tf',
          q: 'Хүүхэд элементүүд эцэг элементэд тодорхойлсон загварыг ихэвчлэн өвлөдөг.',
          a: true,
          why: 'Гэхдээ үл хамаарах тохиолдол бий.',
        },
        {
          t: 'choice',
          q: 'CSS-д өнгийг ихэвчлэн ямар хэлбэрээр заахыг зөвлөсөн бэ?',
          options: ['RGB hexadecimal утга', 'Зөвхөн англи нэр', 'CMYK хувь', 'Binary код'],
          a: 0,
          why: 'Red-Green-Blue (RGB) hexadecimal light values.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22l4',
      kind: 'lesson',
      icon: '📐',
      title: 'Layout ба CSS холбох арга',
      subtitle: 'Fluid vs fixed, inline / internal / external',
      teach: {
        lead:
          'Сайтын дизайныг тодорхойлоход хамгийн чухал шийдвэрийн нэг бол **fluid** эсвэл **fixed** layout сонгох. ' +
          'Мөн CSS-ийг HTML-тэй **гурван аргаар** холбож болох бөгөөд тэдгээр нь **давуу эрэмбэтэй**.',
        sections: [
          {
            h: 'Fluid ба fixed layout',
            table: {
              head: ['', 'Fluid', 'Fixed'],
              rows: [
                ['Өндөр, өргөн', '**Уян хатан** — браузерын цонх, OS, хэрэглэгчийн тохиргооноос хамаарч сунаж, агшина', '**Тогтмол** — ямар ч OS, браузерт ижил'],
                ['Голдуу ямар нэгжээр', '**% ба em**', '**px**'],
              ],
            },
            note: 'Аль layout-ыг сонгох нь **агуулгын төрөл, хэмжээ ба зорилтот хэрэглэгчээс** хамаарна.',
          },
          {
            h: 'CSS-ийг холбох 3 арга',
            table: {
              head: ['Арга', 'Хэрхэн', 'Давуу / сул тал'],
              rows: [
                ['**Inline**', 'Элемент дотор `style` attribute', 'Нэг элементэд; загвар олшрох тусам HTML **хурдан замбараагүй** болно'],
                ['**Internal**', '`<head>` доторх `<style>` tag', 'Нэг хуудсанд; хуудсыг **non-HTML кодоор бохирдуулна**; хуудас бүрт хуулбал **ачаалал удаашрна**'],
                ['**External**', '`<head>`-д `<link>` tag', '**Бүх сайтыг** загварчлана; **цэвэр HTML, жижиг хуудас**'],
              ],
            },
            example:
              '<!-- Inline -->\n<p style="color: red;">Улаан</p>\n\n<!-- Internal -->\n<style>\n  p { color: blue; }\n</style>\n\n<!-- External -->\n<link rel="stylesheet" href="styles.css">',
          },
          {
            h: 'Давуу эрэмбэ (precedence)',
            p: [
              'Гурвыг хослуулахыг зөвлөдөггүй ч **боломжтой**. Нэг элементэд хэд хэдэн арга зааж байвал **хамгийн өндөр ' +
                'эрэмбэтэй** нь бусдыг дарж хэрэглэгдэнэ:',
            ],
            numbered: ['**Inline** (хамгийн өндөр)', '**Internal**', '**External** (хамгийн бага)'],
          },
        ],
        terms: [
          ['Fluid layout', 'Хэмжээ нь цонхтой хамт өөрчлөгддөг layout (%, em).'],
          ['Fixed layout', 'Хэмжээ нь тогтмол layout (px).'],
          ['Inline CSS', 'Элементийн style attribute доторх загвар.'],
          ['Internal CSS', '<head> доторх <style> tag-ийн загвар.'],
          ['External CSS', '<link>-ээр холбосон тусдаа .css файл.'],
          ['Precedence', 'Хэд хэдэн загвар зөрчилдөхөд аль нь хэрэглэгдэх эрэмбэ.'],
        ],
        recap: [
          '**Fluid** = %, em — уян; **Fixed** = px — тогтмол. Сонголт = агуулга + хэрэглэгч.',
          '**Inline** (style attr) · **Internal** (<style>) · **External** (<link>).',
          'Бүх сайтад **external** хамгийн цэвэр.',
          'Эрэмбэ: **inline > internal > external**.',
        ],
      },
      exercises: [
        {
          t: 'order',
          q: 'CSS-ийн давуу эрэмбийг өндрөөс нь бага руу эрэмбэл',
          items: ['Inline CSS', 'Internal CSS', 'External CSS'],
          why: 'Inline > internal > external.',
        },
        {
          t: 'choice',
          q: 'Бүтэн вэбсайтыг нэгэн жигд загварчлахад аль арга хамгийн тохиромжтой вэ?',
          options: ['Inline', 'Internal', 'External', 'Аль нь ч биш'],
          a: 2,
          why: 'External нь бүх сайтыг загварчилж, HTML-ийг цэвэр, жижиг байлгана.',
        },
        {
          t: 'match',
          q: 'Аргыг tag-тай нь холбо',
          pairs: [
            ['Inline CSS', 'style attribute'],
            ['Internal CSS', '<style> tag'],
            ['External CSS', '<link> tag'],
          ],
        },
        {
          t: 'choice',
          q: 'Fluid layout-д хэмжээг голдуу ямар нэгжээр заадаг вэ?',
          options: ['px', '% ба em', 'cm', 'pt'],
          a: 1,
          why: 'Fluid = percentages and ems; fixed = pixels.',
        },
        {
          t: 'tf',
          q: 'Fixed layout-ийн элементүүд браузерын цонхны хэмжээнээс хамааран сунаж, агшдаг.',
          a: false,
          why: 'Fixed-д хэмжээ тогтмол хэвээр.',
        },
        {
          t: 'choice',
          q: 'Internal CSS-ийг хуудас бүрт хуулбал юу болох вэ?',
          options: ['Хуудас бүрийн ачаалах хугацаа нэмэгдэнэ', 'Сайт хурдасна', 'SEO сайжирна', 'Юу ч өөрчлөгдөхгүй'],
          a: 0,
          why: 'Хуулбарласан style нь хуудас бүрийн load time-ыг нэмж, хэрэглэгчийг удаан хүлээлгэнэ.',
        },
        {
          t: 'blank',
          q: 'External CSS-ийг холбох `<link>` tag нь HTML-ийн ___ хэсэгт байрлана.',
          bank: ['head', 'body', 'footer', 'nav'],
          a: 'head',
          why: 'Link tag-ийг head хэсэгт нэмнэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22l5',
      kind: 'lesson',
      icon: '🧩',
      title: 'CSS framework-ууд',
      subtitle: 'Vanilla, Tailwind (utility), Bootstrap (component)',
      teach: {
        lead:
          '**Framework** нь кодоо бүтээх **суурь**. CSS framework-ууд нь navigation bar, form, grid зэрэг UI-г хурдан ' +
          'бүтээж, **responsive** (ямар ч дэлгэцэнд тохирох) сайт хийхэд тусална. Framework-ийг **төслийн эхнээс** ' +
          'сонгох ёстой тул төрлүүдийг нь мэдэх хэрэгтэй.',
        sections: [
          {
            h: 'Гурван сонголт',
            table: {
              head: ['Сонголт', 'Юу өгдөг', 'Давуу тал', 'Сул тал'],
              rows: [
                ['**Vanilla CSS**', 'Юу ч үгүй — бүгдийг өөрөө бичнэ', 'Бүрэн **эрх чөлөө**', 'Маш их **цаг, хүч**'],
                ['**Utility-first**', 'Нэг CSS property-д харгалзах **utility class**', 'Хурдан, **өнгө, зай, фонт нэгэн жигд**, загварлах эрх чөлөөтэй', 'HTML **урт, бөөгнөрсөн**; separation of concerns буурна; markup томорч **хуудас удаашрах** боломжтой'],
                ['**Component**', 'Бэлэн загвартай **компонент ба template**', 'Маш **хурдан**, CSS бага мэдлэг шаардана, загвар **нэгэн жигд**', 'Зөвхөн байгаа компонентоор **хязгаарлагдана**; ашиглахгүй кодын **нэмэлт ачаалал**'],
              ],
            },
          },
          {
            h: 'Tailwind CSS — utility-first',
            p: [
              '`text-align: center;` бичихийн оронд `class="text-center"` гэж бичнэ. Аюултай холбоосыг (доогуур зураастай, ' +
                'улаан, hover үед бараан улаан) vanilla CSS-д **хоёр тусдаа** дүрмээр бичих бол Tailwind-д **class attribute** дотор шууд бичнэ.',
            ],
            example:
              '<a class="underline text-red-600 hover:text-red-800" href="#">Устгах</a>\n\n<img class="w-16 md:w-32 lg:w-48" src="logo.png">',
            list: [
              '`hover:` бол **modifier** — хэрэглэгч хулганаа дээр нь аваачсан үед л хэрэглэгдэнэ.',
              '`md:` — дэлгэцийн өргөн **768px**-ээс их үед л хэрэглэгдэнэ (Tailwind-ийн **medium**).',
              'Дээрх зураг: үндсэндээ **w-16 (64px)**, medium дэлгэцэнд **w-32 (128px)**, large дэлгэцэнд **w-48 (192px)**.',
            ],
          },
          {
            h: 'Bootstrap — component framework',
            p: [
              'Bootstrap нь **feature-packed front-end toolkit**-ээр хурдан, responsive сайт бүтээх боломж олгодог. ' +
                'Аюултай холбоос нь бэлэн компонент тул зүгээр `link-danger` class нэмэхэд хангалттай.',
              'Товч, холбоос зэрэг тусдаа компонентоос гадна **бүтэн вэбсайтаас эхлээд энгийн sign-in хуудас** хүртэл **template** өгдөг.',
            ],
            example: '<a class="link-danger" href="#">Устгах</a>',
          },
        ],
        terms: [
          ['Vanilla CSS', 'Framework-гүй, цэвэр CSS.'],
          ['Utility class', 'Нэг CSS property-д харгалзах class — text-center гэх мэт.'],
          ['Tailwind CSS', 'Utility-first CSS framework.'],
          ['Modifier', 'Tailwind-д тодорхой нөхцөлд (hover, md:) л хэрэглэгдэх class-ийн угтвар.'],
          ['Bootstrap', 'Бэлэн компонент, template бүхий component CSS framework.'],
          ['Responsive', 'Ямар ч дэлгэцийн хэмжээнд тохирох.'],
        ],
        recap: [
          'Framework-ийг **эхнээс** сонго; **Vanilla** = эрх чөлөө, их хөдөлмөр.',
          '**Utility-first (Tailwind)** = нэг property → нэг class; `hover:`, `md:` modifier.',
          '**Component (Bootstrap)** = бэлэн компонент/template; хурдан, гэхдээ хязгаарлагдмал.',
          'Tailwind `md:` = **768px**-ээс дээш.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'CSS сонголтыг тайлбартай нь холбо',
          pairs: [
            ['Vanilla CSS', 'Бүх загварыг өөрөө бичнэ'],
            ['Tailwind CSS', 'Utility class-уудыг HTML-д нийлүүлнэ'],
            ['Bootstrap', 'Бэлэн компонент ба template'],
          ],
        },
        {
          t: 'choice',
          q: 'Tailwind-ийн `md:` modifier хэзээ хэрэглэгдэх вэ?',
          options: ['Үргэлж', 'Дэлгэцийн өргөн 768px-ээс их үед', 'Хулганаа дээр нь аваачихад', 'Гар утсан дээр л'],
          a: 1,
          why: 'Tailwind medium = 768px-ээс өргөн.',
        },
        {
          t: 'choice',
          q: 'Utility-first framework-ийн сул тал аль нь вэ?',
          options: [
            'Загварлах эрх чөлөөгүй',
            'HTML markup урт болж, хуудасны хэмжээ томрох боломжтой',
            'Өнгө, зайг нэгэн жигд байлгахад хэцүү',
            'Responsive дэмждэггүй',
          ],
          a: 1,
          why: 'Олон class нэмэгдэж download size өсөж, хуудсыг удаашруулж болзошгүй.',
        },
        {
          t: 'tf',
          q: 'CSS framework-ийг төслийн дунд хүссэн үедээ нэмэх нь хамгийн зөв арга.',
          a: false,
          why: 'Framework-ийг төслийн эхнээс ашиглах ёстой.',
        },
        {
          t: 'blank',
          q: 'Bootstrap-д аюултай холбоосыг ___ class-аар хийнэ.',
          bank: ['link-danger', 'text-red-600', 'hover:text-red', 'btn-ghost'],
          a: 'link-danger',
          why: 'Bootstrap-ийн бэлэн компонент.',
        },
        {
          t: 'choice',
          q: '`class="w-16 md:w-32 lg:w-48"` бүхий зураг large дэлгэцэнд ямар өргөнтэй вэ?',
          options: ['64px', '128px', '192px', '100%'],
          a: 2,
          why: 'lg:w-48 = 192px.',
        },
        {
          t: 'multi',
          q: 'Component framework-ийн давуу талууд',
          options: ['Маш хурдан хөгжүүлэлт', 'CSS-ийн бага мэдлэг хангалттай', 'Загвар нэгэн жигд', 'Хязгааргүй өөрчлөх эрх чөлөө'],
          a: [0, 1, 2],
          why: 'Component framework нь хэрэглэгчийг өгсөн компонентоор хязгаарладаг.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22l6',
      kind: 'code',
      icon: '⌨️',
      title: 'Form ба CSS логик',
      subtitle: 'Validation, selector, precedence, breakpoint',
      teach: {
        lead:
          'Браузер validation-ийг дэмждэггүй үед **JavaScript**-ээр өөрөө шалгах хэрэг гардаг. Мөн CSS-ийн ' +
          'дүрмийг (selector, precedence, breakpoint) кодоор илэрхийлж ойлголтоо бататгая.',
        sections: [
          {
            h: 'Энгийн шалгалтууд',
            example:
              'const isNumberInRange = (n, min, max) => n >= min && n <= max;\nconst looksLikeUrl = (s) => s.startsWith("http://") || s.startsWith("https://");',
          },
          {
            h: 'Selector-ийн эхний тэмдэгт',
            p: ['`#` бол id, `.` бол class, бусад нь tag. Мөрийн эхний тэмдэгтийг `s[0]` эсвэл `s.charAt(0)`-оор авна.'],
          },
          {
            h: 'Хамгийн их утгыг сонгох',
            p: ['Давуу эрэмбэ эсвэл breakpoint-ийг тооцохдоо **жагсаалтаас хамгийн тохирохыг** сонгох логик хэрэглэнэ.'],
            example: 'const RANK = { inline: 3, internal: 2, external: 1 };',
          },
        ],
        terms: [
          ['includes()', 'Мөр эсвэл массивт утга байгаа эсэхийг шалгана.'],
          ['startsWith()', 'Мөр тухайн угтвараар эхэлж байгаа эсэх.'],
          ['Breakpoint', 'Layout өөрчлөгдөх дэлгэцийн өргөний хязгаар.'],
        ],
        recap: [
          'Client validation = энгийн нөхцөл шалгах функцууд.',
          'Selector-ийн төрлийг **эхний тэмдэгт** тодорхойлно.',
          'Precedence/breakpoint = **эрэмбэ эсвэл хязгаарын** логик.',
        ],
      },
      exercises: [
        {
          t: 'code',
          q: 'Selector-ийн төрөл',
          brief: 'CSS selector авч `"id"`, `"class"`, эсвэл `"tag"` буцаах `selectorType` функц бич. `#`-ээр эхэлбэл id, `.`-аар эхэлбэл class, бусад нь tag.',
          fn: 'selectorType',
          starter: 'function selectorType(sel) {\n  \n}\n',
          cases: [
            { args: ['#header'], expect: 'id' },
            { args: ['.note'], expect: 'class' },
            { args: ['div'], expect: 'tag' },
            { args: ['li'], expect: 'tag' },
          ],
          hint: 'if (sel[0] === "#") return "id"; if (sel[0] === ".") return "class"; return "tag";',
          solution: 'function selectorType(sel) {\n  if (sel[0] === "#") return "id";\n  if (sel[0] === ".") return "class";\n  return "tag";\n}',
        },
        {
          t: 'code',
          q: 'Аль загвар ялах вэ?',
          brief:
            'Нэг элементэд хэрэглэгдсэн CSS аргуудын массив авч (`"inline"`, `"internal"`, `"external"`) хамгийн өндөр эрэмбэтэйг буцаах `winningStyle` функц бич. Хоосон массив бол `"none"`.',
          fn: 'winningStyle',
          starter: 'function winningStyle(sources) {\n  \n}\n',
          cases: [
            { args: [['external', 'inline']], expect: 'inline' },
            { args: [['external', 'internal']], expect: 'internal' },
            { args: [['external']], expect: 'external' },
            { args: [[]], expect: 'none' },
          ],
          hint: 'Эрэмбийг { inline: 3, internal: 2, external: 1 } гэж үзээд хамгийн ихийг ол.',
          solution:
            'function winningStyle(sources) {\n  const RANK = { inline: 3, internal: 2, external: 1 };\n  let best = "none";\n  for (const s of sources) {\n    if (best === "none" || RANK[s] > RANK[best]) best = s;\n  }\n  return best;\n}',
        },
        {
          t: 'code',
          q: 'Number input-ийн validation',
          brief:
            '`<input type="number" min max>`-ийг дуурайх `validateNumber(value, min, max)` функц бич. `value` нь мөр. Тоо биш эсвэл хоосон бол `"Тоо оруулна уу"`, ' +
            'min-ээс бага бол `"Хэт бага"`, max-аас их бол `"Хэт их"`, бусад үед `"OK"` буцаа.',
          fn: 'validateNumber',
          starter: 'function validateNumber(value, min, max) {\n  \n}\n',
          cases: [
            { args: ['7', 5, 10], expect: 'OK' },
            { args: ['3', 5, 10], expect: 'Хэт бага' },
            { args: ['12', 5, 10], expect: 'Хэт их' },
            { args: ['abc', 5, 10], expect: 'Тоо оруулна уу' },
            { args: ['', 5, 10], expect: 'Тоо оруулна уу' },
          ],
          hint: 'const n = Number(value); if (value.trim() === "" || Number.isNaN(n)) return "Тоо оруулна уу"; ...',
          solution:
            'function validateNumber(value, min, max) {\n  const n = Number(value);\n  if (value.trim() === "" || Number.isNaN(n)) return "Тоо оруулна уу";\n  if (n < min) return "Хэт бага";\n  if (n > max) return "Хэт их";\n  return "OK";\n}',
        },
        {
          t: 'code',
          q: 'Tailwind breakpoint',
          brief:
            'Дэлгэцийн өргөн (px) ба `{ base, md, lg }` class-ийн обьект авч тухайн өргөнд хэрэглэгдэх class-ийг буцаах `pickClass` функц бич. ' +
            'Өргөн **1024**-өөс их буюу тэнцүү бол `lg`, **768**-аас их буюу тэнцүү бол `md`, бусад үед `base`.',
          fn: 'pickClass',
          starter: 'function pickClass(width, classes) {\n  \n}\n',
          cases: [
            { args: [500, { base: 'w-16', md: 'w-32', lg: 'w-48' }], expect: 'w-16' },
            { args: [800, { base: 'w-16', md: 'w-32', lg: 'w-48' }], expect: 'w-32' },
            { args: [1280, { base: 'w-16', md: 'w-32', lg: 'w-48' }], expect: 'w-48' },
            { args: [768, { base: 'a', md: 'b', lg: 'c' }], expect: 'b' },
          ],
          hint: 'if (width >= 1024) return classes.lg; if (width >= 768) return classes.md; return classes.base;',
          solution:
            'function pickClass(width, classes) {\n  if (width >= 1024) return classes.lg;\n  if (width >= 768) return classes.md;\n  return classes.base;\n}',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22b1',
      kind: 'boss',
      icon: '👑',
      title: 'CSS · Модуль 2 — Шалгалт',
      subtitle: 'CSS Overview & HTML5 Elements',
      teach: {
        lead: 'HTML/CSS/JS курсийн **Модуль 2**-ын эцсийн шалгалт.',
        sections: [
          {
            h: 'Модулийн дүгнэлт',
            list: [
              '`div` нь бүлэглэнэ, **семантик утгагүй**; **article, section, header, footer, aside, figure/figcaption, nav** нь утгатай.',
              'HTML5 input: **color, date, datetime-local, email, number, range, search, tel, url**; **datalist, placeholder, required**.',
              'Validation дэмжихгүй бол: **JS/jQuery**, **сервер тал**, **submit handler**.',
              'CSS = дизайн; **өгөгдөл ба дизайн салангид**; selector: **tag, #id, .class**.',
              '**Fluid** (%, em) vs **fixed** (px).',
              'Холбох арга: **inline > internal > external** эрэмбэтэй; сайтад **external** цэвэр.',
              'Framework: **Vanilla**, **utility-first (Tailwind)**, **component (Bootstrap)**.',
            ],
          },
        ],
        recap: ['Загварын гудамжийг давлаа — дараагийн зогсоол JavaScript!'],
      },
      exercises: [
        {
          t: 'choice',
          q: 'Навигацийн холбоосуудыг бүлэглэх HTML5 tag аль нь вэ?',
          options: ['<nav>', '<aside>', '<section>', '<link>'],
          a: 0,
          why: 'nav = navigational links.',
        },
        {
          t: 'choice',
          q: 'Хэрэглэгч бичихээс өмнө талбарт форматын сануулга цайвар өнгөөр харуулах attribute аль нь вэ?',
          options: ['required', 'placeholder', 'pattern', 'value'],
          a: 1,
          why: 'placeholder нь hint харуулна, илгээгдэхгүй.',
        },
        {
          t: 'choice',
          q: 'Нэг элементэд inline ба external CSS хоёулаа зөрчилдвөл аль нь хэрэглэгдэх вэ?',
          options: ['External', 'Inline', 'Аль нь эхэлж ачаалсан', 'Хоёулаа хэрэглэгдэхгүй'],
          a: 1,
          why: 'Inline хамгийн өндөр эрэмбэтэй.',
        },
        {
          t: 'tf',
          q: '`type="tel"` нь зөвхөн тоон оролтыг албаддаг.',
          a: false,
          why: 'Тоо шаарддаггүй — pattern-аар өөрөө шалгана.',
        },
        {
          t: 'multi',
          q: 'Семантик утгатай HTML5 бүтцийн элементүүд',
          options: ['<article>', '<section>', '<footer>', '<div>'],
          a: [0, 1, 2],
          why: 'div нь семантик утгагүй.',
        },
        {
          t: 'blank',
          q: 'CSS-ийн id selector-ийн өмнө ___ тэмдэг тавина.',
          bank: ['#', '.', '*', '&'],
          a: '#',
          why: '#header гэх мэт.',
        },
        {
          t: 'choice',
          q: 'Fixed layout-ийн хэмжээг голдуу юугаар заадаг вэ?',
          options: ['Пиксел', 'Хувь', 'em', 'vh'],
          a: 0,
          why: 'Fixed = pixels.',
        },
        {
          t: 'choice',
          q: 'Tailwind CSS ямар төрлийн framework вэ?',
          options: ['Component', 'Utility-first', 'Back-end', 'Testing'],
          a: 1,
          why: 'Tailwind бол utility-first.',
        },
        {
          t: 'tf',
          q: 'Bootstrap нь бүтэн вэбсайтаас эхлээд sign-in хуудас хүртэлх template өгдөг.',
          a: true,
          why: 'Bootstrap нь компонентоос гадна template-тэй.',
        },
        {
          t: 'match',
          q: 'Ойлголтыг тайлбартай нь холбо',
          pairs: [
            ['datalist', 'Auto-complete санал'],
            ['Cascading', 'Загварыг нэгэн жигд хэрэглэх, өвлөх'],
            ['Modifier (hover:)', 'Нөхцөлт class'],
            ['Fluid layout', 'Цонхтой хамт сунадаг'],
          ],
        },
        {
          t: 'choice',
          q: 'HTML ба CSS-ийг салгах нь хүртээмжид хэрхэн тусалдаг вэ?',
          options: [
            'Хэрэглэгч дизайнгүйгээр, жишээ нь speech synthesizer-ээр хуудсыг ашиглаж чадна',
            'Хуудас өнгөгүй болно',
            'Сайт зөвхөн desktop дээр ажиллана',
            'JavaScript шаардлагагүй болно',
          ],
          a: 0,
          why: 'Design can be removed for special accessibility renders.',
        },
      ],
    },
  ],
}
