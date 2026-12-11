// Нэгж 24 — JavaScript ба DOM
// livehtml + script: хэрэглэгчийн JS тусгаарлагдсан iframe-д ажиллаж, үйлдлээр (click/type/submit) шалгагдана.

const q = (text, options, a) => ({ q: text, options, a })

export default {
  id: 'u24',
  town: 'DOM-ын гүүр',
  title: 'JavaScript ба DOM',
  blurb:
    'Хуудсыг амилуулах: элемент олох, өөрчлөх, event-д хариу үйлдэл, өгөгдлөөс элемент үүсгэх, маягт шалгах, ' +
    'серверээс өгөгдөл татаж харуулах. Төгсгөлд нь бүтэн апп бүтээнэ.',
  hue: 200,
  icon: '🌉',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u24l1',
      kind: 'lesson',
      icon: '🌳',
      title: 'DOM-д хандах ба өөрчлөх',
      subtitle: 'querySelector, textContent vs innerHTML, attribute, classList, style',
      teach: {
        lead: 'Браузер HTML-ийг **DOM мод** болгоод `document` объектоор бидэнд өгдөг. JavaScript энэ модыг уншиж, өөрчилснөөр хуудас шууд шинэчлэгдэнэ.',
        sections: [
          {
            h: 'Элемент олох',
            diagram: 'dom-tree',
            code: {
              lang: 'html',
              run: false,
              src: `const title = document.querySelector('h1')          // эхний таарсан (CSS selector)
const items = document.querySelectorAll('.item')    // бүх таарсан — NodeList
const form  = document.getElementById('signup')     // id-аар

items.forEach(el => console.log(el.textContent))
const card = title.closest('.card')                  // хамгийн ойр эцэг`,
            },
            p: ['`querySelector` нь олдохгүй бол **`null`** буцаана — `null.textContent` гэвэл алдаа. Script-ийг `</body>`-ийн өмнө эсвэл `<script defer>`-ээр ачаалбал DOM бэлэн байна.'],
          },
          {
            h: 'Агуулга өөрчлөх — textContent ба innerHTML',
            code: {
              lang: 'html',
              run: false,
              src: `msg.textContent = userInput        // ✅ текст — HTML тайлбарлагдахгүй, аюулгүй
msg.innerHTML = '<b>Амжилттай</b>' // ⚠ HTML болгон тайлбарлана

// ❌ Хэзээ ч хэрэглэгчийн өгөгдлийг innerHTML-д бүү хий:
msg.innerHTML = userInput          // '<img src=x onerror="хортой код">' → XSS`,
            },
            note: '**XSS (cross-site scripting)**: хэрэглэгчийн оруулсан текст HTML/JS болж бусдын браузерт ажиллах халдлага. Текст харуулахад **textContent**.',
          },
          {
            h: 'Attribute, class, style',
            code: {
              lang: 'html',
              run: false,
              src: `img.src = 'cat.jpg'
img.setAttribute('alt', 'Муур')
link.getAttribute('href')
btn.disabled = true
el.dataset.id             // <div data-id="7"> → "7"

el.classList.add('active')
el.classList.remove('hidden')
el.classList.toggle('open')          // байвал хасна, байхгүй бол нэмнэ
el.classList.contains('active')

el.style.color = 'crimson'           // inline style — CSS нэр camelCase: backgroundColor`,
            },
            p: ['Загварыг шууд `style`-аар биш, **класс** нэмж/хасаж өөрчлөх нь зөв — загвар CSS-д, логик JS-д үлдэнэ.'],
          },
        ],
        terms: [
          ['DOM', 'HTML-ийн объектын мод; `document`-оос эхэлнэ.'],
          ['querySelector', 'CSS selector-оор эхний элементийг олох.'],
          ['textContent', 'Элементийн текст — HTML тайлбарлахгүй.'],
          ['innerHTML', 'HTML болгон тайлбарлах — хэрэглэгчийн өгөгдөлд аюултай.'],
          ['classList', 'Элементийн классуудыг удирдах API.'],
        ],
        recap: [
          'querySelector / querySelectorAll; олдохгүй бол null.',
          'Текстэнд **textContent**; innerHTML + хэрэглэгчийн өгөгдөл = XSS.',
          'Загварыг **classList**-ээр солих.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          script: true,
          q: 'Текст ба класс өөрчлөх',
          brief: '`<script>` дотор: `#title`-ийн текстийг **«Сайн уу, DOM!»** болго, `#box`-д **`active`** класс нэм.',
          starter: '<h1 id="title">...</h1>\n<div id="box">Хайрцаг</div>\n\n<script>\n  // энд бич\n</script>',
          checks: [
            { label: '#title «Сайн уу, DOM!»', text: '#title', equals: 'Сайн уу, DOM!' },
            { label: '#box active класстай', hasClass: { sel: '#box', name: 'active' } },
          ],
          hint: "`document.querySelector('#title').textContent = 'Сайн уу, DOM!'` ба `document.querySelector('#box').classList.add('active')`",
          solution:
            "<h1 id=\"title\">...</h1>\n<div id=\"box\">Хайрцаг</div>\n\n<script>\n  document.querySelector('#title').textContent = 'Сайн уу, DOM!'\n  document.querySelector('#box').classList.add('active')\n</script>",
          why: 'querySelector-оор олж, textContent-оор текст, classList-ээр класс өөрчилнө.',
        },
        {
          t: 'choice',
          q: 'Хэрэглэгчийн бичсэн сэтгэгдлийг хуудсанд харуулахад аль нь аюулгүй вэ?',
          options: ['`el.textContent = comment`', '`el.innerHTML = comment`', '`document.write(comment)`', '`eval(comment)`'],
          a: 0,
          why: 'textContent нь HTML-ийг тайлбарлахгүй — `<script>` ч энгийн текст болж харагдана.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: '<p class="a b">x</p>\n<script>\n  const p = document.querySelector("p");\n  p.classList.toggle("b");\n  p.classList.toggle("c");\n  console.log(p.className);\n</script>',
          options: ['a b c', 'a c', 'a', 'b c'],
          a: 1,
          norun: true,
          why: '`toggle("b")` — байсан тул хасна; `toggle("c")` — байгаагүй тул нэмнэ → "a c".',
        },
        {
          t: 'bughunt',
          q: '`Cannot set properties of null` алдаа гарч байна. Аль мөр буруу вэ?',
          lines: ['<head>', '  <script>document.querySelector("#msg").textContent = "Hi"</script>', '</head>', '<body>', '  <p id="msg"></p>', '</body>'],
          bug: 1,
          why: 'Script `#msg`-ээс **өмнө** ажилласан тул элемент хараахан байхгүй (null). Script-ийг body-ийн төгсгөлд эсвэл `defer`-тэй тавь.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['classList.toggle', 'Байвал хасах, үгүй бол нэмэх'],
            ['closest(".card")', 'Хамгийн ойр таарах эцэг'],
            ['dataset.id', 'data-id attribute'],
            ['querySelectorAll', 'Бүх таарсан элемент (NodeList)'],
          ],
        },
        {
          t: 'tf',
          q: '`document.querySelector(".x")` нь `.x` класстай **бүх** элементийг буцаана.',
          a: false,
          why: 'Зөвхөн **эхнийх**. Бүгдийг нь — `querySelectorAll`.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l2',
      kind: 'lesson',
      icon: '🖱️',
      title: 'Event',
      subtitle: 'addEventListener, event объект, preventDefault, bubbling, delegation',
      teach: {
        lead: 'Хэрэглэгчийн үйлдэл (дарах, бичих, илгээх, гарын товч) бүр **event** үүсгэнэ. Бид түүнд **listener** (сонсогч функц) холбож хариу үйлдэл хийнэ.',
        sections: [
          {
            h: 'Listener холбох',
            code: {
              lang: 'html',
              run: false,
              src: `<button id="like">❤ 0</button>
<script>
  let likes = 0
  const btn = document.querySelector('#like')
  btn.addEventListener('click', () => {
    likes++
    btn.textContent = \`❤ \${likes}\`
  })
</script>`,
            },
            list: [
              'Түгээмэл event: `click`, `input` (бичих бүрт), `change`, `submit`, `keydown`, `focus`/`blur`, `DOMContentLoaded`.',
              'HTML дахь `onclick="..."` attribute-аас зайлсхий — логикийг JS-д, `addEventListener`-ээр.',
              '`removeEventListener` — ижил функцийн холбоосоор салгана.',
            ],
          },
          {
            h: 'Event объект',
            code: {
              lang: 'html',
              run: false,
              src: `form.addEventListener('submit', (e) => {
  e.preventDefault()               // хуудсыг дахин ачаалахгүй
  console.log(e.target)            // event үүсгэсэн элемент
})
input.addEventListener('input', (e) => {
  counter.textContent = e.target.value.length
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal()
})`,
            },
          },
          {
            h: 'Bubbling ба delegation',
            diagram: 'event-bubble',
            p: [
              'Event нь дарагдсан элементээс эхлээд **эцгүүд рүү** «бөмбөлөг шиг» дээшилдэг. Тиймээс эцэг элемент дээр нэг listener тавьж, `e.target`-аар аль хүүхэд дарагдсаныг мэдэж болно — **event delegation**.',
            ],
            code: {
              lang: 'html',
              run: false,
              src: `<ul id="todos"><li>Сурах <button class="del">✕</button></li></ul>
<script>
  // Олон li-д тус бүр listener биш — ганц listener, шинээр нэмэгдсэн li-д ч ажиллана
  document.querySelector('#todos').addEventListener('click', (e) => {
    if (e.target.matches('.del')) e.target.closest('li').remove()
  })
</script>`,
            },
            note: '`e.stopPropagation()` нь цааш дээшлэхийг зогсооно — хэрэгтэй үед л. `e.target` = дарагдсан элемент, `e.currentTarget` = listener холбосон элемент.',
          },
        ],
        terms: [
          ['Event listener', 'Event болоход дуудагдах функц.'],
          ['preventDefault', 'Браузерын анхдагч үйлдлийг (маягт илгээх, холбоос нээх) зогсоох.'],
          ['Bubbling', 'Event хүүхдээс эцэг рүү дамжих.'],
          ['Event delegation', 'Эцэг дээр нэг listener тавьж хүүхдүүдийн event-ийг барих.'],
          ['e.target', 'Event үүсгэсэн элемент.'],
        ],
        recap: [
          '`addEventListener(төрөл, функц)`; inline onclick биш.',
          'submit-д `e.preventDefault()`.',
          'Bubbling → delegation: эцэг дээр нэг listener + `e.target.matches()`.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          script: true,
          q: 'Тоолуур',
          brief: '`#plus` товч дарах бүрт `#count`-ийн тоог **1-ээр** нэмэгдүүл. (Шалгагч товчийг 3 удаа дарна.)',
          starter: '<p id="count">0</p>\n<button id="plus">+</button>\n\n<script>\n  // энд бич\n</script>',
          actions: [{ click: '#plus' }, { click: '#plus' }, { click: '#plus' }],
          checks: [{ label: '3 дарсны дараа #count = 3', text: '#count', equals: '3' }],
          hint: "`let n = 0`; `document.querySelector('#plus').addEventListener('click', () => { n++; document.querySelector('#count').textContent = n })`",
          solution:
            "<p id=\"count\">0</p>\n<button id=\"plus\">+</button>\n\n<script>\n  let n = 0\n  const count = document.querySelector('#count')\n  document.querySelector('#plus').addEventListener('click', () => {\n    n++\n    count.textContent = n\n  })\n</script>",
          why: 'Төлөв (n) JS хувьсагчид, DOM-д зөвхөн харуулна.',
        },
        {
          t: 'livehtml',
          script: true,
          q: 'Тэмдэгт тоолуур',
          brief: '`#msg` талбарт бичих бүрт (`input` event) `#left`-д **үлдсэн тэмдэгтийн тоог** (`50 − урт`) харуул. (Шалгагч «Сайн уу» гэж бичнэ.)',
          starter: '<textarea id="msg" maxlength="50"></textarea>\n<p>Үлдсэн: <span id="left">50</span></p>\n\n<script>\n  // энд бич\n</script>',
          actions: [{ type: ['#msg', 'Сайн уу'] }],
          checks: [{ label: '«Сайн уу» (7 тэмдэгт) → 43', text: '#left', equals: '43' }],
          hint: "`msg.addEventListener('input', (e) => { left.textContent = 50 - e.target.value.length })`",
          solution:
            "<textarea id=\"msg\" maxlength=\"50\"></textarea>\n<p>Үлдсэн: <span id=\"left\">50</span></p>\n\n<script>\n  const left = document.querySelector('#left')\n  document.querySelector('#msg').addEventListener('input', (e) => {\n    left.textContent = 50 - e.target.value.length\n  })\n</script>",
          why: '`input` event нь утга өөрчлөгдөх бүрт ажиллана (`change` бол focus алдахад).',
        },
        {
          t: 'choice',
          q: 'Маягт илгээхэд хуудас дахин ачаалагдаж JS-ийн үр дүн алга болж байна. Юу дутуу вэ?',
          options: ['`e.preventDefault()`', '`e.stopPropagation()`', '`return true`', '`form.reset()`'],
          a: 0,
          why: 'Маягтын анхдагч үйлдэл нь хуудсыг шинээр илгээх/ачаалах. preventDefault үүнийг зогсооно.',
        },
        {
          t: 'choice',
          q: '1000 мөртэй жагсаалтын «Устгах» товчнуудад хамгийн зөв арга?',
          options: ['Жагсаалт (ul) дээр нэг listener — event delegation', 'Товч бүрт тусдаа listener', 'Товч бүрт onclick attribute', 'setInterval-аар шалгах'],
          a: 0,
          why: 'Нэг listener — бага санах ой, шинээр нэмэгдсэн мөрөнд ч автоматаар ажиллана.',
        },
        {
          t: 'match',
          q: 'Event-ийг нөхцөлтэй нь холбо',
          pairs: [
            ['input', 'Талбарт бичих бүрт'],
            ['submit', 'Маягт илгээхэд'],
            ['keydown', 'Гарын товч дарахад'],
            ['DOMContentLoaded', 'HTML бүрэн уншигдаж DOM бэлэн болоход'],
          ],
        },
        {
          t: 'tf',
          q: '`li` доторх товчийг дарахад `ul` дээр тавьсан click listener ч ажиллана.',
          a: true,
          why: 'Bubbling: event товчноос li, ul, body… руу дээшилнэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l3',
      kind: 'lesson',
      icon: '🏗️',
      title: 'Элемент үүсгэх ба өгөгдлөөс рендерлэх',
      subtitle: 'createElement, append, remove, template, render(state)',
      teach: {
        lead: 'Бодит апп-д HTML ихэвчлэн **өгөгдлөөс** үүсдэг: массив → жагсаалт. Цэвэр хэв маяг: **төлөв (state)** өөрчлөгдөх бүрт `render()` функц хуудсыг төлвөөс дахин зурна.',
        sections: [
          {
            h: 'Үүсгэх, нэмэх, устгах',
            code: {
              lang: 'html',
              run: false,
              src: `const li = document.createElement('li')
li.textContent = 'Шинэ ажил'          // аюулгүй текст
li.classList.add('item')
list.append(li)                        // төгсгөлд (prepend — эхэнд)
li.remove()                            // устгах
list.replaceChildren()                 // бүх хүүхдийг цэвэрлэх`,
            },
          },
          {
            h: 'State → render хэв маяг',
            code: {
              lang: 'html',
              run: false,
              src: `<ul id="list"></ul>
<script>
  const state = { items: ['Сурах', 'Гүйх'] }

  function render() {
    const list = document.querySelector('#list')
    list.replaceChildren(...state.items.map((text, i) => {
      const li = document.createElement('li')
      li.textContent = text
      li.dataset.index = i
      return li
    }))
  }

  function addItem(text) {
    state.items.push(text)   // 1) төлвийг өөрчил
    render()                 // 2) дахин зур
  }
  render()
</script>`,
            },
            p: ['Энэ санаа React, Vue зэрэг framework-ийн суурь: **UI = f(state)**. DOM-ыг хэсэг хэсгээр нь гараар засах нь том апп-д алдаа гаргадаг.'],
          },
          {
            h: '<template> элемент',
            code: {
              lang: 'html',
              run: false,
              src: `<template id="card-tpl">
  <article class="card"><h3></h3><p></p></article>
</template>
<script>
  const tpl = document.querySelector('#card-tpl')
  const node = tpl.content.cloneNode(true)
  node.querySelector('h3').textContent = 'Гарчиг'
  document.body.append(node)
</script>`,
            },
          },
        ],
        terms: [
          ['createElement', 'Шинэ элемент үүсгэх (хуудсанд хараахан ороогүй).'],
          ['append', 'Элементийг эцгийн төгсгөлд нэмэх.'],
          ['State', 'Апп-ын одоогийн өгөгдөл.'],
          ['render', 'Төлвөөс UI-г зурах функц.'],
          ['<template>', 'Харагдахгүй, хуулбарлаж ашиглах HTML загвар.'],
        ],
        recap: [
          'createElement → textContent/classList → append; remove.',
          'Төлвийг өөрчил → render() — UI = f(state).',
          '`<template>` + cloneNode — давтагдах бүтэц.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          script: true,
          q: 'Өгөгдлөөс жагсаалт',
          brief: '`fruits` массивын элемент бүрээр **`li`** үүсгэж `#list`-д нэм (textContent ашигла).',
          starter: "<ul id=\"list\"></ul>\n\n<script>\n  const fruits = ['Алим', 'Банана', 'Жүрж']\n  // энд бич\n</script>",
          checks: [
            { label: '3 li', exists: '#list li', min: 3, max: 3 },
            { label: '«Банана» байна', text: '#list li', equals: 'Банана' },
          ],
          hint: "`for (const f of fruits) { const li = document.createElement('li'); li.textContent = f; list.append(li) }`",
          solution:
            "<ul id=\"list\"></ul>\n\n<script>\n  const fruits = ['Алим', 'Банана', 'Жүрж']\n  const list = document.querySelector('#list')\n  for (const f of fruits) {\n    const li = document.createElement('li')\n    li.textContent = f\n    list.append(li)\n  }\n</script>",
          why: 'Өгөгдөл → элемент: createElement + textContent + append.',
        },
        {
          t: 'livehtml',
          script: true,
          q: 'Нэмэх ба устгах',
          brief: '`#add` дарахад `#text`-ийн утгаар шинэ `li` нэм (хоосон бол нэмэхгүй), талбарыг цэвэрлэ. Шалгагч «Ном унших» гэж бичиж нэмээд, дараа нь хоосон үед дахин дарна.',
          starter: '<input id="text">\n<button id="add">Нэмэх</button>\n<ul id="list"></ul>\n\n<script>\n  // энд бич\n</script>',
          actions: [{ type: ['#text', 'Ном унших'] }, { click: '#add' }, { click: '#add' }],
          checks: [
            { label: 'Яг 1 li (хоосныг нэмээгүй)', exists: '#list li', min: 1, max: 1 },
            { label: '«Ном унших» нэмэгдсэн', text: '#list li', equals: 'Ном унших' },
            { label: 'Талбар цэвэрлэгдсэн', value: { sel: '#text', equals: '' } },
          ],
          hint: "click дотор: `const v = input.value.trim(); if (!v) return;` → li үүсгэж нэм → `input.value = ''`",
          solution:
            "<input id=\"text\">\n<button id=\"add\">Нэмэх</button>\n<ul id=\"list\"></ul>\n\n<script>\n  const input = document.querySelector('#text')\n  const list = document.querySelector('#list')\n  document.querySelector('#add').addEventListener('click', () => {\n    const v = input.value.trim()\n    if (!v) return\n    const li = document.createElement('li')\n    li.textContent = v\n    list.append(li)\n    input.value = ''\n  })\n</script>",
          why: 'Оролтыг шалгах (хоосон бол буцах) — UI-ийн жижиг ч чухал дадал.',
        },
        {
          t: 'choice',
          q: '«UI = f(state)» гэдэг нь юу гэсэн үг вэ?',
          options: ['Харагдах байдлыг төлвөөс функцээр үүсгэнэ — төлөв өөрчлөгдвөл дахин render', 'UI-ийг үргэлж серверт хадгална', 'Функц бүр DOM-ыг шууд өөрчилнө', 'CSS функц ашиглана'],
          a: 0,
          why: 'Төлөв = үнэний ганц эх сурвалж; DOM нь түүний тусгал.',
        },
        {
          t: 'codeorder',
          q: 'Шинэ элемент нэмэх алхмуудыг эрэмбэл',
          lines: ["const li = document.createElement('li');", "li.textContent = 'Шинэ';", "li.classList.add('item');", "document.querySelector('ul').append(li);"],
          why: 'Үүсгэх → агуулга/класс тохируулах → хуудсанд нэмэх.',
        },
        {
          t: 'tf',
          q: '`document.createElement("li")` дуудахад элемент шууд хуудсан дээр харагдана.',
          a: false,
          why: 'Зөвхөн санах ойд үүснэ — `append` хийх хүртэл хуудсанд орохгүй.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l4',
      kind: 'lesson',
      icon: '🧾',
      title: 'Маягт ба браузерын хадгалалт',
      subtitle: 'FormData, validation, localStorage, JSON',
      teach: {
        lead: 'Маягтын өгөгдлийг JS-ээр унших, шалгах, хэрэглэгчид ойлгомжтой алдаа харуулах, мөн өгөгдлийг браузерт хадгалж хуудсыг дахин ачаалсан ч үлдээх.',
        sections: [
          {
            h: 'Маягт унших ба шалгах',
            code: {
              lang: 'html',
              run: false,
              src: `<form id="f" novalidate>
  <input name="email" type="email" required>
  <input name="age" type="number" min="13">
  <p id="err" role="alert"></p>
  <button>Илгээх</button>
</form>
<script>
  document.querySelector('#f').addEventListener('submit', (e) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))   // { email: '…', age: '…' } — бүгд МӨР
    const errors = []
    if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(data.email)) errors.push('Имэйл буруу')
    if (Number(data.age) < 13) errors.push('13-аас дээш настай байх')
    document.querySelector('#err').textContent = errors.join(' · ')
    if (!errors.length) { /* серверт илгээх */ }
  })
</script>`,
            },
            list: [
              '`FormData` нь `name`-тэй бүх талбарыг авна; утгууд **мөр** — тоо бол `Number()`.',
              '`novalidate` — браузерын шалгалтыг унтрааж өөрийн мессежээ харуулна (эсвэл `checkValidity()` ашигла).',
              'Алдааг талбарын хажууд, текстээр, `role="alert"`-тай харуул.',
            ],
          },
          {
            h: 'localStorage',
            code: {
              lang: 'html',
              run: false,
              src: `const todos = [{ text: 'Сурах', done: false }]
localStorage.setItem('todos', JSON.stringify(todos))      // зөвхөн МӨР хадгална

const saved = JSON.parse(localStorage.getItem('todos') ?? '[]')
localStorage.removeItem('todos')`,
            },
            list: [
              'Домэйн бүрт ~5MB, зөвхөн **мөр** → объектыг JSON болго.',
              '**Синхрон** бөгөөд браузерын бусад код (бусад скрипт ч) уншиж чадна — **нууц үг, токен хадгалахгүй**.',
              '`sessionStorage` — таб хаагдахад устна.',
            ],
          },
        ],
        terms: [
          ['FormData', 'Маягтын талбаруудыг уншдаг API.'],
          ['localStorage', 'Браузерт байнга хадгалагдах түлхүүр-утга (мөр).'],
          ['JSON.stringify / parse', 'Объект ↔ мөр хөрвүүлэлт.'],
        ],
        recap: [
          '`Object.fromEntries(new FormData(form))`; утгууд мөр.',
          'Өөрийн алдааны мессежийг ойлгомжтой харуул.',
          'localStorage: JSON + мөр; нууц мэдээлэл хадгалахгүй.',
        ],
      },
      exercises: [
        {
          t: 'livehtml',
          script: true,
          q: 'Маягтын шалгалт',
          brief: 'Маягт илгээхэд (хуудсыг дахин ачаалахгүйгээр) нууц үг **8-аас богино** бол `#err`-д **«Нууц үг богино»**, үгүй бол **«OK»** гэж бич. Шалгагч «abc» гэж бичээд илгээнэ.',
          starter: '<form id="f">\n  <input id="pw" name="pw" type="password">\n  <button>Илгээх</button>\n</form>\n<p id="err"></p>\n\n<script>\n  // энд бич\n</script>',
          actions: [{ type: ['#pw', 'abc'] }, { submit: '#f' }],
          checks: [{ label: '«Нууц үг богино» харагдана', text: '#err', equals: 'Нууц үг богино' }],
          hint: "`form.addEventListener('submit', (e) => { e.preventDefault(); err.textContent = pw.value.length < 8 ? 'Нууц үг богино' : 'OK' })`",
          solution:
            "<form id=\"f\">\n  <input id=\"pw\" name=\"pw\" type=\"password\">\n  <button>Илгээх</button>\n</form>\n<p id=\"err\"></p>\n\n<script>\n  const pw = document.querySelector('#pw')\n  const err = document.querySelector('#err')\n  document.querySelector('#f').addEventListener('submit', (e) => {\n    e.preventDefault()\n    err.textContent = pw.value.length < 8 ? 'Нууц үг богино' : 'OK'\n  })\n</script>",
          why: 'preventDefault-гүйгээр хуудас дахин ачаалагдаж мессеж алга болно.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: "localStorage.setItem('n', 5);\nconst n = localStorage.getItem('n');\nconsole.log(n + 1);",
          options: ['6', '51', 'NaN', 'null'],
          a: 1,
          norun: true,
          why: 'localStorage бүх утгыг **мөр** болгон хадгална → "5" + 1 = "51". `Number(n) + 1`.',
        },
        {
          t: 'choice',
          q: 'localStorage-д хадгалж **болохгүй** зүйл?',
          options: ['Нэвтрэх токен, нууц үг', 'Хэрэглэгчийн сонгосон өнгөний горим', 'Бичиж эхэлсэн нооргийн текст', 'Хураасан цэсний төлөв'],
          a: 0,
          why: 'Хуудсанд ажиллаж буй ямар ч скрипт (XSS ч) localStorage-ийг уншиж чадна.',
        },
        {
          t: 'blank',
          q: 'Объектыг localStorage-д хадгалахын өмнө `JSON.___(obj)` хийнэ.',
          bank: ['stringify', 'parse', 'encode', 'save'],
          a: 'stringify',
          why: 'Буцааж уншихдаа `JSON.parse`.',
        },
        {
          t: 'tf',
          q: '`new FormData(form)`-оос авсан `age` талбарын утга `<input type="number">` байсан ч мөр байна.',
          a: true,
          why: 'Маягтын бүх утга мөр. `Number(data.age)` эсвэл `input.valueAsNumber`.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l5',
      kind: 'lesson',
      icon: '🌐',
      title: 'Серверээс өгөгдөл ба модуль',
      subtitle: 'fetch → render, loading/error төлөв, ES modules',
      teach: {
        lead: 'Ихэнх вэб апп өгөгдлөө API-аас авдаг. Сайн UI нь **гурван төлөвтэй**: ачаалж байна, амжилттай, алдаа. Хэрэглэгч хэзээ ч «хоосон, юу болоод байгаа нь мэдэгдэхгүй» дэлгэц харах ёсгүй.',
        sections: [
          {
            h: 'Ачаалж харуулах',
            code: {
              lang: 'html',
              run: false,
              src: `<div id="status"></div>
<ul id="users"></ul>
<script type="module">
  const status = document.querySelector('#status')
  const list = document.querySelector('#users')

  async function loadUsers() {
    status.textContent = 'Ачаалж байна…'
    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/users')
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`)
      const users = await res.json()
      list.replaceChildren(...users.map(u => {
        const li = document.createElement('li')
        li.textContent = \`\${u.name} — \${u.email}\`
        return li
      }))
      status.textContent = users.length ? '' : 'Хэрэглэгч алга.'
    } catch (err) {
      status.textContent = 'Алдаа: ' + err.message
    }
  }
  loadUsers()
</script>`,
            },
          },
          {
            h: 'Өгөгдөл илгээх (POST)',
            code: {
              lang: 'html',
              run: false,
              src: `const res = await fetch('/api/todos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: 'Сурах' }),
})
const created = await res.json()`,
            },
          },
          {
            h: 'ES modules',
            code: {
              lang: 'html',
              run: false,
              src: `// math.js
export function add(a, b) { return a + b }
export default function mean(xs) { return xs.reduce(add, 0) / xs.length }

// main.js
import mean, { add } from './math.js'

<!-- index.html -->
<script type="module" src="main.js"></script>`,
            },
            list: [
              'Модуль бүр өөрийн хүрээтэй — глобал хувьсагч бохирдохгүй.',
              '`type="module"` скрипт автоматаар `defer`-тэй, strict mode-д ажиллана.',
              'Том төсөлд Vite гэх мэт bundler модулиудыг нэгтгэж оновчилдог.',
            ],
          },
          {
            h: 'CORS',
            p: [
              'Браузер өөр домэйн рүү хийсэн хүсэлтийн хариуг тэр сервер **`Access-Control-Allow-Origin`** header-ээр зөвшөөрсөн үед л JS-д өгдөг. «CORS алдаа» гэвэл клиент биш **серверийн** тохиргоог шалга.',
            ],
          },
        ],
        terms: [
          ['Loading state', 'Өгөгдөл ирэх хүртэлх UI төлөв.'],
          ['ES module', '`import`/`export`-тай JS файл.'],
          ['CORS', 'Өөр домэйны хариуг JS-д өгөхийг сервер зөвшөөрөх журам.'],
          ['Content-Type: application/json', 'Биеийн өгөгдөл JSON гэдгийг заах header.'],
        ],
        recap: [
          'Гурван төлөв: loading, success (хоосон ч), error.',
          'POST: method, headers, `body: JSON.stringify(...)`.',
          'Модуль: export / import, `type="module"`.',
          'CORS — серверийн зөвшөөрөл.',
        ],
      },
      exercises: [
        {
          t: 'order',
          q: 'Өгөгдөл ачаалж харуулах дарааллыг эрэмбэл',
          items: ['«Ачаалж байна…» харуулах', 'await fetch(url)', 'res.ok шалгах', 'await res.json()', 'Жагсаалтыг render хийх'],
          why: 'Хэрэглэгчид эхлээд төлвийг мэдэгдэж, хариу зөв эсэхийг шалгаад, дараа нь л харуулна.',
        },
        {
          t: 'choice',
          q: 'Console-д «blocked by CORS policy» алдаа гарлаа. Хамгийн зөв засвар?',
          options: ['API сервер дээр Access-Control-Allow-Origin header тохируулах', 'fetch-ийг XMLHttpRequest-ээр солих', 'Браузерын хамгаалалтыг унтраах', 'mode: "no-cors" нэмж хариуг унших'],
          a: 0,
          why: 'CORS-ийг сервер зөвшөөрдөг. `no-cors` нь хариуг «тунгалаг» болгож уншуулахгүй.',
        },
        {
          t: 'bughunt',
          q: 'Сервер өгөгдлийг уншиж чадахгүй байна. Алдаатай мөр?',
          lines: ["await fetch('/api/todos', {", "  method: 'POST',", "  headers: { 'Content-Type': 'application/json' },", "  body: { text: 'Сурах' },", '})'],
          bug: 3,
          why: '`body`-д объект шууд биш — `JSON.stringify({ text: "Сурах" })` мөр өгнө.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['export default', 'Модулийн гол экспорт (нэргүй импортлогдоно)'],
            ['import { add }', 'Нэртэй экспорт импортлох'],
            ['type="module"', 'Скриптийг модуль болгон ачаалах'],
            ['res.json()', 'Хариуны биеийг JSON болгон унших (Promise)'],
          ],
        },
        {
          t: 'tf',
          q: 'API хоосон массив буцаавал UI нь «хоосон» гэдгийг хэрэглэгчид тусгайлан мэдэгдэх нь зөв.',
          a: true,
          why: 'Хоосон төлөв (empty state) ч алдаа, ачаалалтын адил UI-ийн нэг төлөв.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l6',
      kind: 'code',
      icon: '⌨️',
      title: 'DOM-ын логик код',
      subtitle: 'Төлөв удирдах цэвэр функцүүд',
      teach: {
        lead: 'UI-ийн логикийг **цэвэр функц** болгон DOM-оос тусгаарлавал тестлэхэд хялбар. Доорх функцүүд Todo апп-ын төлвийг өөрчилдөг — DOM-д зөвхөн үр дүнг render хийнэ.',
        sections: [
          {
            h: 'Төлвийг өөрчлөхгүй (immutable) шинэчлэх',
            code: {
              lang: 'js',
              src: "const todos = [{ id: 1, text: 'Сурах', done: false }]\nconst toggled = todos.map(t => (t.id === 1 ? { ...t, done: !t.done } : t))\nconsole.log(todos[0].done, toggled[0].done)   // false true — эх хэвээр",
            },
          },
        ],
        terms: [['Immutable update', 'Эх өгөгдлийг өөрчлөхгүй, шинэ хуулбар үүсгэх.']],
        recap: ['map → өөрчлөх, filter → устгах, [...xs, new] → нэмэх.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Todo нэмэх',
          brief: '`addTodo(todos, text)` — текстийг тайрч (trim), хоосон бол **эх массивыг** буцаа; үгүй бол `{ id: (хамгийн их id + 1, хоосон бол 1), text, done: false }`-ийг төгсгөлд нэмсэн **шинэ** массив буцаа.',
          fn: 'addTodo',
          starter: 'function addTodo(todos, text) {\n  \n}\n',
          cases: [
            { args: [[], 'Сурах'], expect: [{ id: 1, text: 'Сурах', done: false }] },
            { args: [[{ id: 4, text: 'A', done: true }], '  Гүйх '], expect: [{ id: 4, text: 'A', done: true }, { id: 5, text: 'Гүйх', done: false }] },
            { args: [[{ id: 1, text: 'A', done: false }], '   '], expect: [{ id: 1, text: 'A', done: false }] },
          ],
          hint: '`const id = todos.length ? Math.max(...todos.map(t => t.id)) + 1 : 1`',
          solution:
            'function addTodo(todos, text) {\n  const t = text.trim()\n  if (!t) return todos\n  const id = todos.length ? Math.max(...todos.map(x => x.id)) + 1 : 1\n  return [...todos, { id, text: t, done: false }]\n}',
        },
        {
          t: 'code',
          q: 'Todo шүүх',
          brief: '`visibleTodos(todos, filter)` — filter: `"all"` бүгд, `"active"` дуусаагүй, `"done"` дууссан.',
          fn: 'visibleTodos',
          starter: 'function visibleTodos(todos, filter) {\n  \n}\n',
          cases: [
            { args: [[{ id: 1, done: true }, { id: 2, done: false }], 'active'], expect: [{ id: 2, done: false }] },
            { args: [[{ id: 1, done: true }, { id: 2, done: false }], 'done'], expect: [{ id: 1, done: true }] },
            { args: [[{ id: 1, done: true }], 'all'], expect: [{ id: 1, done: true }] },
          ],
          hint: '`filter === "all" ? todos : todos.filter(t => (filter === "done") === t.done)`',
          solution: "function visibleTodos(todos, filter) {\n  if (filter === 'all') return todos\n  return todos.filter(t => (filter === 'done') === t.done)\n}",
        },
        {
          t: 'code',
          q: 'Toggle ба тоолуур',
          brief: '`toggleTodo(todos, id)` — тухайн id-тай todo-ийн `done`-ийг эсрэг болгосон **шинэ** массив буцаа. Ийм id байхгүй бол өөрчлөлтгүй.',
          fn: 'toggleTodo',
          starter: 'function toggleTodo(todos, id) {\n  \n}\n',
          cases: [
            { args: [[{ id: 1, done: false }, { id: 2, done: false }], 2], expect: [{ id: 1, done: false }, { id: 2, done: true }] },
            { args: [[{ id: 1, done: true }], 1], expect: [{ id: 1, done: false }] },
            { args: [[{ id: 1, done: true }], 9], expect: [{ id: 1, done: true }] },
          ],
          hint: '`todos.map(t => (t.id === id ? { ...t, done: !t.done } : t))`',
          solution: 'function toggleTodo(todos, id) {\n  return todos.map(t => (t.id === id ? { ...t, done: !t.done } : t))\n}',
        },
        {
          t: 'code',
          q: 'Query string үүсгэх',
          brief: '`toQuery(params)` — объектыг URL query болго: `{ q: "css grid", page: 2 }` → `"q=css%20grid&page=2"`. `null`/`undefined` утгыг алгас.',
          fn: 'toQuery',
          starter: 'function toQuery(params) {\n  \n}\n',
          cases: [
            { args: [{ q: 'css grid', page: 2 }], expect: 'q=css%20grid&page=2' },
            { args: [{ a: null, b: 'x&y' }], expect: 'b=x%26y' },
            { args: [{}], expect: '' },
          ],
          hint: 'Object.entries → `.filter(([, v]) => v != null)` → утга бүрийг `encodeURIComponent` хийж «k=v» болгох → `.join("&")`',
          solution:
            "function toQuery(params) {\n  return Object.entries(params)\n    .filter(([, v]) => v != null)\n    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)\n    .join('&')\n}",
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l7',
      kind: 'review',
      icon: '🛠️',
      title: 'Төсөл: Todo апп',
      subtitle: 'HTML + CSS + JS-ийг нэгтгэж бүтээх',
      teach: {
        lead: 'Сурсан бүхнээ нэгтгэж бүтэн жижиг апп бүтээнэ: маягтаар нэмэх, дарж дуусгах, устгах, шүүх, тоолох, localStorage-д хадгалах. Доорх алхмуудыг **Лаб**-ын «HTML · CSS · JS» хэсэгт бичиж туршаарай.',
        sections: [
          {
            h: 'Алхмууд',
            numbered: [
              '**HTML**: `form` (input + button), `ul#list`, шүүлтүүрийн 3 товч, `p#count`.',
              '**Төлөв**: `let todos = JSON.parse(localStorage.getItem("todos") ?? "[]")`, `let filter = "all"`.',
              '**render()**: шүүсэн todo бүрт `li` (checkbox + текст + устгах товч) үүсгэж, үлдсэн тоог харуулж, `localStorage`-д хадгална.',
              '**Event**: submit → addTodo → render; ul дээр нэг click listener (delegation) → toggle/устгах; шүүлтүүрийн товчнууд.',
              '**CSS**: flex мөр, дууссаныг `text-decoration: line-through`, focus төлөв.',
              '**Шалгах**: хоосон текст нэмэгдэхгүй, хуудсыг refresh хийхэд өгөгдөл үлдэнэ, гарнаас бүх зүйл ажиллана.',
            ],
          },
          {
            h: 'Код чанарын шалгах хуудас',
            list: [
              'Төлөв нэг газарт; DOM-ыг зөвхөн render() өөрчилнө.',
              'Хэрэглэгчийн текст **textContent**-оор.',
              'Функц бүр нэг ажилтай, нэр нь үйл үг (`addTodo`, `render`).',
              'Хоосон төлөв: «Ажил алга» мессеж.',
            ],
          },
        ],
        terms: [],
        recap: ['State → render; delegation; localStorage; хоосон төлөв.'],
      },
      exercises: [
        {
          t: 'order',
          q: '«Нэмэх» товч дарахад болох урсгалыг эрэмбэл',
          items: ['submit event → e.preventDefault()', 'addTodo(todos, text) — шинэ төлөв', 'localStorage-д хадгалах', 'render() — жагсаалт дахин зурах', 'input-ийг цэвэрлэх'],
          why: 'Төлвийг шинэчилж, хадгалж, дараа нь UI-г төлвөөс зурна.',
        },
        {
          t: 'multi',
          q: 'Todo апп-ын «чанарын» шаардлагыг сонго',
          options: ['Хоосон текст нэмэгдэхгүй', 'Refresh хийхэд өгөгдөл үлдэх', 'Гарнаас бүх үйлдэл ажиллах', 'Todo текстийг innerHTML-ээр харуулах', 'Хоосон үед мессеж харуулах'],
          a: [0, 1, 2, 4],
          why: 'innerHTML + хэрэглэгчийн текст = XSS.',
        },
        {
          t: 'choice',
          q: 'Олон todo-ийн устгах товчинд listener тавих хамгийн зөв арга?',
          options: ['ul дээр нэг listener, e.target.closest("li")', 'li бүрт render үед шинэ listener', 'window.onclick', 'setInterval'],
          a: 0,
          why: 'Delegation — render бүрт listener давхардахгүй.',
        },
        {
          t: 'tf',
          q: 'render() нь DOM-ыг төлвөөс бүхэлд нь дахин зурдаг бол DOM-ын төлөв ба JS-ийн төлөв зөрөх эрсдэл багасна.',
          a: true,
          why: 'Үнэний ганц эх сурвалж = state.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24b1',
      kind: 'boss',
      icon: '👑',
      title: 'HTML, CSS, JavaScript — Эцсийн шалгалт',
      subtitle: 'Бүх вэб хэсгийг хамарна',
      teach: {
        lead: 'HTML, CSS, JavaScript, DOM-ын бүх ойлголтыг шалгана.',
        sections: [
          {
            h: 'Дүгнэлт',
            list: [
              'HTML: семантик, alt, label, name; POST нууц мэдээлэлд.',
              'CSS: specificity, box model, Flexbox/Grid, mobile-first.',
              'JS: const/let, ===, falsy, closure, map/filter/reduce, async/await + res.ok.',
              'DOM: querySelector (null!), textContent (XSS-ээс сэргийл), addEventListener, preventDefault, delegation, UI = f(state).',
            ],
          },
        ],
        terms: [],
        recap: ['Бүтэц → загвар → үйлдэл.'],
      },
      exercises: [
        { t: 'choice', q: 'Хэрэглэгчийн текстийг харуулах аюулгүй арга?', options: ['textContent', 'innerHTML', 'outerHTML', 'document.write'], a: 0, why: 'XSS-ээс сэргийлнэ.' },
        { t: 'predict', q: 'Юу хэвлэх вэ?', code: 'console.log([1, 2, 3].map(x => x * 2).filter(x => x > 2));', options: ['[ 4, 6 ]', '[ 2, 4, 6 ]', '[ 6 ]', '[]'], a: 0, why: '[2,4,6] → >2 → [4,6].' },
        { t: 'choice', q: 'Event delegation-д аль шинжийг ашиглах вэ?', options: ['e.target', 'e.preventDefault', 'e.key', 'e.timeStamp'], a: 0, why: 'Аль хүүхэд дарагдсаныг мэдэх.' },
        { t: 'tf', q: 'fetch нь 500 статус дээр reject болдог.', a: false, why: 'Зөвхөн сүлжээний алдаан дээр; `res.ok` шалга.' },
        { t: 'choice', q: '`.nav a:hover`-ийн specificity?', options: ['(0,2,1)', '(0,1,1)', '(1,1,1)', '(0,1,2)'], a: 0, why: 'class + pseudo-class + type.' },
        { t: 'match', q: 'Холбо', pairs: [['preventDefault', 'Анхдагч үйлдлийг зогсоох'], ['classList.toggle', 'Класс солих'], ['JSON.parse', 'Мөр → объект'], ['Promise.all', 'Зэрэг хүлээх']] },
        { t: 'multi', q: 'Falsy утгууд?', options: ['0', '""', '[]', 'null', '"false"'], a: [0, 1, 3], why: '[] ба "false" truthy.' },
        {
          t: 'speed',
          q: 'Вэб спид',
          seconds: 60,
          target: 8,
          questions: [
            q('Бүх таарсан элемент?', ['querySelectorAll', 'querySelector', 'getElementById', 'closest'], 0),
            q('Маягт дахин ачаалахгүй?', ['preventDefault', 'stopPropagation', 'return false', 'reset'], 0),
            q('Хувьсагч (дахин оноохгүй)?', ['const', 'let', 'var', 'static'], 0),
            q('Хатуу тэнцүү?', ['===', '==', '=', '!='], 0),
            q('Шүүх метод?', ['filter', 'map', 'reduce', 'find'], 0),
            q('2 тэнхлэгт layout?', ['grid', 'flex', 'block', 'inline'], 0),
            q('Дотоод зай?', ['padding', 'margin', 'gap', 'border'], 0),
            q('localStorage хадгалах төрөл?', ['мөр', 'объект', 'тоо', 'функц'], 0),
            q('Шинэ элемент?', ['createElement', 'newElement', 'makeNode', 'append'], 0),
            q('Зургийн тайлбар?', ['alt', 'title', 'src', 'name'], 0),
          ],
          why: 'Вэбийн суурь.',
        },
      ],
    },
  ],
}
