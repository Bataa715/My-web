// Нэгж 22 — CSS: харагдах байдал ба layout

const q = (text, options, a) => ({ q: text, options, a })

export default {
  id: 'u22',
  town: 'Загварын гудамж',
  title: 'CSS — загвар ба layout',
  blurb:
    'Selector ба cascade, box model, Flexbox, Grid, responsive дизайн, өнгө ба хувьсагч. Бүх дасгал шууд браузерт ' +
    'харагдаж, computed style-аар шалгагдана.',
  hue: 290,
  icon: '🎨',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u22l1',
      kind: 'lesson',
      icon: '🎯',
      title: 'CSS-ийн үндэс',
      subtitle: 'Дүрэм, холбох арга, selector, cascade, specificity',
      teach: {
        lead: 'CSS (Cascading Style Sheets) нь **аль** элементийг (selector) **хэрхэн** харагдуулахыг (declaration) тодорхойлдог дүрмүүдийн цуглуулга.',
        sections: [
          {
            h: 'Дүрмийн бүтэц ба холбох арга',
            code: {
              lang: 'css',
              run: false,
              src: `/* selector { property: value; } */
h1 {
  color: #c41212;
  font-size: 2rem;
}`,
            },
            list: [
              '**External** — `<link rel="stylesheet" href="style.css">` (head дотор). Бүх хуудас нэг файлыг дахин ашиглана, браузер кэшилнэ. **Үндсэн арга.**',
              '**Internal** — `<style>…</style>` head дотор; нэг хуудсанд.',
              '**Inline** — `<p style="color: red">`; давхар засварлахад хэцүү, зайлсхий.',
            ],
          },
          {
            h: 'Selector-ууд',
            table: {
              head: ['Selector', 'Сонгох зүйл'],
              rows: [
                ['`p`', 'Бүх `<p>`'],
                ['`.card`', '`class="card"` бүхий элементүүд'],
                ['`#logo`', '`id="logo"` элемент'],
                ['`nav a`', '`nav` доторх (ямар ч гүнд) `a` — descendant'],
                ['`ul > li`', '`ul`-ийн **шууд** хүүхэд `li` — child'],
                ['`h1, h2`', 'Хоёулаа — бүлэг'],
                ['`input[type="email"]`', 'Attribute-аар'],
                ['`a:hover`, `li:first-child`, `input:focus`', 'Pseudo-class — төлөв, байрлал'],
                ['`p::first-line`, `.btn::before`', 'Pseudo-element — элементийн хэсэг'],
              ],
            },
          },
          {
            h: 'Cascade ба specificity',
            p: [
              'Нэг элементэд хэд хэдэн дүрэм таарвал аль нь ялах вэ? **1) Specificity** (тодорхой байдал) өндөр нь, ' +
                'тэнцүү бол **2) сүүлд бичигдсэн** нь ялна.',
              'Specificity-г **(id, class, type)** гурвалаар тооцно: `#nav a` = (1,0,1), `.menu a:hover` = (0,2,1), `ul li a` = (0,0,3). ' +
                'Inline style бүгдээс давна; `!important` бол бүх зүйлийг давдаг «яаралтай тоормос» — зайлсхий.',
            ],
            code: {
              lang: 'css',
              run: false,
              src: `p        { color: black; }   /* (0,0,1) */
.intro   { color: blue; }    /* (0,1,0) — ялна */
p.intro  { color: green; }   /* (0,1,1) — бүр ялна */`,
            },
          },
          {
            h: 'Удамшил (inheritance)',
            p: [
              'Текстийн шинж (`color`, `font-family`, `line-height`) хүүхэд элементэд **удамшдаг**: `body`-д фонт өгвөл бүх хуудсанд хүрнэ. ' +
                'Харин `margin`, `border`, `width` зэрэг layout-ын шинж удамшдаггүй.',
            ],
          },
        ],
        terms: [
          ['Selector', 'Дүрэм аль элементэд хамаарахыг заана.'],
          ['Declaration', '`property: value;` хос.'],
          ['Specificity', 'Selector-ийн жин (id, class, type); их нь ялна.'],
          ['Cascade', 'Хэд хэдэн дүрэм таарахад ялагчийг тодорхойлох журам.'],
          ['Pseudo-class', '`:hover`, `:focus`, `:first-child` гэх мэт төлөв/байрлалын selector.'],
        ],
        recap: [
          'External CSS — үндсэн арга; inline-аас зайлсхий.',
          'Selector: type, .class, #id, descendant, `>`, attribute, :pseudo.',
          'Ялагч: **specificity** → тэнцүү бол **сүүлийнх**.',
          'Текстийн шинж удамшина, layout-ынх удамшихгүй.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          q: 'Анхны загвар',
          brief: '`<style>` дотор: `h1`-ийн **өнгийг** `crimson`, `.note` класстай догол мөрийн **дэвсгэрийг** `lightyellow` болго.',
          starter: '<style>\n  /* энд бич */\n</style>\n<h1>Гарчиг</h1>\n<p class="note">Санамж</p>',
          checks: [
            { label: '`h1` crimson өнгөтэй', style: { sel: 'h1', prop: 'color', value: 'crimson' } },
            { label: '`.note` lightyellow дэвсгэртэй', style: { sel: '.note', prop: 'backgroundColor', value: 'lightyellow' } },
          ],
          hint: '`h1 { color: crimson; }` ба `.note { background-color: lightyellow; }`',
          solution: '<style>\n  h1 { color: crimson; }\n  .note { background-color: lightyellow; }\n</style>\n<h1>Гарчиг</h1>\n<p class="note">Санамж</p>',
          why: 'Type selector (`h1`) бүх гарчигт, class selector (`.note`) тухайн класстай элементэд хамаарна.',
        },
        {
          t: 'predict',
          q: 'Догол мөр ямар өнгөтэй харагдах вэ?',
          code: '<style>\n  #main p { color: red; }\n  .text  { color: blue; }\n  p      { color: green; }\n</style>\n<div id="main"><p class="text">Сайн уу</p></div>',
          options: ['red', 'blue', 'green', 'black'],
          a: 0,
          norun: true,
          why: '`#main p` = (1,0,1) нь `.text` = (0,1,0)-оос өндөр — id нь class-аас үргэлж давна.',
        },
        {
          t: 'match',
          q: 'Selector-ийг утгатай нь холбо',
          pairs: [
            ['ul > li', 'ul-ийн шууд хүүхэд li'],
            ['nav a', 'nav доторх аль ч түвшний a'],
            ['a:hover', 'Хулгана дээр нь байх үеийн a'],
            ['input[type="email"]', 'Имэйл төрлийн input'],
          ],
        },
        {
          t: 'choice',
          q: 'Хоёр дүрмийн specificity тэнцүү бол аль нь хэрэгжих вэ?',
          options: ['Эхэнд бичигдсэн нь', 'Сүүлд бичигдсэн нь', 'Аль нь ч биш', 'Санамсаргүй'],
          a: 1,
          why: 'Cascade-ийн сүүлийн шат: эх сурвалжийн дараалал — сүүлийнх ялна.',
        },
        {
          t: 'tf',
          q: '`body { font-family: sans-serif; }` гэвэл хуудасны бүх текстэд (тусгайлан өөрчлөөгүй бол) энэ фонт хэрэгжинэ.',
          a: true,
          why: '`font-family` удамшдаг шинж.',
        },
        {
          t: 'bughunt',
          q: 'CSS-ийн алдааг ол',
          lines: ['.card {', '  padding: 16px', '  border: 1px solid #ccc;', '}'],
          bug: 1,
          why: '`padding: 16px` төгсгөлд `;` дутуу — дараагийн мөртэй нийлж хоёулаа хүчингүй болно.',
        },
        {
          t: 'blank',
          q: '`.menu a:hover`-ийн specificity нь (0, ___, 1).',
          bank: ['2', '1', '3', '0'],
          a: '2',
          why: '`.menu` (class) + `:hover` (pseudo-class нь class-тай ижил жинтэй) = 2; `a` = 1 type.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22l2',
      kind: 'lesson',
      icon: '📦',
      title: 'Box model',
      subtitle: 'content, padding, border, margin, box-sizing, display',
      teach: {
        lead: 'Браузерын нүдээр хуудсан дээрх элемент бүр бол **тэгш өнцөгт хайрцаг**. Layout-ын ихэнх «гэнэтийн» асуудал box model-ыг ойлгосноор шийдэгддэг.',
        sections: [
          {
            h: 'Дөрвөн давхарга',
            diagram: 'box-model',
            list: [
              '**content** — текст, зураг; `width`/`height`.',
              '**padding** — агуулга ба хүрээний хоорондох **дотоод** зай (дэвсгэр өнгө энд хүрнэ).',
              '**border** — хүрээ.',
              '**margin** — бусад элементээс тусгаарлах **гадаад** зай (ил тод).',
            ],
          },
          {
            h: 'box-sizing',
            code: {
              lang: 'css',
              run: false,
              src: `.a { width: 200px; padding: 20px; border: 5px solid; }               /* content-box: бодит өргөн 250px */
.b { width: 200px; padding: 20px; border: 5px solid; box-sizing: border-box; }  /* бодит өргөн 200px */

/* Ихэнх төсөл эхэнд нь ингэж тохируулдаг */
*, *::before, *::after { box-sizing: border-box; }`,
            },
            p: ['Анхдагч `content-box` үед `width` нь зөвхөн агуулгынх; padding ба border **нэмэгдэнэ**. `border-box` үед `width` бүгдийг агуулна — тооцоо хялбар.'],
          },
          {
            h: 'display',
            table: {
              head: ['Утга', 'Зан төлөв', 'Жишээ'],
              rows: [
                ['`block`', 'Шинэ мөрөөс эхэлж, бүтэн өргөн эзэлнэ; width/height/margin бүгд ажиллана', 'div, p, h1, section'],
                ['`inline`', 'Мөр дотор урсана; width/height **ажиллахгүй**, дээд/доод margin нөлөөлөхгүй', 'span, a, strong'],
                ['`inline-block`', 'Мөр дотор боловч width/height ажиллана', 'товч, badge'],
                ['`none`', 'Хуудаснаас бүрэн алга болно', 'нуугдмал цэс'],
              ],
            },
          },
          {
            h: 'Товчилсон бичлэг ба margin нийлэлт',
            p: [
              '`margin: 10px 20px` — дээд/доод 10, зүүн/баруун 20. `margin: 1px 2px 3px 4px` — **цагийн зүүний дагуу**: дээд, баруун, доод, зүүн. `margin: 0 auto` — блокийг хэвтээгээр голлуулна (width-тэй үед).',
              '**Margin collapse**: хоёр блокийн босоо margin нэмэгддэггүй — **их нь** үлдэнэ (20 ба 30 → 30).',
            ],
          },
        ],
        terms: [
          ['padding', 'Агуулга ба хүрээний хоорондох дотоод зай.'],
          ['margin', 'Элементийн гаднах зай.'],
          ['border-box', 'width-д padding ба border орсон тооцоо.'],
          ['Margin collapse', 'Хөрш блокийн босоо margin-ууд нийлж их нь үлдэх.'],
        ],
        recap: [
          'content → padding → border → margin.',
          '`content-box`: бодит өргөн = width + padding×2 + border×2; `border-box`: = width.',
          'block, inline (width ажиллахгүй), inline-block, none.',
          'Товчлол цагийн зүүний дагуу; босоо margin нийлнэ.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Карт дэлгэц дээр хэдэн пиксел өргөн харагдах вэ?',
          code: '.card {\n  width: 300px;\n  padding: 15px;\n  border: 5px solid;\n  box-sizing: content-box;\n}',
          options: ['300px', '320px', '340px', '330px'],
          a: 2,
          norun: true,
          why: '300 + 15·2 + 5·2 = **340px**. `border-box` байсан бол 300px.',
        },
        {
          t: 'livehtml',
          q: 'Картны зай',
          brief: '`.card`-д **padding 20px**, **border 2px solid**, `box-sizing: border-box` ба **width 240px** өг.',
          starter: '<style>\n  .card {\n    \n  }\n</style>\n<div class="card">Карт</div>',
          checks: [
            { label: 'padding 20px', style: { sel: '.card', prop: 'paddingTop', value: '20px' } },
            { label: 'border 2px', style: { sel: '.card', prop: 'borderTopWidth', value: '2px' } },
            { label: 'border-box', style: { sel: '.card', prop: 'boxSizing', value: 'border-box' } },
            { label: 'width 240px', style: { sel: '.card', prop: 'width', value: '240px' } },
          ],
          hint: '`padding: 20px; border: 2px solid; box-sizing: border-box; width: 240px;`',
          solution: '<style>\n  .card {\n    width: 240px;\n    padding: 20px;\n    border: 2px solid;\n    box-sizing: border-box;\n  }\n</style>\n<div class="card">Карт</div>',
          why: '`border-box` үед бодит өргөн яг 240px хэвээр — padding ба border дотогшоо орно.',
        },
        {
          t: 'choice',
          q: '`<span>`-д `width: 200px` өгсөн ч өөрчлөгдөхгүй байна. Яагаад?',
          options: ['span нь inline тул width ажиллахгүй', 'px буруу нэгж', 'span-д CSS хэрэгжихгүй', 'height өгөөгүй'],
          a: 0,
          why: 'Inline элементийн хэмжээг агуулга тодорхойлдог. `display: inline-block` эсвэл `block` болго.',
        },
        {
          t: 'match',
          q: 'Утгыг үр дүнтэй нь холбо',
          pairs: [
            ['margin: 0 auto', 'Блокийг хэвтээгээр голлуулах'],
            ['display: none', 'Элементийг бүрэн нуух'],
            ['padding', 'Дотоод зай'],
            ['box-sizing: border-box', 'width-д padding ба border орно'],
          ],
        },
        {
          t: 'choice',
          q: 'Дээрх блок `margin-bottom: 20px`, доорх блок `margin-top: 30px`. Хоорондын зай?',
          options: ['50px', '30px', '20px', '10px'],
          a: 1,
          why: 'Босоо margin **нийлдэг** — их нь (30px) үлдэнэ.',
        },
        {
          t: 'blank',
          q: '`margin: 5px 10px 15px 20px` гэвэл **зүүн** талын margin ___ байна.',
          bank: ['20px', '5px', '10px', '15px'],
          a: '20px',
          why: 'Дараалал: дээд → баруун → доод → зүүн (цагийн зүүний дагуу).',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22l3',
      kind: 'lesson',
      icon: '↔️',
      title: 'Flexbox',
      subtitle: 'Нэг тэнхлэгийн layout: justify-content, align-items, gap, flex',
      teach: {
        lead: '**Flexbox** нь элементүүдийг **нэг тэнхлэгийн** дагуу (мөр эсвэл багана) байрлуулж, зайг хуваарилах, голлуулахыг хялбар болгодог. Цэс, товчны мөр, картын доод хэсэг — хамгийн их хэрэглэгддэг layout.',
        sections: [
          {
            h: 'Container ба item',
            diagram: 'flex-demo',
            code: {
              lang: 'css',
              run: false,
              src: `.toolbar {
  display: flex;              /* хүүхдүүд нь flex item болно */
  flex-direction: row;        /* row (анхдагч) | column */
  justify-content: space-between; /* ГОЛ тэнхлэг: flex-start | center | flex-end | space-between | space-around */
  align-items: center;        /* ХӨНДЛӨН тэнхлэг: stretch (анхдагч) | center | flex-start | flex-end */
  gap: 12px;                  /* item хоорондын зай */
  flex-wrap: wrap;            /* багтахгүй бол дараагийн мөрөнд */
}`,
            },
            note: '**Гол тэнхлэг** нь `flex-direction`-оос хамаарна: `row` үед хэвтээ, `column` үед босоо. `justify-content` үргэлж гол тэнхлэг дагуу, `align-items` хөндлөн дагуу.',
          },
          {
            h: 'Item-ийн шинжүүд',
            list: [
              '`flex: 1` — үлдсэн зайг тэнцүү хуваана (`flex-grow: 1; flex-shrink: 1; flex-basis: 0`).',
              '`flex: 0 0 200px` — 200px-ээс хэзээ ч томрохгүй, жижгэрэхгүй.',
              '`align-self` — зөвхөн тухайн item-ийн хөндлөн байрлал.',
              '`order` — харагдах дараалал (HTML-ийн дарааллыг өөрчлөхгүй — хүртээмжид болгоомжтой).',
              '`margin-left: auto` — item-ийг бусдаас нь баруун тийш түлхэнэ (цэсний «Нэвтрэх» товч).',
            ],
          },
          {
            h: 'Төв рүү голлуулах — нэг мөр',
            code: {
              lang: 'css',
              run: false,
              src: `.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}`,
            },
          },
        ],
        terms: [
          ['Flex container', '`display: flex` бүхий эцэг элемент.'],
          ['Гол тэнхлэг', 'flex-direction-ий чиглэл; justify-content үүн дагуу.'],
          ['Хөндлөн тэнхлэг', 'Гол тэнхлэгт перпендикуляр; align-items үүн дагуу.'],
          ['flex: 1', 'Үлдсэн зайг тэнцүү хуваах товчлол.'],
        ],
        recap: [
          '`display: flex` → хүүхдүүд flex item.',
          '`justify-content` — гол тэнхлэг, `align-items` — хөндлөн.',
          '`gap` — зай, `flex-wrap` — шилжих, `flex: 1` — сунах.',
          'Нэг тэнхлэг → Flexbox; хоёр тэнхлэг (мөр + багана) → Grid.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          q: 'Навигацийн мөр',
          brief: '`nav`-ийг **flex** болгож, item-уудыг **`space-between`**-ээр тарааж, хөндлөнгөөр **center** болго, `gap` 16px.',
          starter: '<style>\n  nav {\n    \n  }\n</style>\n<nav>\n  <a href="#">Лого</a>\n  <a href="#">Цэс</a>\n  <a href="#">Нэвтрэх</a>\n</nav>',
          checks: [
            { label: 'display: flex', style: { sel: 'nav', prop: 'display', value: 'flex' } },
            { label: 'justify-content: space-between', style: { sel: 'nav', prop: 'justifyContent', value: 'space-between' } },
            { label: 'align-items: center', style: { sel: 'nav', prop: 'alignItems', value: 'center' } },
            { label: 'gap: 16px', style: { sel: 'nav', prop: 'columnGap', value: '16px' } },
          ],
          hint: '`display: flex; justify-content: space-between; align-items: center; gap: 16px;`',
          solution:
            '<style>\n  nav {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    gap: 16px;\n  }\n</style>\n<nav>\n  <a href="#">Лого</a>\n  <a href="#">Цэс</a>\n  <a href="#">Нэвтрэх</a>\n</nav>',
          why: 'Нэг мөрийн layout — Flexbox-ийн сонгодог хэрэглээ.',
        },
        {
          t: 'choice',
          q: '`flex-direction: column` үед элементүүдийг **хэвтээгээр** голлуулах шинж аль нь вэ?',
          options: ['justify-content: center', 'align-items: center', 'text-align: center', 'flex-wrap: center'],
          a: 1,
          why: 'Column үед гол тэнхлэг босоо болно → хэвтээ нь **хөндлөн** тэнхлэг → `align-items`.',
        },
        {
          t: 'match',
          q: 'Шинжийг үр дүнтэй нь холбо',
          pairs: [
            ['flex: 1', 'Үлдсэн зайг эзэлж сунах'],
            ['flex-wrap: wrap', 'Багтахгүй бол шинэ мөрөнд'],
            ['margin-left: auto', 'Item-ийг баруун тийш түлхэх'],
            ['gap: 8px', 'Item хоорондын зай'],
          ],
        },
        {
          t: 'tf',
          q: '`order` шинжээр харагдах дарааллыг өөрчлөхөд дэлгэц уншигч ба Tab товчны дараалал мөн өөрчлөгддөг.',
          a: false,
          why: '`order` зөвхөн **харагдацыг** өөрчилнө; DOM/гарын дараалал хэвээр — тиймээс хүртээмжид төөрөгдөл үүсгэж болно.',
        },
        {
          t: 'choice',
          q: 'Гурван карт мөрөнд **тэнцүү** өргөнтэй, үлдсэн зайг бүрэн эзлэх ёстой. Карт бүрт?',
          options: ['flex: 1', 'width: 33px', 'align-self: stretch', 'order: 1'],
          a: 0,
          why: '`flex: 1` бүх item-д үлдсэн зайг тэнцүү хуваана.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22l4',
      kind: 'lesson',
      icon: '🔳',
      title: 'Grid ба responsive дизайн',
      subtitle: 'grid-template-columns, fr, minmax, media query, mobile-first',
      teach: {
        lead: '**CSS Grid** нь **хоёр тэнхлэгт** (мөр ба багана) layout-ыг шууд зурдаг. **Responsive** дизайн нь нэг хуудсыг утаснаас том дэлгэц хүртэл зөв харагдуулна.',
        sections: [
          {
            h: 'Grid-ийн үндэс',
            code: {
              lang: 'css',
              run: false,
              src: `.gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);   /* 3 тэнцүү багана */
  gap: 16px;
}

/* Дэлгэцийн өргөнөөс хамаарч баганын тоо автоматаар өөрчлөгдөнө */
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

/* Хуудасны layout */
.page {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-areas: "side main";
}`,
            },
            list: [
              '`fr` — **үлдсэн зайны хувь** (1fr 2fr → ⅓ ба ⅔).',
              '`minmax(220px, 1fr)` — багана 220px-ээс бага болохгүй, илүү зайг хуваана.',
              '`grid-column: span 2` — item хоёр багана эзэлнэ.',
            ],
          },
          {
            h: 'Нэгжүүд',
            table: {
              head: ['Нэгж', 'Юутай харьцангуй', 'Хэзээ'],
              rows: [
                ['`px`', 'Тогтмол', 'Хүрээ, жижиг зай'],
                ['`rem`', 'Root (`html`)-ийн фонт (ихэвчлэн 16px)', 'Фонт, зай — хэрэглэгчийн фонтын тохиргоог хүндэтгэнэ'],
                ['`em`', 'Эцгийн фонт', 'Компонент доторх харьцаа'],
                ['`%`', 'Эцгийн хэмжээ', 'Өргөн'],
                ['`vw` / `vh`', 'Дэлгэцийн өргөн/өндөр', 'Бүтэн дэлгэцийн хэсэг'],
              ],
            },
          },
          {
            h: 'Media query ба mobile-first',
            code: {
              lang: 'css',
              run: false,
              src: `/* Mobile-first: үндсэн загвар нь утсанд */
.grid { display: grid; grid-template-columns: 1fr; gap: 12px; }

/* 768px-ээс өргөн дэлгэцэд 2 багана */
@media (min-width: 768px) {
  .grid { grid-template-columns: 1fr 1fr; }
}

/* 1200px-ээс өргөнд 4 багана */
@media (min-width: 1200px) {
  .grid { grid-template-columns: repeat(4, 1fr); }
}`,
            },
            p: [
              '**Mobile-first** гэдэг нь эхлээд жижиг дэлгэцийн загвар бичээд, `min-width`-ээр том дэлгэцэд нэмж өргөтгөх. Утсанд илүүдэл CSS ачаалахгүй, загвар энгийн.',
              'Head-д `<meta name="viewport" content="width=device-width, initial-scale=1">` байхгүй бол утас хуудсыг desktop шиг жижигрүүлж харуулна — media query ажиллахгүй мэт санагдана.',
            ],
          },
        ],
        terms: [
          ['fr', 'Grid-ийн үлдсэн зайны нэгж.'],
          ['minmax()', 'Хамгийн бага ба их хэмжээг зэрэг заах.'],
          ['Media query', 'Дэлгэцийн нөхцөлөөс хамаарсан CSS.'],
          ['Mobile-first', 'Жижиг дэлгэцээс эхэлж min-width-ээр өргөтгөх арга.'],
          ['rem', 'Root фонтын хэмжээтэй харьцангуй нэгж.'],
        ],
        recap: [
          'Grid = 2 тэнхлэг; `repeat(auto-fill, minmax(…, 1fr))` — автомат responsive.',
          '`fr` — үлдсэн зайны хувь.',
          'Фонт, зайд `rem`; mobile-first + `@media (min-width: …)`.',
          'viewport meta-гүйгээр responsive ажиллахгүй.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          q: 'Гурван баганат галерей',
          brief: '`.gallery`-г **grid** болгож **3 тэнцүү багана** (`repeat(3, 1fr)`), `gap` 10px өг.',
          starter: '<style>\n  .gallery {\n    \n  }\n  .gallery div { background: #ddd; height: 60px; }\n</style>\n<div class="gallery">\n  <div></div><div></div><div></div><div></div><div></div><div></div>\n</div>',
          checks: [
            { label: 'display: grid', style: { sel: '.gallery', prop: 'display', value: 'grid' } },
            { label: 'row-gap: 10px', style: { sel: '.gallery', prop: 'rowGap', value: '10px' } },
          ],
          hint: '`display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;`',
          solution:
            '<style>\n  .gallery {\n    display: grid;\n    grid-template-columns: repeat(3, 1fr);\n    gap: 10px;\n  }\n  .gallery div { background: #ddd; height: 60px; }\n</style>\n<div class="gallery">\n  <div></div><div></div><div></div><div></div><div></div><div></div>\n</div>',
          why: '`repeat(3, 1fr)` нь зайг гурван тэнцүү хэсэгт хуваана; 6 item хоёр мөрөнд автоматаар байрлана.',
        },
        {
          t: 'choice',
          q: '`grid-template-columns: 1fr 3fr` бол эхний багана өргөний хэдэн хувь вэ?',
          options: ['25%', '33%', '50%', '75%'],
          a: 0,
          why: '1 / (1 + 3) = ¼ = 25%.',
        },
        {
          t: 'choice',
          q: 'Mobile-first CSS-д том дэлгэцийн загварыг ямар media query-д бичих вэ?',
          options: ['@media (min-width: 768px)', '@media (max-width: 768px)', '@media print', '@media (orientation: portrait)'],
          a: 0,
          why: 'Mobile-first: үндсэн нь жижиг; **min-width**-ээр том дэлгэцэд нэмнэ.',
        },
        {
          t: 'tf',
          q: 'Утсан дээр media query ажиллахгүй, хуудас жижигхэн харагдаж байвал viewport meta таг дутуу байж магадгүй.',
          a: true,
          why: 'Viewport meta-гүй үед утас ~980px өргөн гэж «худлаа» хэлээд хуудсыг жижигрүүлдэг.',
        },
        {
          t: 'match',
          q: 'Нэгжийг тодорхойлолттой нь холбо',
          pairs: [
            ['rem', 'Root фонтын хэмжээтэй харьцангуй'],
            ['vh', 'Дэлгэцийн өндрийн 1%'],
            ['fr', 'Grid-ийн үлдсэн зайны хувь'],
            ['%', 'Эцэг элементтэй харьцангуй'],
          ],
        },
        {
          t: 'choice',
          q: 'Картууд хамгийн багадаа 200px, дэлгэц томрох тусам багана автоматаар нэмэгдэх ёстой. Аль нь?',
          options: ['repeat(auto-fill, minmax(200px, 1fr))', 'repeat(4, 200px)', '200px 200px auto', 'flex: 200px'],
          a: 0,
          why: '`auto-fill` + `minmax` нь media query-гүйгээр responsive grid өгнө.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22l5',
      kind: 'lesson',
      icon: '🌈',
      title: 'Өнгө, текст, хувьсагч, хөдөлгөөн',
      subtitle: 'Өнгөний формат, фонт, custom properties, transition, framework',
      teach: {
        lead: 'Сайн загвар = **тогтвортой** өнгө, уншигдахуйц текст, жижиг хөдөлгөөн. CSS хувьсагч (custom properties) нь өнгө, зайг нэг газраас удирдах боломж өгдөг — dark mode ч үүн дээр тулгуурладаг.',
        sections: [
          {
            h: 'Өнгө ба текст',
            list: [
              'Өнгө: `#c41212`, `rgb(196 18 18)`, `rgb(0 0 0 / 50%)` (ил тод), `hsl(0 83% 42%)` — HSL нь гэрэлтүүлгийг өөрчлөхөд хялбар.',
              'Фонт: `font-family: "Inter", system-ui, sans-serif;` — сүүлд нь **нөөц** фонт.',
              '`line-height: 1.5` (нэгжгүй — фонттой харьцангуй), уншихад тохиромжтой мөрийн урт ~60–75 тэмдэгт (`max-width: 65ch`).',
              'Текстийн контраст: энгийн текстэд дор хаяж **4.5:1** (WCAG).',
            ],
          },
          {
            h: 'CSS хувьсагч ба dark mode',
            code: {
              lang: 'css',
              run: false,
              src: `:root {
  --brand: #c41212;
  --bg: #ffffff;
  --text: #111111;
  --space: 1rem;
}
@media (prefers-color-scheme: dark) {
  :root { --bg: #111111; --text: #eeeeee; }
}
body { background: var(--bg); color: var(--text); }
.btn { background: var(--brand); padding: var(--space); }`,
            },
          },
          {
            h: 'Transition ба transform',
            code: {
              lang: 'css',
              run: false,
              src: `.btn {
  transition: transform 150ms ease, background-color 150ms ease;
}
.btn:hover { transform: translateY(-2px); background-color: #8f0d0d; }

/* Хөдөлгөөнд мэдрэг хэрэглэгчдэд */
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; }
}`,
            },
            p: ['`transform` ба `opacity`-г хөдөлгөх нь хамгийн хурдан — браузер layout-ыг дахин тооцохгүй.'],
          },
          {
            h: 'Framework хэзээ хэрэгтэй вэ?',
            table: {
              head: ['', 'Цэвэр CSS', 'Tailwind (utility)', 'Bootstrap (component)'],
              rows: [
                ['Арга', 'Өөрийн класс, дүрэм', '`class="flex gap-4 p-2"` жижиг классууд', '`class="btn btn-primary"` бэлэн компонент'],
                ['Давуу', 'Бүрэн хяналт, хамаарал байхгүй', 'Хурдан, тогтвортой зай/өнгө, жижиг үр дүн', 'Хурдан прототип'],
                ['Сул', 'Том төсөлд зохион байгуулалт хэрэгтэй', 'HTML урт болно', 'Бүх сайт адилхан харагдах'],
              ],
            },
          },
        ],
        terms: [
          ['Custom property', '`--нэр: утга` — CSS хувьсагч, `var(--нэр)`-ээр уншина.'],
          ['transition', 'Шинжийн өөрчлөлтийг аажмаар болгох.'],
          ['prefers-color-scheme', 'Хэрэглэгчийн цайвар/бараан горимын тохиргоо.'],
          ['Контраст', 'Текст ба дэвсгэрийн гэрлийн ялгаа (WCAG: 4.5:1).'],
        ],
        recap: [
          'Өнгө: hex, rgb, hsl; фонтод нөөц фонт.',
          '`--хувьсагч` + `var()` → нэг газраас удирдлага, dark mode.',
          'Transition-д transform/opacity; reduced-motion-ыг хүндэтгэ.',
          'Framework — хэрэгцээгээр; суурийг нь мэдэх нь чухал.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          q: 'CSS хувьсагч',
          brief: '`:root`-д `--brand: rebeccapurple` хувьсагч тодорхойлж, `.btn`-ийн **дэвсгэр** өнгийг `var(--brand)`-аар өг.',
          starter: '<style>\n  :root {\n    \n  }\n  .btn {\n    color: white;\n  }\n</style>\n<button class="btn">Товч</button>',
          checks: [{ label: '.btn rebeccapurple дэвсгэртэй', style: { sel: '.btn', prop: 'backgroundColor', value: 'rebeccapurple' } }],
          hint: '`:root { --brand: rebeccapurple; }` ба `.btn { background-color: var(--brand); }`',
          solution: '<style>\n  :root {\n    --brand: rebeccapurple;\n  }\n  .btn {\n    color: white;\n    background-color: var(--brand);\n  }\n</style>\n<button class="btn">Товч</button>',
          why: 'Хувьсагчийг нэг газарт өөрчлөхөд түүнийг ашигласан бүх газар шинэчлэгдэнэ.',
        },
        {
          t: 'choice',
          q: 'Хөдөлгөөнийг хамгийн «хөнгөн» (гацалтгүй) болгохын тулд аль шинжийг хөдөлгөх нь дээр вэ?',
          options: ['transform ба opacity', 'width ба height', 'top ба left', 'margin'],
          a: 0,
          why: 'transform/opacity нь layout-ыг дахин тооцохгүй — GPU дээр хурдан.',
        },
        {
          t: 'tf',
          q: '`line-height: 1.5` (нэгжгүй) нь элементийн фонтын хэмжээтэй харьцангуй тооцогдоно.',
          a: true,
          why: 'Нэгжгүй line-height нь хүүхэд элементийн фонтод ч зөв масштаблагдана.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['var(--space)', 'CSS хувьсагч унших'],
            ['prefers-color-scheme: dark', 'Бараан горимын тохиргоо'],
            ['prefers-reduced-motion', 'Хөдөлгөөн багасгах тохиргоо'],
            ['rgb(0 0 0 / 50%)', 'Хагас тунгалаг хар'],
          ],
        },
        {
          t: 'choice',
          q: '`class="flex items-center gap-4 p-2"` бичлэг ямар хандлага вэ?',
          options: ['Utility-first (Tailwind)', 'Component framework (Bootstrap)', 'Inline style', 'BEM'],
          a: 0,
          why: 'Жижиг, нэг зориулалттай классуудыг нийлүүлэх — utility-first.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22l6',
      kind: 'code',
      icon: '⌨️',
      title: 'CSS-ийн логик код',
      subtitle: 'Specificity тооцоолуур, px → rem, breakpoint, контраст',
      teach: {
        lead: 'Браузер CSS-ийг хэрхэн «бодож» байгааг код болгон бичих нь ойлголтоо бататгах хамгийн сайн арга.',
        sections: [
          {
            h: 'Specificity-г тоолох санаа',
            code: {
              lang: 'js',
              src: "const sel = '#nav .menu a:hover'\nconst ids = (sel.match(/#[\\w-]+/g) || []).length\nconst classes = (sel.match(/\\.[\\w-]+|:(?!:)[\\w-]+|\\[[^\\]]+\\]/g) || []).length\nconsole.log({ ids, classes })   // { ids: 1, classes: 2 }",
            },
          },
        ],
        terms: [['Breakpoint', 'Layout өөрчлөгдөх дэлгэцийн өргөн.']],
        recap: ['Specificity = (id, class/attribute/pseudo-class, type).', 'rem = px / root фонт.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'px → rem',
          brief: '`toRem(px, base)` — пикселийг rem болго (`base` өгөөгүй бол 16). Үр дүнг 4 орон хүртэл тоймлоод **мөр** болгож `"rem"` залга. `toRem(24) → "1.5rem"`',
          fn: 'toRem',
          starter: 'function toRem(px, base = 16) {\n  \n}\n',
          cases: [
            { args: [24], expect: '1.5rem' },
            { args: [16], expect: '1rem' },
            { args: [10, 20], expect: '0.5rem' },
            { args: [13], expect: '0.8125rem' },
          ],
          hint: '`Number((px / base).toFixed(4)) + "rem"` — Number нь илүүдэл тэгийг арилгана.',
          solution: "function toRem(px, base = 16) {\n  return Number((px / base).toFixed(4)) + 'rem'\n}",
        },
        {
          t: 'code',
          q: 'Specificity тооцоолуур',
          brief:
            '`specificity(selector)` — `[a, b, c]` буцаа: a = `#id`-ийн тоо, b = `.class`, `[attr]`, `:pseudo-class`-ийн тоо, c = type selector ба `::pseudo-element`-ийн тоо. Зөвхөн хялбар selector (зай, `>` -ээр тусгаарласан) ирнэ.',
          fn: 'specificity',
          starter: 'function specificity(selector) {\n  \n}\n',
          cases: [
            { args: ['#nav .menu a:hover'], expect: [1, 2, 1] },
            { args: ['ul li a'], expect: [0, 0, 3] },
            { args: ['input[type="email"]'], expect: [0, 1, 1] },
            { args: ['p::first-line'], expect: [0, 0, 2] },
            { args: ['.a.b > .c'], expect: [0, 3, 0] },
          ],
          hint: 'Эхлээд `::pseudo-element`-ийг тоолоод устга, дараа нь `#id`, `.class`/`[attr]`/`:pseudo`-г тоолоод устга, үлдсэн үгс нь type.',
          solution:
            "function specificity(selector) {\n  let s = selector\n  const take = (re) => { const m = s.match(re) || []; s = s.replace(re, ' '); return m.length }\n  const pe = take(/::[\\w-]+/g)\n  const a = take(/#[\\w-]+/g)\n  const b = take(/\\.[\\w-]+|\\[[^\\]]*\\]|:[\\w-]+/g)\n  const c = (s.match(/[a-zA-Z][\\w-]*/g) || []).length + pe\n  return [a, b, c]\n}",
        },
        {
          t: 'code',
          q: 'Breakpoint сонгох',
          brief:
            'Дэлгэцийн өргөн (px) авч mobile-first breakpoint-ын нэрийг буцаах `breakpoint(width)` бич: < 640 → `"base"`, ≥ 640 → `"sm"`, ≥ 768 → `"md"`, ≥ 1024 → `"lg"`, ≥ 1280 → `"xl"`.',
          fn: 'breakpoint',
          starter: 'function breakpoint(width) {\n  \n}\n',
          cases: [
            { args: [320], expect: 'base' },
            { args: [640], expect: 'sm' },
            { args: [1000], expect: 'md' },
            { args: [1280], expect: 'xl' },
          ],
          hint: 'Их утгаас доош шалга: `if (width >= 1280) return "xl"` …',
          solution: "function breakpoint(width) {\n  if (width >= 1280) return 'xl'\n  if (width >= 1024) return 'lg'\n  if (width >= 768) return 'md'\n  if (width >= 640) return 'sm'\n  return 'base'\n}",
        },
        {
          t: 'code',
          q: 'Hex → RGB',
          brief: '`hexToRgb("#c41212")` → `[196, 18, 18]`. 3 оронтой товч хэлбэрийг (`"#fff"`) ч дэмж. Буруу бол `null`.',
          fn: 'hexToRgb',
          starter: 'function hexToRgb(hex) {\n  \n}\n',
          cases: [
            { args: ['#c41212'], expect: [196, 18, 18] },
            { args: ['#fff'], expect: [255, 255, 255] },
            { args: ['#00ff7f'], expect: [0, 255, 127] },
            { args: ['red'], expect: null },
          ],
          hint: '`/^#([0-9a-f]{3}|[0-9a-f]{6})$/i` шалгаад, 3 оронтой бол тэмдэгт бүрийг давхарла; `parseInt(хоёр орон, 16)`.',
          solution:
            "function hexToRgb(hex) {\n  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex)\n  if (!m) return null\n  let h = m[1]\n  if (h.length === 3) h = [...h].map(c => c + c).join('')\n  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))\n}",
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u22b1',
      kind: 'boss',
      icon: '👑',
      title: 'CSS — Шалгалт',
      subtitle: 'Selector, box model, Flexbox, Grid, responsive',
      teach: {
        lead: 'CSS хэсгийн шалгалт. Дүгнэлтээ уншаад эхлээрэй.',
        sections: [
          {
            h: 'Дүгнэлт',
            list: [
              'Ялагч: specificity (id > class > type) → тэнцүү бол сүүлийнх; inline ба !important-аас зайлсхий.',
              'Box: content → padding → border → margin; border-box; inline элементэд width ажиллахгүй.',
              'Flexbox = нэг тэнхлэг (justify-content гол, align-items хөндлөн); Grid = хоёр тэнхлэг (fr, minmax, auto-fill).',
              'Responsive: viewport meta, mobile-first min-width, rem.',
              'Хувьсагч: --нэр / var(); transform/opacity хөдөлгөөн.',
            ],
          },
        ],
        terms: [],
        recap: ['Layout = box model + Flexbox/Grid + responsive.'],
      },
      exercises: [
        { t: 'choice', q: '`.btn.primary`-ийн specificity?', options: ['(0,2,0)', '(0,1,1)', '(1,0,0)', '(0,0,2)'], a: 0, why: 'Хоёр класс.' },
        { t: 'choice', q: 'width 100px, padding 10px, border 1px, content-box → бодит өргөн?', options: ['122px', '100px', '111px', '120px'], a: 0, why: '100 + 20 + 2.' },
        { t: 'choice', q: 'Хоёр тэнхлэгт (мөр + багана) layout-д?', options: ['Grid', 'Flexbox', 'float', 'table'], a: 0, why: 'Grid.' },
        { t: 'tf', q: 'Mobile-first-д `max-width` media query ашигладаг.', a: false, why: '`min-width`-ээр өргөтгөнө.' },
        { t: 'multi', q: 'Удамшдаг шинжүүд?', options: ['color', 'font-family', 'margin', 'border', 'line-height'], a: [0, 1, 4], why: 'Текстийн шинжүүд удамшина.' },
        { t: 'match', q: 'Холбо', pairs: [['justify-content', 'Гол тэнхлэг'], ['align-items', 'Хөндлөн тэнхлэг'], ['1fr', 'Үлдсэн зайны хувь'], ['var()', 'Хувьсагч унших']] },
        { t: 'blank', q: 'Элементийг хуудаснаас бүрэн алга болгох: `display: ___`', bank: ['none', 'hidden', 'block', 'inline'], a: 'none', why: '`visibility: hidden` зайгаа үлдээнэ, `display: none` үлдээхгүй.' },
        {
          t: 'speed',
          q: 'CSS спид',
          seconds: 60,
          target: 8,
          questions: [
            q('Класс selector?', ['.card', '#card', 'card', '*card'], 0),
            q('Шууд хүүхэд?', ['ul > li', 'ul li', 'ul + li', 'ul ~ li'], 0),
            q('Дотоод зай?', ['padding', 'margin', 'border', 'gap'], 0),
            q('Flex-д item хоорондын зай?', ['gap', 'margin', 'space', 'padding'], 0),
            q('3 тэнцүү багана?', ['repeat(3, 1fr)', '3fr', '33%', 'auto 3'], 0),
            q('Root фонттой харьцангуй?', ['rem', 'em', 'px', 'vh'], 0),
            q('Хулгана дээр?', [':hover', ':focus', ':active', '::before'], 0),
            q('width-д padding орох?', ['border-box', 'content-box', 'padding-box', 'inline'], 0),
            q('Блок голлуулах?', ['margin: 0 auto', 'align: center', 'float: center', 'center: true'], 0),
            q('Бараан горим?', ['prefers-color-scheme', 'dark-mode', 'theme: dark', 'color: night'], 0),
          ],
          why: 'CSS-ийн суурь.',
        },
      ],
    },
  ],
}
