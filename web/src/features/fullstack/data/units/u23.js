// Нэгж 23 — JavaScript-ийн хөндий
// Эх сурвалж: HTML CSS JavaScript / Module 3 (Introduction to JavaScript and ES6, Data Types and Variables,
//   Introduction to Functions, JavaScript: Functions and Prototypes, Introduction to Arrays, Array Methods)

export default {
  id: 'u23',
  town: 'JavaScript-ийн хөндий',
  title: 'JavaScript-ийн үндэс',
  blurb:
    'Хуудсыг амьд болгох ид шидтэн — JavaScript. ES6, хувьсагч ба өгөгдлийн төрөл, функцийн төрлүүд, ' +
    'prototype, массив ба түүний хүчирхэг методуудыг сурна.',
  hue: 52,
  icon: '⚡',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u23l1',
      kind: 'lesson',
      icon: '🪄',
      title: 'JavaScript ба ES6-тэй танилцах',
      subtitle: 'Юунд хэрэглэдэг, хаана бичих, хэрхэн гаргах',
      teach: {
        lead:
          '**JavaScript** бол вэб хөгжүүлэлтэд гол үүрэг гүйцэтгэдэг, олон талт хэл. **1990-ээд оны дундуур** бүтээгдсэн ' +
          'бөгөөд **вэб браузерт** ажилладаг. Видеоны хэлснээр JavaScript бол вэбсайтыг **амьд болгодог ' +
          'хөшигний ард байгаа ид шидтэн**.',
        sections: [
          {
            h: 'JavaScript юугаараа алдартай вэ?',
            list: [
              '**DOM-ыг өөрчлөх** — хуудасны агуулга, бүтэц, загварыг өөрчилнө («вэб элементийн ид шидийн саваа»).',
              '**Event боловсруулах** — товч дарах, хулгана хөдөлгөх зэрэг хэрэглэгчийн үйлдэлд хариу үйлдэл үзүүлнэ.',
            ],
            p: [
              'Вэбсайт нээхэд браузер HTML, CSS-ээс гадна **JavaScript код** татна — энэ нь хуудсыг хэрхэн интерактив болгох ' +
                '**заавар**. Жишээ нь товч дарахад мессеж харуулах, өнгө солих, **хуудсыг бүтэн дахин ачаалалгүйгээр** шинэ мэдээлэл татах.',
            ],
          },
          {
            h: 'ES6 (ECMAScript 2015)',
            p: [
              '**ES6** буюу **ECMAScript 2015** бол JavaScript-ийн хамгийн **өөрчлөлт авчирсан** шинэчлэлүүдийн нэг: олон **шинэ ' +
                'боломж, синтаксын сайжруулалт**, илүү хүчирхэг, хөгжүүлэгчид ээлтэй болгосон.',
            ],
          },
          {
            h: 'JavaScript-ийн хэрэглээ',
            table: {
              head: ['Чиглэл', 'Жишээ'],
              rows: [
                ['Хэрэглэгчийн туршлага', 'Form шалгах, интерактив form, **бодит цагийн санал хүсэлт**'],
                ['Динамик агуулга', 'Хуудсыг бүтнээр нь шинэчлэлгүй агуулга татах — сошиал медиа feed'],
                ['Анимэйшн, визуал эффект', 'Slider, анимэйшн'],
                ['Вэб аппликейшн', '**Google Docs, Netflix, Trello**'],
              ],
            },
          },
          {
            h: 'HTML-д JavaScript хэрхэн оруулах вэ?',
            numbered: [
              '**In-line** — `<script>` tag-ийг **body** дотор байрлуулна. Head-д тавьж болох ч **гэнэтийн үр дүн** гарч болзошгүй.',
              '**External файл** — кодоо `script.js` гэх мэт тусдаа файлд бичээд, HTML-д `src` attribute-тай `<script>`-ээр **body хаагдахаас яг өмнө** холбоно (best practice).',
            ],
            example: '<body>\n  ...\n  <script src="script.js"></script>\n</body>',
            note: 'External файл нь HTML бүтцийг **цэвэр** байлгаж, кодыг **засварлах, дахин ашиглахад** хялбар болгоно.',
          },
          {
            h: 'Мэдээлэл гаргах аргууд',
            table: {
              head: ['Арга', 'Хэрэглээ'],
              rows: [
                ['`console.log()`', 'Утга шалгах, **debug** хийх. Console нээх: **F12** эсвэл баруун товч → **Inspect** → **Console** tab'],
                ['DOM өөрчлөх', 'Текст шинэчлэх, элемент нэмэх, attribute өөрчлөх — `document.getElementById("output").innerHTML = ...`'],
                ['`alert()`', 'Pop-up цонхонд **мессеж** харуулна'],
                ['`confirm()`', 'Мессеж харуулж **тийм/үгүй** хариу авна'],
                ['`prompt()`', 'Мессеж харуулж хэрэглэгчээс **текст** авна'],
              ],
            },
          },
        ],
        terms: [
          ['JavaScript', 'Вэб хуудсыг интерактив, динамик болгох браузерт ажилладаг хэл.'],
          ['ES6', 'ECMAScript 2015 — JavaScript-ийн томоохон шинэчлэл.'],
          ['console.log', 'Утгыг developer console-д хэвлэх.'],
          ['alert / confirm / prompt', 'Мессеж / тийм-үгүй / текст оруулах pop-up цонх.'],
          ['External JS', 'src attribute-аар холбосон тусдаа .js файл.'],
        ],
        recap: [
          'JS = **DOM өөрчлөх** + **event боловсруулах**; хуудсыг дахин ачаалалгүй шинэчилнэ.',
          '**ES6 = ECMAScript 2015** — шинэ боломж, синтакс.',
          'Script-ийг **body хаагдахын өмнө**; том төсөлд **external .js**.',
          'Гаралт: **console.log**, DOM өөрчлөх, **alert / confirm / prompt**.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: 'ES6-ийн өөр нэр аль нь вэ?',
          options: ['ECMAScript 2009', 'ECMAScript 2015', 'JavaScript 2.0', 'TypeScript'],
          a: 1,
          why: 'ES6 = ECMAScript 2015.',
        },
        {
          t: 'match',
          q: 'Dialog-ийг үүрэгтэй нь холбо',
          pairs: [
            ['alert()', 'Мессеж харуулна'],
            ['confirm()', 'Тийм/үгүй хариу авна'],
            ['prompt()', 'Хэрэглэгчээс текст авна'],
            ['console.log()', 'Console-д debug мэдээлэл хэвлэнэ'],
          ],
        },
        {
          t: 'choice',
          q: 'External JavaScript файлыг холбох best practice аль нь вэ?',
          options: ['<head> хэсгийн хамгийн эхэнд', 'body хаагдахаас яг өмнө src-тэй script tag', 'CSS файл дотор', 'Footer-ийн гадна'],
          a: 1,
          why: 'Body хаагдахын өмнө байрлуулбал хуудас эхэлж ачаалагдана.',
        },
        {
          t: 'tf',
          q: 'JavaScript нь хуудсыг бүтнээр нь дахин ачаалалгүйгээр шинэ мэдээлэл татаж чадна.',
          a: true,
          why: 'Динамик агуулга — жишээ нь сошиал медиа feed.',
        },
        {
          t: 'blank',
          q: 'Ихэнх браузерт developer console нээхийн тулд ___ товч дарна.',
          bank: ['F12', 'F5', 'Esc', 'Tab'],
          a: 'F12',
          why: 'F12 эсвэл баруун товч → Inspect → Console.',
        },
        {
          t: 'multi',
          q: 'JavaScript-ийг ихээр ашигладаг вэб аппуудын жишээ',
          options: ['Google Docs', 'Netflix', 'Trello', 'Хэвлэмэл ном'],
          a: [0, 1, 2],
          why: 'Эдгээр нь JavaScript-ийн түгээмэл хэрэглээ.',
        },
        {
          t: 'choice',
          q: 'Script tag-ийг head дотор байрлуулахад юу тохиолдож болох вэ?',
          options: ['Хуудас хурдасна', 'Гэнэтийн үр дүн гарч болзошгүй', 'CSS ажиллахгүй', 'Юу ч өөрчлөгдөхгүй'],
          a: 1,
          why: 'Элементүүд ачаалагдаагүй байхад скрипт ажиллавал unexpected results гарна.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l2',
      kind: 'lesson',
      icon: '📦',
      title: 'Хувьсагч ба өгөгдлийн төрөл',
      subtitle: 'var, let, const; primitive ба composite',
      teach: {
        lead:
          '**Хувьсагч** бол өгөгдөл хадгалах **нэртэй сав**. JavaScript-д хувьсагчийг `var`, `let`, `const`-оор зарлана. ' +
          'JavaScript нь **dynamically typed** хэл тул төрлийг нь заахгүй — утга оноох үед **runtime-д** тодорхойлогдоно.',
        sections: [
          {
            h: 'var, let, const',
            table: {
              head: ['Түлхүүр үг', 'Хүрээ (scope)', 'Дахин оноох', 'Тайлбар'],
              rows: [
                ['`var`', '**Функцийн** хүрээ', 'Болно', 'Анхны арга; зарласан **функц бүхэлдээ** хүрнэ'],
                ['`let`', '**Блокийн** хүрээ', 'Болно (гэхдээ нэг блокт **дахин зарлаж болохгүй**)', '**ES6**; `{ }` дотроо л; илүү урьдчилан таамаглахуйц'],
                ['`const`', '**Блокийн** хүрээ', '**Болохгүй**', '**ES6**; математик тогтмол, өөрчлөгдөхгүй reference'],
              ],
            },
            example: 'var a = 1;      // функцийн хүрээ\nlet count = 0;  // блокийн хүрээ, өөрчилж болно\nconst PI = 3.14; // дахин оноож болохгүй',
          },
          {
            h: 'Нэрлэх дүрэм',
            list: [
              '**Үсэг, доогуур зураас (_), доллар ($)**-аар эхэлнэ.',
              'Үсэг, **тоо**, _, $ агуулж болно (тоогоор **эхэлж болохгүй**).',
              'Нэр **том, жижиг үсгийг ялгадаг** (case sensitive): `age` ба `Age` өөр.',
            ],
            example: 'let userName;   // зөв\nlet _count;     // зөв\nlet $price;     // зөв\nlet 2fast;      // БУРУУ — тоогоор эхэлсэн',
          },
          {
            h: 'Primitive өгөгдлийн төрөл',
            table: {
              head: ['Төрөл', 'Утга'],
              rows: [
                ['**String**', 'Текст — дан эсвэл давхар хашилтанд'],
                ['**Number**', 'Бүхэл ба **бутархай** тоо хоёулаа'],
                ['**Boolean**', '`true` эсвэл `false`'],
                ['**Undefined**', '**Зарласан** боловч **утга оноогоогүй** хувьсагч'],
                ['**Null**', '**Хоосон** утга, обьект байхгүй байдал'],
              ],
            },
          },
          {
            h: 'Composite өгөгдлийн төрөл',
            list: [
              '**Array** — олон утгыг **жагсаалт** хэлбэрээр хадгална.',
              '**Object** — **түлхүүр-утга (key-value)** хосын цуглуулга, бүтэцтэй өгөгдөлд.',
            ],
            example: 'const fruits = ["apple", "banana"];\nconst user = { name: "Бат", age: 21 };',
            note: '**Dynamic typing**-ийн ачаар нэг хувьсагч ажиллах явцад **төрлөө өөрчилж** болно.',
          },
        ],
        terms: [
          ['Variable', 'Өгөгдөл хадгалах нэртэй сав.'],
          ['Scope', 'Хувьсагч хүрэх хүрээ — функц эсвэл блок.'],
          ['Dynamically typed', 'Төрлийг runtime-д утгаас нь тодорхойлдог.'],
          ['Primitive', 'Энгийн төрөл: string, number, boolean, undefined, null.'],
          ['Composite', 'Олон утгыг нэгтгэх төрөл: array, object.'],
          ['undefined vs null', 'Утга оноогоогүй vs санаатайгаар хоосон.'],
        ],
        recap: [
          '`var` = функцийн хүрээ; `let`, `const` = **блокийн** хүрээ (ES6).',
          '`let` дахин оноож болно, дахин зарлаж болохгүй; `const` аль нь ч болохгүй.',
          'Нэр: үсэг/_/$-аар эхэлнэ, **case sensitive**.',
          'Primitive: **string, number, boolean, undefined, null**; composite: **array, object**.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Түлхүүр үгийг хүрээтэй нь холбо',
          pairs: [
            ['var', 'Функцийн хүрээ'],
            ['let', 'Блокийн хүрээ, дахин оноож болно'],
            ['const', 'Блокийн хүрээ, дахин оноож болохгүй'],
          ],
        },
        {
          t: 'choice',
          q: 'Аль нь буруу хувьсагчийн нэр вэ?',
          options: ['_total', '$price', '2users', 'userName'],
          a: 2,
          why: 'Хувьсагчийн нэр тоогоор эхэлж болохгүй.',
        },
        {
          t: 'choice',
          q: 'Зарласан боловч утга оноогоогүй хувьсагч ямар төрөлтэй вэ?',
          options: ['null', 'undefined', 'boolean', 'string'],
          a: 1,
          why: 'undefined = declared but not assigned.',
        },
        {
          t: 'tf',
          q: 'JavaScript-д хувьсагчийг зарлахдаа төрлийг нь заавал бичих ёстой.',
          a: false,
          why: 'JS бол dynamically typed — төрөл runtime-д тодорхойлогдоно.',
        },
        {
          t: 'multi',
          q: 'Primitive төрлүүдийг сонго',
          options: ['String', 'Number', 'Boolean', 'Array', 'Null'],
          a: [0, 1, 2, 4],
          why: 'Array бол composite төрөл.',
        },
        {
          t: 'blank',
          q: 'Түлхүүр-утга хосын цуглуулгыг ___ гэнэ.',
          bank: ['object', 'array', 'string', 'boolean'],
          a: 'object',
          why: 'Object = key-value pairs.',
        },
        {
          t: 'tf',
          q: '`Age` ба `age` нь JavaScript-д ижил хувьсагч.',
          a: false,
          why: 'Хувьсагчийн нэр case sensitive.',
        },
        {
          t: 'choice',
          q: 'Математикийн тогтмол (жишээ нь PI)-ийг хадгалахад аль түлхүүр үг хамгийн тохиромжтой вэ?',
          options: ['var', 'let', 'const', 'function'],
          a: 2,
          why: 'Өөрчлөгдөх ёсгүй утгад const.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l3',
      kind: 'lesson',
      icon: '🧪',
      title: 'Функц ба түүний төрлүүд',
      subtitle: 'Parameter vs argument, declaration vs expression, arrow, IIFE',
      teach: {
        lead:
          '**Функц** бол хүссэн үедээ **олон удаа** ажиллуулж болох **дахин ашиглах кодын блок**. Функц нь кодын бүтэц, ' +
          '**уншигдах байдал, засварлах боломжийг** сайжруулдаг тул нарийн төвөгтэй апп бүтээхэд зайлшгүй.',
        sections: [
          {
            h: 'Зарлах ба дуудах',
            example: 'function greet() {\n  console.log("Сайн уу!");\n}\n\ngreet();  // дуудах',
            p: ['`function` түлхүүр үг → **нэр** → **хаалт ()** → **{ }** доторх код. Дуудахдаа нэр + `()`.'],
          },
          {
            h: 'Parameter-тэй ба parameter-гүй',
            table: {
              head: ['Төрөл', 'Тайлбар'],
              rows: [
                ['**Non-parameterized**', 'Оролт шаардахгүй — **дотоод логик** эсвэл гадаад хүчин зүйлд тулгуурлана. Энгийн.'],
                ['**Parameterized**', 'Нэг буюу хэд хэдэн **parameter** хүлээж авна — өөр өөр оролтод **дасан зохицох** тул уян хатан.'],
              ],
            },
            example: 'function add(a, b) {   // a, b = parameter\n  return a + b;\n}\nadd(3, 4);             // 3, 4 = argument',
            note: '**Parameter** = зарлалт дахь хувьсагч; **argument** = дуудахдаа дамжуулах **бодит утга**.',
          },
          {
            h: 'Функц бичих 2 арга',
            table: {
              head: ['Арга', 'Жишээ'],
              rows: [
                ['**Function declaration** (уламжлалт)', '`function add(a, b) { return a + b; }`'],
                ['**Function expression** (хувьсагчид хадгална)', '`const add = function (a, b) { return a + b; };`'],
              ],
            },
          },
          {
            h: 'Функцийн төрлүүд',
            table: {
              head: ['Төрөл', 'Онцлог'],
              rows: [
                ['**Named**', 'Нэртэй; call stack-д **нэр харагддаг** тул **debug**-д тустай'],
                ['**IIFE**', '**Immediately Invoked** — үүсмэгцээ ажиллана; хувьсагчийг **хувийн хүрээнд** хорьж **global бохирдлоос** сэргийлнэ'],
                ['**Arrow**', '**ES6**; богино, энгийн функцэд'],
                ['**Anonymous**', '**Нэргүй**; өөр функцэд argument болгох эсвэл хувьсагчид оноох'],
              ],
            },
            example:
              '(function () {\n  const secret = 42;   // гаднаас харагдахгүй\n})();\n\nconst square = (x) => x * x;   // arrow\nsetTimeout(() => console.log("1 сек"), 1000); // anonymous',
          },
        ],
        terms: [
          ['Function', 'Дахин ашиглах кодын блок.'],
          ['Parameter', 'Функцийн зарлалт дахь оролтын хувьсагч.'],
          ['Argument', 'Функц дуудахдаа дамжуулах бодит утга.'],
          ['Function expression', 'Функцийг хувьсагчид хадгалах арга.'],
          ['IIFE', 'Immediately Invoked Function Expression — үүсмэгц ажилладаг функц.'],
          ['Arrow function', '=> бүхий богино ES6 синтакс.'],
        ],
        recap: [
          'Функц = **дахин ашиглах** блок; `function нэр() { }` → `нэр()`.',
          '**Parameter** (зарлалтад) vs **argument** (дуудлагад).',
          '**Declaration** vs **expression** (хувьсагчид).',
          'Төрөл: **named** (debug), **IIFE** (хувийн хүрээ), **arrow** (ES6), **anonymous**.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: '`add(3, 4)` дуудлагад 3 ба 4 юу вэ?',
          options: ['Parameter', 'Argument', 'Return утга', 'Хувьсагчийн нэр'],
          a: 1,
          why: 'Дуудахдаа дамжуулсан бодит утга = argument.',
        },
        {
          t: 'match',
          q: 'Функцийн төрлийг онцлогтой нь холбо',
          pairs: [
            ['Named', 'Call stack-д нэр нь харагдаж debug-д тусална'],
            ['IIFE', 'Үүсмэгцээ ажиллаж global хүрээг бохирдуулахгүй'],
            ['Arrow', 'ES6-ийн богино синтакс'],
            ['Anonymous', 'Нэргүй, argument болгон дамжуулдаг'],
          ],
        },
        {
          t: 'choice',
          q: 'Function expression гэж юу вэ?',
          options: ['Функцийг хувьсагчид хадгалах', 'Функцийг устгах', 'Функцийг HTML-д бичих', 'Функцийг CSS-ээр загварчлах'],
          a: 0,
          why: 'const f = function () {} — function expression.',
        },
        {
          t: 'tf',
          q: 'IIFE нь зарлагдмагцаа шууд ажилладаг.',
          a: true,
          why: 'Immediately Invoked Function Expression.',
        },
        {
          t: 'blank',
          q: 'Arrow function нь ___ хувилбарт нэвтэрсэн.',
          bank: ['ES6', 'ES3', 'HTML5', 'CSS3'],
          a: 'ES6',
          why: 'Arrow functions — ES6.',
        },
        {
          t: 'choice',
          q: 'Parameterized функцийн давуу тал юу вэ?',
          options: ['Оролтгүй ажилладаг', 'Өөр өөр оролтод дасан зохицож, уян хатан', 'Үргэлж хурдан', 'Хэзээ ч алдаа гаргадаггүй'],
          a: 1,
          why: 'Parameterized functions are versatile because they adapt to different input values.',
        },
        {
          t: 'order',
          q: 'Функц зарлах хэсгүүдийг зөв дарааллаар эрэмбэл',
          items: ['function түлхүүр үг', 'Функцийн нэр', 'Хаалт доторх parameter', 'Буржгар хаалт доторх код'],
          why: 'function name(params) { code }.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l4',
      kind: 'lesson',
      icon: '🧬',
      title: 'Функц ба prototype',
      subtitle: 'Constructor, this, prototype, self-executing',
      teach: {
        lead:
          'Функц нь зарласны дараа скриптийн **аль ч цэгээс** дуудагдах блок. Энэ хичээлээр функцийн бүтэц, ' +
          '**constructor**-оор custom обьект үүсгэх, **this**, ба бүх instance-д нэг дор метод нэмэх **prototype**-ийг үзнэ.',
        sections: [
          {
            h: 'Функцийн бүрэлдэхүүн',
            numbered: [
              '`function` түлхүүр үг',
              'Функцийн **нэр**',
              'Сонголтот parameter-тэй **хаалт**',
              'Логик бүхий **буржгар хаалт**',
              'Сонголтот **return** — удирдлагыг дуудсан газар руу буцаана',
            ],
            example: 'function add(a, b) {\n  return a + b;\n}\nadd(2, 3);      // 5  (тоо → нэмнэ)\nadd("a", "b");  // "ab" (мөр → залгана)',
            note:
              'Argument-ын **төрлийг заадаггүй**, **return төрөл** ч зарладаггүй. Тоо гэж ойлгогдвол **нэмнэ**, мөр гэж ойлгогдвол **залгана (concatenate)**.',
          },
          {
            h: 'Constructor ба this',
            example:
              'function Car(make, model, year) {\n  this.make = make;\n  this.model = model;\n  this.year = year;\n}\n\nvar c = new Car("Meridian", "Saber GT", 2012);',
            p: [
              '`this` нь **үүсэж буй обьектын одоогийн instance**-ийг заана — энд `c`. `model` нь дамжуулсан **argument**, `this.model` нь **обьектын property**.',
              '`this`-ээр **global эсвэл local** хувьсагчийн алийг хэлж байгааг ялгана.',
            ],
          },
          {
            h: 'Prototype',
            p: [
              '`new` түлхүүр үгээр үүсгэж болох **бүх JavaScript обьект** prototype-оос property, метод **өвлөнө**.',
              'Constructor-т шинэ property нэмэхийн тулд **функцийг өөрийг нь** засах (нэмэлт argument) хэрэгтэй. Харин prototype-д **нэг л дуудлагаар** property эсвэл метод нэмнэ.',
              'Prototype өөрчлөгдвөл түүнийг ашиглаж буй **бүх обьект — одоо байгаа instance ч** шинэ метод, property-г **автоматаар өвлөнө**.',
            ],
            example:
              'Car.prototype.getName = function () {\n  return this.make + " " + this.model + " " + this.year;\n};\n\nc.getName();   // "Meridian Saber GT 2012"',
          },
          {
            h: 'Self-executing (auto-invocation) функц',
            p: [
              'Ердийн функц **дуудах хүртэл** ажилладаггүй. **Self-executing** функц зарлагдмагцаа **ажиллаж эхэлнэ**. Доторх функц, хувьсагч ' +
                '**зөвхөн өөр дотроо** хүрэгдэнэ — скриптийн бусад хэсгээс **тусгаарлагдсан**.',
              'Ихэвчлэн **өгөгдлийг эхлүүлэх** эсвэл хуудсан дээрх **DOM элементийг зарлахад** хэрэглэнэ. Нэргүй (anonymous) байж болно.',
            ],
            example: '(function () {\n  // зарлагдмагц ажиллана\n})();',
          },
        ],
        terms: [
          ['Constructor function', 'new-тэй дуудагдаж обьект үүсгэдэг функц.'],
          ['this', 'Одоогийн instance-ийг заах түлхүүр үг.'],
          ['Instance', 'Constructor-оос үүссэн тодорхой обьект.'],
          ['Prototype', 'Бүх instance-ийн өвлөх property/метод хадгалах обьект.'],
          ['Concatenate', 'Мөрүүдийг залгах.'],
          ['Self-executing function', 'Зарлагдмагц ажилладаг, тусгаарлагдсан функц.'],
        ],
        recap: [
          'Функц: `function` + нэр + () + {} + сонголтот **return**; төрөл зарладаггүй.',
          '`add`: тоо → **нэмнэ**, мөр → **залгана**.',
          '`new Car(...)` → `this` = шинэ instance.',
          '**Prototype**-д метод нэмбэл **бүх instance (хуучин ч)** өвлөнө; **self-executing** = тусгаарлагдсан.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: '`function add(a, b) { return a + b }` бол `add("a", "b")` юу буцаах вэ?',
          options: ['"ab"', 'NaN', 'Алдаа', 'undefined'],
          a: 0,
          why: 'Мөр гэж ойлгогдох тул залгана.',
        },
        {
          t: 'choice',
          q: 'Car constructor доторх `this` юуг заадаг вэ?',
          options: ['window обьектыг', 'Үүсэж буй одоогийн Car instance-ийг', 'Car функцийн нэрийг', 'Сүүлд үүссэн хувьсагчийг'],
          a: 1,
          why: 'this = current instance of the Car object being created.',
        },
        {
          t: 'tf',
          q: 'Prototype-д метод нэмбэл одоо байгаа бүх instance ч тэр методыг өвлөнө.',
          a: true,
          why: 'All existing instances also inherit the getName method.',
        },
        {
          t: 'choice',
          q: 'Бүх Car обьектод getName метод нэмэх хамгийн хялбар арга аль нь вэ?',
          options: ['Car.prototype.getName = function () {...}', 'Обьект бүрт тусад нь нэмэх', 'HTML-д бичих', 'getName хувьсагч үүсгэх'],
          a: 0,
          why: 'Prototype-д нэг л удаа нэмнэ.',
        },
        {
          t: 'multi',
          q: 'Self-executing функцийн шинжүүд',
          options: ['Зарлагдмагц ажиллана', 'Доторх хувьсагч гаднаас хүрэгдэхгүй', 'Нэргүй байж болно', 'Заавал return утгатай'],
          a: [0, 1, 2],
          why: 'Return заавал биш.',
        },
        {
          t: 'blank',
          q: 'Constructor-оос обьект үүсгэхийн тулд ___ түлхүүр үг хэрэглэнэ.',
          bank: ['new', 'this', 'create', 'make'],
          a: 'new',
          why: 'var c = new Car(...).',
        },
        {
          t: 'tf',
          q: 'JavaScript-ийн функц зарлахдаа return төрлийг заавал зарлана.',
          a: false,
          why: 'There is no specific return type declared.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l5',
      kind: 'lesson',
      icon: '🗃️',
      title: 'Массив',
      subtitle: 'Index, length, mutable, nested',
      teach: {
        lead:
          '**Массив (array)** бол утгуудын **цуглуулгыг хадгалж, зохион байгуулах** өгөгдлийн бүтэц. Тоо, мөр, обьект, ' +
          'бүр **өөр массив** ч агуулж болно. JavaScript-ийн хамгийн түгээмэл бүтцүүдийн нэг.',
        sections: [
          {
            h: 'Дараалалтай, 0-ээс эхэлдэг',
            p: [
              'Массив **дараалалтай** — элементүүд тодорхой **дараалал**аар хадгалагдаж, **index (байрлал)**-аар хандана. JavaScript-ийн массив ' +
                '**zero-indexed**: эхний элемент **0**, хоёр дахь нь **1**...',
            ],
            example:
              'const fruits = ["apple", "banana", "cherry"];\nconst firstFruit = fruits[0];   // "apple"\nconst secondFruit = fruits[1];  // "banana"\nfruits.length;                  // 3',
          },
          {
            h: 'Mutable — өөрчилж болно',
            example:
              'fruits[2] = "strawberry";  // ["apple", "banana", "strawberry"]\nfruits.push("orange");     // төгсгөлд нэмнэ\nfruits.pop();              // сүүлчийнхийг хасна',
            p: [
              'Массивыг үүсгэсний дараа элементийг **өөрчлөх, нэмэх, хасах** боломжтой. Бэлэн методууд: **push, pop, shift, unshift, splice, slice, concat, map, filter**...',
            ],
          },
          {
            h: 'Олон хэмжээст массив',
            example: 'const matrix = [\n  [1, 2, 3],\n  [4, 5, 6],\n  [7, 8, 9],\n];\nmatrix[1][2];   // 6',
            p: ['Массив дотор массив — **хоёр хэмжээст** өгөгдөл (хүснэгт, grid) боловсруулахад тохиромжтой.'],
          },
          {
            h: 'Хэрэглээ ба давталт',
            list: [
              'Жагсаалт хадгалах, өгөгдөл давтах, **stack ба queue**, хүснэгт, grid.',
              'Давтах: **for** loop эсвэл орчин үеийн **forEach, map, filter, reduce**.',
            ],
          },
        ],
        terms: [
          ['Array', 'Утгуудын дараалалтай цуглуулга.'],
          ['Index', 'Элементийн байрлал — 0-ээс эхэлнэ.'],
          ['length', 'Массивын элементийн тоо.'],
          ['push / pop', 'Төгсгөлд нэмэх / төгсгөлөөс хасах.'],
          ['Nested array', 'Массив доторх массив — олон хэмжээст бүтэц.'],
        ],
        recap: [
          'Массив **дараалалтай**, **0-ээс** index-тэй; `length` = тоо.',
          '**Mutable**: `arr[i] = x`, `push`, `pop`...',
          'Массив дотор массив = **matrix**.',
          'Давтах: **for**, **forEach, map, filter, reduce**.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: '`const fruits = ["apple", "banana", "cherry"]` бол `fruits[1]` юу вэ?',
          options: ['"apple"', '"banana"', '"cherry"', 'undefined'],
          a: 1,
          why: 'Index 0-ээс эхэлнэ — 1 нь хоёр дахь элемент.',
        },
        {
          t: 'choice',
          q: '`fruits.pop()` (apple, banana, cherry дээр) хийсний дараа массив ямар болох вэ?',
          options: ['["banana", "cherry"]', '["apple", "banana"]', '["apple", "banana", "cherry", "pop"]', '[]'],
          a: 1,
          why: 'pop нь сүүлчийн элементийг хасна.',
        },
        {
          t: 'tf',
          q: 'JavaScript-ийн массивыг үүсгэсний дараа өөрчилж болохгүй.',
          a: false,
          why: 'Массив mutable.',
        },
        {
          t: 'blank',
          q: 'Массивын төгсгөлд элемент нэмэх метод бол ___.',
          bank: ['push', 'pop', 'shift', 'find'],
          a: 'push',
          why: 'push нь төгсгөлд нэмнэ.',
        },
        {
          t: 'choice',
          q: '`matrix = [[1,2,3],[4,5,6],[7,8,9]]` бол `matrix[2][0]` юу вэ?',
          options: ['3', '7', '4', '9'],
          a: 1,
          why: 'Гурав дахь мөр [7,8,9]-ийн эхний элемент.',
        },
        {
          t: 'multi',
          q: 'Массив юу агуулж болох вэ?',
          options: ['Тоо', 'Мөр', 'Обьект', 'Өөр массив'],
          a: [0, 1, 2, 3],
          why: 'Бүгд боломжтой.',
        },
        {
          t: 'choice',
          q: 'Массивын элементийн тоог авах property аль нь вэ?',
          options: ['size', 'count', 'length', 'total'],
          a: 2,
          why: 'arr.length.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l6',
      kind: 'lesson',
      icon: '🔁',
      title: 'Массивын методууд',
      subtitle: 'forEach, map, filter, reduce, find',
      teach: {
        lead:
          'Массивууд нь **array method** гэж нэрлэгддэг баялаг бэлэн функцуудтай. Тэд элемент давтах, **шүүх, хувиргах, ' +
          'нэгтгэх, хайх** зэрэг түгээмэл үйлдлийг хялбарчилна.',
        sections: [
          {
            h: 'Таван гол метод',
            table: {
              head: ['Метод', 'Юу хийх', 'Буцаах', 'Жишээ хэрэглээ'],
              rows: [
                ['`forEach`', 'Элемент бүрт функц ажиллуулна', '**Юу ч буцаахгүй** (шинэ массив үүсгэхгүй)', 'Хэрэглэгч бүрт угтах имэйл илгээх'],
                ['`map`', 'Элемент бүрийг хувиргана', '**Шинэ массив**; эх массив хэвээр', 'Бүтээгдэхүүн бүрийн нэр, үнийг гаргах'],
                ['`filter`', 'Нөхцөл давсан элементүүдийг сонгоно', '**Шинэ массив**', 'Үнийн хязгаарт багтах бүтээгдэхүүн'],
                ['`reduce`', 'Массивыг **нэг утга** болгон нэгтгэнэ', '**Нэг утга**', 'Захиалгын нийт дүн'],
                ['`find`', 'Нөхцөл хангах **эхний** элемент', 'Элемент эсвэл **undefined**', 'ID-аар ажилтан хайх'],
              ],
            },
          },
          {
            h: 'Жишээнүүд',
            example:
              'const users = [{ name: "Бат", email: "bat@x.mn" }];\nusers.forEach((user) => sendWelcomeEmail(user.email));\n\nconst products = [{ name: "Ном", price: 20 }, { name: "Үзэг", price: 5 }];\nconst names = products.map((p) => p.name);            // ["Ном", "Үзэг"]\nconst cheap = products.filter((p) => p.price < 10);   // [{ name: "Үзэг", ... }]\n\nconst orderPrices = [20, 40, 100];\nconst total = orderPrices.reduce((sum, price) => sum + price, 0); // 160\n\nconst employees = [{ id: 1, name: "Сараа" }, { id: 2, name: "Тэмүүлэн" }];\nconst e = employees.find((emp) => emp.id === 2);     // { id: 2, ... }',
          },
          {
            h: 'Template literal',
            p: [
              'Доорх жишээнүүд мэдээллийг **template literal**-аар хэвлэдэг: backtick хашилт дотор долларын тэмдэг ба буржгар хаалтаар утга оруулна. ' +
                '`\\n` нь мөр таслана.',
            ],
            example: '// backtick дотор:  Нэр: ${employee.name}\\nЦалин: ${employee.salary}',
          },
        ],
        terms: [
          ['forEach', 'Элемент бүрт функц ажиллуулах — side effect-д.'],
          ['map', 'Элемент бүрийг хувиргаж шинэ массив үүсгэх.'],
          ['filter', 'Нөхцөл давсан элементүүдээр шинэ массив үүсгэх.'],
          ['reduce', 'Массивыг нэг утга болгох — нийлбэр гэх мэт.'],
          ['find', 'Нөхцөл хангах эхний элемент эсвэл undefined.'],
          ['Template literal', 'Backtick доторх ${...} бүхий мөр.'],
        ],
        recap: [
          '**forEach** = side effect, шинэ массивгүй.',
          '**map** = хувиргах → шинэ массив; **filter** = шүүх → шинэ массив.',
          '**reduce** = нэг утга (нийлбэр 160 гэх мэт).',
          '**find** = эхний таарсан элемент, олдохгүй бол **undefined**.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Методыг үр дүнтэй нь холбо',
          pairs: [
            ['forEach', 'Шинэ массив үүсгэхгүй, элемент бүрт үйлдэл хийнэ'],
            ['map', 'Хувиргасан шинэ массив'],
            ['filter', 'Нөхцөл давсан элементүүдийн шинэ массив'],
            ['reduce', 'Нэг нэгтгэсэн утга'],
            ['find', 'Эхний таарсан элемент'],
          ],
        },
        {
          t: 'choice',
          q: '`[20, 40, 100].reduce((sum, p) => sum + p, 0)` юу буцаах вэ?',
          options: ['100', '160', '[20, 40, 100]', '0'],
          a: 1,
          why: '20 + 40 + 100 = 160.',
        },
        {
          t: 'choice',
          q: 'find метод таарах элемент олдохгүй бол юу буцаах вэ?',
          options: ['null', 'false', 'undefined', '-1'],
          a: 2,
          why: 'find returns undefined if there are no matches.',
        },
        {
          t: 'tf',
          q: 'map метод эх массивыг өөрчилдөг.',
          a: false,
          why: 'map нь эх массивыг өөрчлөхгүйгээр шинэ массив үүсгэнэ.',
        },
        {
          t: 'choice',
          q: 'Үнийн хязгаарт багтах бүтээгдэхүүнүүдийг гаргахад аль метод хамгийн тохиромжтой вэ?',
          options: ['forEach', 'filter', 'reduce', 'find'],
          a: 1,
          why: 'filter нь нөхцөл давсан бүх элементийг буцаана.',
        },
        {
          t: 'blank',
          q: 'Хэрэглэгч бүрт угтах имэйл илгээх мэт side effect-д ___ метод хэрэглэнэ.',
          bank: ['forEach', 'map', 'find', 'reduce'],
          a: 'forEach',
          why: 'forEach — шинэ массив хэрэггүй, үйлдэл хийнэ.',
        },
        {
          t: 'choice',
          q: '`[1,2,3].map((x) => x * 2)` юу буцаах вэ?',
          options: ['[1, 2, 3]', '[2, 4, 6]', '12', '6'],
          a: 1,
          why: 'Элемент бүрийг 2-оор үржүүлсэн шинэ массив.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u23l7',
      kind: 'code',
      icon: '⌨️',
      title: 'JavaScript-ийн дасгал',
      subtitle: 'Төрөл, функц, prototype, массивын метод',
      teach: {
        lead:
          'Одоо бүх ойлголтоо **бодит код** болгоё: төрөл тодорхойлох, нэмэх/залгах функц, **prototype**-той обьект, ' +
          '**map, filter, reduce, find**.',
        sections: [
          {
            h: 'typeof-ийн хачирхалтай тал',
            p: ['`typeof null` нь **"object"** буцаадаг, массив ч **"object"**. Тиймээс `null`-ийг `=== null`-ээр, массивыг `Array.isArray()`-аар тусад нь шалга.'],
            example: 'typeof "hi"      // "string"\ntypeof null      // "object" (!)\nArray.isArray([]) // true',
          },
          {
            h: 'Constructor + prototype',
            example: 'function Car(make, model, year) {\n  this.make = make;\n  this.model = model;\n  this.year = year;\n}\nCar.prototype.getName = function () {\n  return this.make + " " + this.model + " " + this.year;\n};',
          },
          {
            h: 'Метод гинжлэх',
            p: ['`filter`-ийн үр дүн дээр шууд `map` дуудаж болно.'],
            example: 'products.filter((p) => p.price >= 10).map((p) => p.name)',
          },
        ],
        terms: [
          ['typeof', 'Утгын төрлийг мөрөөр буцаана.'],
          ['Array.isArray', 'Утга массив эсэхийг шалгана.'],
          ['Метод гинжлэх', 'Нэг методын үр дүн дээр дараагийнхыг дуудах.'],
        ],
        recap: [
          '`typeof null === "object"` — null ба массивыг тусад нь шалга.',
          'Prototype-д метод нэмж бүх instance-д хуваалц.',
          '`filter → map` гинжээр шүүж, хувиргана.',
        ],
      },
      exercises: [
        {
          t: 'code',
          q: 'Өгөгдлийн төрөл тодорхойлох',
          brief:
            'Утга авч төрлийг нь мөрөөр буцаах `describeType` функц бич: `"string"`, `"number"`, `"boolean"`, `"undefined"`, `"null"`, `"array"`, `"object"` гэсэн утгуудын аль нэгийг буцаана.',
          fn: 'describeType',
          starter: 'function describeType(value) {\n  \n}\n',
          cases: [
            { args: ['hi'], expect: 'string' },
            { args: [42], expect: 'number' },
            { args: [true], expect: 'boolean' },
            { args: [null], expect: 'null' },
            { args: [[1, 2]], expect: 'array' },
            { args: [{ a: 1 }], expect: 'object' },
          ],
          hint: 'if (value === null) return "null"; if (Array.isArray(value)) return "array"; return typeof value;',
          solution:
            'function describeType(value) {\n  if (value === null) return "null";\n  if (Array.isArray(value)) return "array";\n  return typeof value;\n}',
        },
        {
          t: 'code',
          q: 'Prototype-той Car',
          brief:
            '`Car(make, model, year)` constructor ба `Car.prototype.getName` (`"make model year"` буцаана) бич. Тэгээд `describeCar(make, model, year)` функц `new Car(...)` үүсгээд `getName()`-ийн үр дүнг буцаана.',
          fn: 'describeCar',
          starter:
            'function Car(make, model, year) {\n  \n}\n\n// Car.prototype.getName = ...\n\nfunction describeCar(make, model, year) {\n  \n}\n',
          cases: [
            { args: ['Meridian', 'Saber GT', 2012], expect: 'Meridian Saber GT 2012' },
            { args: ['Toyota', 'Prius', 2020], expect: 'Toyota Prius 2020' },
          ],
          hint: 'Car.prototype.getName = function () { return this.make + " " + this.model + " " + this.year; }; return new Car(make, model, year).getName();',
          solution:
            'function Car(make, model, year) {\n  this.make = make;\n  this.model = model;\n  this.year = year;\n}\n\nCar.prototype.getName = function () {\n  return this.make + " " + this.model + " " + this.year;\n};\n\nfunction describeCar(make, model, year) {\n  return new Car(make, model, year).getName();\n}',
        },
        {
          t: 'code',
          q: 'Захиалгын нийт дүн (reduce)',
          brief: 'Үнийн массив авч нийлбэрийг буцаах `totalOrderValue` функц бич. **reduce** ашигла. Хоосон массив бол 0.',
          fn: 'totalOrderValue',
          starter: 'function totalOrderValue(prices) {\n  \n}\n',
          cases: [
            { args: [[20, 40, 100]], expect: 160 },
            { args: [[]], expect: 0 },
            { args: [[9.5, 0.5]], expect: 10 },
          ],
          hint: 'return prices.reduce((sum, p) => sum + p, 0);',
          solution: 'function totalOrderValue(prices) {\n  return prices.reduce((sum, p) => sum + p, 0);\n}',
        },
        {
          t: 'code',
          q: 'Үнийн хязгаараар шүүх (filter + map)',
          brief:
            'Бүтээгдэхүүний массив (`{ name, price }`), `minPrice`, `maxPrice` авч үнэ нь хязгаарт (хоёр талдаа багтаана) орох бүтээгдэхүүнүүдийн **нэрсийн** массивыг буцаах `productsInRange` функц бич.',
          fn: 'productsInRange',
          starter: 'function productsInRange(products, minPrice, maxPrice) {\n  \n}\n',
          cases: [
            { args: [[{ name: 'Ном', price: 20 }, { name: 'Үзэг', price: 5 }, { name: 'Цүнх', price: 60 }], 10, 50], expect: ['Ном'] },
            { args: [[{ name: 'A', price: 10 }, { name: 'B', price: 50 }], 10, 50], expect: ['A', 'B'] },
            { args: [[], 0, 100], expect: [] },
          ],
          hint: 'return products.filter((p) => p.price >= minPrice && p.price <= maxPrice).map((p) => p.name);',
          solution:
            'function productsInRange(products, minPrice, maxPrice) {\n  return products\n    .filter((p) => p.price >= minPrice && p.price <= maxPrice)\n    .map((p) => p.name);\n}',
        },
        {
          t: 'code',
          q: 'Ажилтан хайх (find)',
          brief:
            'Ажилтны массив (`{ id, name }`) ба `id` авч тухайн ажилтны **нэрийг** буцаах `employeeName` функц бич. Олдохгүй бол `"Олдсонгүй"`. **find** ашигла.',
          fn: 'employeeName',
          starter: 'function employeeName(employees, id) {\n  \n}\n',
          cases: [
            { args: [[{ id: 1, name: 'Сараа' }, { id: 2, name: 'Тэмүүлэн' }], 2], expect: 'Тэмүүлэн' },
            { args: [[{ id: 1, name: 'Сараа' }], 5], expect: 'Олдсонгүй' },
            { args: [[], 1], expect: 'Олдсонгүй' },
          ],
          hint: 'const e = employees.find((emp) => emp.id === id); return e ? e.name : "Олдсонгүй";',
          solution:
            'function employeeName(employees, id) {\n  const e = employees.find((emp) => emp.id === id);\n  return e ? e.name : "Олдсонгүй";\n}',
        },
      ],
    },
  ],
}
