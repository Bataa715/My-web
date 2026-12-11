// Шинэ төрлийн дасгалууд: bughunt · codeorder · livehtml · terminal · predict · speed
// lessonId → [exercise]. curriculum.js нь тэдгээрийг хичээлийн одоо байгаа дасгалуудын ДАРАА залгана
// (өмнөх дасгалын индекс — алдааны дэвтэр, SRS — өөрчлөгдөхгүй).
//
// Шалгалт: scratchpad/verify — predict-ийн хариуг жинхэнэ JS/Python-оор ажиллуулж, livehtml-ийн
// шийдлийг браузерт шалгаж, terminal-ийн accept-д шийдэл тохирч буйг баталгаажуулна.

const q = (text, options, a) => ({ q: text, options, a })

export const EXTRA_EXERCISES = {
  /* ───────────────────────────── HTML ───────────────────────────── */

  /* ───────────────────────────── CSS ───────────────────────────── */

  /* ───────────────────────────── JavaScript ───────────────────────────── */

  /* ───────────────────────────── Python ───────────────────────────── */

  /* ───────────────────────────── Flask ───────────────────────────── */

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
}
