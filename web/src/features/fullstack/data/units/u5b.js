// Нэгж 5b — Баримтжуулалт ба багийн үүргүүд

export default {
  id: 'u5b',
  town: 'Баримтын архив',
  title: 'Баримтжуулалт ба багийн үүргүүд',
  blurb: 'Хэрэгтэй баримтын төрлүүд, сайн README ба ADR бичих, программ хангамжийн багийн үүргүүд ба хариуцлага.',
  hue: 45,
  icon: '🗄️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u5bl1',
      kind: 'lesson',
      icon: '📚',
      title: 'Хэрэгтэй баримт бичих',
      subtitle: 'Product vs process баримт, README, ADR, runbook, docs-as-code',
      teach: {
        lead: 'Сайн баримт нь **асуултад** хариулдаг: «Яаж ажиллуулах вэ?», «Яагаад ингэсэн бэ?», «Унавал юу хийх вэ?». Баримт олон байх нь биш — **олдохуйц, шинэ** байх нь чухал.',
        sections: [
          {
            h: 'Хоёр ангилал',
            table: {
              head: ['', 'Product documentation', 'Process documentation'],
              rows: [
                ['Юуны тухай', 'Бүтээгдэхүүн хэрхэн ажилладаг/ашиглах', 'Ажил хэрхэн хийгддэг'],
                ['Жишээ', 'README, API баримт, гарын авлага, архитектур', 'Төлөвлөгөө, coding standard, SOP, release процесс'],
              ],
            },
          },
          {
            h: 'README-ийн загвар',
            code: {
              lang: 'text',
              run: false,
              src: `# Захиалгын сервис
Ресторанд ирсэн онлайн захиалгыг хүлээн авч гал тогоо руу дамжуулна.

## Ажиллуулах
cp .env.example .env
npm install && npm run dev        # http://localhost:3000

## Тест
npm test

## Бүтэц
src/api      — REST endpoint
src/domain   — бизнесийн логик

## Байршуулах
main branch-д merge хийхэд CI автоматаар staging руу.`,
            },
          },
          {
            h: 'ADR ба runbook',
            list: [
              '**ADR (Architecture Decision Record)** — нэг шийдвэр, нэг жижиг файл: *Нөхцөл* → *Шийдвэр* → *Үр дагавар*. «Яагаад PostgreSQL сонгосон бэ?» гэдэгт 3 жилийн дараа хариулна.',
              '**Runbook / SOP** — алдаа гарахад алхам алхмаар хийх заавар: «Төлбөрийн сервис 5xx өгвөл: 1) dashboard шалга 2) … ».',
              '**Docs as code** — баримтыг репод Markdown-аар, кодтой нэг PR-д шинэчилж review хийнэ.',
            ],
            note: 'Хуучирсан баримт баримтгүйгээс муу — буруу зам заадаг. Кодыг өөрчлөх PR бүрт «баримт шинэчлэх шаардлагатай юу?» гэж асуу.',
          },
        ],
        terms: [
          ['Product documentation', 'Бүтээгдэхүүний тухай баримт.'],
          ['Process documentation', 'Ажлын үйл явцын тухай баримт.'],
          ['ADR', 'Архитектурын шийдвэрийн бүртгэл.'],
          ['Runbook / SOP', 'Үйлдлийн алхам алхмын заавар.'],
          ['Docs as code', 'Баримтыг кодтой адил репод хувилбарлах.'],
        ],
        recap: ['Product (юу/яаж ашиглах) ба process (ажил хэрхэн хийгдэх).', 'README: юу, ажиллуулах, тест, бүтэц.', 'ADR — яагаад; runbook — унахад юу хийх.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Баримтыг ангилалтай нь холбо',
          pairs: [
            ['API endpoint-ийн тайлбар', 'Product documentation'],
            ['Code review хийх журам', 'Process documentation'],
            ['«Яагаад Redis сонгосон бэ»', 'ADR'],
            ['«Сервер унавал хийх 5 алхам»', 'Runbook'],
          ],
        },
        {
          t: 'multi',
          q: 'Сайн README-д юу байх ёстой вэ?',
          options: ['Төсөл юу хийдэг', 'Хэрхэн ажиллуулах', 'Тест хэрхэн ажиллуулах', 'Нууц түлхүүрүүдийн жинхэнэ утга'],
          a: [0, 1, 2],
          why: 'Нууц утгыг хэзээ ч репод бүү бич — `.env.example`-д зөвхөн нэр.',
        },
        {
          t: 'order',
          q: 'ADR-ийн хэсгүүдийг эрэмбэл',
          items: ['Нөхцөл (ямар асуудал, хязгаарлалт)', 'Шийдвэр (юу сонгосон)', 'Үр дагавар (давуу, сул, эрсдэл)'],
          why: 'Асуудал → шийдвэр → үр дагавар.',
        },
        {
          t: 'tf',
          q: 'Хуучирсан баримт байхгүйгээс дээр.',
          a: false,
          why: 'Буруу мэдээлэл итгэлийг алдагдуулж буруу шийдвэрт хүргэнэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u5bl2',
      kind: 'lesson',
      icon: '👥',
      title: 'Багийн үүргүүд',
      subtitle: 'PM, PO, Scrum master, архитектор, UX, хөгжүүлэгч, QA, DevOps/SRE',
      teach: {
        lead: 'Программ хангамжийг **баг** бүтээдэг. Үүрэг бүр тодорхой асуултад хариулна; жижиг багт нэг хүн хэд хэдэн үүрэг өмсөнө.',
        sections: [
          {
            h: 'Үүрэг ба асуулт',
            table: {
              head: ['Үүрэг', 'Гол асуулт', 'Гаралт'],
              rows: [
                ['**Product manager / owner**', 'Юу хийх, яагаад, ямар дарааллаар?', 'Backlog, roadmap'],
                ['**Project manager**', 'Хугацаа, нөөц, эрсдэл?', 'Төлөвлөгөө, тайлан'],
                ['**Scrum master**', 'Баг үр дүнтэй ажиллаж чадаж байна уу?', 'Саадгүй үйл явц'],
                ['**Архитектор / tech lead**', 'Систем хэрхэн бүтэх вэ?', 'Архитектур, техникийн шийдвэр'],
                ['**UX/UI дизайнер**', 'Хэрэглэгч хэрхэн ашиглах вэ?', 'Wireframe, mockup, судалгаа'],
                ['**Хөгжүүлэгч**', 'Хэрхэн хэрэгжүүлэх вэ?', 'Код, тест'],
                ['**QA инженер**', 'Шаардлагыг хангаж байна уу?', 'Тестийн төлөвлөгөө, автомат тест'],
                ['**DevOps / SRE**', 'Найдвартай ажиллаж, хүргэгдэж байна уу?', 'CI/CD, monitoring, дэд бүтэц'],
                ['**Technical writer**', 'Хэрэглэгч ойлгох уу?', 'Баримт, гарын авлага'],
              ],
            },
          },
          {
            h: 'RACI',
            p: [
              'Ажил бүрт хэн **R**esponsible (хийх), **A**ccountable (эцсийн хариуцлага — **нэг** хүн), **C**onsulted (зөвлөх), **I**nformed (мэдээлэх) гэдгийг тодорхойлох хүснэгт. «Хэн шийдэх вэ?» гэх маргааныг багасгана.',
            ],
          },
        ],
        terms: [
          ['Product owner', 'Бүтээгдэхүүний үнэ цэнэ, backlog-ийн хариуцагч.'],
          ['SRE', 'Site Reliability Engineer — найдвартай ажиллагааны инженер.'],
          ['Tech lead', 'Багийн техникийн чиглэл, шийдвэрийг удирдагч.'],
          ['RACI', 'Responsible, Accountable, Consulted, Informed матриц.'],
        ],
        recap: ['Үүрэг бүр өөр асуултад хариулна.', 'Accountable — ганц хүн.', 'Жижиг багт олон үүрэг нэг хүнд.'],
      },
      exercises: [
        {
          t: 'match',
          q: 'Ажлыг үүрэгтэй нь холбо',
          pairs: [
            ['Backlog-ийг эрэмбэлэх', 'Product owner'],
            ['Production-ийн ажиллагааг monitoring хийх', 'SRE / DevOps'],
            ['Хэрэглэгчийн судалгаа, mockup', 'UX дизайнер'],
            ['Тестийн төлөвлөгөө ба автомат тест', 'QA инженер'],
          ],
        },
        {
          t: 'choice',
          q: 'RACI-д нэг ажилд хэдэн Accountable байх ёстой вэ?',
          options: ['Яг нэг', 'Дор хаяж хоёр', 'Бүх баг', 'Хэрэггүй'],
          a: 0,
          why: 'Олон хүн «хариуцвал» хэн ч хариуцахгүй болдог.',
        },
        {
          t: 'tf',
          q: 'Scrum master багийн гишүүдэд даалгавар хуваарилж, ажлыг нь үнэлдэг дарга юм.',
          a: false,
          why: 'Үйл явцыг дэмжигч, саад арилгагч.',
        },
        {
          t: 'choice',
          q: '«Систем 10 дахин олон хэрэглэгчийг хэрхэн тэсэх вэ?» гэдгийг хэн голчлон хариуцах вэ?',
          options: ['Архитектор / tech lead', 'Technical writer', 'UX дизайнер', 'Product owner'],
          a: 0,
          why: 'Архитектурын (scalability) шийдвэр.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u5bc1',
      kind: 'code',
      icon: '⌨️',
      title: 'Баримтын код',
      subtitle: 'Markdown гарчиг, агуулгын хүснэгт, RACI шалгах',
      teach: {
        lead: 'Баримтын хэрэгслүүд (static site generator, wiki) ард нь мөр боловсруулалт хийдэг.',
        sections: [
          {
            h: 'Мөр мөрөөр',
            code: { lang: 'js', src: "const md = '# Гарчиг\\n## Суулгах\\nтекст\\n## Тест'\nconst heads = md.split('\\n').filter(l => l.startsWith('#'))\nconsole.log(heads)" },
          },
        ],
        terms: [['TOC', 'Table of contents — агуулгын хүснэгт.']],
        recap: ['split("\\n") → filter → map.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Агуулгын хүснэгт',
          brief: '`toc(markdown)` — `##`-ээр эхэлсэн мөрүүдийн гарчгийг (`## ` хассан) массив болгон буцаа. `#` (h1) ба `###`-ийг оруулахгүй.',
          fn: 'toc',
          starter: 'function toc(markdown) {\n  \n}\n',
          cases: [
            { args: ['# Төсөл\n## Суулгах\nтекст\n### Дэд\n## Тест'], expect: ['Суулгах', 'Тест'] },
            { args: ['текст'], expect: [] },
          ],
          hint: '`/^## (.+)$/` — `###`-тэй таарахгүй.',
          solution: "function toc(markdown) {\n  return markdown.split('\\n').map(l => l.match(/^## (.+)$/)).filter(Boolean).map(m => m[1].trim())\n}",
        },
        {
          t: 'code',
          q: 'RACI шалгах',
          brief: '`checkRaci(matrix)` — `{ task: { person: "R"|"A"|"C"|"I" } }`. Яг **нэг** `A`-гүй task-уудын нэрийг буцаа.',
          fn: 'checkRaci',
          starter: 'function checkRaci(matrix) {\n  \n}\n',
          cases: [
            { args: [{ deploy: { bat: 'R', sara: 'A' }, design: { bat: 'A', sara: 'A' }, docs: { bat: 'R' } }], expect: ['design', 'docs'] },
            { args: [{}], expect: [] },
          ],
          hint: '`Object.entries(matrix).filter(([, roles]) => Object.values(roles).filter(r => r === "A").length !== 1)`',
          solution: "function checkRaci(matrix) {\n  return Object.entries(matrix)\n    .filter(([, roles]) => Object.values(roles).filter(r => r === 'A').length !== 1)\n    .map(([task]) => task)\n}",
        },
      ],
    },
  ],
}
