// Нэгж 9 — Хөгжүүлэлтийн хэрэгслүүд
// diagramMap: u9l1 → git-flow, u9l2 → pipeline. extraExercises: u9l1 (git), u9l2 (npm).

export default {
  id: 'u9',
  town: 'Хэрэгслийн зах',
  title: 'Git, багц менежер, build ба debugging',
  blurb: 'Git-ийн дотоод загвар, branch ба merge/rebase, зөрчил шийдэх; npm/pip, scripts, build pipeline; IDE, терминал ба debugging.',
  hue: 160,
  icon: '🧰',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u9l1',
      kind: 'lesson',
      icon: '🌿',
      title: 'Git',
      subtitle: 'Working tree → staging → commit, branch, merge, rebase, зөрчил, remote',
      teach: {
        lead: '**Git** нь кодын түүхийг **snapshot** (commit)-уудын гинжээр хадгалдаг. Гурван бүс, branch гэж юу болох, merge хэрхэн ажилладгийг ойлговол Git-ийн 90%-ийг мэднэ.',
        sections: [
          {
            h: 'Гурван бүс',
            table: {
              head: ['Бүс', 'Юу', 'Командаар'],
              rows: [
                ['**Working tree**', 'Таны засаж буй файлууд', '`git status`, `git diff`'],
                ['**Staging (index)**', 'Дараагийн commit-д орох өөрчлөлт', '`git add file`, `git diff --staged`'],
                ['**Repository**', 'Commit-уудын түүх', '`git commit -m "…"`, `git log --oneline`'],
              ],
            },
            p: ['Commit бүр **хэш** (`3f2a1c9`), зохиогч, мессеж, **эцэг commit**-ийн заалттай. **Branch** бол зүгээр л нэг commit руу заасан **хөдөлгөөнт нэр**; `HEAD` — одоо байгаа branch.'],
          },
          {
            h: 'Өдөр тутмын урсгал',
            code: {
              lang: 'bash',
              run: false,
              src: `git switch main && git pull           # шинэ код авах
git switch -c feat/search             # шинэ branch
# ... засна ...
git add src/search.js
git commit -m "Add search by title"
git push -u origin feat/search        # remote руу → Pull request нээх`,
            },
          },
          {
            h: 'Merge, rebase, зөрчил',
            list: [
              '**Merge** — хоёр түүхийг нэгтгэж **merge commit** үүсгэнэ. Түүх үнэн зөв, гэхдээ салаалсан.',
              '**Rebase** — таны commit-уудыг шинэ суурин дээр **дахин бичнэ** — шулуун түүх. ⚠️ Бусадтай хуваалцсан branch-ийг rebase хийж force push бүү хий.',
              '**Зөрчил (conflict)** — хоёр branch нэг мөрийг өөр өөрөөр өөрчилсөн. Git `<<<<<<<`, `=======`, `>>>>>>>` тэмдэг тавина → гараар зөв хувилбарыг үлдээж → `git add` → `git commit` (эсвэл `git rebase --continue`).',
            ],
            code: {
              lang: 'text',
              run: false,
              src: `<<<<<<< HEAD
const limit = 20
=======
const limit = 50
>>>>>>> feat/pagination`,
            },
          },
          {
            h: 'Буцаах',
            table: {
              head: ['Хэрэгцээ', 'Команд'],
              rows: [
                ['Файлын засаагүй өөрчлөлтийг хаях', '`git restore file`'],
                ['Stage-ээс гаргах', '`git restore --staged file`'],
                ['Push хийсэн commit-ийг аюулгүй буцаах', '`git revert <hash>` (шинэ эсрэг commit)'],
                ['Түр хадгалах', '`git stash` / `git stash pop`'],
                ['Сүүлийн commit-ийн мессеж засах (push-оос өмнө)', '`git commit --amend`'],
              ],
            },
            note: '`.gitignore` — `node_modules/`, `.env`, build гаралтыг репод оруулахгүй.',
          },
        ],
        terms: [
          ['Commit', 'Төслийн snapshot + мессеж + эцгийн заалт.'],
          ['Staging area', 'Дараагийн commit-д орох өөрчлөлтүүд.'],
          ['Branch', 'Commit руу заасан хөдөлгөөнт нэр.'],
          ['Merge conflict', 'Нэг мөрийг хоёр талд өөр өөрөөр өөрчилснөөс үүсэх зөрчил.'],
          ['Rebase', 'Commit-уудыг шинэ суурин дээр дахин бичих.'],
          ['Revert', 'Commit-ийн эсрэг шинэ commit үүсгэж буцаах.'],
        ],
        recap: ['Working tree → add → staging → commit.', 'Branch = заагч; merge vs rebase.', 'Хуваалцсан түүхийг revert-ээр буцаа.'],
      },
      exercises: [
        {
          t: 'order',
          q: 'Шинэ боломж нэмэх Git урсгалыг эрэмбэл',
          items: ['git switch -c feat/x', 'Код засах', 'git add .', 'git commit -m "…"', 'git push -u origin feat/x', 'Pull request нээх'],
          why: 'Branch → засах → stage → commit → push → PR.',
        },
        {
          t: 'match',
          q: 'Хэрэгцээг командтай нь холбо',
          pairs: [
            ['Push хийсэн commit-ийг буцаах', 'git revert'],
            ['Хагас хийсэн ажлыг түр нуух', 'git stash'],
            ['Stage-ээс гаргах', 'git restore --staged'],
            ['Commit-ийн түүх харах', 'git log --oneline'],
          ],
        },
        {
          t: 'tf',
          q: 'Багийнхантай хуваалцсан `main` branch-ийг rebase хийгээд `--force` push хийх нь хэвийн практик.',
          a: false,
          why: 'Бусдын түүх эвдэрнэ.',
        },
        {
          t: 'choice',
          q: 'Conflict-ийг файлд гараар засаж дууссаны дараа?',
          options: ['`git add` хийж, merge-ээ commit-оор дуусгах', '`git reset --hard`', 'Файлыг устгах', '`git push --force`'],
          a: 0,
          why: 'Шийдсэн файлыг stage хийгээд үргэлжлүүлнэ.',
        },
        {
          t: 'terminal',
          q: 'Алдаатай commit-ийг аюулгүй буцаах',
          brief: 'Production-д алдаа гаргасан commit-ийг олж, түүхийг дахин бичихгүйгээр буцаа.',
          shell: 'bash',
          steps: [
            { task: 'Сүүлийн commit-уудыг товч харуул.', accept: ['git log --oneline', { re: '^git log --oneline( -n ?\\d+| -\\d+)?$' }], output: 'a91c3e2 (HEAD -> main) Add CSV export\n7d02b11 Change price rounding\n3f2a1c9 Fix login', hint: '`git log --oneline`' },
            { task: '«Change price rounding» commit-ийг revert хий.', accept: ['git revert 7d02b11', 'git revert --no-edit 7d02b11'], output: '[main c45d9f0] Revert "Change price rounding"\n 1 file changed, 1 insertion(+), 1 deletion(-)', hint: '`git revert 7d02b11`' },
            { task: 'Remote руу илгээ.', accept: ['git push', 'git push origin main'], output: 'To github.com:team/shop.git\n   a91c3e2..c45d9f0  main -> main', hint: '`git push`' },
          ],
          why: 'Revert шинэ commit нэмдэг тул бусдын түүх эвдрэхгүй.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u9l2',
      kind: 'lesson',
      icon: '📦',
      title: 'Багц менежер ба build',
      subtitle: 'npm/pip, package.json, scripts, dev vs prod хамаарал, build pipeline',
      teach: {
        lead: 'Орчин үеийн төсөл олон зуун **хамаарал**тай. **Багц менежер** тэдгээрийг суулгаж, хувилбарыг удирдана; **build** нь эх кодыг ажиллуулах/байршуулах хэлбэрт оруулна.',
        sections: [
          {
            h: 'package.json',
            code: {
              lang: 'text',
              run: false,
              src: `{
  "name": "shop",
  "scripts": {
    "dev":   "vite",
    "build": "vite build",
    "test":  "vitest run",
    "lint":  "eslint ."
  },
  "dependencies":    { "react": "^18.3.1" },        // production-д хэрэгтэй
  "devDependencies": { "vite": "^5.4.0", "vitest": "^2.1.0" }  // зөвхөн хөгжүүлэлтэд
}`,
            },
            table: {
              head: ['Үйлдэл', 'npm', 'pip'],
              rows: [
                ['Бүгдийг суулгах', '`npm install` (CI-д `npm ci`)', '`pip install -r requirements.txt`'],
                ['Нэмэх', '`npm install zod`', '`pip install requests`'],
                ['Dev хамаарал', '`npm install -D vitest`', '`requirements-dev.txt`'],
                ['Script ажиллуулах', '`npm run build`', '`python -m pytest`'],
                ['Тусгаарлалт', 'Төсөл бүрийн `node_modules`', '`python -m venv .venv`'],
              ],
            },
          },
          {
            h: 'Build pipeline',
            numbered: [
              '**Install** — lock файлаар яг ижил хамаарал (`npm ci`).',
              '**Lint / typecheck** — хэв маяг, төрлийн алдаа.',
              '**Test** — unit, integration.',
              '**Build** — TypeScript → JS, bundle, minify, зургийг шахах.',
              '**Artifact** — `dist/` эсвэл Docker image → **deploy**.',
            ],
            note: 'Алхам бүр **унавал pipeline зогсоно** — эвдэрхий код production-д хүрэхгүй.',
          },
          {
            h: 'Хамаарлын эрүүл ахуй',
            list: [
              'Хамаарал бүр = **эрсдэл** (аюулгүй байдал, хэмжээ, арчилгаа). 5 мөр кодны төлөө багц нэмэхгүй.',
              '`npm audit`, Dependabot/Renovate-аар шинэчлэлийг автоматжуул.',
              'Багцын **нэрийг** сайн шалга — typosquatting (`reqeusts`) хортой багцууд бий.',
            ],
          },
        ],
        terms: [
          ['Dependency', 'Таны төсөл ашигладаг гадны багц.'],
          ['devDependency', 'Зөвхөн хөгжүүлэлт/build-д хэрэгтэй багц.'],
          ['npm ci', 'Lock файлаас яг таг суулгах (CI-д).'],
          ['Bundle', 'Олон модулийг цөөн файлд нэгтгэх.'],
          ['Build artifact', 'Build-ийн гаралт — байршуулах зүйл.'],
        ],
        recap: ['dependencies vs devDependencies.', 'install → lint → test → build → artifact.', 'Хамаарал бүр эрсдэл.'],
      },
      exercises: [
        {
          t: 'order',
          q: 'Build pipeline-ийг эрэмбэл',
          items: ['npm ci', 'npm run lint', 'npm test', 'npm run build', 'Deploy'],
          why: 'Хурдан, хямд шалгалт эхэнд.',
        },
        {
          t: 'match',
          q: 'Багцыг ангилалд нь холбо',
          pairs: [
            ['react', 'dependencies'],
            ['vitest', 'devDependencies'],
            ['eslint', 'devDependencies'],
            ['express', 'dependencies'],
          ],
        },
        {
          t: 'choice',
          q: 'CI дээр `npm install`-ийн оронд `npm ci` хэрэглэх шалтгаан?',
          options: ['Lock файлаас яг таг, цэвэрээр суулгаж, зөрүүтэй бол унадаг', 'Илүү шинэ хувилбар суулгадаг', 'Интернэтгүй ажилладаг', 'devDependencies-ийг алгасдаг'],
          a: 0,
          why: 'Давтагдах (reproducible) build.',
        },
        {
          t: 'tf',
          q: '`node_modules/` хавтсыг Git-д commit хийх нь зөв.',
          a: false,
          why: 'package.json + lock файлаас дахин суулгана; `.gitignore`-д.',
        },
        {
          t: 'terminal',
          q: 'Төсөл эхлүүлэх',
          brief: 'Клон хийсэн Node төслийг ажиллуул.',
          shell: 'bash',
          steps: [
            { task: 'Хамаарлыг lock файлын дагуу суулга.', accept: ['npm ci', 'npm install', 'npm i'], output: 'added 214 packages in 6s', hint: '`npm ci`' },
            { task: 'Тестүүдийг ажиллуул.', accept: ['npm test', 'npm run test', 'npm t'], output: ' ✓ src/cart.test.js (4 tests)\n Tests  4 passed', hint: '`npm test`' },
            { task: 'Production build хий.', accept: ['npm run build'], output: 'dist/index.html  0.4 kB\ndist/assets/index.js  142 kB\n✓ built in 1.9s', hint: '`npm run build`' },
          ],
          why: 'README-д ихэвчлэн эдгээр 3 алхам байдаг.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u9l3',
      kind: 'lesson',
      icon: '💻',
      title: 'IDE, терминал ба debugging',
      subtitle: 'Хөгжүүлэгчийн өдөр тутмын мөчлөг',
      teach: {
        lead:
          'Хөгжүүлэгчийн өдөр **бич → ажиллуул → алдааг унш → зас → дахин ажиллуул** гэсэн мөчлөгөөр ' +
          'явагддаг. Энэ хичээлээр тэр мөчлөгийг хурдасгадаг хэрэгслүүд — **IDE, терминал, debugger, linter** — ' +
          'болон алдааг **системтэйгээр** олох аргыг үзнэ.',
        sections: [
          {
            h: 'Code editor ба IDE',
            table: {
              head: ['', 'Code editor', 'IDE'],
              rows: [
                ['Үндсэн зорилго', 'Код бичих, засах', 'Бичих + build + ажиллуулах + debug нэг дор'],
                ['Жишээ', 'VS Code, Sublime Text, Vim', 'IntelliJ IDEA, PyCharm, Visual Studio'],
                ['Онцлог', 'Хөнгөн, өргөтгөлөөр (extension) хүчирхэгжинэ', 'Хэлэнд зориулсан ухаалаг refactor, debugger'],
              ],
            },
            note: 'VS Code нь editor боловч өргөтгөлүүдээр (Python, ESLint, GitLens) IDE-тэй дүйцэхүйц болдог — тиймээс хамгийн түгээмэл.',
          },
          {
            h: 'Терминалын суурь командууд',
            p: ['Төсөл үүсгэх, программ ажиллуулах, Git ашиглахад терминал заавал хэрэгтэй.'],
            table: {
              head: ['Команд', 'Юу хийх'],
              rows: [
                ['`pwd`', 'Одоо байгаа хавтасны зам'],
                ['`ls` (Windows: `dir`)', 'Хавтасны агуулга'],
                ['`cd төсөл`', 'Хавтас руу орох; `cd ..` — нэг дээш'],
                ['`mkdir шинэ`', 'Шинэ хавтас үүсгэх'],
                ['`python3 app.py`', 'Python файл ажиллуулах'],
                ['`node app.js`', 'JavaScript файл ажиллуулах'],
              ],
            },
          },
          {
            h: 'Алдааны мэдэгдлийг унших',
            p: [
              'Алдааны мэдэгдэл бол **дайсан биш, хөтөч**. Python-ы traceback-ийг **доороос дээш** уншина: ' +
                'хамгийн доод мөрөнд **алдааны төрөл ба шалтгаан**, түүний дээр **файл ба мөрийн дугаар** байна.',
            ],
            code: {
              lang: 'python',
              title: 'Ажиллуулаад traceback-ийг уншаарай',
              src: 'def average(nums):\n    return sum(nums) / len(nums)\n\nprint(average([4, 8, 6]))\nprint(average([]))   # ← энд юу болох вэ?',
            },
            note: '`ZeroDivisionError: division by zero` — хоосон жагсаалтын урт 0. Засах: `if not nums: return 0` гэх мэт **ирмэг тохиолдлыг** (edge case) шалгах.',
          },
          {
            h: 'Debugging — алдааг системтэй олох',
            numbered: [
              '**Давтан гаргах** — алдааг тогтмол гаргадаг хамгийн жижиг оролтыг ол.',
              '**Хүрээг нарийсгах** — `console.log`/`print` эсвэл **breakpoint**-оор аль мөрөнд утга буруу болж буйг ол.',
              '**Таамаг дэвшүүлэх** — «яагаад» гэдгийг нэг өгүүлбэрээр хэл.',
              '**Засах** — нэг удаад **нэг** өөрчлөлт.',
              '**Шалгах** — алдааг давтан гаргасан оролтоор, мөн бусад тестээр дахин ажиллуул.',
            ],
            p: [
              '**Breakpoint** тавихад программ тэр мөрөнд зогсож, бүх хувьсагчийн утгыг харж болно. **Step over** — ' +
                'дараагийн мөр, **step into** — дуудагдаж буй функц руу орох, **watch** — тодорхой илэрхийллийг хянах.',
            ],
            code: {
              lang: 'js',
              title: 'print-debugging: утга хаана буруу болж байна вэ?',
              src: "function discount(price, percent) {\n  const off = price * percent        // percent = 10 гэж өгвөл?\n  console.log({ price, percent, off })\n  return price - off\n}\n\nconsole.log(discount(20000, 10))     // -180000 ?! → percent / 100 байх ёстой",
            },
          },
          {
            h: 'Linter ба formatter',
            list: [
              '**Formatter** (Prettier, Black) — кодын хэлбэрийг (зай, догол, хашилт) автоматаар нэг стандартад оруулна. Багийн маргааныг арилгана.',
              '**Linter** (ESLint, Ruff) — **алдаа үүсгэж болзошгүй** кодыг ажиллуулахаас өмнө олно: ашиглагдаагүй хувьсагч, `==` vs `===`, тодорхойлогдоогүй нэр.',
              'Хоёуланг нь editor дээр **хадгалах бүрт** эсвэл commit-оос өмнө (pre-commit hook) автоматаар ажиллуулдаг.',
            ],
          },
        ],
        terms: [
          ['IDE', 'Integrated Development Environment — бичих, build, ажиллуулах, debug хийх хэрэгслүүдийг нэгтгэсэн орчин.'],
          ['Терминал', 'Командаар компьютертэй харилцах текст интерфейс.'],
          ['Traceback / stack trace', 'Алдаа гарсан газар хүртэлх функцийн дуудлагуудын жагсаалт.'],
          ['Breakpoint', 'Debugger программыг зогсоох мөр.'],
          ['Linter', 'Кодыг ажиллуулахгүйгээр болзошгүй алдаа, муу хэвшлийг олдог хэрэгсэл.'],
          ['Formatter', 'Кодын хэлбэрийг автоматаар нэг стандартад оруулдаг хэрэгсэл.'],
          ['Edge case', 'Хоосон, тэг, сөрөг, хэт том зэрэг онцгой оролт.'],
        ],
        recap: [
          'Мөчлөг: **бич → ажиллуул → алдааг унш → зас → дахин ажиллуул**.',
          'Traceback-ийг **доороос дээш** унш: төрөл, шалтгаан, мөр.',
          'Debugging: давтан гаргах → нарийсгах → таамаг → нэг засвар → шалгах.',
          '**Linter** болзошгүй алдааг, **formatter** хэлбэрийг автоматаар хариуцна.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Хэрэгслийг үүрэгтэй нь холбо',
          pairs: [
            ['Prettier', 'Кодын хэлбэрийг автоматаар цэгцлэх'],
            ['ESLint', 'Болзошгүй алдааг ажиллуулахаас өмнө олох'],
            ['Debugger', 'Программыг мөр мөрөөр зогсоож хувьсагч харах'],
            ['Терминал', 'Командаар файл үүсгэх, программ ажиллуулах'],
          ],
        },
        {
          t: 'order',
          q: 'Алдааг олох зөв дарааллыг эрэмбэл',
          items: ['Алдааг тогтмол давтан гаргах', 'Хүрээг нарийсгах (print, breakpoint)', 'Шалтгааны таамаг дэвшүүлэх', 'Нэг өөрчлөлтөөр засах', 'Тестээр дахин шалгах'],
          why: 'Давтан гаргаж чадахгүй алдааг засварласан эсэхээ мэдэх боломжгүй — тиймээс эхлээд давтан гаргана.',
        },
        {
          t: 'terminal',
          q: 'Шинэ төсөл эхлүүлэх',
          brief: 'Терминал нээгдсэн байна. Төслийн хавтас үүсгээд, түүн рүү орж, Python файлыг ажиллуул.',
          shell: 'bash',
          steps: [
            { task: '`hello` нэртэй хавтас үүсгэ.', accept: ['mkdir hello'], output: '', hint: '`mkdir hello`' },
            { task: 'Тэр хавтас руу ор.', accept: ['cd hello', 'cd hello/', 'cd ./hello'], output: '', hint: '`cd hello`' },
            { task: '`app.py` файлыг Python-оор ажиллуул.', accept: ['python3 app.py', 'python app.py', 'py app.py'], output: 'Сайн уу, дэлхий!', hint: '`python3 app.py`' },
          ],
          why: '`mkdir` — хавтас үүсгэх, `cd` — хавтас солих, `python3 файл.py` — Python программ ажиллуулах. Эдгээрийг өдөр бүр хэрэглэнэ.',
        },
        {
          t: 'choice',
          q: 'Python traceback-ийн аль хэсгийг хамгийн түрүүнд унших вэ?',
          options: ['Хамгийн эхний мөрийг', 'Хамгийн доод мөр — алдааны төрөл ба шалтгаан', 'Дунд хэсгийн файлын замуудыг', 'Уншихгүй, кодоо дахин бичнэ'],
          a: 1,
          why: 'Доод мөрөнд `ValueError: …` гэх мэт **юу болсон** нь бичигдсэн; дээрх мөрүүд **хаана** болсныг харуулна.',
        },
        {
          t: 'bughunt',
          q: 'Энэ функц дундажийг буруу тооцож байна. Алдаатай мөрийг ол',
          lines: ['function average(nums) {', '  let sum = 0', '  for (let i = 1; i < nums.length; i++) {', '    sum += nums[i]', '  }', '  return sum / nums.length', '}'],
          bug: 2,
          why: 'Индекс **0-ээс** эхлэх ёстой: `let i = 0`. Одоо эхний элемент нийлбэрт орохгүй байна — тэр бол логикийн алдаа.',
        },
        {
          t: 'tf',
          q: 'Linter нь кодыг ажиллуулахгүйгээр ашиглагдаагүй хувьсагч, тодорхойлогдоогүй нэр зэрэг асуудлыг олж чадна.',
          a: true,
          why: 'Linter **статик шинжилгээ** хийдэг — кодыг уншиж, ажиллуулалгүйгээр шалгана.',
        },
        {
          t: 'predict',
          q: 'Энэ код юу хэвлэх вэ?',
          code: "function discount(price, percent) {\n  return price - price * percent / 100;\n}\nconsole.log(discount(20000, 15));",
          options: ['17000', '-280000', '19985', '3000'],
          a: 0,
          why: '20000 · 15 / 100 = 3000 хямдрал → 20000 − 3000 = **17000**.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u9c1',
      kind: 'code',
      icon: '⌨️',
      title: 'Хэрэгслийн код',
      subtitle: 'Build дараалал (topological sort), .gitignore тааруулах, diff тоолох',
      teach: {
        lead: 'npm workspace, Make, Turborepo зэрэг нь багцуудыг **хамаарлын дарааллаар** build хийдэг — энэ бол граф дээрх **topological sort**.',
        sections: [
          {
            h: 'Хамаарлын граф',
            code: { lang: 'js', src: "const deps = { app: ['ui', 'api'], ui: ['utils'], api: ['utils'], utils: [] }\n// utils эхэлж, дараа нь ui ба api, хамгийн сүүлд app\nconsole.log(Object.keys(deps))" },
          },
        ],
        terms: [['Topological sort', 'Хамаарал бүрийг өөрөөсөө өмнө байрлуулсан дараалал.'], ['Cycle', 'A → B → A — эрэмбэлэх боломжгүй.']],
        recap: ['DFS: хамаарлуудаа эхэлж зочилоод дараа нь өөрийгөө нэм.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'Build дараалал',
          brief: '`buildOrder(deps)` — `{ pkg: [хамаарлууд] }`. Хамаарал бүр өөрийг нь ашигладаг багцаас **өмнө** орсон дарааллыг буцаа. Түлхүүрүүдийг өгөгдсөн дарааллаар нь, хамаарлуудыг жагсаалтын дарааллаар нь DFS-ээр зочил. Цикл байвал `null`.',
          fn: 'buildOrder',
          starter: 'function buildOrder(deps) {\n  \n}\n',
          cases: [
            { args: [{ app: ['ui', 'api'], ui: ['utils'], api: ['utils'], utils: [] }], expect: ['utils', 'ui', 'api', 'app'] },
            { args: [{ a: ['b'], b: ['a'] }], expect: null },
            { args: [{ x: [], y: [] }], expect: ['x', 'y'] },
          ],
          hint: '`state`: 0 зочлоогүй, 1 явж байгаа (цикл илрүүлэх), 2 дууссан. Хамаарлуудыг эхэлж зочилоод дараа нь `order.push(pkg)`.',
          solution:
            'function buildOrder(deps) {\n  const state = {}\n  const order = []\n  const visit = (p) => {\n    if (state[p] === 2) return true\n    if (state[p] === 1) return false\n    state[p] = 1\n    for (const d of deps[p] || []) if (!visit(d)) return false\n    state[p] = 2\n    order.push(p)\n    return true\n  }\n  for (const p of Object.keys(deps)) if (!visit(p)) return null\n  return order\n}',
        },
        {
          t: 'code',
          q: '.gitignore тааруулах',
          brief: '`isIgnored(path, patterns)` — энгийн дүрэм: `"node_modules/"` (`/`-ээр төгссөн) бол тэр нэртэй хавтас замын аль нэг хэсэг бол; `"*.log"` бол файлын нэр тэр өргөтгөлөөр төгссөн бол; бусад нь замын аль нэг хэсэг яг тэнцүү бол `true`.',
          fn: 'isIgnored',
          starter: 'function isIgnored(path, patterns) {\n  \n}\n',
          cases: [
            { args: ['node_modules/react/index.js', ['node_modules/', '*.log']], expect: true },
            { args: ['logs/app.log', ['*.log']], expect: true },
            { args: ['src/.env', ['.env']], expect: true },
            { args: ['src/app.js', ['node_modules/', '*.log', '.env']], expect: false },
          ],
          hint: '`const parts = path.split("/")`; `parts.at(-1)` — файлын нэр.',
          solution:
            "function isIgnored(path, patterns) {\n  const parts = path.split('/')\n  const file = parts[parts.length - 1]\n  return patterns.some(p => {\n    if (p.endsWith('/')) return parts.slice(0, -1).includes(p.slice(0, -1))\n    if (p.startsWith('*.')) return file.endsWith(p.slice(1))\n    return parts.includes(p)\n  })\n}",
        },
        {
          t: 'code',
          q: 'Diff тоолох',
          brief: '`diffStat(diff)` — unified diff текстээс `+`-ээр эхэлсэн (гэхдээ `+++` биш) мөрийг нэмэгдсэн, `-`-ээр эхэлсэн (`---` биш) мөрийг хасагдсан гэж тоолж `{ added, removed }` буцаа.',
          fn: 'diffStat',
          starter: 'function diffStat(diff) {\n  \n}\n',
          cases: [
            { args: ['--- a/x.js\n+++ b/x.js\n@@ -1,2 +1,2 @@\n-const a = 1\n+const a = 2\n+const b = 3\n console.log(a)'], expect: { added: 2, removed: 1 } },
            { args: [''], expect: { added: 0, removed: 0 } },
          ],
          hint: 'Мөр бүрийг `startsWith`-ээр шалга.',
          solution:
            "function diffStat(diff) {\n  let added = 0, removed = 0\n  for (const l of diff.split('\\n')) {\n    if (l.startsWith('+++') || l.startsWith('---')) continue\n    if (l.startsWith('+')) added++\n    else if (l.startsWith('-')) removed++\n  }\n  return { added, removed }\n}",
        },
      ],
    },
  ],
}
