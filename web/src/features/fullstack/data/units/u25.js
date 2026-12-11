// Нэгж 25 — Python
// Жишээ бүр браузер доторх Python (Pyodide)-оор шууд ажиллана.

const q = (text, options, a) => ({ q: text, options, a })

export default {
  id: 'u25',
  town: 'Python-ы цех',
  title: 'Python — үндсээс апп хүртэл',
  blurb:
    'Хувьсагч ба төрөл, нөхцөл ба давталт, функц ба модуль, жагсаалт/dict/set, класс ба алдаа барих, файл, ' +
    'unit test ба виртуал орчин — бүгдийг жинхэнэ Python-оор бичиж ажиллуулна.',
  hue: 210,
  icon: '🐍',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u25l1',
      kind: 'lesson',
      icon: '🐍',
      title: 'Python-ы үндэс',
      subtitle: 'Хувьсагч, төрөл, оператор, f-string, input/print, хөрвүүлэлт',
      teach: {
        lead:
          'Python бол **уншихад хялбар**, олон салбарт (вэб, өгөгдлийн шинжилгээ, AI, автоматжуулалт) хэрэглэгддэг хэл. ' +
          'Догол мөр (indentation) нь синтаксийн хэсэг — блокийг `{}` биш, **4 зай**-гаар тодорхойлно.',
        sections: [
          {
            h: 'Хувьсагч ба төрөл',
            code: {
              lang: 'python',
              src: 'name = "Бат"        # str\nage = 20            # int\nheight = 1.75       # float\nis_student = True   # bool\nnothing = None      # «утга алга»\n\nprint(type(name), type(age), type(height), type(is_student), type(nothing))\nage += 1\nprint(f"{name} {age} настай, {height:.1f} м")',
            },
            p: [
              'Python **динамик** төрөлтэй: хувьсагчид төрөл зарлахгүй, утга нь төрлөө авчирна. Гэхдээ **хүчтэй** төрөлтэй — `"5" + 1` нь JavaScript шиг залгахгүй, **TypeError** өгнө.',
            ],
          },
          {
            h: 'Оператор',
            code: {
              lang: 'python',
              src: 'print(7 / 2)    # 3.5  — үргэлж float\nprint(7 // 2)   # 3    — бүхэл хуваалт\nprint(7 % 2)    # 1    — үлдэгдэл\nprint(2 ** 10)  # 1024 — зэрэг\nprint(10 == 10.0, 3 != 4, 1 < 2 < 3)    # гинжлэсэн харьцуулалт\nprint(True and False, True or False, not True)',
            },
          },
          {
            h: 'Мөр (str)',
            code: {
              lang: 'python',
              src: 's = "  Сайн уу, Python  "\nprint(s.strip().upper())\nprint(s.strip().split(", "))\nprint(len("abc"), "ab" * 3, "Py" in "Python")\n\nword = "python"\nprint(word[0], word[-1], word[1:4], word[::-1])   # индекс, зүсэлт, урвуу',
            },
            note: 'Мөр **өөрчлөгддөггүй (immutable)**: `s.upper()` шинэ мөр буцаана, `s` хэвээр үлдэнэ.',
          },
          {
            h: 'Оролт ба хөрвүүлэлт',
            code: {
              lang: 'python',
              run: false,
              src: 'year = int(input("Төрсөн он: "))     # input() үргэлж str буцаана\nprint(f"Та {2026 - year} настай")\n\nprint(int("42") + 1, float("3.5"), str(10) + "₮")\nint("abc")   # ValueError — буруу оролтыг try/except-ээр барина (дараа үзнэ)',
            },
          },
        ],
        terms: [
          ['Динамик төрөл', 'Хувьсагчийн төрлийг утга нь тодорхойлно.'],
          ['f-string', '`f"{x}"` — утгыг мөрөнд оруулах.'],
          ['//', 'Бүхэл хуваалт.'],
          ['Зүсэлт (slice)', '`s[start:stop:step]` — хэсэг авах.'],
          ['None', 'Утга байхгүйг илэрхийлэх тусгай утга.'],
        ],
        recap: [
          'Блок = догол мөр (4 зай).',
          '`/` float, `//` бүхэл, `%` үлдэгдэл, `**` зэрэг.',
          'Мөр immutable; индекс, зүсэлт, `in`.',
          '`input()` → str; `int()`, `float()`-оор хөрвүүл.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'print(17 // 5, 17 % 5)',
          options: ['3 2', '3.4 2', '3 3', '4 2'],
          a: 0,
          why: '17 = 5·3 + 2 → бүхэл хуваалт 3, үлдэгдэл 2.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'word = "programming"\nprint(word[3:7])',
          options: ['gram', 'ogra', 'gramm', 'rogr'],
          a: 0,
          why: 'Индекс 3–6 (7 ороогүй): g, r, a, m.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'x = "5"\nprint(x * 3)',
          options: ['15', '555', 'TypeError', '5 5 5'],
          a: 1,
          why: 'Мөрийг тоогоор үржүүлбэл давтана.',
        },
        {
          t: 'choice',
          q: '`"5" + 1` Python-д юу болох вэ?',
          options: ['"51"', '6', 'TypeError', '"6"'],
          a: 2,
          why: 'Python хүчтэй төрөлтэй — str ба int-ийг автоматаар хөрвүүлэхгүй. `int("5") + 1` эсвэл `"5" + str(1)`.',
        },
        {
          t: 'match',
          q: 'Утгыг төрөлтэй нь холбо',
          pairs: [
            ['3.0', 'float'],
            ['"3"', 'str'],
            ['3', 'int'],
            ['None', 'NoneType'],
          ],
        },
        {
          t: 'tf',
          q: '`input()` нь хэрэглэгч тоо бичсэн ч `str` буцаана.',
          a: true,
          why: 'Тоо хэрэгтэй бол `int(input())`.',
        },
        {
          t: 'blank',
          q: 'Мөрийг урвуу болгох зүсэлт: `s[___]`',
          bank: ['::-1', '-1', '0:-1', ':-1:'],
          a: '::-1',
          why: 'Алхам −1 — төгсгөлөөс эхэнд.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l2',
      kind: 'lesson',
      icon: '🔁',
      title: 'Нөхцөл ба давталт',
      subtitle: 'if/elif/else, for, range, while, break, comprehension',
      teach: {
        lead: 'Шийдвэр гаргах ба давтах — Python-д хамгийн уншигдахуйц бичлэгтэй.',
        sections: [
          {
            h: 'if / elif / else',
            code: {
              lang: 'python',
              src: 'score = 83\nif score >= 90:\n    grade = "A"\nelif score >= 80:\n    grade = "B"\nelse:\n    grade = "C"\nprint(grade)\n\nstatus = "тэнцсэн" if score >= 60 else "унасан"   # нэг мөрөнд\nprint(status)',
            },
            p: ['Falsy: `False`, `0`, `0.0`, `""`, `[]`, `{}`, `set()`, `None`. Тиймээс `if items:` = «жагсаалт хоосон биш бол».'],
          },
          {
            h: 'for ба range',
            code: {
              lang: 'python',
              src: 'for i in range(3):            # 0, 1, 2\n    print("i =", i)\n\nfor i in range(10, 0, -3):    # 10, 7, 4, 1\n    print(i, end=" ")\nprint()\n\nfruits = ["алим", "банана"]\nfor idx, f in enumerate(fruits, start=1):\n    print(idx, f)\n\nfor name, score in zip(["Бат", "Сараа"], [80, 95]):\n    print(name, score)',
            },
          },
          {
            h: 'while, break, continue',
            code: {
              lang: 'python',
              src: 'n = 27\nsteps = 0\nwhile n != 1:              # Collatz\n    n = n // 2 if n % 2 == 0 else 3 * n + 1\n    steps += 1\nprint("steps:", steps)\n\nfor x in [3, 8, -1, 5]:\n    if x < 0:\n        break             # давталтаас гарах\n    print(x)',
            },
          },
          {
            h: 'Comprehension',
            code: {
              lang: 'python',
              src: 'nums = [1, 2, 3, 4, 5, 6]\nsquares = [n * n for n in nums]\nevens = [n for n in nums if n % 2 == 0]\nlengths = {w: len(w) for w in ["hi", "hello"]}   # dict comprehension\nprint(squares, evens, lengths)',
            },
            note: 'Comprehension нь энгийн хувиргалт/шүүлтэд — логик нь урт бол энгийн `for` давталт илүү уншигдахуйц.',
          },
        ],
        terms: [
          ['range(start, stop, step)', 'stop ороогүй тооны дараалал.'],
          ['enumerate', 'Индекс ба утгыг хамт өгнө.'],
          ['zip', 'Хэд хэдэн жагсаалтыг зэрэг давтах.'],
          ['List comprehension', '`[expr for x in xs if cond]`.'],
        ],
        recap: [
          'if / elif / else; ternary: `a if cond else b`.',
          '`range` stop ороогүй; enumerate, zip.',
          'while-д нөхцөл заавал өөрчлөгдөх ёстой.',
          'Comprehension — товч хувиргалт/шүүлт.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'print(list(range(2, 11, 3)))',
          options: ['[2, 5, 8]', '[2, 5, 8, 11]', '[3, 6, 9]', '[2, 3, 4]'],
          a: 0,
          why: '2-оос 3-аар: 2, 5, 8 (11 ороогүй).',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'total = 0\nfor n in range(1, 6):\n    if n == 4:\n        continue\n    total += n\nprint(total)',
          options: ['15', '11', '10', '6'],
          a: 1,
          why: '1+2+3+5 = 11 (4-ийг алгассан).',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'words = ["a", "bb", "ccc"]\nprint([len(w) for w in words if len(w) > 1])',
          options: ['[2, 3]', '[1, 2, 3]', "['bb', 'ccc']", '[3]'],
          a: 0,
          why: 'Шүүлт (> 1) дараа нь урт.',
        },
        {
          t: 'bughunt',
          q: 'IndentationError гаргах мөрийг ол',
          lines: ['for i in range(3):', '    if i > 0:', '    print(i)', 'print("done")'],
          bug: 2,
          why: '`print(i)` нь `if`-ийн блок тул **8 зай**-тай байх ёстой.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['enumerate(xs)', '(индекс, утга) хосууд'],
            ['zip(a, b)', 'Хоёр жагсаалтыг зэрэгцүүлэх'],
            ['break', 'Давталтаас гарах'],
            ['continue', 'Дараагийн алхам руу'],
          ],
        },
        {
          t: 'tf',
          q: '`if my_list:` нөхцөл нь жагсаалт хоосон биш үед үнэн.',
          a: true,
          why: 'Хоосон жагсаалт falsy.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l3',
      kind: 'lesson',
      icon: '🧩',
      title: 'Функц, модуль, PEP 8',
      subtitle: 'def, default ба keyword аргумент, *args, scope, import, __name__',
      teach: {
        lead: 'Функц нь кодыг дахин ашиглах, тестлэх нэгж. Модуль нь функцүүдийг файлаар бүлэглэнэ. PEP 8 нь Python-ы **кодын хэв маягийн стандарт** — бүх баг ижил бичвэл уншихад хялбар.',
        sections: [
          {
            h: 'Функц ба аргумент',
            code: {
              lang: 'python',
              src: 'def greet(name, greeting="Сайн уу"):\n    """Мэндчилгээ буцаана."""          # docstring\n    return f"{greeting}, {name}!"\n\nprint(greet("Бат"))\nprint(greet(greeting="Hello", name="Ann"))   # keyword аргумент\n\ndef total(*numbers, discount=0):\n    return sum(numbers) * (1 - discount)\n\nprint(total(100, 200, discount=0.1))\n\ndef describe(**info):\n    return ", ".join(f"{k}={v}" for k, v in info.items())\nprint(describe(lang="Python", level=1))',
            },
          },
          {
            h: 'Хувьсах анхны утгын урхи',
            code: {
              lang: 'python',
              src: 'def add_bad(item, items=[]):     # ❌ жагсаалт НЭГ удаа үүснэ\n    items.append(item)\n    return items\n\nprint(add_bad("a"), add_bad("b"))   # [\'a\', \'b\'] [\'a\', \'b\'] — гэнэтийн!\n\ndef add_good(item, items=None):  # ✅\n    if items is None:\n        items = []\n    items.append(item)\n    return items\n\nprint(add_good("a"), add_good("b"))',
            },
            note: 'Анхны утга функц **тодорхойлогдох** үед нэг л удаа үнэлэгдэнэ. Жагсаалт, dict зэрэг өөрчлөгддөг утгыг анхны утга болгохгүй — `None` ашигла.',
          },
          {
            h: 'Модуль ба import',
            code: {
              lang: 'python',
              src: 'import math\nfrom statistics import mean\nfrom collections import Counter\n\nprint(math.sqrt(16), math.pi)\nprint(mean([2, 4, 9]))\nprint(Counter("banana").most_common(2))',
            },
            p: [
              'Өөрийн `utils.py` файл бол модуль: `from utils import slugify`. Файлыг **шууд** ажиллуулахад л ажиллах кодыг `if __name__ == "__main__":` дотор бичнэ — импортлоход ажиллахгүй.',
            ],
          },
          {
            h: 'PEP 8 — гол дүрмүүд',
            table: {
              head: ['Юу', 'Дүрэм', 'Жишээ'],
              rows: [
                ['Функц, хувьсагч', 'snake_case', '`total_price`, `get_user()`'],
                ['Класс', 'CapWords', '`UserAccount`'],
                ['Тогтмол', 'UPPER_CASE', '`MAX_SIZE = 100`'],
                ['Догол', '4 зай (tab биш)', ''],
                ['Мөрийн урт', '≤ 79 (багт 88–100 ч түгээмэл)', ''],
                ['Import', 'Файлын эхэнд; stdlib → гадны → өөрийн', ''],
              ],
            },
            p: ['Автомат хэрэгсэл: **Black/ruff format** — форматлана, **ruff/flake8** — шалгана, **mypy** — төрөл шалгана.'],
          },
        ],
        terms: [
          ['Keyword argument', '`f(name="Bat")` — нэрээр өгөх аргумент.'],
          ['*args / **kwargs', 'Хязгааргүй байрлалын / нэртэй аргументууд.'],
          ['Docstring', 'Функцийн эхэнд `"""…"""` тайлбар.'],
          ['__name__ == "__main__"', 'Файлыг шууд ажиллуулсан эсэх.'],
          ['PEP 8', 'Python-ы кодын хэв маягийн стандарт.'],
        ],
        recap: [
          'def, return, default, keyword, *args, **kwargs.',
          'Өөрчлөгддөг анхны утга биш — None.',
          'import / from … import; `__main__` хамгаалалт.',
          'snake_case, CapWords, UPPER_CASE, 4 зай.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'def f(a, b=2, *rest):\n    return a + b + len(rest)\n\nprint(f(1), f(1, 5, 7, 7))',
          options: ['3 8', '3 13', '3 20', '1 8'],
          a: 0,
          why: 'f(1) = 1+2+0 = 3; f(1,5,7,7) = 1+5+2 (rest-ийн урт) = 8.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'def add(x, items=[]):\n    items.append(x)\n    return len(items)\n\nadd(1)\nprint(add(2))',
          options: ['1', '2', '0', 'TypeError'],
          a: 1,
          why: 'Анхны утгын жагсаалт дуудлагууд хооронд **хуваалцагдана** — тиймээс 2.',
        },
        {
          t: 'match',
          q: 'Нэрийг PEP 8 ангилалтай нь холбо',
          pairs: [
            ['calculate_tax', 'Функц'],
            ['ShoppingCart', 'Класс'],
            ['MAX_RETRIES', 'Тогтмол'],
            ['user_count', 'Хувьсагч'],
          ],
        },
        {
          t: 'choice',
          q: '`if __name__ == "__main__":` блок хэзээ ажиллах вэ?',
          options: ['Файлыг `python file.py`-ээр шууд ажиллуулахад', 'Файлыг import хийхэд', 'Үргэлж', 'Хэзээ ч үгүй'],
          a: 0,
          why: 'Импортлох үед `__name__` нь модулийн нэр байна.',
        },
        {
          t: 'bughunt',
          q: 'PEP 8 зөрчсөн мөрийг ол',
          lines: ['import math', '', 'def CalculateArea(radius):', '    return math.pi * radius ** 2'],
          bug: 2,
          why: 'Функцийн нэр snake_case: `calculate_area`.',
        },
        {
          t: 'tf',
          q: 'Функц дотроос гаднах хувьсагчийн утгыг `global` түлхүүр үггүйгээр шууд өөрчилж болно.',
          a: false,
          why: 'Оноолт хийвэл Python шинэ **локал** хувьсагч үүсгэнэ. (Гэхдээ global-оос зайлсхийж, утгыг return хий.)',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l4',
      kind: 'lesson',
      icon: '🗂️',
      title: 'Өгөгдлийн бүтэц',
      subtitle: 'list, tuple, dict, set — хэзээ алийг нь',
      teach: {
        lead: 'Зөв өгөгдлийн бүтэц сонгох нь кодыг энгийн, хурдан болгоно. Python-ы дөрвөн үндсэн цуглуулга:',
        sections: [
          {
            h: 'Харьцуулалт',
            table: {
              head: ['', 'list', 'tuple', 'dict', 'set'],
              rows: [
                ['Бичлэг', '`[1, 2]`', '`(1, 2)`', '`{"a": 1}`', '`{1, 2}`'],
                ['Дараалал', 'Тийм', 'Тийм', 'Оруулсан дарааллаар', 'Үгүй'],
                ['Өөрчлөгдөх', 'Тийм', '**Үгүй**', 'Тийм', 'Тийм'],
                ['Давхардал', 'Болно', 'Болно', 'Түлхүүр давтагдахгүй', '**Үгүй**'],
                ['Хайлт `in`', 'O(n) удаан', 'O(n)', 'O(1) хурдан', 'O(1) хурдан'],
                ['Хэзээ', 'Эрэмбэтэй жагсаалт', 'Өөрчлөгдөхгүй бичлэг, буцаах олон утга', 'Түлхүүрээр хайх', 'Давхардалгүй, олонлогийн үйлдэл'],
              ],
            },
          },
          {
            h: 'list',
            code: {
              lang: 'python',
              src: 'xs = [5, 2, 9]\nxs.append(1); xs.insert(0, 7); xs.extend([3, 3])\nprint(xs, xs.pop(), xs.index(9), xs.count(3))\nprint(sorted(xs), sorted(xs, reverse=True), xs)   # sorted шинэ, xs хэвээр\nxs.sort()                                           # өөрийгөө\nprint(xs[:3], xs[-2:])\n\npeople = [("Бат", 30), ("Ану", 22)]\nprint(sorted(people, key=lambda p: p[1]))',
            },
          },
          {
            h: 'dict',
            code: {
              lang: 'python',
              src: 'stock = {"apple": 5, "pear": 0}\nstock["kiwi"] = 7\nprint(stock.get("banana", 0), "apple" in stock)\nfor fruit, qty in stock.items():\n    print(fruit, qty)\n\nfrom collections import defaultdict\ngroups = defaultdict(list)\nfor w in ["hi", "yo", "cat"]:\n    groups[len(w)].append(w)\nprint(dict(groups))',
            },
            p: ['`d["x"]` түлхүүр байхгүй бол **KeyError**; `d.get("x", default)` аюулгүй.'],
          },
          {
            h: 'tuple ба set',
            code: {
              lang: 'python',
              src: 'point = (3, 4)\nx, y = point                      # unpacking\ndef min_max(xs):\n    return min(xs), max(xs)       # олон утга = tuple\nlo, hi = min_max([4, 1, 9])\nprint(x, y, lo, hi)\n\na = {1, 2, 3}\nb = {2, 3, 4}\nprint(a | b, a & b, a - b)        # нэгдэл, огтлолцол, ялгавар\nprint(list(set([3, 1, 3, 2])))    # давхардал арилгах (дараалал баталгаагүй)',
            },
          },
        ],
        terms: [
          ['Mutable / immutable', 'Өөрчлөгддөг (list, dict, set) / үгүй (tuple, str).'],
          ['Unpacking', '`a, b = (1, 2)`.'],
          ['key=lambda', 'Эрэмбэлэх шалгуур өгөх.'],
          ['defaultdict', 'Байхгүй түлхүүрт автоматаар анхны утга үүсгэх dict.'],
        ],
        recap: [
          'Эрэмбэтэй жагсаалт → list; өөрчлөгдөхгүй → tuple.',
          'Түлхүүрээр хайх → dict (.get); давхардалгүй → set.',
          '`sorted()` шинэ, `.sort()` өөрийгөө; `key=lambda`.',
          '`in` хайлт: list O(n), set/dict O(1).',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'd = {"a": 1, "b": 2}\nd["a"] += 10\nprint(d.get("c", 0) + d["a"])',
          options: ['11', '1', '13', 'KeyError'],
          a: 0,
          why: '`d["a"]` = 11, `get("c", 0)` = 0 → 11.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'a = {1, 2, 3, 4}\nb = {3, 4, 5}\nprint(sorted(a & b), sorted(a - b))',
          options: ['[3, 4] [1, 2]', '[1, 2, 3, 4, 5] [5]', '[3, 4] [5]', '[1, 2] [3, 4]'],
          a: 0,
          why: '`&` огтлолцол, `-` ялгавар.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'scores = [("Ану", 88), ("Бат", 95), ("Сараа", 70)]\nbest = max(scores, key=lambda s: s[1])\nprint(best[0])',
          options: ['Бат', 'Ану', 'Сараа', '95'],
          a: 0,
          why: 'Хоёр дахь элементээр (оноо) хамгийн их.',
        },
        {
          t: 'match',
          q: 'Хэрэгцээг бүтэцтэй нь холбо',
          pairs: [
            ['Хэрэглэгчийг ID-аар хурдан олох', 'dict'],
            ['Нэг ч давтагдаагүй шошгууд', 'set'],
            ['(өргөрөг, уртраг) координат', 'tuple'],
            ['Дараалсан хийх ажлууд', 'list'],
          ],
        },
        {
          t: 'choice',
          q: '`t = (1, 2); t[0] = 5` юу болох вэ?',
          options: ['TypeError — tuple өөрчлөгдөхгүй', 't = (5, 2)', 'Шинэ tuple үүснэ', 'Анхааруулга л гарна'],
          a: 0,
          why: 'Tuple immutable.',
        },
        {
          t: 'tf',
          q: '100,000 элементтэй жагсаалтад `x in my_list` шалгах нь `x in my_set`-ээс ихэвчлэн удаан.',
          a: true,
          why: 'List бүх элементийг шалгана (O(n)); set hash-аар шууд (O(1)).',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l5',
      kind: 'lesson',
      icon: '🏛️',
      title: 'Класс, алдаа барих, файл',
      subtitle: 'class, __init__, dataclass, try/except/raise, with open',
      teach: {
        lead: 'Объект хандалтат программчлал (OOP) нь өгөгдөл ба түүнийг удирдах функцийг нэг дор нэгтгэнэ. Найдвартай программ алдааг **урьдчилан харж**, зөв барьдаг.',
        sections: [
          {
            h: 'Класс',
            code: {
              lang: 'python',
              src: 'class Account:\n    bank = "Mongol Bank"              # класс-ийн шинж (бүгдэд нийтлэг)\n\n    def __init__(self, owner, balance=0):\n        self.owner = owner            # instance шинж\n        self._balance = balance       # «_» — дотоод хэрэглээнд гэсэн тохиролцоо\n\n    def deposit(self, amount):\n        if amount <= 0:\n            raise ValueError("Дүн эерэг байх ёстой")\n        self._balance += amount\n\n    @property\n    def balance(self):\n        return self._balance\n\n    def __repr__(self):\n        return f"Account({self.owner!r}, {self._balance})"\n\n\nclass Savings(Account):                # өв залгамжлал\n    def add_interest(self, rate):\n        self.deposit(self._balance * rate)\n\n\nacc = Savings("Бат", 1000)\nacc.add_interest(0.05)\nprint(acc, acc.balance, isinstance(acc, Account))',
            },
          },
          {
            h: 'dataclass',
            code: {
              lang: 'python',
              src: 'from dataclasses import dataclass, field\n\n@dataclass\nclass Product:\n    name: str\n    price: int\n    tags: list = field(default_factory=list)\n\np = Product("Ном", 15000)\nprint(p, p == Product("Ном", 15000))   # __init__, __repr__, __eq__ автоматаар',
            },
          },
          {
            h: 'Алдаа барих',
            code: {
              lang: 'python',
              src: 'def parse_age(text):\n    try:\n        age = int(text)\n    except ValueError:\n        return None                      # зөвхөн хүлээж буй алдаагаа бар\n    else:\n        return age if 0 <= age < 150 else None\n    finally:\n        pass                             # үргэлж ажиллана (цэвэрлэгээ)\n\nprint(parse_age("21"), parse_age("abc"), parse_age("-5"))\n\nclass InsufficientFunds(Exception):\n    pass\n\ntry:\n    raise InsufficientFunds("Үлдэгдэл хүрэлцэхгүй")\nexcept InsufficientFunds as e:\n    print("Алдаа:", e)',
            },
            note: '`except:` (юу ч заахгүй) эсвэл `except Exception:` бүгдийг барьж алдааг **нуудаг** — зөвхөн хүлээж буй, засаж чадах алдаагаа бар.',
          },
          {
            h: 'Файл',
            code: {
              lang: 'python',
              src: 'with open("notes.txt", "w", encoding="utf-8") as f:   # with — файл автоматаар хаагдана\n    f.write("нэг\\nхоёр\\n")\n\nwith open("notes.txt", encoding="utf-8") as f:\n    for line in f:\n        print(line.strip())\n\nimport json\nwith open("data.json", "w", encoding="utf-8") as f:\n    json.dump({"name": "Бат", "langs": ["py", "js"]}, f, ensure_ascii=False)\nwith open("data.json", encoding="utf-8") as f:\n    print(json.load(f)["langs"])',
            },
          },
        ],
        terms: [
          ['self', 'Method-ыг дуудсан объект.'],
          ['__init__', 'Шинэ объект үүсэхэд ажиллах method.'],
          ['@property', 'Method-ыг шинж мэт унших.'],
          ['dataclass', 'Өгөгдлийн классын boilerplate-ийг автоматаар үүсгэгч.'],
          ['raise', 'Алдаа шидэх.'],
          ['with', 'Нөөцийг (файл) автоматаар хаах context manager.'],
        ],
        recap: [
          'class, __init__(self), method, өв залгамжлал, @property.',
          '@dataclass — өгөгдлийн класс.',
          'try / except (тодорхой алдаа) / else / finally; raise; өөрийн Exception.',
          '`with open(..., encoding="utf-8")`; json.dump / json.load.',
        ],
      },
      exercises: [
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'class Counter:\n    def __init__(self):\n        self.n = 0\n    def inc(self):\n        self.n += 1\n        return self\n\nc = Counter()\nc.inc().inc().inc()\nprint(c.n)',
          options: ['3', '1', '0', 'AttributeError'],
          a: 0,
          why: '`inc` нь `self`-ийг буцаадаг тул гинжилж болно — 3 удаа.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'def safe_div(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return "хуваах боломжгүй"\n    finally:\n        print("шалгалаа", end=" ")\n\nprint(safe_div(1, 0))',
          options: ['шалгалаа хуваах боломжгүй', 'хуваах боломжгүй', 'хуваах боломжгүй шалгалаа', 'ZeroDivisionError'],
          a: 0,
          why: '`finally` нь return-ий өмнө ажиллаж хэвлэнэ, дараа нь буцаасан утга хэвлэгдэнэ.',
        },
        {
          t: 'choice',
          q: 'Файл нээсний дараа алдаа гарсан ч заавал хаагдахын тулд?',
          options: ['`with open(...) as f:`', '`f = open(...)` дангаар', '`open(...).read()`', '`try: open(...)`'],
          a: 0,
          why: '`with` блокоос ямар ч замаар гарахад файл хаагдана.',
        },
        {
          t: 'bughunt',
          q: 'Алдааг нууж буй муу дадлыг ол',
          lines: ['def load(path):', '    try:', '        return open(path).read()', '    except:', '        return ""'],
          bug: 3,
          why: '`except:` бүх алдааг (KeyboardInterrupt ч) барьж нуудаг. `except FileNotFoundError:` гэх мэт тодорхой бич.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['__init__', 'Объект үүсэхэд ажиллана'],
            ['@dataclass', '__init__ ба __repr__-ийг үүсгэнэ'],
            ['raise', 'Алдаа шидэх'],
            ['finally', 'Үргэлж ажиллах цэвэрлэгээ'],
          ],
        },
        {
          t: 'tf',
          q: 'Method-ын эхний параметр `self` нь тухайн method-ыг дуудсан объект юм.',
          a: true,
          why: '`acc.deposit(5)` ≡ `Account.deposit(acc, 5)`.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l7',
      kind: 'lesson',
      icon: '🧪',
      title: 'Тест, виртуал орчин, package',
      subtitle: 'unittest, pytest, venv, pip, requirements.txt, package бүтэц',
      teach: {
        lead: 'Кодыг «ажиллаж байна» гэж итгэхийн оронд **автомат тестээр** баталгаажуулна. Төсөл бүрийг тусдаа **виртуал орчинд** хамааралтай нь хамт хадгална.',
        sections: [
          {
            h: 'unittest',
            diagram: 'unit-test',
            code: {
              lang: 'python',
              src: 'import unittest\n\ndef slugify(title):\n    return "-".join(title.lower().split())\n\nclass TestSlugify(unittest.TestCase):\n    def test_basic(self):\n        self.assertEqual(slugify("Hello World"), "hello-world")\n\n    def test_extra_spaces(self):\n        self.assertEqual(slugify("  A   B "), "a-b")\n\n    def test_empty(self):\n        self.assertEqual(slugify(""), "")\n\nunittest.main(argv=["x"], exit=False, verbosity=2)',
            },
            list: [
              'Тестийн нэр **`test_`**-ээр эхэлнэ; класс нь `unittest.TestCase`-ээс өвлөнө.',
              '`assertEqual`, `assertTrue`, `assertIn`, `assertRaises(ValueError)`.',
              '**AAA** загвар: Arrange (бэлдэх) → Act (дуудах) → Assert (шалгах).',
              'Ирмэг тохиолдол: хоосон, 0, сөрөг, хэт урт, буруу төрөл.',
            ],
          },
          {
            h: 'pytest',
            code: {
              lang: 'python',
              run: false,
              src: '# test_utils.py — pytest илүү товч: энгийн assert\nfrom utils import slugify\nimport pytest\n\ndef test_basic():\n    assert slugify("Hello World") == "hello-world"\n\n@pytest.mark.parametrize("title, expected", [("A B", "a-b"), ("", "")])\ndef test_many(title, expected):\n    assert slugify(title) == expected\n\n# терминал: pytest -q',
            },
          },
          {
            h: 'Виртуал орчин ба pip',
            code: {
              lang: 'bash',
              run: false,
              src: 'python -m venv .venv               # орчин үүсгэх\nsource .venv/bin/activate          # Windows: .venv\\Scripts\\activate\npip install flask requests         # багц суулгах\npip freeze > requirements.txt      # хамаарлыг хадгалах\npip install -r requirements.txt    # өөр компьютерт сэргээх',
            },
            p: ['Төсөл бүр өөрийн хувилбаруудыг тусдаа хадгалах тул «миний компьютер дээр ажилладаг» асуудал багасна. `.venv`-ийг git-д оруулахгүй (`.gitignore`).'],
          },
          {
            h: 'Package бүтэц',
            code: {
              lang: 'text',
              run: false,
              src: 'myapp/\n├── myapp/\n│   ├── __init__.py        # энэ хавтас package гэдгийг заана\n│   ├── utils.py\n│   └── models.py\n├── tests/\n│   └── test_utils.py\n├── requirements.txt\n└── README.md',
            },
          },
        ],
        terms: [
          ['Unit test', 'Нэг функц/классыг тусад нь шалгах тест.'],
          ['assertRaises', 'Тодорхой алдаа шидэгдэж буйг шалгах.'],
          ['venv', 'Төслийн тусгаарлагдсан Python орчин.'],
          ['requirements.txt', 'Төслийн хамаарлын жагсаалт.'],
          ['__init__.py', 'Хавтсыг package болгодог файл.'],
        ],
        recap: [
          'test_ нэр, assert-ууд, AAA, ирмэг тохиолдол.',
          'pytest — энгийн assert, parametrize.',
          'venv → pip install → pip freeze > requirements.txt.',
          'Package = __init__.py бүхий хавтас.',
        ],
      },
      exercises: [
        {
          t: 'order',
          q: 'Шинэ төслийн орчин бэлдэх дарааллыг эрэмбэл',
          items: ['python -m venv .venv', 'Орчноо идэвхжүүлэх (activate)', 'pip install flask', 'pip freeze > requirements.txt'],
          why: 'Орчин → идэвхжүүлэх → суулгах → хамаарлыг хадгалах.',
        },
        {
          t: 'choice',
          q: 'unittest аль method-уудыг тест гэж ажиллуулах вэ?',
          options: ['`test_`-ээр эхэлсэн method', 'Бүх method', '`check_`-ээр эхэлсэн', '`@test` decorator-той'],
          a: 0,
          why: 'Нэрний дүрэм — `test_`.',
        },
        {
          t: 'codeorder',
          q: 'Unit test-ийг зөв дараалалд оруул',
          lines: ['import unittest', 'class TestMath(unittest.TestCase):', '    def test_add(self):', '        self.assertEqual(1 + 1, 2)', 'unittest.main(argv=["x"], exit=False)'],
          why: 'Import → TestCase класс → test_ method → assertion → ажиллуулах.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['assertRaises', 'Алдаа шидэгдэхийг шалгах'],
            ['requirements.txt', 'Хамаарлын жагсаалт'],
            ['__init__.py', 'Package-ийн тэмдэг'],
            ['.venv', 'Тусгаарлагдсан орчин'],
          ],
        },
        {
          t: 'tf',
          q: '`.venv` хавтсыг git репозиторид оруулах нь зөв.',
          a: false,
          why: 'Том, систем-хамааралтай; `requirements.txt`-ээс дахин үүсгэнэ.',
        },
        {
          t: 'terminal',
          q: 'Төслийн орчин',
          brief: 'Төслийн хавтаст байна. Виртуал орчин үүсгэж, Flask суулгаад, хамаарлыг файлд хадгал.',
          shell: 'bash',
          steps: [
            { task: '`.venv` нэртэй виртуал орчин үүсгэ.', accept: ['python -m venv .venv', 'python3 -m venv .venv'], output: '', hint: '`python -m venv .venv`' },
            { task: 'Flask суулга.', accept: ['pip install flask', 'pip3 install flask', 'python -m pip install flask'], output: 'Successfully installed flask', hint: '`pip install flask`' },
            { task: 'Хамаарлыг `requirements.txt`-д хадгал.', accept: ['pip freeze > requirements.txt', 'pip3 freeze > requirements.txt'], output: '', hint: '`pip freeze > requirements.txt`' },
          ],
          why: 'Хэн ч `pip install -r requirements.txt`-ээр ижил орчныг сэргээнэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l6',
      kind: 'code',
      icon: '⌨️',
      title: 'Python цехийн код',
      subtitle: 'PEP 8 шалгагч, mini unittest, dictionary ба мөчлөг',
      teach: {
        lead:
          'Одоо жинхэнэ **Python** бичнэ — код чинь браузер дотор ажиллах Python (Pyodide)-оор шалгагдана. ' +
          'PEP 8 нэрийг **regex**-ээр шалгах, `assertEqual`-ийг өөрөө бичих, жагсаалт шүүх, шатны дараалал тодорхойлох.',
        sections: [
          {
            h: 'Regular expression-ээр нэр шалгах',
            p: ['`re.fullmatch(загвар, мөр)` нь **мөр бүхэлдээ** загварт таарвал Match объект, эс бөгөөс `None` буцаана.'],
            code: {
              lang: 'python',
              src: 'import re\n\nprint(bool(re.fullmatch(r"[a-z][a-z0-9_]*", "comp_surface")))   # snake_case → True\nprint(bool(re.fullmatch(r"[A-Z][A-Za-z0-9]*", "LambCage")))      # CamelCase → True\nprint(bool(re.fullmatch(r"[A-Z][A-Z0-9_]*", "MAX_SIZE")))        # UPPER_CASE → True\nprint(bool(re.fullmatch(r"[a-z][a-z0-9_]*", "compSurface")))    # том үсэгтэй → False',
            },
          },
          {
            h: 'List comprehension ба модуль арифметик',
            code: {
              lang: 'python',
              src: 'names = ["test_square", "helper", "test_double"]\nprint([n for n in names if n.startswith("test")])\n\nphases = ["plan", "build", "ship"]\ni = phases.index("ship")\nprint(phases[(i + 1) % len(phases)])   # төгсгөлөөс эхэнд эргэнэ → plan',
            },
          },
        ],
        terms: [
          ['re.fullmatch', 'Мөр бүхэлдээ загварт таарч буйг шалгана.'],
          ['list comprehension', '`[x for x in xs if нөхцөл]` — шүүж/хувиргаж шинэ жагсаалт үүсгэх.'],
          ['%', 'Үлдэгдэл: `(i + 1) % n` нь жагсаалтын төгсгөлөөс эхэнд эргүүлдэг.'],
        ],
        recap: ['Нэрлэх дүрмийг **re.fullmatch**-ээр шалгана.', 'assertEqual = тэнцүү бол OK, үгүй бол **AssertionError**.', 'Эргэлдэх дараалал: **(i + 1) % len(xs)**.'],
      },
      exercises: [
        {
          t: 'code',
          lang: 'python',
          q: 'PEP 8 нэрийн ангилагч',
          brief:
            'Нэр авч PEP 8-ийн ангилал буцаах `pep8_kind(name)` функц бич: том үсгээр эхэлсэн, зөвхөн том үсэг/тоо/`_` → `"constant"`; ' +
            'том үсгээр эхэлсэн, `_`-гүй, жижиг үсэг агуулсан → `"class"`; жижиг үсгээр эхэлсэн, зөвхөн жижиг үсэг/тоо/`_` → `"function"`; бусад → `"invalid"`.',
          fn: 'pep8_kind',
          starter: 'import re\n\ndef pep8_kind(name):\n    pass\n',
          cases: [
            { args: ['MAX_FILE_UPLOAD_SIZE'], expect: 'constant' },
            { args: ['LambSquirrelCage'], expect: 'class' },
            { args: ['comp_surface_radiation'], expect: 'function' },
            { args: ['compSurface'], expect: 'invalid' },
            { args: ['lamb_Squirrel'], expect: 'invalid' },
          ],
          hint: 'Эхлээд constant-ийг (`[A-Z][A-Z0-9_]*`), дараа нь class-ийг (`[A-Z][A-Za-z0-9]*`), дараа нь function-ийг (`[a-z][a-z0-9_]*`) `re.fullmatch`-ээр шалга.',
          solution:
            'import re\n\ndef pep8_kind(name):\n    if re.fullmatch(r"[A-Z][A-Z0-9_]*", name):\n        return "constant"\n    if re.fullmatch(r"[A-Z][A-Za-z0-9]*", name):\n        return "class"\n    if re.fullmatch(r"[a-z][a-z0-9_]*", name):\n        return "function"\n    return "invalid"',
        },
        {
          t: 'code',
          lang: 'python',
          q: 'Mini assertEqual',
          brief:
            'unittest-ийн `assertEqual`-ийг дуурайх `assert_equal(actual, expected)` функц бич: тэнцүү бол `"OK"`, эс бөгөөс `"AssertionError: <actual> != <expected>"` мөр буцаа.',
          fn: 'assert_equal',
          starter: 'def assert_equal(actual, expected):\n    pass\n',
          cases: [
            { args: [4, 4], expect: 'OK' },
            { args: [8, 4], expect: 'AssertionError: 8 != 4' },
            { args: ['a', 'b'], expect: 'AssertionError: a != b' },
          ],
          hint: 'f-string: `f"AssertionError: {actual} != {expected}"`',
          solution: 'def assert_equal(actual, expected):\n    if actual == expected:\n        return "OK"\n    return f"AssertionError: {actual} != {expected}"',
        },
        {
          t: 'code',
          lang: 'python',
          q: 'Тест ажиллуулагч',
          brief: 'Тестийн нэрсийн жагсаалт авч unittest-ийн дүрмээр **ажиллах** тестүүдийн тоог (`"test"`-ээр эхэлсэн нэр) буцаах `count_runnable(names)` функц бич.',
          fn: 'count_runnable',
          starter: 'def count_runnable(names):\n    pass\n',
          cases: [
            { args: [['test_square', 'test_doubler']], expect: 2 },
            { args: [['test_square', 'helper', 'square_test']], expect: 1 },
            { args: [[]], expect: 0 },
          ],
          hint: '`len([n for n in names if n.startswith("test")])`',
          solution: 'def count_runnable(names):\n    return len([n for n in names if n.startswith("test")])',
        },
        {
          t: 'code',
          lang: 'python',
          q: 'Дараагийн шат',
          brief:
            'Апп хөгжүүлэлтийн шатын нэр авч **дараагийн** шатыг буцаах `next_phase(phase)` функц бич. Дараалал: `requirement gathering, analysis, design, code and test, user and system test, production, maintenance`. ' +
            'maintenance-ийн дараа `"requirement gathering"`. Танигдаагүй бол `"unknown"`.',
          fn: 'next_phase',
          starter: 'PHASES = ["requirement gathering", "analysis", "design", "code and test",\n          "user and system test", "production", "maintenance"]\n\ndef next_phase(phase):\n    pass\n',
          cases: [
            { args: ['analysis'], expect: 'design' },
            { args: ['code and test'], expect: 'user and system test' },
            { args: ['maintenance'], expect: 'requirement gathering' },
            { args: ['deploy'], expect: 'unknown' },
          ],
          hint: '`if phase not in PHASES: return "unknown"`, дараа нь `PHASES[(PHASES.index(phase) + 1) % len(PHASES)]`.',
          solution:
            'PHASES = ["requirement gathering", "analysis", "design", "code and test",\n          "user and system test", "production", "maintenance"]\n\ndef next_phase(phase):\n    if phase not in PHASES:\n        return "unknown"\n    return PHASES[(PHASES.index(phase) + 1) % len(PHASES)]',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25b1',
      kind: 'boss',
      icon: '👑',
      title: 'Python — Шалгалт',
      subtitle: 'Үндэс, өгөгдлийн бүтэц, функц, класс, тест',
      teach: {
        lead: 'Python хэсгийн бүх ойлголтыг шалгана.',
        sections: [
          {
            h: 'Дүгнэлт',
            list: [
              'Догол = блок; `//`, `%`, `**`; str immutable; input() → str.',
              'range stop ороогүй; enumerate, zip; comprehension.',
              'def, default (None урхи), *args/**kwargs, __main__, PEP 8.',
              'list/tuple/dict/set; .get; sorted(key=...); `in` set-д хурдан.',
              'class/__init__/self; dataclass; тодорхой except; with open.',
              'unittest (test_), venv, requirements.txt.',
            ],
          },
        ],
        terms: [],
        recap: ['Уншигдахуйц, тестлэгдсэн Python.'],
      },
      exercises: [
        { t: 'predict', q: 'Юу хэвлэх вэ?', code: 'print(10 // 4 + 10 % 4)', options: ['4', '2', '3', '4.5'], a: 0, why: '2 + 2.' },
        { t: 'predict', q: 'Юу хэвлэх вэ?', code: 'xs = [3, 1, 2]\nys = sorted(xs)\nprint(xs[0], ys[0])', options: ['3 1', '1 1', '3 3', '1 3'], a: 0, why: 'sorted нь шинэ жагсаалт.' },
        { t: 'choice', q: 'Түлхүүр байхгүй үед алдаагүй утга авах?', options: ['d.get(k, default)', 'd[k]', 'd.find(k)', 'd.key(k)'], a: 0, why: '.get.' },
        { t: 'choice', q: 'Давхардалгүй цуглуулга?', options: ['set', 'list', 'tuple', 'str'], a: 0, why: 'set.' },
        { t: 'tf', q: 'Жагсаалтыг функцийн анхны утга болгох нь аюулгүй.', a: false, why: 'Хуваалцагдана — None ашигла.' },
        { t: 'match', q: 'Холбо', pairs: [['with', 'Файлыг автоматаар хаах'], ['raise', 'Алдаа шидэх'], ['__init__.py', 'Package'], ['self', 'Тухайн объект']] },
        { t: 'blank', q: 'Python-д кодын блокийг ___ тодорхойлдог.', bank: ['догол мөр', 'буржгар хаалт', 'end түлхүүр үг', 'цэг таслал'], a: 'догол мөр', why: '4 зай.' },
        {
          t: 'speed',
          q: 'Python спид',
          seconds: 60,
          target: 8,
          questions: [
            q('Бүхэл хуваалт?', ['//', '/', '%', '**'], 0),
            q('Өөрчлөгдөхгүй цуглуулга?', ['tuple', 'list', 'dict', 'set'], 0),
            q('Функц зарлах?', ['def', 'function', 'func', 'fn'], 0),
            q('Класс нэр?', ['CapWords', 'snake_case', 'UPPER', 'camelCase'], 0),
            q('Алдаа барих?', ['try/except', 'catch', 'rescue', 'on error'], 0),
            q('Индекс + утга?', ['enumerate', 'zip', 'range', 'map'], 0),
            q('Тест method-ын угтвар?', ['test_', 'check_', 'spec_', 'it_'], 0),
            q('Хамаарал хадгалах?', ['pip freeze', 'pip save', 'pip list', 'pip lock'], 0),
            q('Хоосон утга?', ['None', 'null', 'nil', 'undefined'], 0),
            q('Файл автоматаар хаах?', ['with', 'using', 'finally', 'close'], 0),
          ],
          why: 'Python-ы суурь.',
        },
      ],
    },
  ],
}
