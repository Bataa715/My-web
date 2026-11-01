// Нэгж 24 — DOM-ын гүүр
// Эх сурвалж: HTML CSS JavaScript / Module 3 (JavaScript APIs, Client-Side JavaScript with HTML,
//   Insiders’ Viewpoints: JavaScript Best Practices, Client-Side JavaScript with DOM, JavaScript DOM Objects)
//   + Module 4 Final Project (single-page portfolio)

export default {
  id: 'u24',
  town: 'DOM-ын гүүр',
  title: 'JavaScript ба DOM',
  blurb:
    'HTML ба JavaScript-ийг холбох гүүр — DOM. Элемент олох, үүсгэх, өөрчлөх; event холбох; DOM-ын шатлал ба ' +
    'node-ын төрлүүд. Төгсгөлд нь портфолио төслийн төлөвлөгөө ба курсийн эцсийн шалгалт.',
  hue: 200,
  icon: '🌉',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u24l1',
      kind: 'lesson',
      icon: '🛠️',
      title: 'JavaScript DOM API',
      subtitle: 'Олох, үүсгэх, өөрчлөх, window',
      teach: {
        lead:
          'DOM Level 1 Core ба HTML тодорхойлолт маш дэлгэрэнгүй тул энэ хичээл HTML хуудастай ажиллахад **хамгийн ' +
          'түгээмэл** хэрэглэгддэг функц, property-уудад төвлөрнө.',
        sections: [
          {
            h: 'Элемент олох',
            table: {
              head: ['Функц', 'Буцаах'],
              rows: [
                ['`document.getElementById(id)`', 'Тухайн **id**-тай **нэг** HTML/XML элемент'],
                ['`document.getElementsByTagName(tag)`', 'Тухайн tag-тай элементүүдийн **NodeList** (массив шиг)'],
              ],
            },
            example:
              'var imgSet = document.getElementsByTagName("img");\nvar out = "";\nfor (var i = 0; i < imgSet.length; i++) {\n  out += imgSet[i].src + "<br>";\n}\ndocument.write(out);',
            note: '`src` нь img-ийн **зургийн эх байршил**. `document.write()` нь скриптээр үүсгэсэн HTML-ийг баримтад нэмнэ.',
          },
          {
            h: 'Элемент үүсгэж байрлуулах',
            p: [
              '`document.createElement(tagName)`-ээр элемент үүсгээд **insertBefore, appendChild, replaceChild**-аар баримтын тохирох газарт байрлуулна.',
            ],
            example:
              'var p = document.createElement("p");\nvar text = document.createTextNode("Hello world!");\np.appendChild(text);           // текст → paragraph\ndocument.body.appendChild(p);  // paragraph → body-ийн төгсгөл',
          },
          {
            h: 'Агуулга, загвар, attribute өөрчлөх',
            table: {
              head: ['API', 'Үүрэг'],
              rows: [
                ['`element.innerHTML`', 'Агуулгыг **авах/оноох**; бүх хүүхдийг **текст** болгож буцаана. Оноовол одоогийн **бүх хүүхэд устаж**, браузер шинэ мөрийг parse хийнэ.'],
                ['`element.style.propertyName = value`', '**Inline CSS** — style sheet-ийн тохиргоог **нэг property**-оор давж бичнэ. Жишээ: `div.style.color = "red"`'],
                ['`element.setAttribute("style", ...)`', 'Өмнөх **бүх inline style-ыг арилгана**'],
                ['`element.setAttribute(name, value)`', 'Attribute-ыг **динамикаар** өөрчилнө (жишээ нь зургийн `src`)'],
                ['`element.removeAttribute(name)`', 'Attribute-ыг **хасна**'],
                ['`element.getAttribute(name)`', 'Attribute-ын **утгыг** авна (байвал)'],
              ],
            },
          },
          {
            h: 'Window обьектын функц ба event',
            table: {
              head: ['Функц', 'Үүрэг'],
              rows: [
                ['`window.open(URL, name, features, replace)`', 'Шинэ цонх нээж **reference** буцаана; дараа нь `ref.close()`-оор хаана'],
                ['`window.onload`', 'Хуудас **ачаалсны дараа** функц ажиллуулна'],
                ['`window.dump("message")`', 'Браузерын **console**-д мөр бичнэ — alert-аас **бага саад** болно'],
                ['`window.scrollTo(x, y)`', 'Хуудсыг тодорхой **координат** руу гүйлгэнэ'],
              ],
            },
            list: [
              '**URL** — шинэ цонхонд харуулах хуудас (скриптээр агуулга бичих бол хоосон мөр).',
              '**Name** — цонхны нэр.',
              '**Features** — байрлал, хэмжээ гэх мэт **name=value**-ийн таслалаар тусгаарласан жагсаалт (сонголтот).',
              '**Replace** — `true` бол шинэ хаяг **browser history**-д одоогийн хуудсыг солино (сонголтот).',
            ],
            example: 'window.onload = function () {\n  addPara();\n};',
          },
        ],
        terms: [
          ['NodeList', 'Node-уудын массив шиг жагсаалт.'],
          ['createElement', 'Шинэ элемент үүсгэх.'],
          ['appendChild / insertBefore / replaceChild', 'Элементийг баримтад байрлуулах аргууд.'],
          ['innerHTML', 'Элементийн HTML агуулгыг авах/оноох.'],
          ['setAttribute / getAttribute / removeAttribute', 'Attribute оноох / авах / хасах.'],
          ['window.onload', 'Хуудас ачаалсны дараах event.'],
        ],
        recap: [
          'Олох: **getElementById** (нэг), **getElementsByTagName** (NodeList).',
          'Үүсгэх: **createElement** → **appendChild / insertBefore / replaceChild**.',
          '**innerHTML** = агуулга; **style.prop** = нэг inline загвар; **setAttribute("style")** = бүгдийг арилгана.',
          'Window: **open, onload, dump, scrollTo**.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: 'Шинэ элемент үүсгэх DOM функц аль нь вэ?',
          options: ['document.getElementById', 'document.createElement', 'element.getAttribute', 'window.open'],
          a: 1,
          why: 'createElement(TagName).',
        },
        {
          t: 'match',
          q: 'API-г үүрэгтэй нь холбо',
          pairs: [
            ['innerHTML', 'Элементийн агуулгыг авах/оноох'],
            ['setAttribute', 'Attribute-ыг өөрчлөх'],
            ['removeAttribute', 'Attribute-ыг хасах'],
            ['window.scrollTo', 'Координат руу гүйлгэх'],
          ],
        },
        {
          t: 'tf',
          q: '`element.setAttribute("style", ...)` нь өмнө тогтоосон бүх inline style-ыг арилгадаг.',
          a: true,
          why: 'element.style.prop нэг property-г өөрчилдөг бол setAttribute("style") бүгдийг солино.',
        },
        {
          t: 'order',
          q: '"Hello world!" paragraph-ыг хуудсанд нэмэх алхмуудыг эрэмбэл',
          items: [
            'createElement("p")-ээр paragraph үүсгэх',
            'createTextNode("Hello world!")-ээр текст node үүсгэх',
            'Текстийг paragraph-д appendChild хийх',
            'Paragraph-ыг body-д appendChild хийх',
          ],
          why: 'Видеон дахь жишээний дараалал.',
        },
        {
          t: 'choice',
          q: 'innerHTML-д шинэ мөр оноовол элементийн одоогийн хүүхдүүдэд юу тохиолдох вэ?',
          options: ['Хадгалагдана', 'Бүгд устана', 'Төгсгөлд нь нэмэгдэнэ', 'Хуулбарлагдана'],
          a: 1,
          why: 'Setting innerHTML removes all of the current child elements.',
        },
        {
          t: 'blank',
          q: 'Хуудас ачаалагдсаны дараа функц ажиллуулахад window.___ ашиглана.',
          bank: ['onload', 'open', 'dump', 'scrollTo'],
          a: 'onload',
          why: 'window.onload.',
        },
        {
          t: 'choice',
          q: 'Оношилгооны мэдээллийг alert-аас бага саадтайгаар console-д гаргах window функц аль нь вэ?',
          options: ['window.dump()', 'window.open()', 'window.close()', 'window.print()'],
          a: 0,
          why: 'dump() is a less intrusive way to display diagnostic information.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l2',
      kind: 'lesson',
      icon: '🖱️',
      title: 'Client-side JavaScript ба event',
      subtitle: 'script, noscript, event binding',
      teach: {
        lead:
          '**Client-side script** бол HTML баримтыг дагалддаг эсвэл түүнд **шууд суулгагдсан** програм. Баримт ачаалагдахад эсвэл ' +
          'холбоос идэвхжих, товч дарагдах зэрэг үед **client төхөөрөмж дээр** ажиллана.',
        sections: [
          {
            h: 'Скрипт юу хийж чадах вэ?',
            list: [
              'HTML баримт **ачаалагдсаны дараа** ажиллах.',
              'Form-ийг **шалгах**, оролтыг **бичих явцад** боловсруулах.',
              'Хуудсан дээрх **event** (товч дарах г.м.)-ээр идэвхжих.',
              'Баримтын элементүүдийг **динамикаар үүсгэх**.',
            ],
            note: 'JavaScript хамгийн түгээмэл боловч HTML-д **өөр скрипт хэл** ч ашиглаж болно.',
          },
          {
            h: 'Script tag-ийн 2 хэрэглээ',
            table: {
              head: ['Арга', 'Хэзээ'],
              rows: [
                ['Баримт дотор шууд', '**Богино** скрипт'],
                ['`src` attribute-аар **гадаад файл**', '**Урт** скрипт, JS **library** импортлох, **олон баримтад** нэг скрипт ашиглах'],
              ],
            },
            example: '<script>\n  console.log("Шууд");\n</script>\n\n<script src="app.js"></script>',
          },
          {
            h: 'noscript',
            p: [
              'Зарим хэрэглэгч JavaScript-ийг **унтраасан**, эсвэл браузер нь скрипт **дэмждэггүй** байж болно. Ийм үед харуулах ' +
                '**өөр замын агуулгыг** `<noscript>` дотор бичнэ.',
            ],
            example: '<noscript>\n  Энэ хуудсыг бүрэн ашиглахын тулд JavaScript-ийг идэвхжүүлнэ үү.\n</noscript>',
          },
          {
            h: 'Event binding',
            p: [
              'Event болоход функц дуудахыг **event binding** гэнэ. **Event handler** нь event болоход юу хийхийг зарласан функц.',
            ],
            table: {
              head: ['Event', 'Хэзээ'],
              rows: [
                ['`onload`', 'Браузер хуудсыг **ачаалж дуусахад**'],
                ['`onclick`', 'Заагч төхөөрөмжөөр элемент (товч г.м.) дээр **дарахад**'],
                ['`onmouseover`', 'Курсор элемент **дээр очиход**'],
              ],
            },
            example: '<button onclick="showAnswers()">Хариулт харах</button>',
          },
        ],
        terms: [
          ['Client-side script', 'Client төхөөрөмж дээр ажилладаг, HTML-д дагалдах програм.'],
          ['noscript', 'Скрипт ажиллахгүй үед харуулах өөр агуулга.'],
          ['Event', 'Хуудсан дээр болох үйл явдал — click, load...'],
          ['Event binding', 'Event-д функц холбох.'],
          ['Event handler', 'Event болоход ажиллах функц.'],
        ],
        recap: [
          'Client-side script: ачаалсны дараа, form шалгах, event, элемент үүсгэх.',
          'Script: **шууд** (богино) эсвэл **src** (урт, library, дахин ашиглах).',
          '`<noscript>` = скрипт унтарсан үеийн **fallback**.',
          'Event binding: **onload, onclick, onmouseover** → handler функц.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: 'Скрипт унтраасан хэрэглэгчид өөр агуулга харуулах tag аль нь вэ?',
          options: ['<script>', '<noscript>', '<nojs>', '<fallback>'],
          a: 1,
          why: '<noscript> доторх агуулга скрипт ажиллахгүй үед харагдана.',
        },
        {
          t: 'match',
          q: 'Event-ийг тохиолдолтой нь холбо',
          pairs: [
            ['onload', 'Хуудас ачаалж дуусахад'],
            ['onclick', 'Элемент дээр дарахад'],
            ['onmouseover', 'Курсор элемент дээр очиход'],
          ],
        },
        {
          t: 'blank',
          q: 'Event болоход функц дуудахыг event ___ гэнэ.',
          bank: ['binding', 'loading', 'parsing', 'routing'],
          a: 'binding',
          why: 'Calling a function when an event occurs is called event binding.',
        },
        {
          t: 'choice',
          q: 'Олон HTML баримтад нэг скриптийг дахин ашиглахад аль арга тохиромжтой вэ?',
          options: ['Баримт бүрт хуулж бичих', 'src attribute-аар гадаад файл холбох', 'noscript ашиглах', 'Inline style'],
          a: 1,
          why: 'External script файл.',
        },
        {
          t: 'tf',
          q: 'HTML-д зөвхөн JavaScript-ийг скрипт хэл болгон ашиглаж болно.',
          a: false,
          why: 'JavaScript хамгийн түгээмэл ч өөр скрипт хэл ашиглаж болно.',
        },
        {
          t: 'multi',
          q: 'Client-side скриптийн хэрэглээ',
          options: ['Form шалгах', 'Event-ээр идэвхжих', 'Элемент динамикаар үүсгэх', 'Серверийн өгөгдлийн санг шууд удирдах'],
          a: [0, 1, 2],
          why: 'Client script нь хэрэглэгчийн төхөөрөмж дээр ажиллана.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l3',
      kind: 'lesson',
      icon: '🏛️',
      title: 'DOM-ын шатлал',
      subtitle: 'window, document, history, location, navigator, screen',
      teach: {
        lead:
          '**Document Object Model (DOM)** бол **HTML/XHTML ба JavaScript-ийн хоорондох** программчлалын интерфэйс. Энэ нь ' +
          'апп, скриптэд баримтын **агуулга, бүтэц, загварт** динамикаар хандаж шинэчлэх боломж олгодог браузерт суурилсан интерфэйс.',
        sections: [
          {
            h: 'DOM-ын түвшнүүд',
            p: [
              '**W3C** DOM-ын тодорхойлолтыг **4 түвшинд** гаргасан — түвшин бүр бүтэцтэй баримтыг илүү **нарийвчлан** тодорхойлно. ' +
                'Браузерууд DOM стандарттай **өөр өөр түвшинд** нийцдэг.',
              'Ихэнх браузерын JavaScript engine **DOM Level 1**-ийг бүрэн дэмждэг; энэ хичээл **Level 1 Core ба Level 1 HTML** API-д төвлөрнө.',
            ],
          },
          {
            h: 'Браузерын үндсэн DOM загвар',
            table: {
              head: ['Обьект', 'Үүрэг'],
              rows: [
                ['**window**', 'Шатлалын **оройд**; баримтыг агуулах орчныг удирдана; **global обьект**'],
                ['**history**', 'Саяхны хуудсуудын түүх; **back, forward** товчийг дуурайх метод'],
                ['**location**', 'Хуудасны **URL**-ийн мэдээлэл'],
                ['**navigator**', 'Client браузер (**user agent**)-ын дүрслэл; **стандартгүй** тул утга браузер бүрт өөр'],
                ['**screen**', 'Хэрэглэгчийн **дэлгэцийн** хэмжээ г.м.; гар утсан дээрх цонхны хэмжээг тодорхойлоход тустай'],
                ['**document**', 'Хуудасны **бүх HTML элементэд** хандана; цонхонд ачаалагдсан баримт бүр document обьект болно'],
              ],
            },
          },
          {
            h: 'Window — global обьект',
            p: [
              'Браузер хуудас ачаалахад **window обьект автоматаар** үүснэ. Client-side JavaScript-д **бүх зүйл window дотор** болдог.',
              '`window.alert`, `window.confirm`, `window.prompt` нь window-оос гаралтай. **window угтварыг орхиж** болно: `alert("...")`.',
            ],
          },
          {
            h: 'Node-ууд: element ба text',
            p: [
              'Обьектын шатлал HTML-ийн **агуулах шатлалтай** таарна; үүнийг **мод (tree)** хэлбэрээр дүрсэлнэ. Модны салаануудыг **node** гэнэ.',
            ],
            list: [
              '**Element node** — бүх HTML tag: `html, head, meta, title, body`...',
              '**Text node** — эхлэх ба төгсгөх tag-ийн **хоорондох бодит текст**.',
            ],
            note:
              '**DOM Level 2** мод нь tag хоорондох **мөр шилжилт, tab, хоосон зай («white space»)**-г ч **text node** болгон агуулна. ' +
              'DOM Level 0-д зөвхөн form, p, input л байна.',
          },
        ],
        terms: [
          ['DOM', 'HTML/XHTML ба JavaScript-ийн хоорондох программчлалын интерфэйс.'],
          ['window', 'DOM шатлалын орой, global обьект.'],
          ['history', 'Хуудасны түүх; back/forward дуурайна.'],
          ['location', 'URL-ийн мэдээлэл.'],
          ['navigator', 'Браузер (user agent)-ын мэдээлэл — стандартгүй.'],
          ['screen', 'Дэлгэцийн хэмжээний мэдээлэл.'],
          ['White space node', 'DOM Level 2-т tag хоорондох хоосон зайг илэрхийлэх text node.'],
        ],
        recap: [
          'DOM = HTML ↔ JS интерфэйс; W3C **4 түвшин**; ихэнх браузер **Level 1**-ийг бүрэн дэмжинэ.',
          '**window** (орой, global) → history, location, navigator, screen, **document**.',
          '`alert` = `window.alert` — угтварыг орхиж болно.',
          'Node: **element** ба **text**; Level 2 = **white space** ч node болно.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'DOM обьектыг үүрэгтэй нь холбо',
          pairs: [
            ['history', 'Back/forward товчийг дуурайна'],
            ['location', 'Хуудасны URL-ийн мэдээлэл'],
            ['navigator', 'Браузер (user agent)-ын мэдээлэл'],
            ['screen', 'Дэлгэцийн хэмжээ'],
            ['document', 'Бүх HTML элементэд хандах'],
          ],
        },
        {
          t: 'choice',
          q: 'DOM шатлалын хамгийн оройд аль обьект байдаг вэ?',
          options: ['document', 'window', 'body', 'html'],
          a: 1,
          why: 'Window нь global, outermost container.',
        },
        {
          t: 'tf',
          q: 'window.alert("Hi")-ийг зүгээр alert("Hi") гэж бичиж болно.',
          a: true,
          why: 'DOM API-д window угтварыг орхиж болно.',
        },
        {
          t: 'choice',
          q: 'navigator обьектын утгууд яагаад браузер бүрт ялгаатай байдаг вэ?',
          options: ['Navigator-т стандарт байхгүй', 'Navigator зөвхөн Chrome-д байдаг', 'Navigator нь URL хадгалдаг', 'Ялгаа байдаггүй'],
          a: 0,
          why: 'There is no standard that applies to the navigator object.',
        },
        {
          t: 'blank',
          q: 'W3C DOM-ын тодорхойлолтыг ___ түвшинд гаргасан.',
          bank: ['4', '2', '6', '10'],
          a: '4',
          why: 'Four levels of DOM specifications.',
        },
        {
          t: 'multi',
          q: 'DOM Level 2 модонд text node болдог зүйлс',
          options: ['Tag хоорондох бодит текст', 'Мөр шилжилт (line feed)', 'Tab ба хоосон зай', 'CSS файл'],
          a: [0, 1, 2],
          why: 'Level 2 нь white space-ийг ч node болгоно.',
        },
        {
          t: 'choice',
          q: 'Гар утасны браузерын цонхны хэмжээг тодорхойлоход аль обьект тустай вэ?',
          options: ['history', 'screen', 'location', 'navigator'],
          a: 1,
          why: 'Screen обьект дэлгэцийн хэмжээг өгнө.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l4',
      kind: 'lesson',
      icon: '🔢',
      title: 'DOM обьектууд ба node-ын төрөл',
      subtitle: 'nodeType, forms[], id нэрлэх дүрэм',
      teach: {
        lead:
          '**W3C DOM Level 2** нь **12 төрлийн node** тодорхойлдог, үүнээс **7** нь HTML-д шууд хамаатай. DOM мод уншихад ' +
          '**тоон node төрлийн** утгыг ойлгох нь чухал.',
        sections: [
          {
            h: 'Node-ын төрөл ба тоон утга',
            table: {
              head: ['Нэртэй тогтмол', 'Тоо'],
              rows: [
                ['`ELEMENT_NODE`', '**1**'],
                ['`ATTRIBUTE_NODE`', '**2**'],
                ['`TEXT_NODE`', '**3**'],
                ['`COMMENT_NODE`', '**8**'],
              ],
            },
            list: [
              'ELEMENT_NODE-ийн **node name** = элементийн/tag-ийн нэр — `DIV`.',
              '`id="div123"` гэвэл attribute-ын нэр **id**, утга **div123** — **name-value** хос.',
              'Paragraph-ын дараах текстийн node name = **#text**, node value = **текст өөрөө**.',
            ],
            note: 'Эдгээр property-г **Chrome DevTools** гэх мэт developer tools-оос DOM мод үзэхэд харна.',
          },
          {
            h: 'Хуудасны элементэд хандах массивууд',
            p: [
              'Баримт ачаалагдахад браузер **forms, images, anchors, links, applets, embeds**-ийн **массивуудыг** үүсгэж, ' +
                'тухайн төрлийн обьектуудыг эх баримтад гарсан **дарааллаар** нь (index **0**-ээс) байрлуулна.',
              '`forms[]`-ийн элемент бүр өөрийн **elements[]** массивтай — тухайн form-ийн талбар, товчнууд.',
            ],
            example:
              'document.forms[0].elements[0]             // байрлалаар\ndocument.forms["form1"].elements["field1"] // нэрээр\ndocument.form1.field1                      // товчилсон',
            note: 'Цонхонд **нэг л** баримт байх тул **window** угтварыг орхиж болно, гэхдээ **document** угтварыг **орхиж болохгүй**.',
          },
          {
            h: 'id attribute-ын дүрэм',
            numbered: [
              'Баримтад **давтагдашгүй (unique)** нэр байна.',
              'id attribute-д оноохдоо **хашилтанд** бичнэ.',
              'Нэр **тоогоор эхэлж болохгүй**.',
            ],
            p: [
              'id-тай таарах node-ыг `document.getElementById(id)` буцаана. **id ба name** хоёулаа хэрэглэгдэх бол **ижил утга** өгөхийг зөвлөдөг.',
            ],
          },
        ],
        terms: [
          ['nodeType', 'Node-ын төрлийг илэрхийлэх тоо: 1, 2, 3, 8...'],
          ['nodeName', 'Element-д tag нэр, text-д #text.'],
          ['nodeValue', 'Text node-д текстийн утга.'],
          ['document.forms', 'Хуудасны form-уудын массив.'],
          ['elements[]', 'Form доторх талбар, товчнуудын массив.'],
        ],
        recap: [
          'Level 2: **12** node төрөл, HTML-д **7**. ELEMENT=**1**, ATTRIBUTE=**2**, TEXT=**3**, COMMENT=**8**.',
          'Text node-ын нэр = **#text**.',
          '`document.forms[0].elements[0]` = `document.form1.field1`; **document** угтвар заавал.',
          'id: **unique**, **хашилттай**, **тоогоор эхлэхгүй**.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Node төрлийг тоон утгатай нь холбо',
          pairs: [
            ['ELEMENT_NODE', '1'],
            ['ATTRIBUTE_NODE', '2'],
            ['TEXT_NODE', '3'],
            ['COMMENT_NODE', '8'],
          ],
        },
        {
          t: 'choice',
          q: 'Text node-ын nodeName юу вэ?',
          options: ['TEXT', '#text', 'p', 'string'],
          a: 1,
          why: 'Text string-ийн node name нь #text.',
        },
        {
          t: 'tf',
          q: 'document.forms[0].elements[0] гэхдээ document угтварыг орхиж болно.',
          a: false,
          why: 'Window угтварыг орхиж болох ч document угтвар заавал.',
        },
        {
          t: 'choice',
          q: 'Аль нь зөв id утга вэ?',
          options: ['"1stField"', '"field1"', 'Хоёр элемент ижил "field1"', 'Хашилтгүй 123'],
          a: 1,
          why: 'Unique, хашилттай, тоогоор эхлэхгүй.',
        },
        {
          t: 'blank',
          q: 'W3C DOM Level 2 нь нийт ___ төрлийн node тодорхойлдог.',
          bank: ['12', '7', '4', '3'],
          a: '12',
          why: '12 төрөл, үүнээс 7 нь HTML-д хамаатай.',
        },
        {
          t: 'choice',
          q: 'Хуудасны массивууд (forms, images...) ямар дарааллаар index-лэгддэг вэ?',
          options: ['Цагаан толгойн', 'Эх баримтад гарсан дарааллаар, 0-ээс', 'Санамсаргүй', 'Хэмжээгээр нь'],
          a: 1,
          why: 'Arrays are indexed as they occur in the source document, starting at zero.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l5',
      kind: 'lesson',
      icon: '🧑‍🏫',
      title: 'JavaScript-ийн шилдэг туршлага',
      subtitle: 'Мэргэжилтнүүдийн зөвлөгөө',
      teach: {
        lead: 'Олон жил JavaScript-тэй ажилласан мэргэжилтнүүдийн **шилдэг туршлагууд**.',
        sections: [
          {
            h: 'Хэрэгсэл',
            list: [
              '**IDE** — VS Code, WebStorm. Content assist-аар функц, баримт, class-ыг нэг editor дотор харна → илүү **бүтээмжтэй**.',
              '**Linter** — багийн тохиролцсон **стандарт кодын хэв маяг** баримтлуулна; version control-д **conflict шийдэхэд** хялбар. Жишээ: **XO**.',
              '**TypeScript** — одоо байгаа JS төсөл дээр бага өөрчлөлтөөр нэмж, олон боломж авна.',
            ],
          },
          {
            h: 'Кодын зуршил',
            list: [
              'JS-ийн **парадигм, pattern**-ыг сур: кодоо **модульчил**, **unit test** хийхэд хялбар бүтэцтэй бич.',
              '**Global хувьсагч, функцээс зайлсхий** — цонх хаагдах хүртэл устахгүй тул удаашруулна; гуравдагч library-тэй **нэр давхцах** эрсдэл өндөр.',
              'Хуудасны ачаалалтыг хурдасгахын тулд **JS-ээ хуудасны доод талд** байрлуул.',
              'Урт `for` давталтын хувьсагчийг давталтаас **гадна** зарла; массивын **length**-ийг давталт бүрт уншихгүй, **хувьсагчид** хадгал.',
              'Чухал хэсгүүдэд **comment** бич.',
              '**ES6** — arrow function, `...` (spread) оператор кодыг цэвэр, уншихад хялбар болгоно.',
              'Хувьсагч, функцийн **хүрээг (scope)** зөв тогтоож, feature бүрт **unit, integration test** бич.',
            ],
            example:
              '// Муу\nfor (var i = 0; i < items.length; i++) { ... }\n\n// Сайн\nconst n = items.length;\nfor (let i = 0; i < n; i++) { ... }',
          },
        ],
        terms: [
          ['Linter', 'Кодын хэв маяг, алдааг автоматаар шалгах хэрэгсэл.'],
          ['TypeScript', 'JavaScript дээр төрөл нэмсэн хэл.'],
          ['Global scope', 'Бүх скрипт хуваалцдаг хүрээ — нэр давхцах эрсдэлтэй.'],
          ['Spread (...)', 'Массив/обьектыг задлах ES6 оператор.'],
        ],
        recap: [
          '**IDE + linter (XO) + TypeScript**.',
          '**Global-аас зайлсхий** — нэр давхцал, удаашрал.',
          'JS-ийг **доор** байрлуул; давталтад **length**-ийг кэшлэ.',
          '**Comment**, **ES6**, **test**.',
        ],
      },
      exercises: [
        {
          t: 'multi',
          q: 'Global хувьсагчаас зайлсхийх шалтгаанууд',
          options: ['Цонх хаагдах хүртэл устахгүй тул удаашруулна', 'Гуравдагч library-тэй нэр давхцаж болно', 'Дараа ажилласан скрипт дарж бичиж болно', 'Global хувьсагч ажилладаггүй'],
          a: [0, 1, 2],
          why: 'Global хувьсагч ажилладаг ч эрсдэлтэй.',
        },
        {
          t: 'choice',
          q: 'Кодын хэв маягийг багаар нэгэн жигд байлгахад ямар хэрэгсэл тусалдаг вэ?',
          options: ['Linter', 'Compiler', 'Browser', 'Firewall'],
          a: 0,
          why: 'Linter нь стандарт код бичихэд тусална.',
        },
        {
          t: 'tf',
          q: 'Хуудасны ачаалалтыг хурдасгахын тулд JavaScript-ийг хуудасны доод талд байрлуулахыг зөвлөдөг.',
          a: true,
          why: 'Place your js at the bottom of your page.',
        },
        {
          t: 'choice',
          q: 'Давталтыг оновчлох зөвлөмж аль нь вэ?',
          options: ['Массивын length-ийг давталт бүрт унших', 'length-ийг хувьсагчид хадгалах', 'Давталт огт бүү хэрэглэ', 'while(true) ашиглах'],
          a: 1,
          why: 'Store the length value in a different variable.',
        },
        {
          t: 'blank',
          q: 'Одоо байгаа JS төсөл дээр бага өөрчлөлтөөр нэмэх боломжтой, төрөл нэмдэг хэл бол ___.',
          bank: ['TypeScript', 'Python', 'Java', 'PHP'],
          a: 'TypeScript',
          why: 'TypeScript-ийг JS төсөл дээр шууд нэмж болно.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l6',
      kind: 'code',
      icon: '⌨️',
      title: 'DOM-ын логик код',
      subtitle: 'nodeType, id шалгах, form ref, style',
      teach: {
        lead:
          'DOM-ын ойлголтуудыг **цэвэр функц** болгон бичье — node төрлийг унших, id-ын дүрэм шалгах, form-ийн reference угсрах, ' +
          'JavaScript-ийн style нэрийг CSS нэр рүү хөрвүүлэх.',
        sections: [
          {
            h: 'camelCase ↔ kebab-case',
            p: [
              'JavaScript-д `element.style.fontSize`, CSS-д `font-size`. Том үсэг бүрийн өмнө **зураас** тавьж, **жижиг үсэг** болгоно.',
            ],
            example: '"fontSize".replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())  // "font-size"',
          },
          {
            h: 'Regular expression-ээр шалгах',
            example: '/^[0-9]/.test("1abc")   // true — тоогоор эхэлсэн\n/\\s/.test("a b")       // true — хоосон зайтай',
          },
        ],
        terms: [
          ['camelCase', 'fontSize — JS-ийн property нэр.'],
          ['kebab-case', 'font-size — CSS-ийн property нэр.'],
          ['RegExp.test', 'Мөр загварт таарч байгаа эсэхийг шалгана.'],
        ],
        recap: ['`style.fontSize` ↔ `font-size`.', '`/^[0-9]/` = тоогоор эхэлсэн эсэх.', 'Обьектыг `Object.entries`-ээр давтана.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Node төрлийн нэр',
          brief:
            'nodeType тоо авч нэрийг буцаах `nodeTypeName` функц бич: 1 → `"ELEMENT_NODE"`, 2 → `"ATTRIBUTE_NODE"`, 3 → `"TEXT_NODE"`, 8 → `"COMMENT_NODE"`, бусад → `"UNKNOWN"`.',
          fn: 'nodeTypeName',
          starter: 'function nodeTypeName(type) {\n  \n}\n',
          cases: [
            { args: [1], expect: 'ELEMENT_NODE' },
            { args: [3], expect: 'TEXT_NODE' },
            { args: [8], expect: 'COMMENT_NODE' },
            { args: [2], expect: 'ATTRIBUTE_NODE' },
            { args: [5], expect: 'UNKNOWN' },
          ],
          hint: 'const map = { 1: "ELEMENT_NODE", 2: "ATTRIBUTE_NODE", 3: "TEXT_NODE", 8: "COMMENT_NODE" }; return map[type] || "UNKNOWN";',
          solution:
            'function nodeTypeName(type) {\n  const map = { 1: "ELEMENT_NODE", 2: "ATTRIBUTE_NODE", 3: "TEXT_NODE", 8: "COMMENT_NODE" };\n  return map[type] || "UNKNOWN";\n}',
        },
        {
          t: 'code',
          q: 'id-ын дүрэм шалгах',
          brief:
            'Шинэ id ба хуудсанд аль хэдийн байгаа id-уудын массив авч `isValidId` функц бич. Хоосон биш, **тоогоор эхлээгүй**, **хоосон зайгүй**, бас **давтагдаагүй** бол `true`.',
          fn: 'isValidId',
          starter: 'function isValidId(id, existing) {\n  \n}\n',
          cases: [
            { args: ['field1', ['form1']], expect: true },
            { args: ['1field', []], expect: false },
            { args: ['my field', []], expect: false },
            { args: ['form1', ['form1']], expect: false },
            { args: ['', []], expect: false },
          ],
          hint: 'return id !== "" && !/^[0-9]/.test(id) && !/\\s/.test(id) && !existing.includes(id);',
          solution:
            'function isValidId(id, existing) {\n  return id !== "" && !/^[0-9]/.test(id) && !/\\s/.test(id) && !existing.includes(id);\n}',
        },
        {
          t: 'code',
          q: 'Form-ийн reference угсрах',
          brief:
            'Form-ийн index ба элементийн index авч `"document.forms[0].elements[0]"` хэлбэрийн мөр буцаах `formFieldRef` функц бич.',
          fn: 'formFieldRef',
          starter: 'function formFieldRef(formIndex, elementIndex) {\n  \n}\n',
          cases: [
            { args: [0, 0], expect: 'document.forms[0].elements[0]' },
            { args: [1, 3], expect: 'document.forms[1].elements[3]' },
          ],
          hint: 'return "document.forms[" + formIndex + "].elements[" + elementIndex + "]";',
          solution:
            'function formFieldRef(formIndex, elementIndex) {\n  return "document.forms[" + formIndex + "].elements[" + elementIndex + "]";\n}',
        },
        {
          t: 'code',
          q: 'Style обьектыг CSS мөр болгох',
          brief:
            'JavaScript style обьект (`{ color: "red", fontSize: "12px" }`) авч inline CSS мөр буцаах `toCssText` функц бич: `"color: red; font-size: 12px;"`. ' +
            'Property бүрийн дараа `;` тавьж, хооронд нь нэг хоосон зай. camelCase-ийг kebab-case болго. Хоосон обьект бол `""`.',
          fn: 'toCssText',
          starter: 'function toCssText(style) {\n  \n}\n',
          cases: [
            { args: [{ color: 'red' }], expect: 'color: red;' },
            { args: [{ color: 'red', fontSize: '12px' }], expect: 'color: red; font-size: 12px;' },
            { args: [{ backgroundColor: '#FFFFF0', textAlign: 'left' }], expect: 'background-color: #FFFFF0; text-align: left;' },
            { args: [{}], expect: '' },
          ],
          hint: 'Object.entries(style).map(([k, v]) => k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase()) + ": " + v + ";").join(" ")',
          solution:
            'function toCssText(style) {\n  return Object.entries(style)\n    .map(([k, v]) => k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase()) + ": " + v + ";")\n    .join(" ");\n}',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24l7',
      kind: 'review',
      icon: '🗂️',
      title: 'Портфолио төслийн төлөвлөгөө',
      subtitle: 'Курсийн эцсийн төсөлд бэлдэх',
      teach: {
        lead:
          'Курсийн төгсгөлд **нэг хуудастай портфолио вэбсайт** бүтээж, бусдын ажлыг **peer review** хийнэ. Энэ давталт нь курсийн ' +
          'бүх мэдлэгээ **нэг төсөлд** хэрхэн нэгтгэхийг харуулна. Төслөө **өөрөө** бичих нь хамгийн том сургамж — энд зөвхөн төлөвлөгөө.',
        sections: [
          {
            h: 'Хуудасны бүтэц (семантик HTML)',
            example:
              '<header>\n  <nav>Бидний тухай · Ур чадвар · Төслүүд · Холбоо барих</nav>\n</header>\n<main>\n  <section id="about">...</section>\n  <section id="skills">...</section>\n  <section id="projects">\n    <article>Төсөл 1</article>\n  </section>\n  <section id="contact">\n    <form>...</form>\n  </section>\n</main>\n<footer>© 2026</footer>',
          },
          {
            h: 'Шалгах жагсаалт',
            numbered: [
              '`<!DOCTYPE html>` ба зөв **head** (title, **meta description**).',
              '**Семантик** tag: header, nav, section, article, footer.',
              'Зураг бүрт **alt**; төслийн зурагт **figure + figcaption**.',
              '**External CSS** (`<link>`), base style **body** дээр; responsive layout (**Flexbox**, %).',
              'Холбоо барих form: **email, required, placeholder** — HTML5 validation + **JS fallback**.',
              'JS-ээ **body-ийн төгсгөлд** гадаад файлаар; **global хувьсагчгүй**.',
              'Кодоо **validator**-оор шалга; олон браузерт турш.',
              '**GitHub Pages** (pages.github.com) дээр нийтэлж, холбоосоо хуваалц.',
            ],
          },
        ],
        recap: [
          'Портфолио = **семантик HTML + external CSS + JS validation**.',
          'Form: email, required, placeholder + fallback.',
          'Нийтлэх: **GitHub Pages**.',
        ],
      },
      exercises: [
        {
          t: 'order',
          q: 'Портфолио хуудасны хэсгүүдийг дээрээс доош дарааллаар эрэмбэл',
          items: ['header + nav', 'about section', 'projects section', 'contact form', 'footer'],
          why: 'Ердийн нэг хуудастай портфолиогийн бүтэц.',
        },
        {
          t: 'choice',
          q: 'Портфолиогийн «Төслүүд» хэсгийн төсөл бүрийг бие даасан блок болгоход аль tag хамгийн тохирох вэ?',
          options: ['<article>', '<span>', '<b>', '<br>'],
          a: 0,
          why: 'article = бие даасан, ялгагдах агуулга.',
        },
        {
          t: 'multi',
          q: 'Холбоо барих form-д тохирох HTML5 боломжууд',
          options: ['type="email"', 'required', 'placeholder', 'type="range" нэрийн талбарт'],
          a: [0, 1, 2],
          why: 'Нэрийн талбарт range тохиромжгүй.',
        },
        {
          t: 'blank',
          q: 'Курсийн зөвлөснөөр портфолиогоо ___ Pages дээр нийтэлж болно.',
          bank: ['GitHub', 'Google', 'Netflix', 'Trello'],
          a: 'GitHub',
          why: 'pages.github.com.',
        },
        {
          t: 'tf',
          q: 'Портфолиогийн CSS-ийг tag бүрийн style attribute-д бичих нь хамгийн цэвэр арга.',
          a: false,
          why: 'External CSS нь бүх сайтыг цэвэр загварчилна.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u24b1',
      kind: 'boss',
      icon: '🎓',
      title: 'HTML, CSS, JavaScript — Эцсийн шалгалт',
      subtitle: 'Курсийн бүх модуль',
      teach: {
        lead: 'HTML, CSS, JavaScript курсийн **эцсийн шалгалт** — гурван модулийг бүгдийг хамарна.',
        sections: [
          {
            h: 'Курсийн дүгнэлт',
            table: {
              head: ['Модуль', 'Санаж авах'],
              rows: [
                ['1 · HTML', 'HTML5 = HTML/XML синтакс; `!DOCTYPE` → html → head + body; **DOM мод**; XHTML хатуу; sandbox; **caniuse.com**'],
                ['2 · CSS', 'Семантик tag; input төрлүүд; selector **tag/#id/.class**; **inline > internal > external**; fluid vs fixed; **Tailwind vs Bootstrap**'],
                ['3 · JavaScript', '**ES6**; var/let/const; primitive vs composite; функцийн төрөл; **prototype**; **map/filter/reduce/find**'],
                ['3 · DOM', '**getElementById, createElement, appendChild, innerHTML, setAttribute**; event binding; window шатлал; node төрөл 1/2/3/8'],
              ],
            },
          },
        ],
        recap: ['Эцсийн давааг давбал HTML, CSS, JavaScript курс дуусна!'],
      },
      exercises: [
        {
          t: 'choice',
          q: 'HTML баримтын эхний мөрөнд байх, HTML хувилбарыг заах заавар аль нь вэ?',
          options: ['<html>', '<!DOCTYPE html>', '<head>', '<meta>'],
          a: 1,
          why: '!DOCTYPE нь instruction, tag биш.',
        },
        {
          t: 'choice',
          q: 'CSS-ийн гурван аргын хамгийн өндөр давуу эрэмбэтэй нь аль вэ?',
          options: ['External', 'Internal', 'Inline', 'Бүгд адил'],
          a: 2,
          why: 'Inline > internal > external.',
        },
        {
          t: 'choice',
          q: 'Блокийн хүрээтэй, дахин оноож болохгүй хувьсагч аль түлхүүр үгээр зарлагдах вэ?',
          options: ['var', 'let', 'const', 'function'],
          a: 2,
          why: 'const — block scope, reassign хийхгүй.',
        },
        {
          t: 'choice',
          q: '`[5, 15, 25].filter((x) => x > 10)` юу буцаах вэ?',
          options: ['[5]', '[15, 25]', '40', '15'],
          a: 1,
          why: 'filter нөхцөл давсан бүх элементийг шинэ массивт буцаана.',
        },
        {
          t: 'choice',
          q: 'Элементийн агуулгыг HTML мөрөөр солих property аль нь вэ?',
          options: ['innerHTML', 'nodeType', 'src', 'length'],
          a: 0,
          why: 'innerHTML retrieves or sets the contents.',
        },
        {
          t: 'tf',
          q: 'Prototype-д нэмсэн метод зөвхөн шинээр үүсэх обьектод хамаарна.',
          a: false,
          why: 'Одоо байгаа instance ч өвлөнө.',
        },
        {
          t: 'match',
          q: 'Курсийн ойлголтуудыг холбо',
          pairs: [
            ['Web workers', 'Ар талын боловсруулалт'],
            ['Tailwind', 'Utility-first framework'],
            ['IIFE', 'Үүсмэгцээ ажилладаг функц'],
            ['noscript', 'Скриптгүй үеийн fallback'],
            ['TEXT_NODE', '3'],
          ],
        },
        {
          t: 'choice',
          q: 'Хэрэглэгч товч дарахад функц ажиллуулах event аль нь вэ?',
          options: ['onload', 'onclick', 'onmouseover', 'onscroll'],
          a: 1,
          why: 'onclick.',
        },
        {
          t: 'multi',
          q: 'HTML5-ийн шинэ input төрлүүд',
          options: ['email', 'number', 'range', 'color', 'blink'],
          a: [0, 1, 2, 3],
          why: 'blink гэсэн input төрөл байхгүй.',
        },
        {
          t: 'choice',
          q: 'Embedded гуравдагч агуулгад далд эрх олгохоос сэргийлэх attribute аль нь вэ?',
          options: ['sandbox', 'defer', 'async', 'hidden'],
          a: 0,
          why: 'sandbox.',
        },
        {
          t: 'blank',
          q: 'DOM шатлалын оройд байх global обьект бол ___.',
          bank: ['window', 'document', 'screen', 'body'],
          a: 'window',
          why: 'window.',
        },
        {
          t: 'choice',
          q: 'Утгын жагсаалтыг нэг нийлбэр болгоход аль метод тохирох вэ?',
          options: ['map', 'reduce', 'find', 'forEach'],
          a: 1,
          why: 'reduce нь массивыг нэг утга болгоно.',
        },
        {
          t: 'tf',
          q: 'Семантик элемент (article, nav) нь div-ээс илүү агуулгын утгыг илэрхийлдэг.',
          a: true,
          why: 'div нь семантик утгагүй.',
        },
        {
          t: 'choice',
          q: 'Браузер `input type="date"`-ийг дэмждэг эсэхийг скриптээр шалгахад эхлээд юу хийх вэ?',
          options: ['document.createElement("input")', 'window.open()', 'alert()', 'document.write()'],
          a: 0,
          why: 'Feature detection — createElement → type шалгах.',
        },
      ],
    },
  ],
}
