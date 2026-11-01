// Шинэ төрлийн дасгалууд: bughunt · codeorder · livehtml · terminal · predict · speed
// lessonId → [exercise]. curriculum.js нь тэдгээрийг хичээлийн одоо байгаа дасгалуудын ДАРАА залгана
// (өмнөх дасгалын индекс — алдааны дэвтэр, SRS — өөрчлөгдөхгүй).
//
// Шалгалт: scratchpad/verify — predict-ийн хариуг жинхэнэ JS/Python-оор ажиллуулж, livehtml-ийн
// шийдлийг браузерт шалгаж, terminal-ийн accept-д шийдэл тохирч буйг баталгаажуулна.

const q = (text, options, a) => ({ q: text, options, a })

export const EXTRA_EXERCISES = {
  /* ───────────────────────────── HTML ───────────────────────────── */
  u21l1: [
    {
      t: 'codeorder',
      q: 'HTML хуудасны үндсэн араг ясыг зөв дараалалд оруул',
      lines: [
        '<!DOCTYPE html>',
        '<html lang="mn">',
        '<head>',
        '  <meta charset="UTF-8">',
        '  <title>Миний хуудас</title>',
        '</head>',
        '<body>',
        '  <h1>Сайн уу</h1>',
        '</body>',
        '</html>',
      ],
      why: 'Хуудас **doctype** → `<html>` → `<head>` (мета, гарчиг) → `<body>` (харагдах агуулга) дарааллаар бүтнэ. `<head>` ба `<body>` нь `<html>`-ийн хоёр хүүхэд.',
    },
    {
      t: 'livehtml',
      q: 'Анхны гарчгаа бич',
      brief: '`<body>` дотор **`h1`** элемент нэмж «Сайн уу» гэж бич. Баруун талд хуудас шууд харагдана.',
      starter: '<body>\n  <!-- энд h1 бич -->\n</body>',
      checks: [
        { label: '`h1` элемент байна', exists: 'h1' },
        { label: '`h1` дотор «Сайн» гэсэн бичиг байна', text: 'h1', contains: 'Сайн' },
      ],
      hint: '`<h1>Сайн уу</h1>`',
      solution: '<body>\n  <h1>Сайн уу</h1>\n</body>',
      why: '`h1` нь хуудасны хамгийн чухал гарчиг. Нээх таг `<h1>` ба хаах таг `</h1>` хоёр хоорондоо агуулгаа тойрно.',
    },
  ],
  u21l3: [
    {
      t: 'livehtml',
      q: 'Хоолны жагсаалт хий',
      brief: '`ul` элемент дотор **3 ширхэг `li`** үүсгэ (жишээ нь: бууз, хуушуур, цуйван).',
      starter: '<body>\n  <h2>Миний дуртай хоол</h2>\n  <!-- энд ul дотор 3 li -->\n</body>',
      checks: [
        { label: '`ul` элемент байна', exists: 'ul' },
        { label: '`ul` дотор дор хаяж 3 `li` байна', exists: 'ul > li', min: 3 },
      ],
      hint: '`<ul><li>…</li><li>…</li><li>…</li></ul>`',
      solution: '<body>\n  <h2>Миний дуртай хоол</h2>\n  <ul>\n    <li>Бууз</li>\n    <li>Хуушуур</li>\n    <li>Цуйван</li>\n  </ul>\n</body>',
      why: '`ul` = эрэмбэгүй жагсаалт, `li` = түүний зүйл. `li` нь **зөвхөн** `ul`/`ol` дотор байх ёстой.',
    },
    {
      t: 'bughunt',
      q: 'Энэ HTML-ийн алдааг ол',
      lines: ['<div class="card">', '  <h2>Гарчиг</h2>', '  <p>Тайлбар текст</div>', '</div>'],
      bug: 2,
      why: '`<p>`-ийг `</div>`-ээр хаасан — таг зөв **үүрлэсэн** (nested) байх ёстой: `<p>…</p>` хаасны дараа л `</div>`.',
    },
  ],
  u21l2: [
    {
      t: 'predict',
      q: 'DOM-ын хариуг таа',
      code: '<ul id="list">\n  <li>A</li>\n  <li>B</li>\n  <li>C</li>\n</ul>\n\n<script>\n  const ul = document.getElementById("list");\n  console.log(ul.children.length);\n</script>',
      options: ['0', '3', '7', 'undefined'],
      a: 1,
      norun: true,
      why: '`children` нь **зөвхөн элемент** хүүхдүүдийг тоолно → 3 `li`. (`childNodes` бол зай/мөр шилжилтийн text node-уудыг ч тоолж 7 болно.)',
    },
  ],
  u22l1: [
    {
      t: 'livehtml',
      q: 'Семантик бүтэц барь',
      brief: 'Хуудсанд **`header`, `nav`, `main`, `footer`** элементүүдийг нэм (дотор нь юу ч бичиж болно).',
      starter: '<body>\n  <!-- 4 семантик элемент -->\n</body>',
      checks: [
        { label: '`header` байна', exists: 'header' },
        { label: '`nav` байна', exists: 'nav' },
        { label: '`main` байна', exists: 'main' },
        { label: '`footer` байна', exists: 'footer' },
      ],
      hint: '`<header>…</header> <nav>…</nav> <main>…</main> <footer>…</footer>`',
      solution: '<body>\n  <header>Лого</header>\n  <nav>Цэс</nav>\n  <main>Агуулга</main>\n  <footer>© 2026</footer>\n</body>',
      why: 'Семантик таг нь **утга** заана: screen reader, хайлтын систем хуудасны бүтцийг ойлгоно. `div`-ийн орыг эзэлдэггүй.',
    },
  ],
  u22l2: [
    {
      t: 'livehtml',
      q: 'Бүртгэлийн имэйл талбар',
      brief: '`form` дотор **`label`** болон **`type="email"`**, **`required`** шинж чанартай `input` бич.',
      starter: '<form>\n  <!-- label + input -->\n</form>',
      checks: [
        { label: '`label` байна', exists: 'label' },
        { label: '`input[type=email]` байна', exists: 'input[type="email"]' },
        { label: '`input` нь `required`', exists: 'input[required]' },
      ],
      hint: '`<label for="e">Имэйл</label> <input id="e" type="email" required>`',
      solution: '<form>\n  <label for="e">Имэйл</label>\n  <input id="e" type="email" required>\n</form>',
      why: '`type="email"` browser-т имэйл хэлбэрийг шалгуулж, утасны гар дээр зөв гарыг гаргана. `required` хоосон илгээхээс сэргийлнэ.',
    },
  ],

  /* ───────────────────────────── CSS ───────────────────────────── */
  u22l3: [
    {
      t: 'livehtml',
      q: 'Гарчгаа улаан, төвд байрлуул',
      brief: '`h1` дүрэмд **`color: red`** ба **`text-align: center`** нэм.',
      starter: '<style>\n  h1 {\n    \n  }\n</style>\n<h1>Гарчиг</h1>',
      checks: [
        { label: '`h1`-ийн өнгө улаан', style: { sel: 'h1', prop: 'color', value: 'red' } },
        { label: '`h1` төвд байна (`text-align: center`)', style: { sel: 'h1', prop: 'textAlign', value: 'center' } },
      ],
      hint: '`h1 { color: red; text-align: center; }`',
      solution: '<style>\n  h1 {\n    color: red;\n    text-align: center;\n  }\n</style>\n<h1>Гарчиг</h1>',
      why: 'CSS дүрэм = **сонгогч** `{ шинж: утга; }`. Шинж бүрийг `;`-ээр таслана.',
    },
    {
      t: 'bughunt',
      q: 'CSS-ийн алдааг ол',
      lines: ['h1 {', '  color: red', '  font-size: 24px;', '}'],
      bug: 1,
      why: '`color: red` мөрийн эцэст **`;`** дутуу. Тиймээс browser `color: red font-size: 24px` гэж нэг буруу утга гэж уншина.',
    },
  ],
  u22l4: [
    {
      t: 'livehtml',
      q: 'Flexbox-оор төвд байрлуул',
      brief: '`.box`-ийг **flex** болгож, дотор нь `span`-ыг хоёр тэнхлэгээр **төвд** байрлуул.',
      starter: '<style>\n  .box {\n    height: 120px;\n    background: #eee;\n  }\n  .box span { background: gold; padding: 8px; }\n</style>\n<div class="box"><span>Төвд</span></div>',
      checks: [
        { label: '`.box` нь `display: flex`', style: { sel: '.box', prop: 'display', value: 'flex' } },
        { label: '`justify-content: center`', style: { sel: '.box', prop: 'justifyContent', value: 'center' } },
        { label: '`align-items: center`', style: { sel: '.box', prop: 'alignItems', value: 'center' } },
      ],
      hint: '`display: flex; justify-content: center; align-items: center;`',
      solution:
        '<style>\n  .box {\n    height: 120px;\n    background: #eee;\n    display: flex;\n    justify-content: center;\n    align-items: center;\n  }\n  .box span { background: gold; padding: 8px; }\n</style>\n<div class="box"><span>Төвд</span></div>',
      why: '`justify-content` = үндсэн тэнхлэг (row-д хэвтээ), `align-items` = хөндлөн тэнхлэг. Хоёулаа `center` бол яг төвд.',
    },
    {
      t: 'bughunt',
      q: 'Flex-ийн бичиг үсгийн алдааг ол',
      lines: ['.box {', '  display: flex;', '  justify-content: center;', '  align-item: center;', '}'],
      bug: 3,
      why: 'Зөв нь **`align-items`** (олон тоо). CSS шинж чанарын нэрийг алдаатай бичвэл browser чимээгүйхэн үл тоомсорлодог.',
    },
    {
      t: 'predict',
      q: 'Элементийн бодит өргөнийг тооц',
      code: '.card {\n  width: 100px;\n  padding: 10px;\n  border: 2px solid;\n  box-sizing: content-box;\n}',
      options: ['100px', '112px', '124px', '120px'],
      a: 2,
      norun: true,
      why: '`content-box`-д width нь зөвхөн агуулга. Нийт = 100 + 2×10 (padding) + 2×2 (border) = **124px**.',
    },
  ],

  /* ───────────────────────────── JavaScript ───────────────────────────── */
  u23l1: [
    {
      t: 'predict',
      q: 'Destructuring + rest',
      code: 'const [x, ...rest] = [1, 2, 3];\nconsole.log(rest);',
      options: ['[1, 2, 3]', '[2, 3]', '[1]', '2'],
      a: 1,
      why: '`x` эхний утгыг (1) авч, `...rest` **үлдсэнийг** шинэ массив болгон цуглуулна → `[2, 3]`.',
    },
  ],
  u23l2: [
    {
      t: 'predict',
      q: 'Утга хуулах',
      code: 'let a = 5;\nlet b = a;\nb = 10;\nconsole.log(a);',
      options: ['5', '10', '15', 'undefined'],
      a: 0,
      why: 'Тоо нь **утгаараа** хуулагддаг. `b = 10` нь зөвхөн `b`-г өөрчилнө, `a` 5 хэвээр.',
    },
    {
      t: 'predict',
      q: 'const обьект',
      code: "const user = { name: 'Bat' };\nuser.name = 'Sara';\nconsole.log(user.name);",
      options: ['Bat', 'Sara', 'TypeError', 'undefined'],
      a: 1,
      why: '`const` нь хувьсагчийг **дахин оноохыг** хориглодог, обьектын дотор талыг биш. `user = {…}` бол алдаа, `user.name = …` зөвшөөрөгдөнө.',
    },
  ],
  u23l3: [
    {
      t: 'predict',
      q: 'Default параметр',
      code: 'function add(a, b = 10) {\n  return a + b;\n}\nconsole.log(add(5));',
      options: ['5', '15', 'NaN', 'undefined'],
      a: 1,
      why: '`b`-г дамжуулаагүй тул default утга 10 болно → 5 + 10 = **15**.',
    },
    {
      t: 'bughunt',
      q: 'Давталтын алдааг ол',
      lines: ['function total(items) {', '  let sum = 0;', '  for (let i = 0; i <= items.length; i++) {', '    sum += items[i];', '  }', '  return sum;', '}'],
      bug: 2,
      why: '`i <= items.length` нь нэг удаа илүү давтана — сүүлд `items[items.length]` = `undefined` болж нийлбэр `NaN` болно. Зөв нь **`i < items.length`**.',
    },
    {
      t: 'codeorder',
      q: 'Функц болон дуудлагыг зөв дараалалд оруул',
      lines: ['function greet(name) {', '  const msg = `Сайн уу, ${name}!`;', '  return msg;', '}', 'console.log(greet("Бат"));'],
      why: 'Функцийг **тодорхойлж** байж дуудна. Функцийн бие `{ … }` дотор мөрүүд дарааллаар ажиллаж, `return` үр дүнг буцаана.',
    },
  ],
  u23l4: [
    {
      t: 'codeorder',
      q: 'Closure-тай counter-ийг угсар',
      lines: ['function makeCounter() {', '  let count = 0;', '  return function () {', '    count++;', '    return count;', '  };', '}'],
      why: 'Дотоод функц гаднах `count`-ыг **санаж** үлддэг — үүнийг closure гэнэ. Тиймээс `makeCounter()`-ээс буцсан функц дуудах бүрд 1, 2, 3… өсөнө.',
    },
  ],
  u23l5: [
    {
      t: 'predict',
      q: 'Массивын сүүлийн элемент',
      code: 'const nums = [1, 2, 3, 4];\nconsole.log(nums.length, nums[nums.length - 1]);',
      options: ['4 3', '4 4', '3 4', '4 undefined'],
      a: 1,
      why: 'Урт нь 4, индекс 0-ээс эхэлдэг тул сүүлийн индекс `length - 1 = 3` → утга **4**.',
    },
  ],
  u23l6: [
    {
      t: 'predict',
      q: 'filter ба map-ыг гинжлэх',
      code: 'const r = [1, 2, 3, 4, 5]\n  .filter(n => n % 2 === 1)\n  .map(n => n * 10);\nconsole.log(r);',
      options: ['[10, 30, 50]', '[20, 40]', '[1, 3, 5]', '[10, 20, 30, 40, 50]'],
      a: 0,
      why: '`filter` сондгойг үлдээнэ → `[1, 3, 5]`, дараа нь `map` бүрийг ×10 → **`[10, 30, 50]`**.',
    },
  ],
  u24l1: [
    {
      t: 'bughunt',
      q: 'DOM хайлтын алдааг ол',
      lines: ['const items = document.querySelectorAll(".item");', 'items.forEach(el => {', '  el.classList.add("active");', '});', 'const first = document.getElementById(".item");'],
      bug: 4,
      why: '`getElementById` нь **id**-г авдаг бөгөөд `.` (class сонгогч) ашигладаггүй. Класс бол `querySelector(".item")`, id бол `getElementById("item")`.',
    },
  ],
  u24l2: [
    {
      t: 'bughunt',
      q: 'Event handler-ийн алдааг ол',
      lines: ['const btn = document.querySelector("#save");', 'function onSave() {', '  console.log("Хадгаллаа");', '}', 'btn.addEventListener("click", onSave());'],
      bug: 4,
      why: '`onSave()` нь функцийг **тэр дор нь дуудаж** үр дүнгээ (undefined) өгдөг. Зөв нь функцийг **лавлагаагаар** дамжуулах: `onSave` (хаалтгүй).',
    },
    {
      t: 'codeorder',
      q: 'Click handler бүрдүүл',
      lines: ['const btn = document.querySelector("#save");', 'btn.addEventListener("click", () => {', '  console.log("Дарагдлаа");', '});'],
      why: 'Эхлээд элементийг **олж**, дараа нь түүн дээр `addEventListener` ашиглан үйлдлийг **бүртгэнэ**.',
    },
    {
      t: 'predict',
      q: 'typeof null',
      code: 'console.log(typeof null);',
      options: ['null', 'object', 'undefined', 'number'],
      a: 1,
      why: 'JavaScript-ийн алдартай түүхэн онцлог: `typeof null` нь **"object"** буцаадаг.',
    },
  ],

  /* ───────────────────────────── Python ───────────────────────────── */
  u25l3: [
    {
      t: 'bughunt',
      q: 'PEP 8-ийн зөрчлийг ол',
      lines: ['import os', '', 'def Calculate_Total(items):', '    total = 0', '    for item in items:', '        total += item', '    return total'],
      bug: 2,
      why: 'PEP 8: функцийн нэр **snake_case** (`calculate_total`) байх ёстой. CamelCase нь класст зориулагдсан.',
    },
    {
      t: 'predict',
      q: 'Default утгатай функц',
      code: 'def greet(name="Дэлхий"):\n    return f"Сайн уу, {name}!"\n\nprint(greet())',
      options: ['Сайн уу, name!', 'Сайн уу, Дэлхий!', 'Сайн уу, !', 'TypeError'],
      a: 1,
      why: 'Аргумент өгөөгүй тул default `"Дэлхий"` ашиглагдана. `f"…"` нь `{name}`-ыг утгаар нь солино.',
    },
    {
      t: 'codeorder',
      q: 'Дундаж олох функцийг угсар',
      lines: ['def average(numbers):', '    total = sum(numbers)', '    count = len(numbers)', '    return total / count'],
      why: 'Python-д блокийг **догол мөр (indent)** тодорхойлно. `def` мөрийн дараах бүх мөр 4 зайгаар доогуур орно.',
    },
  ],
  u25l4: [
    {
      t: 'codeorder',
      q: 'unittest тестийг зөв дараалалд оруул',
      lines: [
        'import unittest',
        'def add(a, b):',
        '    return a + b',
        'class TestAdd(unittest.TestCase):',
        '    def test_add(self):',
        '        self.assertEqual(add(2, 3), 5)',
        'if __name__ == "__main__":',
        '    unittest.main()',
      ],
      why: 'Тестлэх функц → `TestCase`-ээс удамшсан класс → `test_`-ээр эхэлсэн метод → `unittest.main()`-аар ажиллуулна.',
    },
    {
      t: 'predict',
      q: 'Тест алдаа илрүүлэх үү?',
      code: 'def add(a, b):\n    return a - b\n\nassert add(2, 3) == 5\nprint("OK")',
      options: ['OK', 'AssertionError', 'None', '5'],
      a: 1,
      why: '`add(2, 3)` нь −1 буцаана, `−1 == 5` худал → `assert` **AssertionError** үүсгэнэ. Тест яг ингэж алдааг илрүүлдэг.',
    },
    {
      t: 'bughunt',
      q: 'Догол мөрийн алдааг ол',
      lines: ['def is_even(n):', '    if n % 2 == 0:', '    return True', '    return False'],
      bug: 2,
      why: '`if`-ийн дараах блок нэг түвшин **дотогш** орох ёстой — энэ нь `IndentationError`.',
    },
  ],
  u25l5: [
    {
      t: 'predict',
      q: 'sorted() анхны жагсаалтыг өөрчилдөг үү?',
      code: 'nums = [3, 1, 2]\nsorted(nums)\nprint(nums)',
      options: ['[1, 2, 3]', '[3, 1, 2]', 'None', 'Error'],
      a: 1,
      why: '`sorted()` **шинэ** жагсаалт буцаадаг, анхных хэвээр. Анхныг нь өөрчлөх бол `nums.sort()`.',
    },
    {
      t: 'terminal',
      q: 'Виртуал орчин ба багц суулгах',
      brief: 'Төслийн фолдерт орсон гэж бод. Виртуал орчин үүсгээд идэвхжүүл, `requests` багц суулгаж, хамаарлыг файлд хадгал.',
      shell: 'bash',
      steps: [
        { task: '`venv` нэртэй виртуал орчин үүсгэ.', accept: ['python -m venv venv', 'python3 -m venv venv', 'python -m venv .venv', 'python3 -m venv .venv'], output: '', hint: '`python -m venv venv`' },
        {
          task: 'Орчноо идэвхжүүл (Linux/macOS эсвэл Windows-ийн аль нэгийг).',
          accept: [{ re: '^(source )?\\.?venv[\\\\/](bin|scripts)[\\\\/]activate(\\.bat)?$' }],
          output: '(venv)',
          hint: 'Linux/macOS: `source venv/bin/activate` · Windows: `venv\\Scripts\\activate`',
        },
        { task: '`requests` багцыг pip-ээр суулга.', accept: ['pip install requests', 'pip3 install requests', 'python -m pip install requests'], output: 'Collecting requests\n  Downloading requests-2.31.0\nSuccessfully installed requests-2.31.0', hint: '`pip install requests`' },
        { task: 'Суулгасан багцуудыг `requirements.txt` файлд хадгал.', accept: ['pip freeze > requirements.txt', 'pip3 freeze > requirements.txt'], output: '', hint: '`pip freeze > requirements.txt`' },
      ],
      why: '**Виртуал орчин** нь төсөл бүрт тусдаа багц хадгална. `requirements.txt` нь бусад хүн ижил орчныг `pip install -r requirements.txt`-ээр сэргээх боломжийг өгдөг.',
    },
  ],

  /* ───────────────────────────── Flask ───────────────────────────── */
  u26l1: [
    {
      t: 'terminal',
      q: 'Flask суулгах',
      brief: 'Flask-ийг суулгаж, хувилбарыг шалга.',
      shell: 'bash',
      steps: [
        { task: 'Flask-ийг pip-ээр суулга.', accept: ['pip install flask', 'pip3 install flask', 'python -m pip install flask'], output: 'Collecting flask\nSuccessfully installed Flask-2.2.2 Werkzeug-2.2.2', hint: '`pip install flask`' },
        { task: 'Суулгасан Flask-ийн хувилбарыг хар.', accept: ['flask --version'], output: 'Python 3.11.4\nFlask 2.2.2\nWerkzeug 2.2.2', hint: '`flask --version`' },
      ],
      why: 'Flask бол Python-ы **micro-framework**: суулгахад pip хангалттай. `flask --version` нь Python, Flask, Werkzeug-ийн хувилбарыг харуулна.',
    },
  ],
  u26l2: [
    {
      t: 'codeorder',
      q: 'Анхны Flask аппыг зөв дараалалд оруул',
      lines: [
        'from flask import Flask',
        'app = Flask(__name__)',
        '@app.route("/")',
        'def home():',
        '    return "Сайн уу, Flask!"',
        'if __name__ == "__main__":',
        '    app.run(debug=True)',
      ],
      why: 'Import → `Flask` обьект үүсгэх → `@app.route` декоратор → view функц → (шууд ажиллуулбал) `app.run()`.',
    },
    {
      t: 'bughunt',
      q: 'Flask кодын алдааг ол',
      lines: ['from flask import Flask', 'app = Flask(__name__)', '', '@app.route("/")', 'def home()', '    return "Сайн уу"'],
      bug: 4,
      why: '`def home()` мөрийн төгсгөлд **`:`** дутуу — Python-д `def`, `if`, `for`-ийн дараа заавал давхар цэг тавина.',
    },
    {
      t: 'terminal',
      q: 'Flask сервер ажиллуулах',
      brief: '`app.py` файлд Flask апп бичсэн. Серверийг ажиллуул.',
      shell: 'bash',
      steps: [
        {
          task: '`app.py` аппыг ажиллуул (аль ч арга болно).',
          accept: ['flask --app app run', 'flask run', 'python app.py', 'python3 app.py', 'flask --app app.py run'],
          output: ' * Serving Flask app "app"\n * Running on http://127.0.0.1:5000\nPress CTRL+C to quit',
          hint: '`flask --app app run` эсвэл `python app.py`',
        },
      ],
      why: 'Хөгжүүлэлтийн сервер `127.0.0.1:5000` дээр ажиллана. Browser-оор тэр хаягийг нээхэд view функцийн хариу гарна.',
    },
  ],
  u26l3: [
    {
      t: 'predict',
      q: 'Query параметр',
      code: '# GET /add?a=2&b=3\n@app.route("/add")\ndef add():\n    a = int(request.args.get("a", 0))\n    b = int(request.args.get("b", 0))\n    return str(a + b)',
      options: ['23', '5', '2 3', '0'],
      a: 1,
      norun: true,
      why: '`request.args.get` нь URL-ийн `?a=2&b=3`-ыг уншина. `int()`-ээр тоо болгон нэмвэл 5, `str()`-ээр текст болгож буцаана.',
    },
  ],
  u26l4: [
    {
      t: 'predict',
      q: 'Dynamic route-ийн төрөл',
      code: '@app.route("/user/<int:uid>")\ndef user(uid):\n    return f"Хэрэглэгч #{uid}"\n\n# GET /user/abc',
      options: ['200 OK', '404 Not Found', '500 Internal Server Error', '400 Bad Request'],
      a: 1,
      norun: true,
      why: '`<int:uid>` нь зөвхөн бүхэл тоонд таарна. `abc` таарахгүй тул route олдохгүй → Flask **404 Not Found** буцаана.',
    },
  ],
  u26l5: [
    {
      t: 'predict',
      q: 'Статус код буцаах',
      code: '@app.route("/missing")\ndef missing():\n    return "Олдсонгүй", 404',
      options: ['200', '404', '500', '302'],
      a: 1,
      norun: true,
      why: 'Tuple-ийн 2-р элемент нь **HTTP статус код**. Тиймээс browser 404-ийг хүлээн авна.',
    },
    {
      t: 'bughunt',
      q: 'JSON хариуны алдааг ол',
      lines: ['@app.route("/api/user")', 'def user():', '    data = {"name": "Бат"}', '    return json(data)'],
      bug: 3,
      why: 'Flask-д dict-ийг JSON хариу болгох функц нь **`jsonify`** (`from flask import jsonify`). `json(...)` гэсэн функц байхгүй.',
    },
    {
      t: 'codeorder',
      q: '404 алдааны handler-ийг угсар',
      lines: ['@app.errorhandler(404)', 'def not_found(error):', '    return "Хуудас олдсонгүй", 404'],
      why: 'Декоратор нь аль алдаанд зориулсныг заана, дараа нь view-тэй адил функц хариу буцаана.',
    },
  ],

  /* ───────────────────────────── Хэрэгслүүд ───────────────────────────── */
  u9l1: [
    {
      t: 'terminal',
      q: 'Git: анхны commit',
      brief: 'Шинэ төслийн фолдерт орсон гэж бод. Git репозитор үүсгээд, файлуудыг нэмж, commit хийж, GitHub руу илгээ.',
      shell: 'bash',
      steps: [
        { task: 'Хоосон Git репозитор үүсгэ.', accept: ['git init'], output: 'Initialized empty Git repository in /project/.git/', hint: '`git init`' },
        { task: 'Бүх файлыг commit-д бэлд (stage).', accept: ['git add .', 'git add -A', 'git add --all'], output: '', hint: '`git add .`' },
        {
          task: '«first commit» мессежтэй commit хий.',
          accept: [{ re: '^git commit -m ["\'].+["\']$' }],
          output: '[main (root-commit) 3f2a1c9] first commit\n 3 files changed, 42 insertions(+)',
          hint: '`git commit -m "first commit"`',
        },
        { task: '`main` салбарыг `origin` руу push хий.', accept: ['git push origin main', 'git push -u origin main', 'git push'], output: 'To github.com:user/project.git\n * [new branch]      main -> main', hint: '`git push origin main`' },
      ],
      why: 'Git-ийн үндсэн урсгал: **init → add (stage) → commit → push**. Commit нь өөрчлөлтийн «агшин зураг», push нь түүнийг алсын репозитор руу илгээнэ.',
    },
  ],
  u9l2: [
    {
      t: 'terminal',
      q: 'npm-ээр төсөл угсрах',
      brief: 'Node төслийн хамаарлыг суулгаж, тест ажиллуулаад, production build хий.',
      shell: 'bash',
      steps: [
        { task: '`package.json`-д заасан хамаарлуудыг суулга.', accept: ['npm install', 'npm i', 'npm ci'], output: 'added 214 packages in 6s', hint: '`npm install`' },
        { task: 'Тестүүдийг ажиллуул.', accept: ['npm test', 'npm run test', 'npm t'], output: 'Tests: 12 passed, 12 total', hint: '`npm test`' },
        { task: 'Production build хий.', accept: ['npm run build'], output: 'Compiled successfully.\nBuild output: ./dist', hint: '`npm run build`' },
      ],
      why: 'CI/CD pipeline яг эдгээр алхмуудыг автоматаар давтдаг: **install → test → build**. Тест унавал build хийгдэхгүй.',
    },
  ],

  /* ───────────────────────────── ⚡ Спид (шалгалт бүрийн төгсгөлд) ───────────────────────────── */
  u2b1: [
    {
      t: 'speed',
      q: 'SDLC спид',
      seconds: 60,
      target: 8,
      questions: [
        q('SDLC-ийн эхний шат аль нь вэ?', ['Planning', 'Testing', 'Deployment', 'Maintenance'], 0),
        q('Код бичих шат?', ['Design', 'Development', 'Planning', 'Maintenance'], 1),
        q('Алдааг хэрэглэгчээс өмнө олох шат?', ['Testing', 'Deployment', 'Planning', 'Design'], 0),
        q('Программыг хэрэглэгчдэд хүргэх шат?', ['Design', 'Testing', 'Deployment', 'Planning'], 2),
        q('Release-ийн дараах засвар, шинэчлэл?', ['Maintenance', 'Planning', 'Design', 'Development'], 0),
        q('Шаардлагыг баримтжуулсан баримт?', ['SRS', 'UML', 'CI/CD', 'API'], 0),
        q('Архитектур, UML, prototype аль шатанд?', ['Design', 'Testing', 'Deployment', 'Maintenance'], 0),
        q('Тестийн бага түвшин (нэг функц)?', ['Unit', 'System', 'Acceptance', 'Load'], 0),
        q('Хэрэглэгч эцсийн баталгаа өгөх тест?', ['Unit', 'Integration', 'Acceptance', 'Smoke'], 2),
        q('Waterfall-д өмнөх шат руу буцах нь…', ['Хялбар', 'Үнэтэй', 'Зайлшгүй', 'Автомат'], 1),
        q('Agile-ийн ажлын богино мөчлөг?', ['Sprint', 'Phase', 'Release', 'Spec'], 0),
        q('Модуль хоорондын холболтыг шалгах тест?', ['Unit', 'Integration', 'Acceptance', 'Static'], 1),
      ],
      why: 'SDLC-ийн зургаан шат: **Planning → Design → Development → Testing → Deployment → Maintenance**.',
    },
  ],
  u21b1: [
    {
      t: 'speed',
      q: 'HTML спид',
      seconds: 60,
      target: 8,
      questions: [
        q('Гол гарчгийн таг?', ['<h1>', '<head>', '<title>', '<hr>'], 0),
        q('Эрэмбэгүй жагсаалт?', ['<ol>', '<ul>', '<li>', '<dl>'], 1),
        q('Холбоос үүсгэх таг?', ['<a>', '<link>', '<url>', '<href>'], 0),
        q('Зураг оруулах таг?', ['<image>', '<pic>', '<img>', '<src>'], 2),
        q('Бүх хуудасны үндсэн таг?', ['<body>', '<html>', '<head>', '<main>'], 1),
        q('Хуудасны гарчиг (tab-д харагдах)?', ['<h1>', '<header>', '<title>', '<meta>'], 2),
        q('Маягт (form)-ын текст талбар?', ['<input>', '<text>', '<field>', '<box>'], 0),
        q('Зургийн alt шинж яагаад хэрэгтэй вэ?', ['Хэмжээ', 'Хүртээмж', 'Өнгө', 'Хурд'], 1),
        q('Семантик навигацийн таг?', ['<div>', '<nav>', '<span>', '<menu2>'], 1),
        q('Мөр таслах таг?', ['<br>', '<lb>', '<nl>', '<break>'], 0),
        q('Хүснэгтийн мөр?', ['<td>', '<tr>', '<th>', '<row>'], 1),
        q('HTML5 doctype?', ['<!DOCTYPE html>', '<html5>', '<!HTML>', '<doctype>'], 0),
      ],
      why: 'HTML таг бүр **утга** заана. Утга зөв таг сонгох нь хүртээмж, SEO-д чухал.',
    },
  ],
  u22b1: [
    {
      t: 'speed',
      q: 'CSS спид',
      seconds: 60,
      target: 8,
      questions: [
        q('Текстийн өнгө өөрчлөх шинж?', ['color', 'font-color', 'text-color', 'fg'], 0),
        q('Class сонгогч?', ['#box', '.box', 'box', '*box'], 1),
        q('Id сонгогч?', ['.id', '@id', '#id', 'id()'], 2),
        q('Flex болгох утга?', ['display: flex', 'flex: on', 'layout: flex', 'position: flex'], 0),
        q('Дотоод зай?', ['margin', 'padding', 'border', 'gap2'], 1),
        q('Гадна зай?', ['padding', 'outline', 'margin', 'inset'], 2),
        q('Элементийг нуух (орон зай үлдэхгүй)?', ['display: none', 'visibility: hidden', 'opacity: 0', 'hide: true'], 0),
        q('Хэвтээ төвлөрүүлэх (flex)?', ['align-items', 'justify-content', 'text-flex', 'center-x'], 1),
        q('Зэрэгцүүлсэн тор (grid) эхлүүлэх?', ['display: grid', 'grid: on', 'display: table2', 'layout: grid'], 0),
        q('CSS файл холбох таг?', ['<style src>', '<link rel="stylesheet">', '<css>', '<script css>'], 1),
        q('Эгэл өнгөний hex?', ['#ff0000', 'ff0000#', '$ff0000', '0xff0000'], 0),
        q('Аль нь илүү хүчтэй сонгогч?', ['Элемент', 'Class', 'Id', 'Бүгд адил'], 2),
      ],
      why: 'CSS-ийн суурь: сонгогч, box model, flex/grid. **Id > class > элемент** гэсэн specificity дараалал.',
    },
  ],
  u24b1: [
    {
      t: 'speed',
      q: 'JavaScript спид',
      seconds: 60,
      target: 8,
      questions: [
        q('Өөрчлөх боломжтой хувьсагч?', ['let', 'const', 'fixed', 'static'], 0),
        q('Массивын уртыг авах?', ['arr.size', 'arr.length', 'arr.count', 'len(arr)'], 1),
        q('Элемент бүрийг хувиргаж шинэ массив?', ['filter', 'map', 'find', 'push'], 1),
        q('Нөхцөлд таарснаар шүүх?', ['map', 'forEach', 'filter', 'join'], 2),
        q('=== ба == ялгаа?', ['Төрлийг шалгадаг эсэх', 'Хурд', 'Байхгүй', 'Зөвхөн тоонд'], 0),
        q('console.log(typeof "a")?', ['string', 'char', 'text', 'str'], 0),
        q('Элемент id-аар олох?', ['getElementById', 'queryId', 'findId', 'selectById'], 0),
        q('Click event бүртгэх?', ['onClickAdd', 'addEventListener', 'listen', 'bindEvent'], 1),
        q('Анхны утга оноогоогүй хувьсагч?', ['null', '0', 'undefined', 'NaN'], 2),
        q('Arrow функц?', ['x => x * 2', 'x -> x * 2', 'function => x', 'fn x: x*2'], 0),
        q('JSON-ийг обьект болгох?', ['JSON.parse', 'JSON.make', 'JSON.read', 'parseJSON'], 0),
        q('Template literal?', ['`Сайн ${name}`', '"Сайн {name}"', "'Сайн $name'", '<Сайн name>'], 0),
      ],
      why: 'JavaScript-ийн суурь: хувьсагч, массивын методууд, DOM, event, JSON.',
    },
  ],
  u25b1: [
    {
      t: 'speed',
      q: 'Python спид',
      seconds: 60,
      target: 8,
      questions: [
        q('Хэвлэх функц?', ['print()', 'echo()', 'console.log()', 'out()'], 0),
        q('Жагсаалтын урт?', ['len(x)', 'x.length', 'size(x)', 'count(x)'], 0),
        q('Функц тодорхойлох түлхүүр үг?', ['function', 'def', 'fn', 'func'], 1),
        q('Тайлбар (comment)?', ['// тайлбар', '# тайлбар', '/* */', '-- тайлбар'], 1),
        q('PEP 8-д функцийн нэр?', ['snake_case', 'CamelCase', 'kebab-case', 'UPPER'], 0),
        q('Python-д блокийг юу тодорхойлдог вэ?', ['{ }', 'Догол мөр', 'begin/end', ';'], 1),
        q('Багц суулгах?', ['pip install', 'npm get', 'py add', 'install pip'], 0),
        q('Тест бичих стандарт модуль?', ['unittest', 'testlib', 'checkpy', 'asserts'], 0),
        q('Dict түлхүүр хайх?', ['d["k"]', 'd(k)', 'd.k()', 'd->k'], 0),
        q('f-string?', ['f"Сайн {name}"', '"Сайн ${name}"', '`Сайн {name}`', 'format"{name}"'], 0),
        q('Виртуал орчин үүсгэх?', ['python -m venv venv', 'pip venv', 'venv install', 'python venv'], 0),
        q('Хоосон жагсаалт?', ['[]', '{}', '()', 'null'], 0),
      ],
      why: 'Python-ы суурь: функц, догол мөр, PEP 8, pip, unittest.',
    },
  ],
  u26b1: [
    {
      t: 'speed',
      q: 'Flask спид',
      seconds: 60,
      target: 8,
      questions: [
        q('Flask апп үүсгэх?', ['Flask(__name__)', 'new Flask()', 'flask.app()', 'App(Flask)'], 0),
        q('Route тодорхойлох?', ['@app.route("/")', '@route("/")', 'app.url("/")', 'route: "/"'], 0),
        q('JSON хариу буцаах?', ['jsonify()', 'json()', 'toJson()', 'respond()'], 0),
        q('Query параметр унших?', ['request.args', 'request.query2', 'url.params', 'get.args'], 0),
        q('404 гэдэг юу вэ?', ['Not Found', 'OK', 'Server Error', 'Redirect'], 0),
        q('200 гэдэг юу вэ?', ['OK', 'Not Found', 'Forbidden', 'Created'], 0),
        q('Шинэ нөөц үүссэнийг заах статус?', ['201', '200', '301', '500'], 0),
        q('Серверийн алдаа?', ['5xx', '4xx', '2xx', '3xx'], 0),
        q('Динамик route?', ['/user/<name>', '/user/{name}', '/user/:name', '/user/$name'], 0),
        q('Хөгжүүлэлтийн сервер ажиллуулах?', ['flask run', 'flask start', 'python flask', 'run flask'], 0),
        q('POST хүсэлтэд ихэвчлэн юу хийдэг вэ?', ['Шинэ өгөгдөл илгээнэ', 'Устгана', 'Зөвхөн уншина', 'Redirect'], 0),
        q('401 ба 403 ялгаа?', ['401 нэвтрээгүй, 403 эрхгүй', 'Адил', '401 сервер алдаа', '403 олдсонгүй'], 0),
      ],
      why: 'Flask-ийн үндэс: route, request/response, JSON, HTTP статус.',
    },
  ],
}
