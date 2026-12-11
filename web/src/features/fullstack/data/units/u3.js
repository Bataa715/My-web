// Нэгж 3 — Чанартай программ бүтээх

export default {
  id: 'u3',
  town: 'Чанарын даваа',
  title: 'Чанартай программ бүтээх',
  blurb: 'Уншигдахуйц код, code review, автомат тестийн үндэс (unit test, test pyramid, TDD), release ба баримтжуулалт.',
  hue: 30,
  icon: '⛰️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u3l1',
      kind: 'lesson',
      icon: '✨',
      title: 'Цэвэр код',
      subtitle: 'Нэрлэх, жижиг функц, DRY, KISS, тайлбар, code review',
      teach: {
        lead: 'Кодыг **бичихээс илүү олон удаа уншдаг**. Цэвэр код нь бусдад (болон 6 сарын дараах өөрт чинь) ойлгомжтой, өөрчлөхөд аюулгүй.',
        sections: [
          {
            h: 'Утгатай нэр',
            code: {
              lang: 'js',
              src: "// ❌\nfunction calc(a, b) { return a * b * 0.9 }\n\n// ✅\nconst LOYALTY_DISCOUNT = 0.1\nfunction discountedPrice(unitPrice, quantity) {\n  return unitPrice * quantity * (1 - LOYALTY_DISCOUNT)\n}\nconsole.log(discountedPrice(1000, 3))",
            },
            list: [
              'Нэр нь **зорилгыг** хэлнэ: `d` биш `daysSinceLogin`.',
              'Boolean-д `is/has/can`: `isActive`, `hasAccess`.',
              'Функц — үйл үг: `sendEmail`, `calculateTotal`.',
              '«Ид шидийн тоо»-г нэртэй тогтмол болго: `0.1` → `LOYALTY_DISCOUNT`.',
            ],
          },
          {
            h: 'Жижиг функц, нэг үүрэг',
            code: {
              lang: 'js',
              src: "// Нэг функц нэг л ажил хийнэ — тестлэх, дахин ашиглахад хялбар\nconst isValidEmail = (s) => /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(s)\nconst normalizeEmail = (s) => s.trim().toLowerCase()\n\nfunction registerEmail(raw) {\n  const email = normalizeEmail(raw)\n  if (!isValidEmail(email)) return { ok: false, error: 'Имэйл буруу' }\n  return { ok: true, email }\n}\nconsole.log(registerEmail('  Bat@Mail.MN '), registerEmail('bat@'))",
            },
            p: ['**Guard clause** — буруу нөхцөлийг эхэнд нь шалгаж буцаавал үүрлэсэн `if` багасна.'],
          },
          {
            h: 'Зарчмууд',
            table: {
              head: ['Зарчим', 'Утга', 'Анхаар'],
              rows: [
                ['**DRY**', "Don't Repeat Yourself — нэг мэдлэг нэг газарт", 'Хэт эрт ерөнхийлөх нь бас муу'],
                ['**KISS**', 'Keep It Simple — хамгийн энгийн ажилладаг шийдэл', '«Ухаалаг» код уншихад хэцүү'],
                ['**YAGNI**', "You Aren't Gonna Need It — хэрэгтэй болсон үед нь хий", 'Ирээдүйн таамгаар бүү бүтээ'],
              ],
            },
          },
          {
            h: 'Тайлбар ба code review',
            list: [
              'Тайлбар нь **яагаад**-ыг бичнэ (кодонд харагдахгүй шалтгаан), **юу**-г код өөрөө хэлнэ.',
              'Code review: зөв эсэх, ирмэг тохиолдол, аюулгүй байдал, уншигдахуйц байдал, тест. Хэв маягийн маргааныг formatter/linter-т даатга.',
              'Жижиг PR (≈200–400 мөр) — сайн review хийх боломжтой.',
            ],
          },
        ],
        terms: [
          ['Magic number', 'Утга нь тайлбаргүй шууд бичигдсэн тоо.'],
          ['Guard clause', 'Буруу нөхцөлийг эхэнд шалгаж эрт буцах.'],
          ['DRY / KISS / YAGNI', 'Давтахгүй / энгийн / хэрэгтэй үед нь.'],
          ['Code review', 'Кодыг merge хийхээс өмнө өөр хүн шалгах.'],
        ],
        recap: [
          'Утгатай нэр; magic number-ийг тогтмол болго.',
          'Жижиг, нэг үүрэгтэй функц; guard clause.',
          'DRY, KISS, YAGNI.',
          'Тайлбар — яагаад; жижиг PR, review.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: 'Аль нэр хамгийн сайн бэ? (хэрэглэгч сүүлд нэвтэрснээс хойш өнгөрсөн хоног)',
          options: ['daysSinceLastLogin', 'd', 'data2', 'userLoginDaysInformationNumber'],
          a: 0,
          why: 'Тодорхой, богино, зорилгыг хэлдэг.',
        },
        {
          t: 'bughunt',
          q: 'Цэвэр кодын дүрэм зөрчсөн мөрийг ол',
          lines: ['function shippingCost(weightKg) {', '  if (weightKg <= 0) return 0;', '  return weightKg * 2500 + 3000;', '}'],
          bug: 2,
          why: '2500, 3000 — magic number. `PRICE_PER_KG`, `BASE_FEE` гэх мэт нэртэй тогтмол болго.',
        },
        {
          t: 'match',
          q: 'Зарчмыг тайлбартай нь холбо',
          pairs: [
            ['DRY', 'Нэг мэдлэгийг нэг газарт'],
            ['KISS', 'Хамгийн энгийн шийдэл'],
            ['YAGNI', 'Хэрэгтэй болсон үед нь бүтээх'],
            ['Guard clause', 'Буруу нөхцөлд эрт буцах'],
          ],
        },
        {
          t: 'choice',
          q: 'Аль тайлбар хамгийн үнэ цэнтэй вэ?',
          options: ['`i++ // i-г нэмэгдүүлнэ`', '`// Банк 1000-аас бага гүйлгээг хураамжгүй болгосон тул`', '`// функц`', '`// TODO`'],
          a: 1,
          why: 'Кодоос харагдахгүй **шалтгааныг** тайлбарлаж байна.',
        },
        {
          t: 'tf',
          q: 'Code review дээр таслал, зайны маргааныг гараар шийдэх нь багийн цагийг зөв ашиглаж байгаа хэрэг.',
          a: false,
          why: 'Formatter (Prettier, Black) автоматаар шийднэ — review логик, аюулгүй байдалд төвлөрнө.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u3l2',
      kind: 'lesson',
      icon: '🧪',
      title: 'Автомат тестийн үндэс',
      subtitle: 'Яагаад тест, unit test бичих, test pyramid, TDD',
      teach: {
        lead: 'Тест бол кодын тухай **гүйцэтгэгдэх баримт**: «энэ функц ийм оролтод ийм үр дүн өгнө». Тест байвал өөрчлөлт хийхээс айхгүй.',
        sections: [
          {
            h: 'Анхны unit test',
            code: {
              lang: 'js',
              src: "function slugify(title) {\n  return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')\n}\n\n// Хамгийн энгийн тестийн хэрэгсэл\nfunction expectEqual(actual, expected, name) {\n  console.log(actual === expected ? '✅' : '❌', name, actual === expected ? '' : `(got ${actual}, want ${expected})`)\n}\n\nexpectEqual(slugify('Hello World'), 'hello-world', 'энгийн')\nexpectEqual(slugify('  CSS & HTML! '), 'css-html', 'тэмдэгт ба зай')\nexpectEqual(slugify(''), '', 'хоосон')",
            },
            p: [
              'Бодит төсөлд Jest/Vitest (JS), pytest/unittest (Python) ашиглана: `expect(slugify("Hello World")).toBe("hello-world")`.',
              'Тест бүр **AAA**: **Arrange** (бэлдэх) → **Act** (дуудах) → **Assert** (шалгах).',
            ],
          },
          {
            h: 'Test pyramid',
            table: {
              head: ['Түвшин', 'Тоо', 'Хурд', 'Юуг шалгах'],
              rows: [
                ['**Unit**', 'Маш олон', 'Миллисекунд', 'Нэг функц/класс'],
                ['**Integration**', 'Дунд зэрэг', 'Секунд', 'Модулиуд хамтдаа (API + өгөгдлийн сан)'],
                ['**End-to-end**', 'Цөөн', 'Минут', 'Хэрэглэгчийн бүтэн урсгал браузерт'],
              ],
            },
            note: 'Пирамидын суурь өргөн байх ёстой: unit тест хурдан, тогтвортой. Зөвхөн E2E-д найдвал удаан, «санамсаргүй унадаг» (flaky) тестүүд олширно.',
          },
          {
            h: 'TDD — тестээ эхэлж бич',
            numbered: [
              '🔴 **Red** — хүссэн зан төлөвт тест бич; одоохондоо унана.',
              '🟢 **Green** — тестийг давах хамгийн энгийн код бич.',
              '🔵 **Refactor** — тест ногоон хэвээр кодоо цэгцэл.',
            ],
            p: ['TDD нь зохиомжийг сайжруулдаг: тестлэхэд хялбар код = жижиг, хамаарал багатай код.'],
          },
        ],
        terms: [
          ['Unit test', 'Нэг жижиг нэгжийг тусад нь шалгах тест.'],
          ['Assertion', 'Хүлээгдэж буй үр дүнг шалгах мэдэгдэл.'],
          ['Test pyramid', 'Unit олон, integration дунд, E2E цөөн.'],
          ['TDD', 'Test-Driven Development: Red → Green → Refactor.'],
          ['Flaky test', 'Кодыг өөрчлөхгүй ч заримдаа унадаг тест.'],
        ],
        recap: [
          'Тест = гүйцэтгэгдэх баримт; өөрчлөлтөд итгэл өгнө.',
          'AAA бүтэц.',
          'Пирамид: unit ≫ integration > E2E.',
          'TDD: Red → Green → Refactor.',
        ],
      },
      exercises: [
        {
          t: 'order',
          q: 'TDD-ийн мөчлөгийг эрэмбэл',
          items: ['Унах тест бичих (Red)', 'Тестийг давах хамгийн энгийн код (Green)', 'Кодыг цэгцлэх (Refactor)'],
          why: 'Refactor үед тест ногоон хэвээр байх ёстой.',
        },
        {
          t: 'choice',
          q: 'Test pyramid-ийн дагуу хамгийн ОЛОН байх ёстой тест?',
          options: ['Unit', 'End-to-end', 'Гар тест', 'UI screenshot'],
          a: 0,
          why: 'Хурдан, тогтвортой, алдааны байршлыг нарийн заадаг.',
        },
        {
          t: 'codeorder',
          q: 'AAA бүтэцтэй тестийг эрэмбэл',
          lines: ["const cart = [{ price: 100, qty: 2 }];", 'const total = cartTotal(cart);', 'expect(total).toBe(200);'],
          why: 'Arrange → Act → Assert.',
        },
        {
          t: 'tf',
          q: 'Тест ногоон болсон бол кодонд алдаа огт байхгүй гэсэн үг.',
          a: false,
          why: 'Тест зөвхөн шалгасан тохиолдлыг баталгаажуулна. Тестлээгүй ирмэг тохиолдолд алдаа байж болно.',
        },
        {
          t: 'match',
          q: 'Тестийг түвшинтэй нь холбо',
          pairs: [
            ['`slugify("A B") === "a-b"`', 'Unit'],
            ['POST /orders → өгөгдлийн санд мөр нэмэгдсэн эсэх', 'Integration'],
            ['Браузерт нэвтэрч, сагсанд нэмж, төлөх', 'End-to-end'],
          ],
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u3l3',
      kind: 'lesson',
      icon: '📦',
      title: 'Release ба баримтжуулалт',
      subtitle: 'Alpha, beta, GA; changelog, README, API баримт',
      teach: {
        lead: 'Программыг хэрэглэгчдэд **үе шаттай** гаргаж, юу өөрчлөгдсөнийг **ойлгомжтой бичих** нь итгэлцлийн үндэс.',
        sections: [
          {
            h: 'Release-ийн шатууд',
            table: {
              head: ['Шат', 'Хэнд', 'Зорилго'],
              rows: [
                ['**Alpha**', 'Дотоод баг', 'Үндсэн функц ажиллаж байна уу; том өөрчлөлт хийгдэж болно'],
                ['**Beta**', 'Хязгаарлагдмал гадны хэрэглэгчид', 'Бодит хэрэглээний санал, алдаа'],
                ['**Release candidate (RC)**', 'Олон хэрэглэгч', 'Ноцтой алдаа олдохгүй бол энэ нь GA болно'],
                ['**GA (General Availability)**', 'Бүх хүн', 'Тогтвортой, дэмжлэгтэй хувилбар'],
              ],
            },
          },
          {
            h: 'Changelog',
            code: {
              lang: 'text',
              run: false,
              src: `## [2.3.0] — 2026-11-28
### Added
- Захиалгыг PDF-ээр татах
### Fixed
- Хоосон сагстай үед төлбөрийн хуудас унадаг байсан
### Changed
- Нууц үгийн доод урт 8 → 10 тэмдэгт`,
            },
            p: ['Хэрэглэгчдэд хамаатай өөрчлөлтийг **төрлөөр** (Added, Changed, Fixed, Removed, Security) бичнэ. Commit-уудын жагсаалт changelog биш.'],
          },
          {
            h: 'Баримтын төрлүүд',
            table: {
              head: ['Баримт', 'Уншигч', 'Агуулга'],
              rows: [
                ['**README**', 'Шинэ хөгжүүлэгч', 'Юу хийдэг, хэрхэн суулгаж ажиллуулах, тест'],
                ['**API баримт** (OpenAPI)', 'API хэрэглэгч', 'Endpoint, параметр, жишээ хариу, алдааны код'],
                ['**Архитектур / ADR**', 'Баг', 'Шийдвэр ба шалтгаан'],
                ['**Хэрэглэгчийн гарын авлага**', 'Эцсийн хэрэглэгч', 'Алхам алхмаар, зурагтай'],
              ],
            },
            note: 'Баримт кодтой **хамт** (нэг репо, нэг PR-ээр) шинэчлэгдэх үед л амьд үлддэг.',
          },
        ],
        terms: [
          ['Alpha / Beta / GA', 'Дотоод туршилт / хязгаарлагдмал гадны туршилт / бүх нийтэд.'],
          ['Changelog', 'Хувилбар бүрийн хэрэглэгчдэд хамаатай өөрчлөлтийн жагсаалт.'],
          ['README', 'Төслийн эхлэлийн баримт.'],
          ['OpenAPI', 'REST API-г тодорхойлох стандарт формат.'],
          ['ADR', 'Architecture Decision Record — шийдвэрийн бүртгэл.'],
        ],
        recap: [
          'Alpha (дотоод) → Beta (хязгаарлагдмал) → RC → GA.',
          'Changelog: Added / Changed / Fixed / Removed / Security.',
          'README, API баримт, ADR, гарын авлага — уншигч бүрт.',
        ],
      },
      exercises: [
        {
          t: 'order',
          q: 'Release-ийн шатуудыг эрэмбэл',
          items: ['Alpha', 'Beta', 'Release candidate', 'GA'],
          why: 'Дотоод → хязгаарлагдмал → бараг эцсийн → бүх нийт.',
        },
        {
          t: 'choice',
          q: 'Шинэ хөгжүүлэгч төслийг өөрийн компьютер дээр ажиллуулахын тулд юуг эхлээд уншдаг вэ?',
          options: ['README', 'Changelog', 'Хэрэглэгчийн гарын авлага', 'Git log'],
          a: 0,
          why: 'Суулгах, ажиллуулах, тест хийх заавар.',
        },
        {
          t: 'match',
          q: 'Changelog-ийн мөрийг ангилалтай нь холбо',
          pairs: [
            ['Шинэ: CSV экспорт', 'Added'],
            ['Хоосон сагсны алдааг засав', 'Fixed'],
            ['XSS эмзэг байдлыг хаав', 'Security'],
            ['Хуучин v1 API-г устгав', 'Removed'],
          ],
        },
        {
          t: 'tf',
          q: 'Beta хувилбарын гол зорилго нь бодит хэрэглэгчдээс санал, алдааны мэдээлэл цуглуулах.',
          a: true,
          why: 'Дотоод тестээр олдохгүй хэрэглээний нөхцөлүүд илэрнэ.',
        },
        {
          t: 'choice',
          q: 'Баримтыг шинэчлэгдсэн хэвээр байлгах хамгийн сайн арга?',
          options: ['Кодын өөрчлөлттэй нэг PR-д баримтыг шинэчлэх', 'Жилд нэг удаа бичих', 'Тусдаа хүн хариуцах', 'Баримт бичихгүй'],
          a: 0,
          why: '«Docs as code» — review-ийн нэг хэсэг.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u3c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Чанарын код — ирмэг тохиолдол',
      subtitle: 'Guard clause, оролт шалгах, найдвартай функц',
      teach: {
        lead: 'Чанартай функц **бүх** оролтод тодорхой зан төлөвтэй: хоосон, тэг, сөрөг, буруу төрөл.',
        sections: [
          {
            h: 'Ирмэг тохиолдлыг эхэнд нь',
            code: { lang: 'js', src: "function average(nums) {\n  if (!Array.isArray(nums) || nums.length === 0) return null   // guard\n  return nums.reduce((a, b) => a + b, 0) / nums.length\n}\nconsole.log(average([2, 4]), average([]), average(null))" },
          },
        ],
        terms: [['Edge case', 'Хоосон, тэг, хязгаар, буруу төрөл зэрэг онцгой оролт.']],
        recap: ['Guard clause → гол логик.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Нууц үгийн хүч',
          brief: '`passwordStrength(pw)` — оноо: урт ≥ 8 (+1), том үсэг (+1), жижиг үсэг (+1), тоо (+1), тусгай тэмдэгт (`[^A-Za-z0-9]`) (+1). 0–2 → `"сул"`, 3–4 → `"дунд"`, 5 → `"хүчтэй"`.',
          fn: 'passwordStrength',
          starter: 'function passwordStrength(pw) {\n  \n}\n',
          cases: [
            { args: ['abc'], expect: 'сул' },
            { args: ['abcdefG1'], expect: 'дунд' },
            { args: ['Abcdef1!'], expect: 'хүчтэй' },
            { args: [''], expect: 'сул' },
          ],
          hint: 'Шалгуур бүрийг boolean массив болгоод `filter(Boolean).length`.',
          solution:
            "function passwordStrength(pw) {\n  const score = [pw.length >= 8, /[A-Z]/.test(pw), /[a-z]/.test(pw), /[0-9]/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length\n  if (score <= 2) return 'сул'\n  if (score <= 4) return 'дунд'\n  return 'хүчтэй'\n}",
        },
        {
          t: 'code',
          q: 'Аюулгүй хуваалт',
          brief: '`safeDivide(a, b)` — хоёулаа тоо биш эсвэл `b === 0` бол `null`, эс бөгөөс `a / b`-г **2 оронтой** тоймлоод буцаа.',
          fn: 'safeDivide',
          starter: 'function safeDivide(a, b) {\n  \n}\n',
          cases: [
            { args: [10, 4], expect: 2.5 },
            { args: [1, 3], expect: 0.33 },
            { args: [5, 0], expect: null },
            { args: ['5', 1], expect: null },
          ],
          hint: '`typeof a !== "number"` шалгаад `Math.round(a / b * 100) / 100`.',
          solution: "function safeDivide(a, b) {\n  if (typeof a !== 'number' || typeof b !== 'number' || b === 0) return null\n  return Math.round((a / b) * 100) / 100\n}",
        },
        {
          t: 'code',
          q: 'Утгыг мужид барих',
          brief: '`clamp(value, min, max)` — утгыг [min, max] хооронд барь. `min > max` бол тэдгээрийг солиод ажилла.',
          fn: 'clamp',
          starter: 'function clamp(value, min, max) {\n  \n}\n',
          cases: [
            { args: [5, 0, 10], expect: 5 },
            { args: [-3, 0, 10], expect: 0 },
            { args: [99, 0, 10], expect: 10 },
            { args: [5, 10, 0], expect: 5 },
          ],
          hint: '`if (min > max) [min, max] = [max, min]`; `Math.min(max, Math.max(min, value))`.',
          solution: 'function clamp(value, min, max) {\n  if (min > max) [min, max] = [max, min]\n  return Math.min(max, Math.max(min, value))\n}',
        },
      ],
    },
  ],
}
