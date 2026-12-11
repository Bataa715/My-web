// Нэгж 3b — Тестлэлт гүнзгийрүүлэн

export default {
  id: 'u3b',
  town: 'Тестийн лаборатори',
  title: 'Тестлэлт гүнзгийрүүлэн',
  blurb: 'Тестийн төрөл ба түвшин, сайн test case бичих (хил хязгаар, эквивалент анги), mock, coverage, CI дээрх автомат тест.',
  hue: 175,
  icon: '🔬',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u3bl1',
      kind: 'lesson',
      icon: '📝',
      title: 'Test case зохиох',
      subtitle: 'Functional, non-functional, regression; хил хязгаар, эквивалент анги',
      teach: {
        lead: 'Бүх боломжит оролтыг шалгах боломжгүй — **ухаалгаар сонгосон** цөөн тохиолдол ихэнх алдааг барина.',
        sections: [
          {
            h: 'Тестийн төрөл',
            table: {
              head: ['Төрөл', 'Асуулт', 'Жишээ'],
              rows: [
                ['**Functional**', 'Юу хийх ёстойгоо хийж байна уу?', 'Буруу нууц үгээр нэвтрэхэд алдаа гарна'],
                ['**Non-functional**', 'Хэр сайн хийж байна вэ?', '1000 хэрэглэгч зэрэг орход 1 сек-ээс хурдан (performance), XSS-д тэсвэртэй (security)'],
                ['**Regression**', 'Шинэ өөрчлөлт хуучныг эвдсэн үү?', 'Төлбөрийн feature нэмсний дараа бүх хуучин тест дахин ажиллах'],
              ],
            },
          },
          {
            h: 'Test case-ийн бүтэц',
            table: {
              head: ['Талбар', 'Жишээ'],
              rows: [
                ['ID / нэр', 'TC-12: Насаар бүртгэл шалгах'],
                ['Урьдчилсан нөхцөл', 'Бүртгэлийн хуудас нээлттэй'],
                ['Алхам / оролт', 'Нас = 12 оруулаад «Бүртгүүлэх» дарах'],
                ['Хүлээгдэж буй үр дүн', '«13-аас дээш настай байх ёстой» алдаа'],
              ],
            },
          },
          {
            h: 'Эквивалент анги ба хил хязгаар',
            p: [
              '**Эквивалент анги (equivalence partitioning)**: ижил зан төлөвтэй оролтуудыг бүлэглэж, бүлэг бүрээс **нэг** төлөөлөгч шалгана. Нас 13–120 зөвшөөрөгдөнө гэвэл: < 13, 13–120, > 120, тоо биш.',
              '**Хил хязгаар (boundary value analysis)**: алдаа ихэвчлэн **хил дээр** гардаг (`<` vs `<=`). Хил бүрийн өмнө, дээр, дараа: 12, 13, 14 ба 119, 120, 121.',
            ],
            code: {
              lang: 'js',
              src: "const canRegister = (age) => Number.isInteger(age) && age >= 13 && age <= 120\nfor (const age of [12, 13, 14, 119, 120, 121, 30, -1, 13.5]) console.log(age, canRegister(age))",
            },
          },
        ],
        terms: [
          ['Functional test', 'Шаардлагын дагуу ажиллаж буйг шалгах.'],
          ['Non-functional test', 'Гүйцэтгэл, аюулгүй байдал, хэрэглэгдэх байдал.'],
          ['Regression test', 'Өөрчлөлт хуучин функцийг эвдээгүйг шалгах.'],
          ['Equivalence partitioning', 'Ижил зан төлөвтэй оролтыг бүлэглэх.'],
          ['Boundary value analysis', 'Хилийн утга ба түүний хөршүүдийг шалгах.'],
        ],
        recap: [
          'Functional (юу), non-functional (хэр сайн), regression (эвдээгүй юу).',
          'Test case: нөхцөл, алхам, хүлээгдэж буй үр дүн.',
          'Анги бүрээс нэг + хил бүрийн өмнө/дээр/дараа.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Тестийг төрөлтэй нь холбо',
          pairs: [
            ['Буруу нууц үгээр нэвтрэхэд алдаа гарах', 'Functional'],
            ['Хуудас 3G сүлжээнд 3 сек-ээс хурдан ачаалах', 'Non-functional'],
            ['Шинэ хямдралын код нэмсний дараа хуучин бүх тест', 'Regression'],
          ],
        },
        {
          t: 'multi',
          q: 'Зөвшөөрөгдөх тоо ширхэг 1–99. Хил хязгаарын шинжилгээгээр аль утгуудыг шалгах вэ?',
          options: ['0', '1', '2', '50', '98', '99', '100'],
          a: [0, 1, 2, 4, 5, 6],
          why: 'Хил бүрийн өмнө, дээр, дараа: 0,1,2 ба 98,99,100. 50 нь эквивалент ангийн төлөөлөгч.',
        },
        {
          t: 'choice',
          q: 'Хөнгөлөлт 10,000₮-өөс дээш захиалгад. Аль нь эквивалент ангийн зөв хуваалт вэ?',
          options: ['≤ 10,000 ба > 10,000 (мөн буруу оролт)', 'Тоо бүрийг тусад нь', 'Зөвхөн 10,000', 'Зөвхөн сөрөг тоо'],
          a: 0,
          why: 'Хоёр зан төлөв = хоёр анги (+ буруу оролтын анги).',
        },
        {
          t: 'tf',
          q: 'Regression тестийг зөвхөн нэг удаа, release-ийн өмнө хийхэд хангалттай.',
          a: false,
          why: 'Өөрчлөлт бүрийн дараа (CI-д автоматаар) ажиллах ёстой.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'const ok = (n) => n > 0 && n < 100;\nconsole.log([0, 1, 99, 100].map(ok).join(","));',
          options: ['false,true,true,false', 'true,true,true,true', 'false,true,false,false', 'false,false,true,false'],
          a: 0,
          why: '0 ба 100 хилээс гадна — хил дээрх утгууд яг ийм алдааг илрүүлэхэд зориулагдсан.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u3bl2',
      kind: 'lesson',
      icon: '🏗️',
      title: 'Тестийн түвшин ба автоматжуулалт',
      subtitle: 'Unit → integration → system → acceptance, mock, coverage, CI',
      teach: {
        lead: 'Тестийг **түвшин** бүрт хийж, **автоматжуулж**, push бүрт CI-д ажиллуулснаар алдаа production-д хүрэхээс өмнө баригдана.',
        sections: [
          {
            h: 'Дөрвөн түвшин',
            table: {
              head: ['Түвшин', 'Юуг', 'Хэн', 'Жишээ'],
              rows: [
                ['**Unit**', 'Нэг функц/класс тусдаа', 'Хөгжүүлэгч', '`calculateTax()`'],
                ['**Integration**', 'Модулиуд хоорондоо', 'Хөгжүүлэгч/QA', 'API → өгөгдлийн сан'],
                ['**System**', 'Бүх систем шаардлагын дагуу', 'QA', 'Бүтэн апп staging орчинд'],
                ['**Acceptance (UAT)**', 'Бизнесийн хэрэгцээг хангах уу', 'Захиалагч/хэрэглэгч', '«Нягтлан тайлангаа татаж чадна»'],
              ],
            },
          },
          {
            h: 'Mock ба stub',
            p: [
              'Unit тест **гадны** зүйлээс (сүлжээ, өгөгдлийн сан, цаг) хамаарахгүй байх ёстой — эс бөгөөс удаан, тогтворгүй болно. Хамаарлыг **хуурамч** хувилбараар солино:',
            ],
            code: {
              lang: 'js',
              src: "// Хамаарлыг параметрээр өгвөл (dependency injection) тестэд хуурамчаар солих хялбар\nasync function getUserName(id, fetchUser) {\n  const user = await fetchUser(id)\n  return user ? user.name : 'Тодорхойгүй'\n}\n\nconst fakeFetch = async (id) => (id === 1 ? { name: 'Бат' } : null)   // stub\nconsole.log(await getUserName(1, fakeFetch), await getUserName(2, fakeFetch))",
            },
            list: ['**Stub** — бэлэн хариу буцаана.', '**Mock** — мөн яаж дуудагдсаныг (хэдэн удаа, ямар аргументаар) шалгана.'],
          },
          {
            h: 'Coverage ба CI',
            list: [
              '**Code coverage** — тестийн явцад кодын хэдэн хувь ажилласан. 80% сайн дохио, гэхдээ **100% ч алдаагүй гэсэн үг биш** (assertion-гүй тест coverage өгнө).',
              '**CI** (GitHub Actions): push/PR бүрт lint → unit → integration тест; унавал merge хийхгүй.',
              'Тест **хурдан** ба **тогтвортой** байх ёстой — flaky тестийг шууд засах эсвэл тусгаарлах.',
            ],
          },
        ],
        terms: [
          ['Integration test', 'Хэд хэдэн модулийн хамтын ажиллагааг шалгах.'],
          ['UAT', 'User Acceptance Testing — захиалагчийн хүлээн авах тест.'],
          ['Mock / stub', 'Хамаарлыг орлох хуурамч объект.'],
          ['Dependency injection', 'Хамаарлыг гаднаас параметрээр өгөх.'],
          ['Code coverage', 'Тестээр ажилласан кодын хувь.'],
        ],
        recap: [
          'Unit → integration → system → acceptance.',
          'Unit тестэд гадны хамаарлыг mock/stub-аар соль.',
          'Coverage — дохио, баталгаа биш; CI-д тест заавал.',
        ],
      },
      exercises: [
        {
          t: 'order',
          q: 'Тестийн түвшинг жижгээс том руу эрэмбэл',
          items: ['Unit', 'Integration', 'System', 'Acceptance'],
          why: 'Нэг нэгж → хамтын ажиллагаа → бүх систем → бизнесийн хүлээн авалт.',
        },
        {
          t: 'choice',
          q: 'Захиалагч «тайлангаа сар бүр PDF-ээр татаж чадна» гэдгийг өөрөө шалгаж байна. Аль түвшин?',
          options: ['Acceptance', 'Unit', 'Integration', 'Regression'],
          a: 0,
          why: 'Бизнесийн хэрэгцээг эцсийн хэрэглэгч баталгаажуулж байна.',
        },
        {
          t: 'tf',
          q: '100% code coverage-тэй код алдаагүй гэдэг нь батлагдсан.',
          a: false,
          why: 'Кодыг ажиллуулсан ч үр дүнг шалгаагүй (assertion-гүй) байж болно; ирмэг тохиолдол дутуу байж болно.',
        },
        {
          t: 'choice',
          q: 'Unit тест жинхэнэ төлбөрийн API руу хүсэлт илгээдэг. Яагаад муу вэ?',
          options: ['Удаан, тогтворгүй, мөнгө/өгөгдөл өөрчилж болно — stub ашигла', 'Тест хэт хурдан болно', 'Coverage буурна', 'Муу биш'],
          a: 0,
          why: 'Unit тест тусгаарлагдсан, давтагдахуйц байх ёстой.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['Stub', 'Бэлэн хариу буцаадаг хуурамч хамаарал'],
            ['Mock', 'Дуудлагыг нь шалгадаг хуурамч хамаарал'],
            ['CI', 'Push бүрт тест автоматаар'],
            ['Flaky test', 'Санамсаргүй унадаг тест'],
          ],
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u3bc1',
      kind: 'code',
      icon: '⌨️',
      title: 'Тестийн код — жижиг тест хүрээ',
      subtitle: 'Test runner, хил хязгаарын утга, тайлан',
      teach: {
        lead: 'Jest, pytest дотор юу болдгийг ойлгохын тулд жижиг тест ажиллуулагчийг өөрөө бичье.',
        sections: [
          {
            h: 'Санаа',
            code: { lang: 'js', src: "function run(cases, fn) {\n  return cases.map(c => ({ input: c.input, ok: fn(c.input) === c.expect }))\n}\nconsole.log(run([{ input: 2, expect: 4 }, { input: 3, expect: 9 }], x => x * x))" },
          },
        ],
        terms: [['Test runner', 'Тестүүдийг ажиллуулж үр дүнг нэгтгэгч.']],
        recap: ['Кейс бүрийг ажиллуулж, тэнцүү эсэхийг шалгаж, нэгтгэ.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Тестийн тайлан',
          brief: '`runTests(fn, cases)` — кейс бүр `{ args, expect }`. `fn(...args)`-ийг ажиллуулж `{ passed, failed, failures }` буцаа; `failures` нь унасан кейсүүдийн **индексийн** массив. `fn` алдаа шидвэл тэр кейс унасан.',
          fn: 'testRunTests',
          starter:
            'function runTests(fn, cases) {\n  \n}\n\n// тест — өөрчлөх шаардлагагүй\nfunction testRunTests(which) {\n  const fns = { sq: x => x * x, boom: () => { throw new Error("x") } }\n  return runTests(fns[which], [{ args: [2], expect: 4 }, { args: [3], expect: 10 }, { args: [0], expect: 0 }])\n}\n',
          cases: [
            { args: ['sq'], expect: { passed: 2, failed: 1, failures: [1] } },
            { args: ['boom'], expect: { passed: 0, failed: 3, failures: [0, 1, 2] } },
          ],
          hint: 'try { ok = fn(...c.args) === c.expect } catch { ok = false } — тоолж, унасныг индексээр нь цуглуул.',
          solution:
            'function runTests(fn, cases) {\n  const failures = []\n  cases.forEach((c, i) => {\n    let ok = false\n    try {\n      ok = fn(...c.args) === c.expect\n    } catch {\n      ok = false\n    }\n    if (!ok) failures.push(i)\n  })\n  return { passed: cases.length - failures.length, failed: failures.length, failures }\n}\n\nfunction testRunTests(which) {\n  const fns = { sq: x => x * x, boom: () => { throw new Error("x") } }\n  return runTests(fns[which], [{ args: [2], expect: 4 }, { args: [3], expect: 10 }, { args: [0], expect: 0 }])\n}',
        },
        {
          t: 'code',
          q: 'Хил хязгаарын утгууд',
          brief: '`boundaryValues(min, max)` — `[min-1, min, min+1, max-1, max, max+1]`-ийг **давхардалгүй, өсөх** эрэмбээр буцаа.',
          fn: 'boundaryValues',
          starter: 'function boundaryValues(min, max) {\n  \n}\n',
          cases: [
            { args: [13, 120], expect: [12, 13, 14, 119, 120, 121] },
            { args: [1, 2], expect: [0, 1, 2, 3] },
            { args: [5, 5], expect: [4, 5, 6] },
          ],
          hint: '`[...new Set([...])].sort((a, b) => a - b)`',
          solution: 'function boundaryValues(min, max) {\n  return [...new Set([min - 1, min, min + 1, max - 1, max, max + 1])].sort((a, b) => a - b)\n}',
        },
        {
          t: 'code',
          q: 'Эквивалент анги',
          brief: '`ageClass(age)` — `"invalid"` (бүхэл тоо биш), `"child"` (< 13), `"allowed"` (13–120), `"too-old"` (> 120).',
          fn: 'ageClass',
          starter: 'function ageClass(age) {\n  \n}\n',
          cases: [
            { args: [12], expect: 'child' },
            { args: [13], expect: 'allowed' },
            { args: [120], expect: 'allowed' },
            { args: [121], expect: 'too-old' },
            { args: [13.5], expect: 'invalid' },
            { args: ['20'], expect: 'invalid' },
          ],
          hint: '`Number.isInteger(age)` эхэлж шалга.',
          solution: "function ageClass(age) {\n  if (!Number.isInteger(age)) return 'invalid'\n  if (age < 13) return 'child'\n  if (age <= 120) return 'allowed'\n  return 'too-old'\n}",
        },
      ],
    },
  ],
}
