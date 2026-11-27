// Нэгж 25 — Python-ы цех
// Эх сурвалж: Python Flask AI Application / Module 1 (Introduction, Application Development Lifecycle,
//   Web Applications and APIs, Working with an IDE, Python Style Guide, Unit Testing, Packaging)

export default {
  id: 'u25',
  town: 'Python-ы цех',
  title: 'Python апп хөгжүүлэлтийн үндэс',
  blurb:
    'Python ба Flask-аар AI апп бүтээх курс эхэллээ. Эхлээд апп хөгжүүлэлтийн 7 шат, вэб апп ба API-ийн ялгаа, ' +
    'PEP 8 дүрэм, unit test, package үүсгэхийг сурна.',
  hue: 210,
  icon: '🐍',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u25l1',
      kind: 'lesson',
      icon: '🔄',
      title: 'Апп хөгжүүлэлтийн амьдралын мөчлөг',
      subtitle: '7 шат ба олон файлд код бичих',
      teach: {
        lead:
          '**Python** нь StackOverflow-ийн судалгаагаар дэлхийд хамгийн өргөн хэрэглэгддэг **10 хэлний нэг**. **Flask** бол гадны ' +
          'library-аас **бараг хамааралгүй Python micro-framework**. Хоёуланг нь хослуулан товч, **AI** бүрэлдэхүүнтэй, өргөтгөх боломжтой апп бүтээнэ. ' +
          'Харин ямар ч апп **хэрэглэгч хүсэлт гаргамагц** бүтээгдэж эхэлдэггүй — тодорхой **шатуудыг** дамждаг.',
        sections: [
          {
            h: 'Танилцуулга: IBM Bob — AI туслах',
            p: [
              'Курсийн эхэнд IBM өөрийн **Bob** хэрэгслийг танилцуулдаг. Bob бол **энгийн хэлээр (natural language)** тайлбарласнаар ' +
                'апп хурдан бүтээхэд тусалдаг IBM-ийн **AI-д суурилсан «vibe coding»** хэрэгсэл. Юу бүтээхийг **тайлбарлахад** Bob ' +
                'кодыг **бичих, debug хийх, хүргэх (ship)**-д тусална.',
            ],
            list: [
              'Энгийн хэлээр тайлбараас **ажилладаг код үүсгэх**.',
              'Хөгжүүлэлтийн ажлын урсгалыг **AI-аар хурдасгах**.',
              '**Харилцан ярианы** хэлбэрээр кодыг debug хийж сайжруулах.',
              'Аппыг **хоосноос эхлэхгүйгээр** хурдан бүтээх.',
            ],
            note:
              'AI туслах хурдасгадаг ч **шаардлага, дизайн, тест, PEP 8**-ийг ойлгох нь хэвээр чиний үүрэг — энэ нэгжийн хичээлүүд яг үүнийг заана. ' +
              'Туршиж үзэх: ibm.biz/coursera-bob',
          },
          {
            h: 'Жишээ: зочид буудлын захиалгын апп',
            p: [
              'Хэрэглэгч ажилчдынхаа өдөр тутмын ажлыг хянах апп, эсвэл захиалга үүсгэхээс **check-out** хүртэл удирдах зочид буудлын вэб апп хүссэн гэж бод. ' +
                'Шууд код бичиж эхлэх үү? **Үгүй!** Эхлээд шаардлагыг шинжлэх, төлөвлөх, дараа нь код бичих хэрэгтэй.',
            ],
          },
          {
            h: 'Амьдралын мөчлөгийн 7 шат',
            table: {
              head: ['#', 'Шат', 'Юу хийх вэ'],
              rows: [
                ['1', '**Requirement gathering**', '**Хэрэглэгчийн, бизнесийн, техникийн** шаардлага + **хязгаарлалт (constraint)** цуглуулна'],
                ['2', '**Analysis**', 'Шаардлага бүрийг шинжилж боломжит шийдэл гаргана'],
                ['3', '**Design**', 'Бүрэн шийдлийг зохион бүтээнэ; олон удаа **шалгаж, засна**; **баримтжуулна**'],
                ['4', '**Code and test**', 'Програмыг бичиж, шаардлагыг хангах хүртэл **unit test**-ээр шалгана'],
                ['5', '**User and system test**', 'Хэрэглэгчийн тест + **integration** ба **performance** тест'],
                ['6', '**Production**', 'Бүх эцсийн хэрэглэгч ашиглана; **steady state**-д байлгана'],
                ['7', '**Maintenance**', 'Шинэчлэх, шинэ feature нэмэх, асуудал засах'],
              ],
            },
          },
          {
            h: 'Шаардлагын 3 төрөл (буудлын жишээгээр)',
            table: {
              head: ['Төрөл', 'Жишээ'],
              rows: [
                ['Хэрэглэгчийн', 'Хэрэглэгч **өрөө, үйлчилгээнүүдийг** харах боломжтой байх'],
                ['Бизнесийн', 'Өрөө, үйлчилгээ бүрийн **зөв үнийг** тогтоох'],
                ['Техникийн', 'Апп **бүх браузер, гар утсан** дээр ажиллах'],
              ],
            },
            note:
              '**Constraint**-ийн жишээ: өрөөний сул эсэхийг серверт **байнга шинэчлэх** нь зардалтай → бизнесийг тогтвортой байлгахын тулд эцсийн төлбөрт бага хэмжээний **convenience fee** нэмнэ. ' +
              'Шаардлагыг **давхардсан, өчүүхэн** мэт санагдсан ч аль болох олныг цуглуул.',
          },
          {
            h: 'Тестийн төрлүүд ба production',
            list: [
              '**Unit testing** — програмчлалын түвшинд **кодын нэгж бүрийг** шалгана.',
              '**User test** — функционалыг **хэрэглэгчийн өнцгөөс** шалгана.',
              '**Integration test** — нэгтгэсний дараа бүх програм **хэвийн ажиллаж**, том framework дотор зөв ажиллаж буй эсэх.',
              '**Performance test** — өөр өөр ачаалалд **хурд, өргөтгөх чадвар, тогтвортой байдал**.',
              '**Production**-д апп **steady state**-д байх ёстой — өөрчлөлт хийхгүй. Алдаа гарвал өөрчлөлтийг **хатуу хянаж, сайтар тестлээд** л оруулна.',
              '**Maintenance**-д шинэ feature **бүх өмнөх шатыг** дамжиж байж production-д нэгдэнэ.',
            ],
          },
          {
            h: 'Олон файлд код бичих',
            p: [
              'Апп олон **функционалтай**. Шилдэг туршлага: функционал бүрийг **тусдаа файлд** бичиж, тэдгээрийг дуудах **төв програм (central program)** үүсгэ. ' +
                'Ингэвэл засвар хялбар болж, шинэ функционал нэмэхэд **зөвхөн тэр файл** дизайн, шалгалтыг дамжина.',
            ],
            example: 'hotel_app/\n  main.py          # төв програм\n  rooms.py         # өрөө харах\n  pricing.py       # үнэ тооцох\n  reservations.py  # захиалга',
          },
        ],
        terms: [
          ['Requirement gathering', 'Хэрэглэгч, бизнес, техникийн шаардлага ба хязгаарлалт цуглуулах шат.'],
          ['Constraint', 'Дизайн эсвэл бизнесийн загварт тавигдах хязгаарлалт.'],
          ['Integration test', 'Нэгтгэсэн програмууд хамтдаа зөв ажиллаж буйг шалгах.'],
          ['Performance test', 'Ачаалалд хурд, өргөтгөх чадвар, тогтвортой байдлыг үнэлэх.'],
          ['Steady state', 'Production-д өөрчлөлтгүй, тогтвортой ажиллах төлөв.'],
          ['Central program', 'Тусдаа файлуудыг дуудаж аппыг ажиллуулдаг гол програм.'],
        ],
        recap: [
          '7 шат: **requirement → analysis → design → code & test → user & system test → production → maintenance**.',
          'Шаардлага: **хэрэглэгч, бизнес, техник** + **constraint**.',
          'System test = **integration** + **performance**; production = **steady state**.',
          'Функционал бүрийг **тусдаа файлд**, **төв програмаас** дууд.',
        ],
      },
      exercises: [
        {
          t: 'order',
          q: 'Апп хөгжүүлэлтийн шатуудыг дарааллаар нь эрэмбэл',
          items: ['Requirement gathering', 'Analysis', 'Design', 'Code and test', 'User and system test', 'Production', 'Maintenance'],
          why: 'Долоон шатны зөв дараалал.',
        },
        {
          t: 'match',
          q: 'Буудлын аппын шаардлагыг төрөлтэй нь холбо',
          pairs: [
            ['Өрөө, үйлчилгээг харах', 'Хэрэглэгчийн шаардлага'],
            ['Өрөө бүрийн зөв үнэ тогтоох', 'Бизнесийн шаардлага'],
            ['Бүх браузер, гар утсанд ажиллах', 'Техникийн шаардлага'],
          ],
        },
        {
          t: 'choice',
          q: 'Өөр өөр ачаалалд аппын хурд, өргөтгөх чадвар, тогтвортой байдлыг шалгах тест аль нь вэ?',
          options: ['Unit test', 'Integration test', 'Performance test', 'User test'],
          a: 2,
          why: 'Performance testing — speed, scalability, stability.',
        },
        {
          t: 'tf',
          q: 'Production-д байгаа аппыг хүссэн үедээ чөлөөтэй өөрчилж болно.',
          a: false,
          why: 'Steady state — өөрчлөлтийг хатуу хянаж, сайтар тестлэнэ.',
        },
        {
          t: 'choice',
          q: 'Олон функционалтай аппын кодыг хэрхэн зохион байгуулах нь шилдэг туршлага вэ?',
          options: [
            'Бүгдийг нэг том файлд',
            'Функционал бүрийг тусдаа файлд, төв програмаас дуудах',
            'Функционал бүрийг тусдаа сервер дээр',
            'Код бичихгүйгээр',
          ],
          a: 1,
          why: 'Засвар хялбар, шинэ feature нэмэхэд зөвхөн тэр файл шалгалт дамжина.',
        },
        {
          t: 'blank',
          q: 'Өрөөний сул эсэхийг байнга шинэчлэх зардлаас болж эцсийн төлбөрт convenience fee нэмэх нь ___-ийн жишээ.',
          bank: ['constraint', 'unit test', 'maintenance', 'API'],
          a: 'constraint',
          why: 'Constraint — бизнесийн загварын хязгаарлалт.',
        },
        {
          t: 'tf',
          q: 'Maintenance шатанд нэмж буй шинэ feature бүх өмнөх шатыг дамжих ёстой.',
          a: true,
          why: 'New features must go through all previous phases.',
        },
        {
          t: 'choice',
          q: 'IBM Bob гэж юу вэ?',
          options: [
            'Python-ы тест framework',
            'Энгийн хэлээр тайлбараас код бичихэд тусалдаг AI-д суурилсан vibe coding хэрэгсэл',
            'Flask-ийн extension',
            'Өгөгдлийн сан',
          ],
          a: 1,
          why: 'Bob бол IBM-ийн AI-powered vibe coding tool.',
        },
        {
          t: 'multi',
          q: 'IBM Bob-оор юу хийж болох вэ?',
          options: [
            'Энгийн хэлний тайлбараас ажилладаг код үүсгэх',
            'Харилцан ярианы хэлбэрээр debug хийж сайжруулах',
            'Хоосноос эхлэхгүйгээр апп хурдан бүтээх',
            'Шаардлага, тестийг огт хийх шаардлагагүй болгох',
          ],
          a: [0, 1, 2],
          why: 'AI туслах хурдасгадаг ч шаардлага, тест хөгжүүлэгчийн үүрэг хэвээр.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l2',
      kind: 'lesson',
      icon: '🌐',
      title: 'Вэб апп ба API',
      subtitle: 'Ялгаа, REST, SOAP, HTTP verb',
      teach: {
        lead:
          '**Вэб апп** бол **алсын сервер** дээр хадгалагдаж, интернэтээр хүргэгддэг програм — хэрэглэгч **браузераар** ашиглана. ' +
          '**API** бол хоорондоо холбоогүй **хоёр аппыг харилцуулах** програм хангамжийн бүрэлдэхүүн.',
        sections: [
          {
            h: 'Вэб аппын 3 бүрэлдэхүүн',
            table: {
              head: ['Бүрэлдэхүүн', 'Үүрэг'],
              rows: [
                ['**Web server**', 'Ирсэн хүсэлтийг **удирдана**'],
                ['**App server**', 'Хүссэн ажлыг **гүйцэтгэнэ**'],
                ['**Database**', 'Ажилд хэрэгтэй мэдээллийг **хадгална**'],
              ],
            },
            p: ['Front-end-д **JavaScript, HTML, CSS**, back-end-д **Python, Java, Ruby** бичнэ.'],
          },
          {
            h: 'Вэб аппын давуу тал',
            list: [
              '**Нэг хувилбарыг** олон хэрэглэгчид **зэрэг** хүргэнэ.',
              'Хэрэглэгч **desktop, laptop, гар утас** — дуртай платформоосоо хэрэглэнэ.',
              'Дуртай **браузераараа** хандана.',
              'Төхөөрөмждөө **суулгах шаардлагагүй**.',
            ],
          },
          {
            h: 'API',
            p: [
              'API нь стандартчилсан **дүрэм, функцтэй** — аппын аль өгөгдлийг **авах, өөрчлөх** боломжтой, тэр нь яаж явагдахыг тодорхойлно. ' +
                'Утасны апп байршил, камер, микрофонд хандах **зөвшөөрөл** хүсдэг нь үүнтэй адил.',
              '**Цаг агаарын апп** өөрөө өгөгдөл үүсгэдэггүй — **weather API**-аас хүсэж, маргаашийн дэлгэрэнгүй урьдчилсан мэдээ харуулна.',
              'API бүтээх хамгийн түгээмэл архитектур: **REST** (Representational State Transfer) ба **SOAP** (Simple Object Access Protocol).',
            ],
            list: [
              'Аппуудын **холболтыг** сайжруулна.',
              '**CRUD** (create, read, update, delete) үйлдлийг дэмжинэ.',
              '**PUT, POST, DELETE, GET** HTTP verb-тэй ажиллана.',
              '**HTTP**-д суурилсан тул тохируулж болно.',
            ],
          },
          {
            h: 'Вэб апп vs API',
            p: [
              'Онлайн дэлгүүрт браузераар ороход **браузер** чамайг вэб апптай холбох API болно; гар утасны апп ашиглахад **тэр апп** API болно.',
              'Вэб апп бүхэн өгөгдлөө бусад апптай хуваалцдаг тул **API** гэж үзэж болно. Харин API нь **онлайн ба офлайн** аппыг хоёуланг нь хамарсан ерөнхий нэр.',
            ],
            note: '**Бүх вэб апп API, гэхдээ бүх API вэб апп биш.** Мөн бүх API вэб апп шиг **сүлжээ шаарддаггүй**.',
          },
          {
            h: 'Cloud IDE',
            list: [
              'Хоёр хэсэг: зүүн тал **instruction pane**, баруун тал **VS Code шиг programming pane**.',
              '**Editor** tab-д код бичиж, **Terminal** tab-д ажиллуулна (`python3 Hello.py`).',
              'Library-г Terminal-д суулгана (`pip install numpy`).',
              'Файлаа **.py** өргөтгөлтэй, код бичихээс **өмнө хадгалах** нь зөв зуршил.',
              '**Tai** — AI туслах chatbot.',
            ],
          },
        ],
        terms: [
          ['Web app', 'Алсын сервер дээр хадгалагдаж, браузераар хэрэглэгддэг програм.'],
          ['API', 'Холбоогүй хоёр аппыг харилцуулах програм хангамжийн бүрэлдэхүүн.'],
          ['REST', 'Representational State Transfer — API-ийн түгээмэл архитектур.'],
          ['SOAP', 'Simple Object Access Protocol — API-ийн өөр архитектур.'],
          ['CRUD', 'Create, Read, Update, Delete.'],
          ['HTTP verb', 'GET, POST, PUT, DELETE гэх мэт хүсэлтийн төрөл.'],
        ],
        recap: [
          'Вэб апп = **web server + app server + database**; суулгахгүй, ямар ч платформ, браузер.',
          'API = **харилцуулах** бүрэлдэхүүн; **REST, SOAP**; CRUD, HTTP verb.',
          '**Бүх вэб апп API, бүх API вэб апп биш.**',
          'Cloud IDE: **Editor** (бичих) + **Terminal** (ажиллуулах, суулгах).',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Вэб аппын бүрэлдэхүүнийг үүрэгтэй нь холбо',
          pairs: [
            ['Web server', 'Хүсэлтийг удирдана'],
            ['App server', 'Хүссэн ажлыг гүйцэтгэнэ'],
            ['Database', 'Мэдээллийг хадгална'],
          ],
        },
        {
          t: 'tf',
          q: 'Бүх API бол вэб апп.',
          a: false,
          why: 'Бүх вэб апп API, гэхдээ бүх API вэб апп биш.',
        },
        {
          t: 'choice',
          q: 'Цаг агаарын апп урьдчилсан мэдээгээ хаанаас авдаг вэ?',
          options: ['Өөрөө тооцоолдог', 'Weather API-аас хүсдэг', 'Хэрэглэгч оруулдаг', 'Утасны камераас'],
          a: 1,
          why: 'API нь мэдээлэл цуглуулдаг програмыг таны апптай холбоно.',
        },
        {
          t: 'multi',
          q: 'Вэб аппын давуу талууд',
          options: ['Нэг хувилбарыг олон хэрэглэгчид зэрэг хүргэнэ', 'Төхөөрөмжид суулгах шаардлагагүй', 'Дуртай браузераараа хандана', 'Интернэтгүй үргэлж ажиллана'],
          a: [0, 1, 2],
          why: 'Вэб апп интернэтээр хүргэгддэг.',
        },
        {
          t: 'blank',
          q: 'API-ийн хамгийн түгээмэл хоёр архитектур бол REST ба ___.',
          bank: ['SOAP', 'CSS', 'SQL', 'DOM'],
          a: 'SOAP',
          why: 'REST ба SOAP.',
        },
        {
          t: 'choice',
          q: 'Cloud IDE-д Python файлыг ажиллуулах команд аль нь вэ?',
          options: ['run Hello.py', 'python3 Hello.py', 'pip Hello.py', 'open Hello.py'],
          a: 1,
          why: 'Terminal-д python3 + файлын нэр.',
        },
        {
          t: 'multi',
          q: 'API-ийн ажилладаг HTTP verb-үүд',
          options: ['GET', 'POST', 'PUT', 'DELETE', 'PRINT'],
          a: [0, 1, 2, 3],
          why: 'PRINT гэсэн HTTP verb байхгүй.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l3',
      kind: 'lesson',
      icon: '📏',
      title: 'PEP 8 ба кодын дүрэм',
      subtitle: 'Уншигдахуйц код, нэрлэх дүрэм, static analysis',
      teach: {
        lead:
          'Код бичихдээ **баг бүхэлдээ** түүнийг амархан уншиж ойлгох ёстой. Python.org-ийн **PEP 8 (Python Enhancement Proposal 8)** нь кодыг ' +
          '**уншигдахуйц, нэгэн жигд** болгох дүрэм, зөвлөмжийг агуулна.',
        sections: [
          {
            h: 'Уншигдахуйц байдлын дүрэм',
            table: {
              head: ['Дүрэм', 'Яагаад'],
              rows: [
                ['Indentation-д **tab биш space**, түвшин бүрт **4 space**', 'Editor бүр tab-ийг өөр тооны space гэж ойлгодог (3 эсвэл 4) → **форматын алдаа**'],
                ['Функц, класс хооронд **хоосон мөр**', 'Кодын хэсгүүдийн **эхлэл, төгсгөл** тодорхой'],
                ['**Оператор орчим** ба **таслалын дараа** space', '`a = b + c` нь `a=b+c`-ээс уншихад хялбар'],
              ],
            },
          },
          {
            h: 'Тогтвортой байдлын дүрэм',
            list: [
              'Том кодын блокийг **функц** болгож, гол програмаас дууд → **дахин ашиглах** хялбар.',
              '**Функц ба файлын нэр** — **жижиг үсэг + доогуур зураас**: `comp_surface_radiation` (built-in нэртэй давхцахгүй).',
              '**Package**-ийн нэрэнд доогуур зураас **зайлсхий**: `my_package` биш `mypackage`.',
              '**Класс** — **CamelCase (CapWords)**: `LambSquirrelCage`. Класс ба функцийг ялгахад тусална.',
              '**Constant** — **БҮХ ТОМ ҮСЭГ + доогуур зураас**: `MAX_FILE_UPLOAD_SIZE`.',
            ],
            example:
              'MAX_FILE_UPLOAD_SIZE = 10\n\n\nclass LambSquirrelCage:\n    pass\n\n\ndef comp_surface_radiation(a, b):\n    return a + b',
          },
          {
            h: 'Static code analysis',
            p: [
              '**Static code analysis** нь кодыг **ажиллуулахгүйгээр** урьдчилан тогтоосон хэв маяг, стандарттай харьцуулж үнэлэх арга. ' +
                'Програмчлалын алдаа, стандартын зөрчил, **тодорхойгүй утга**, синтаксын зөрчил, **аюулгүй байдлын эмзэг цэг**-ийг олно.',
              'Python кодын PEP 8-тай нийцлийг **PyLint** library-аар шалгана.',
            ],
            example: 'pylint my_module.py',
          },
        ],
        terms: [
          ['PEP 8', 'Python кодын бичлэгийн дүрэм, зөвлөмж.'],
          ['snake_case', 'жижиг_үсэг_доогуур_зураастай — функц, файлын нэр.'],
          ['CamelCase', 'ТомЭхлэлтэйҮгс — класын нэр.'],
          ['UPPER_CASE', 'Constant-ийн нэр.'],
          ['Static code analysis', 'Кодыг ажиллуулахгүйгээр стандарттай харьцуулах.'],
          ['PyLint', 'PEP 8-тай нийцлийг шалгах Python library.'],
        ],
        recap: [
          '**4 space** indentation, функц/класс хооронд **хоосон мөр**, оператор ба таслалын орчим **space**.',
          'Функц/файл = **snake_case**; класс = **CamelCase**; constant = **UPPER_CASE**; package = доогуур зураасгүй.',
          'Том блокийг **функц** болго.',
          '**Static analysis** = ажиллуулахгүйгээр шалгах; **PyLint**.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Нэрийг PEP 8-ийн ангилалтай нь холбо',
          pairs: [
            ['comp_surface_radiation', 'Функцийн нэр'],
            ['LambSquirrelCage', 'Класын нэр'],
            ['MAX_FILE_UPLOAD_SIZE', 'Constant-ийн нэр'],
            ['mypackage', 'Package-ийн нэр'],
          ],
        },
        {
          t: 'choice',
          q: 'PEP 8 indentation-д юу хэрэглэхийг зөвлөдөг вэ?',
          options: ['Нэг tab', 'Түвшин бүрт 4 space', 'Түвшин бүрт 2 space', 'Дурын тоо'],
          a: 1,
          why: 'Tab-ийг editor бүр өөрөөр ойлгодог тул 4 space.',
        },
        {
          t: 'tf',
          q: 'Static code analysis кодыг ажиллуулж байж үнэлдэг.',
          a: false,
          why: 'Without executing the code.',
        },
        {
          t: 'blank',
          q: 'Python кодын PEP 8-тай нийцлийг ___ library-аар шалгана.',
          bank: ['PyLint', 'NumPy', 'Flask', 'Pandas'],
          a: 'PyLint',
          why: 'PyLint.',
        },
        {
          t: 'choice',
          q: 'Аль нь PEP 8-ийн дагуу илүү уншигдахуйц вэ?',
          options: ['a=b+c', 'a = b + c', 'a =b+ c', 'a= b +c'],
          a: 1,
          why: 'Оператор орчим space.',
        },
        {
          t: 'multi',
          q: 'Static analysis ямар асуудлыг илрүүлдэг вэ?',
          options: ['Програмчлалын алдаа', 'Стандартын зөрчил', 'Тодорхойгүй утга', 'Аюулгүй байдлын эмзэг цэг'],
          a: [0, 1, 2, 3],
          why: 'Бүгдийг нь.',
        },
        {
          t: 'choice',
          q: 'Функцийн нэрийг яагаад жижиг үсэг + доогуур зураастай бичихийг зөвлөдөг вэ?',
          options: ['Python-ы built-in функцуудтай давхцахгүй, ялгагдахын тулд', 'Хурдан ажилладаг', 'Заавал шаардлагатай синтакс', 'Класс болгохын тулд'],
          a: 0,
          why: 'Built-in library-уудын нэрлэх дүрэмтэй нийцэж, функцээ unique болгоно.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l4',
      kind: 'lesson',
      icon: '🧪',
      title: 'Unit testing',
      subtitle: 'unittest, TestCase, assertEqual',
      teach: {
        lead:
          '**Unit testing** бол кодын **нэгж** зохион бүтээгдсэн ёсоороо ажиллаж буй эсэхийг шалгах арга. **Unit** = аппын **жижиг, тестлэх боломжтой** хэсэг.',
        sections: [
          {
            h: 'Шалгах unit',
            example: '# mymodule.py\ndef square(number):\n    return number ** 2\n\n\ndef doubler(number):\n    return number * 2',
          },
          {
            h: 'Тестийн 2 үе шат',
            numbered: [
              '**Локал** системд тестлэнэ. Унавал шалтгааныг олж засаад дахин тестлэнэ.',
              'Дараа нь **сервер орчинд** (**CI/CD** test server) тестлэнэ. Унавал дэлгэрэнгүйг нь авч засна.',
              'Серверийн тестийг давбал unit **эцсийн code base**-д нэгдэнэ.',
            ],
          },
          {
            h: 'Unit test файл бүтээх',
            example:
              '# test_mymodule.py\nimport unittest\nfrom mymodule import square, doubler\n\n\nclass TestMyModule(unittest.TestCase):\n    def test_square(self):\n        self.assertEqual(square(2), 4)\n\n    def test_doubler(self):\n        self.assertEqual(doubler(2), 4)\n\n\nunittest.main()',
            numbered: [
              '`import unittest` — Python-ы суулгагдсан тест library.',
              'Шалгах функцуудыг **import** хийнэ.',
              '**Класс** үүсгэж `unittest.TestCase`-ээс **өвлүүлнэ** — бэлэн методуудыг ашиглана.',
              'Функц бүрт харгалзах **test_** угтвартай метод бич — **зөвхөн test-ээр эхэлсэн** функц ажиллана!',
              '**Assertion** нэм — `assertEqual(бодит, хүлээгдэж буй)`.',
            ],
            note: 'Тест файлын нэрэнд **test** гэдгийг урд эсвэл хойно нь залга (`test_mymodule.py`), классын нэрэнд **Test** угтвар (`TestMyModule`) — ялгахад хялбар.',
          },
          {
            h: 'Үр дүнг унших',
            p: [
              'Амжилттай: «Ran 2 tests in 0.000s — **OK**».',
              'Хэрэв `square` санамсаргүй **куб** тооцдог байвал: `FAIL: test_square (__main__.TestMyModule)` → `AssertionError: 8 != 4`. ' +
                'Дэлгэрэнгүй гаралт нь deploy хийхээс **өмнө** алдаагаа засах боломж олгоно.',
            ],
          },
        ],
        terms: [
          ['Unit', 'Аппын жижиг, тестлэх боломжтой хэсэг.'],
          ['unittest', 'Python-ы суулгагдсан тест framework.'],
          ['TestCase', 'Тест классын өвлөх суурь класс.'],
          ['assertEqual', 'Бодит ба хүлээгдэж буй утгыг тэнцүү эсэхийг шалгах.'],
          ['CI/CD server', 'Кодыг автоматаар нэгтгэж, тестлэж, хүргэх сервер.'],
        ],
        recap: [
          'Unit test = кодын **жижиг нэгжийг** шалгах.',
          '2 үе: **локал** → **CI/CD сервер** → code base.',
          '`unittest.TestCase`-ээс өвлө; метод **test_**-ээр эхэлнэ; **assertEqual(бодит, хүлээгдэж буй)**.',
          'FAIL гаралт **аль тест, ямар утга** зөрснийг харуулна.',
        ],
      },
      exercises: [
        {
          t: 'order',
          q: 'Unit test файл бүтээх алхмуудыг эрэмбэл',
          items: [
            'import unittest',
            'Шалгах функцуудыг import хийх',
            'unittest.TestCase-ээс өвлөсөн класс үүсгэх',
            'test_ угтвартай метод бичих',
            'assertEqual зэрэг assertion нэмэх',
          ],
          why: 'Видеон дахь дараалал.',
        },
        {
          t: 'tf',
          q: 'Unit test классын дотор зөвхөн test-ээр эхэлсэн функцууд ажилладаг.',
          a: true,
          why: 'Only functions that start with test are run.',
        },
        {
          t: 'choice',
          q: '`square` функц куб тооцдог бол `assertEqual(square(2), 4)` ямар алдаа өгөх вэ?',
          options: ['AssertionError: 8 != 4', 'SyntaxError', 'OK', 'TypeError'],
          a: 0,
          why: '2³ = 8 ≠ 4.',
        },
        {
          t: 'choice',
          q: 'Unit локал тестийг давсны дараа хаана тестлэгдэх вэ?',
          options: ['Шууд production', 'CI/CD test server', 'Хэрэглэгчийн утсан дээр', 'Тестлэгдэхгүй'],
          a: 1,
          why: 'Сервер орчинд дахин тестлээд code base-д нэгдэнэ.',
        },
        {
          t: 'blank',
          q: 'Тест класс нь `unittest.___`-ээс өвлөнө.',
          bank: ['TestCase', 'TestModule', 'Assert', 'Runner'],
          a: 'TestCase',
          why: 'class TestMyModule(unittest.TestCase).',
        },
        {
          t: 'choice',
          q: 'mymodule.py-ийн тест файлын зөв нэр аль нь вэ?',
          options: ['mymodule2.py', 'test_mymodule.py', 'MyModule.py', 'module.txt'],
          a: 1,
          why: 'test-ийг урд/хойно залгах нь ялгахад тусална.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l5',
      kind: 'lesson',
      icon: '📦',
      title: 'Module, package, library',
      subtitle: '__init__.py, package үүсгэх, шалгах',
      teach: {
        lead: 'Python-д **module, package, library** гэдэг үгс байнга гардаг. Ялгааг нь ойлгож, өөрийн **package** үүсгэж сурцгаая.',
        sections: [
          {
            h: 'Гурван ойлголт',
            table: {
              head: ['Нэр', 'Юу вэ', 'Жишээ'],
              rows: [
                ['**Module**', 'Python definition, statement, функц, класс агуулсан **.py файл**', '`module1.py`'],
                ['**Package**', '**__init__.py** файлтай, module-уудын **хавтас**', '`myproject/`'],
                ['**Library**', '**Package-уудын цуглуулга** эсвэл нэг package', '**NumPy, PyTorch, Pandas**'],
              ],
            },
            note: 'Module ба package-ийн ялгаа зөвхөн **файлын системийн** түвшинд. Import хийхэд Python үргэлж **module** төрлийн обьект үүсгэнэ. Package, library гэдгийг ихэвчлэн **ижил утгаар** хэрэглэдэг.',
          },
          {
            h: 'Package үүсгэх алхмууд',
            numbered: [
              'Package-ийн нэртэй **хавтас** үүсгэнэ.',
              'Хоосон **__init__.py** файл үүсгэнэ.',
              'Хэрэгтэй **module**-уудаа үүсгэнэ.',
              '**__init__.py**-д module-уудыг reference хийх код нэмнэ.',
            ],
            example:
              'myproject/\n  __init__.py   # from . import module1\n                # from . import module2\n  module1.py    # square, doubler\n  module2.py    # mean',
          },
          {
            h: 'Шалгах ба ашиглах',
            list: [
              'Package байгаа хавтсанд **bash terminal** нээж `python` ажиллуулна.',
              '`import myproject` алдаагүй бол package **амжилттай ачаалагдсан**.',
              'Ерөнхий бүтэц: **package.module.function(параметр)** → `myproject.module1.square(2)` = 4.',
              'Package хавтас **ижил директорт** байвал бусад скриптэд ашиглана.',
            ],
            example:
              '# test.py\nfrom myproject.module1 import square, doubler\nfrom myproject.module2 import mean\n\nprint(square(4))      # 16\nprint(doubler(4))     # 8\nprint(mean([2, 1, 3]))  # 2.0',
          },
        ],
        terms: [
          ['Module', 'Python кодтой .py файл.'],
          ['Package', '__init__.py бүхий module-уудын хавтас.'],
          ['Library', 'Package-уудын цуглуулга.'],
          ['__init__.py', 'Хавтсыг package болгодог файл.'],
          ['import', 'Module/package-ийг өөр скриптэд ашиглах.'],
        ],
        recap: [
          '**Module** = .py; **package** = __init__.py-тэй хавтас; **library** = package-уудын цуглуулга.',
          'Үүсгэх: хавтас → **__init__.py** → module-ууд → **from . import ...**.',
          'Шалгах: `python` → `import myproject`.',
          'Ашиглах: `from myproject.module1 import square`.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Ойлголтыг тайлбартай нь холбо',
          pairs: [
            ['Module', 'Python кодтой .py файл'],
            ['Package', '__init__.py-тэй module-уудын хавтас'],
            ['Library', 'Package-уудын цуглуулга'],
          ],
        },
        {
          t: 'choice',
          q: 'Энгийн хавтсыг Python package болгодог файл аль нь вэ?',
          options: ['main.py', '__init__.py', 'setup.txt', 'package.json'],
          a: 1,
          why: '__init__.py нь хавтсыг package болгоно.',
        },
        {
          t: 'order',
          q: 'Package үүсгэх алхмуудыг эрэмбэл',
          items: ['Package-ийн нэртэй хавтас үүсгэх', 'Хоосон __init__.py үүсгэх', 'Module-уудаа үүсгэх', '__init__.py-д module-уудыг reference хийх'],
          why: 'Видеон дахь дараалал.',
        },
        {
          t: 'tf',
          q: 'Python-д import хийсэн package-ийн обьект үргэлж module төрөлтэй байдаг.',
          a: true,
          why: 'The corresponding object created by Python is always of type module.',
        },
        {
          t: 'multi',
          q: 'Library-ийн жишээ',
          options: ['NumPy', 'PyTorch', 'Pandas', 'module1.py'],
          a: [0, 1, 2],
          why: 'module1.py бол нэг module.',
        },
        {
          t: 'blank',
          q: '`myproject.module1.square(2)` ___ буцаана.',
          bank: ['4', '2', '8', '16'],
          a: '4',
          why: '2² = 4.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25l6',
      kind: 'code',
      icon: '⌨️',
      title: 'Python цехийн код',
      subtitle: 'PEP 8 шалгагч, mini unittest, module зам',
      teach: {
        lead:
          'Энэ сургалтын кодын даалгавар **JavaScript**-ээр ажилладаг тул Python-ы ойлголтуудыг **JS функц** болгон бичнэ. ' +
          'Логик нь яг адилхан — PEP 8 нэрийг шалгах, **assertEqual**-ийг дуурайх, шатны дарааллыг тодорхойлох.',
        sections: [
          {
            h: 'Regular expression-ээр нэр шалгах',
            example:
              '/^[a-z][a-z0-9_]*$/.test("comp_surface")   // snake_case\n/^[A-Z][A-Za-z0-9]*$/.test("LambCage")      // CamelCase\n/^[A-Z][A-Z0-9_]*$/.test("MAX_SIZE")        // UPPER_CASE',
          },
          {
            h: 'assertEqual-ийн логик',
            example: 'actual === expected ? "OK" : "AssertionError: " + actual + " != " + expected',
          },
        ],
        terms: [
          ['RegExp', 'Мөрийн загвар — ^ эхлэл, $ төгсгөл, [a-z] үсгийн муж.'],
          ['indexOf', 'Массивт элементийн байрлалыг олно, байхгүй бол -1.'],
        ],
        recap: ['Нэрлэх дүрмийг **regex**-ээр шалгана.', 'assertEqual = тэнцүү бол OK, үгүй бол **AssertionError**.'],
      },
      exercises: [
        {
          t: 'code',
          q: 'PEP 8 нэрийн ангилагч',
          brief:
            'Нэр авч PEP 8-ийн ангилал буцаах `pep8Kind` функц бич: бүгд том үсэг/тоо/доогуур зураас (том үсгээр эхэлсэн) → `"constant"`; ' +
            'том үсгээр эхэлсэн, доогуур зураасгүй, жижиг үсэг агуулсан → `"class"`; жижиг үсгээр эхэлсэн, зөвхөн жижиг үсэг/тоо/доогуур зураас → `"function"`; бусад → `"invalid"`.',
          fn: 'pep8Kind',
          starter: 'function pep8Kind(name) {\n  \n}\n',
          cases: [
            { args: ['MAX_FILE_UPLOAD_SIZE'], expect: 'constant' },
            { args: ['LambSquirrelCage'], expect: 'class' },
            { args: ['comp_surface_radiation'], expect: 'function' },
            { args: ['compSurface'], expect: 'invalid' },
            { args: ['lamb_Squirrel'], expect: 'invalid' },
          ],
          hint: 'Эхлээд constant-ийг (/^[A-Z][A-Z0-9_]*$/), дараа нь class-ийг (/^[A-Z][A-Za-z0-9]*$/), дараа нь function-ийг (/^[a-z][a-z0-9_]*$/) шалга.',
          solution:
            'function pep8Kind(name) {\n  if (/^[A-Z][A-Z0-9_]*$/.test(name)) return "constant";\n  if (/^[A-Z][A-Za-z0-9]*$/.test(name)) return "class";\n  if (/^[a-z][a-z0-9_]*$/.test(name)) return "function";\n  return "invalid";\n}',
        },
        {
          t: 'code',
          q: 'Mini assertEqual',
          brief:
            'unittest-ийн `assertEqual`-ийг дуурайх `assertEqual(actual, expected)` функц бич: тэнцүү бол `"OK"`, эс бөгөөс `"AssertionError: <actual> != <expected>"` мөр буцаа.',
          fn: 'assertEqual',
          starter: 'function assertEqual(actual, expected) {\n  \n}\n',
          cases: [
            { args: [4, 4], expect: 'OK' },
            { args: [8, 4], expect: 'AssertionError: 8 != 4' },
            { args: ['a', 'b'], expect: 'AssertionError: a != b' },
          ],
          hint: 'return actual === expected ? "OK" : "AssertionError: " + actual + " != " + expected;',
          solution:
            'function assertEqual(actual, expected) {\n  return actual === expected ? "OK" : "AssertionError: " + actual + " != " + expected;\n}',
        },
        {
          t: 'code',
          q: 'Тест ажиллуулагч',
          brief:
            'Тестийн нэрсийн массив авч unittest-ийн дүрмээр **ажиллах** тестүүдийн тоог буцаах `countRunnable` функц бич (зөвхөн `"test"`-ээр эхэлсэн нэр ажиллана).',
          fn: 'countRunnable',
          starter: 'function countRunnable(names) {\n  \n}\n',
          cases: [
            { args: [['test_square', 'test_doubler']], expect: 2 },
            { args: [['test_square', 'helper', 'square_test']], expect: 1 },
            { args: [[]], expect: 0 },
          ],
          hint: 'return names.filter((n) => n.startsWith("test")).length;',
          solution: 'function countRunnable(names) {\n  return names.filter((n) => n.startsWith("test")).length;\n}',
        },
        {
          t: 'code',
          q: 'Дараагийн шат',
          brief:
            'Апп хөгжүүлэлтийн шатын нэр авч **дараагийн** шатыг буцаах `nextPhase` функц бич. Дараалал: `requirement gathering, analysis, design, code and test, user and system test, production, maintenance`. ' +
            'maintenance-ийн дараа `"requirement gathering"` (шинэ feature дахин мөчлөг эхэлнэ). Танигдаагүй бол `"unknown"`.',
          fn: 'nextPhase',
          starter: 'function nextPhase(phase) {\n  \n}\n',
          cases: [
            { args: ['analysis'], expect: 'design' },
            { args: ['code and test'], expect: 'user and system test' },
            { args: ['maintenance'], expect: 'requirement gathering' },
            { args: ['deploy'], expect: 'unknown' },
          ],
          hint: 'Массивт байрлалыг indexOf-оор олоод (i + 1) % length.',
          solution:
            'function nextPhase(phase) {\n  const P = ["requirement gathering", "analysis", "design", "code and test", "user and system test", "production", "maintenance"];\n  const i = P.indexOf(phase);\n  if (i === -1) return "unknown";\n  return P[(i + 1) % P.length];\n}',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u25b1',
      kind: 'boss',
      icon: '👑',
      title: 'Python · Модуль 1 — Шалгалт',
      subtitle: 'Coding practices & packaging',
      teach: {
        lead: 'Python Flask курсийн **Модуль 1**-ийн шалгалт.',
        sections: [
          {
            h: 'Модулийн дүгнэлт',
            list: [
              '7 шат: requirement → analysis → design → code & test → user & system test → production → maintenance.',
              'Вэб апп = web server + app server + DB; **бүх вэб апп API, бүх API вэб апп биш**.',
              'PEP 8: **4 space**, хоосон мөр, оператор орчим space; snake_case / CamelCase / UPPER_CASE.',
              'Static analysis — ажиллуулахгүй шалгах; **PyLint**.',
              'unittest: **TestCase**, **test_** метод, **assertEqual**; локал → CI/CD.',
              'Module (.py) → package (**__init__.py**) → library.',
            ],
          },
        ],
        recap: ['Python-ы цехийг давлаа — дараагийнх нь Flask!'],
      },
      exercises: [
        {
          t: 'choice',
          q: 'Апп хөгжүүлэлтийн мөчлөгийн хамгийн эхний шат аль нь вэ?',
          options: ['Design', 'Requirement gathering', 'Code and test', 'Analysis'],
          a: 1,
          why: 'Requirement gathering.',
        },
        {
          t: 'choice',
          q: 'Python-д класын нэрийг хэрхэн бичихийг PEP 8 зөвлөдөг вэ?',
          options: ['snake_case', 'CamelCase', 'UPPER_CASE', 'kebab-case'],
          a: 1,
          why: 'Класс — CapWords.',
        },
        {
          t: 'tf',
          q: 'Бүх вэб апп API боловч бүх API вэб апп биш.',
          a: true,
          why: 'API нь онлайн ба офлайн аппыг хамарсан ерөнхий нэр.',
        },
        {
          t: 'choice',
          q: 'Нэгтгэсний дараа програмууд хамтдаа зөв ажиллаж буйг шалгах тест аль нь вэ?',
          options: ['Unit test', 'Integration test', 'Performance test', 'Static analysis'],
          a: 1,
          why: 'Integration testing.',
        },
        {
          t: 'blank',
          q: 'Unit test-д бодит ба хүлээгдэж буй утгыг харьцуулах түгээмэл метод бол ___.',
          bank: ['assertEqual', 'print', 'import', 'return'],
          a: 'assertEqual',
          why: 'assertEqual.',
        },
        {
          t: 'match',
          q: 'Ойлголтуудыг холбо',
          pairs: [
            ['PEP 8', 'Python-ы бичлэгийн дүрэм'],
            ['PyLint', 'Нийцлийг шалгах хэрэгсэл'],
            ['__init__.py', 'Хавтсыг package болгоно'],
            ['REST', 'API-ийн архитектур'],
          ],
        },
        {
          t: 'choice',
          q: 'Constant-ийн зөв нэр аль нь вэ?',
          options: ['maxSize', 'max_size', 'MAX_SIZE', 'MaxSize'],
          a: 2,
          why: 'Бүх том үсэг + доогуур зураас.',
        },
        {
          t: 'tf',
          q: 'Python package-ийн нэрэнд доогуур зураас хэрэглэхийг PEP 8 зөвлөдөг.',
          a: false,
          why: 'Package-д доогуур зураасаас зайлсхийнэ: mypackage.',
        },
        {
          t: 'choice',
          q: 'Production-д байгаа аппын хүсэх төлөв аль нь вэ?',
          options: ['Байнгын өөрчлөлт', 'Steady state', 'Debug mode', 'Offline'],
          a: 1,
          why: 'Steady state.',
        },
        {
          t: 'multi',
          q: 'Unit test-ийн сайн нэрлэх дүрэм',
          options: ['Файлд test-ийг урд/хойно залгах', 'Классын нэрэнд Test угтвар', 'Метод test_-ээр эхлэх', 'Файлыг test.txt гэж нэрлэх'],
          a: [0, 1, 2],
          why: 'Тест файл .py байна.',
        },
      ],
    },
  ],
}
