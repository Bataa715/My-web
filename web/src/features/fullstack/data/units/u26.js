// Нэгж 26 — Flask-ийн боомт
// Эх сурвалж: Python Flask AI Application / Module 2 (Libraries and Frameworks, Introduction to Flask,
//   Deploying Web Apps using Flask, Basic Applications and Routes, Request and Response Objects,
//   Dynamic Routes, Error Handling)

export default {
  id: 'u26',
  town: 'Flask-ийн боомт',
  title: 'Flask-аар вэб апп бүтээх',
  blurb:
    'Python-ы micro-framework Flask: route, JSON хариу, request ба response обьект, dynamic route, HTTP статус код ба алдаа боловсруулах. ' +
    'Төгсгөлд нь курсийн эцсийн шалгалт.',
  hue: 160,
  icon: '⚗️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u26l1',
      kind: 'lesson',
      icon: '🧰',
      title: 'Library vs framework, Flask-тай танилцах',
      subtitle: 'Requests, SQLAlchemy, Flask vs Django',
      teach: {
        lead:
          '**Python library** бол **хэрэгслийн хайрцаг** — тодорхой ажлыг хялбарчлах хэрэгслүүдтэй. **Framework** бол апп хөгжүүлэх **урьдчилан тодорхойлсон бүтэц** ба удирдамж. ' +
          '**Flask** бол **micro-framework** — өөр том framework шиг **opinionated биш**, тодорхой хэрэгсэлд чамайг уядаггүй.',
        sections: [
          {
            h: 'Хэрэгтэй Python library-ууд',
            table: {
              head: ['Library', 'Зориулалт'],
              rows: [
                ['**NumPy**', 'Математикийн нарийн тооцоо'],
                ['**Pandas**', 'Өгөгдөл боловсруулах, шинжлэх'],
                ['**Matplotlib**', 'Өгөгдлийг дүрслэх'],
                ['**Requests**', '**HTTP хүсэлт** илгээхийг хялбарчилна'],
                ['**BeautifulSoup**', 'Вэб хуудаснаас мэдээлэл **scrape** хийх'],
                ['**SQLAlchemy**', 'SQL toolkit ба **ORM**'],
                ['**PyTest**', 'Жижиг тестээс нарийн функционал тест хүртэл'],
              ],
            },
          },
          {
            h: 'Framework-ийн давуу тал',
            list: [
              'Бэлэн library, module, удирдамжаар **хөгжүүлэлтийг хялбарчилна**.',
              'Бэлэн **debugging** хэрэгслүүд.',
              '**Бага кодоор илүү** функционал.',
              'Суулгагдсан **өгөгдлийн сангийн интеграц**.',
              'Суулгагдсан **аюулгүй байдлын** боломжууд.',
            ],
            note: '**Framework** = аппын үндсэн **урсгал ба архитектур** → бүтэн апп. **Library** = зөвхөн **тодорхой функционал**. Жишээ framework: **Django, Flask, Web2Py**.',
          },
          {
            h: 'Flask-ийн түүх ба онцлог',
            p: [
              '**Armin Ronacher** 2004 онд **1-р сарын 4-ний биш, 4-р сарын 1-ний хошигнол (April Fool’s joke)** болгож бүтээсэн ч хэрэглэхэд хялбар, өргөтгөх боломжтой тул хурдан түгсэн. ' +
                'Курст **Flask 2.2.2** ашиглах бөгөөд **Python 3.7**-оос дээш шаардлагатай.',
            ],
            list: [
              'Development горимын **web server** ба **debugger** (браузерт interactive traceback).',
              'Стандарт Python **logging**.',
              '**Testing** — PyTest, coverage-тэй test-driven хөгжүүлэлт.',
              '**Request ба response** обьектод хандах.',
              '**Static asset** (CSS, JS, зураг), **Jinja** template-ээр динамик хуудас.',
              '**Routing**, dynamic URL (RESTful-д), redirect, **глобал error handler**, **session** удирдлага.',
            ],
          },
          {
            h: 'Community extension ба dependency',
            table: {
              head: ['Extension', 'Юу нэмэх'],
              rows: [
                ['Flask-SQLAlchemy', 'ORM дэмжлэг'],
                ['Flask-Mail', 'SMTP мэйл сервер'],
                ['Flask-Admin', 'Админ интерфэйс'],
                ['Flask-Uploads', 'Файл байршуулалт'],
                ['Flask-CORS', 'Cross-Origin Resource Sharing'],
                ['Flask-Migrate', 'DB migration'],
                ['Flask-User', 'Authentication, authorization'],
                ['Marshmallow', 'Serialization / deserialization'],
                ['Celery', 'Background task queue'],
              ],
            },
            p: [
              'Суулгагдсан dependency: **Werkzeug** (WSGI — Python апп ба серверийн стандарт интерфэйс), **Jinja** (template), **MarkupSafe** (injection-аас хамгаалж escape хийнэ), ' +
                '**ItsDangerous** (өгөгдлийг найдвартай гарын үсэглэж, session cookie хамгаална), **Click** (command-line, `flask` команд). Харах: `pip freeze`.',
            ],
            example: 'python3 -m venv venv\nsource venv/bin/activate\npip install Flask==2.2.2   # хувилбарыг pin хий',
            note: 'Хувилбарыг **pin** хийснээр апп dev, staging, production-д **адилхан** сэргэж, автомат шинэчлэлтээс шинэ алдаа орохгүй.',
          },
          {
            h: 'Flask vs Django',
            table: {
              head: ['', 'Flask', 'Django'],
              rows: [
                ['Хэмжээ', '**Хөнгөн, micro**', '**Full-stack**'],
                ['Юу өгөх', 'Зөвхөн **үндсэн** dependency; extension-оор нэм', 'Full-stack аппад хэрэгтэй **бүгдийг**'],
                ['Хандлага', '**Уян хатан**, plug-and-play', '**Opinionated** — ихэнх шийдвэрийг гаргаж өгнө'],
              ],
            },
          },
        ],
        terms: [
          ['Library', 'Тодорхой функционалын хэрэгслийн хайрцаг.'],
          ['Framework', 'Аппын урсгал, архитектурыг өгдөг урьдчилсан бүтэц.'],
          ['Micro-framework', 'Хамгийн бага dependency-тэй, өргөтгөх боломжтой framework.'],
          ['WSGI', 'Web Server Gateway Interface — Python апп ба серверийн стандарт интерфэйс (Werkzeug).'],
          ['Jinja', 'Flask-ийн template хэл.'],
          ['venv', 'Python-ы virtual environment үүсгэх module.'],
        ],
        recap: [
          '**Library** = тодорхой функц; **framework** = бүтэн аппын бүтэц.',
          'Requests (HTTP), BeautifulSoup (scrape), SQLAlchemy (ORM), PyTest (тест).',
          'Flask = **micro**, opinionated биш; **Werkzeug, Jinja, MarkupSafe, ItsDangerous, Click**.',
          '**venv** + хувилбар **pin**; Flask (уян) vs Django (full-stack, opinionated).',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Library-г зориулалттай нь холбо',
          pairs: [
            ['Requests', 'HTTP хүсэлт илгээх'],
            ['BeautifulSoup', 'Вэб хуудаснаас мэдээлэл scrape хийх'],
            ['SQLAlchemy', 'SQL toolkit ба ORM'],
            ['PyTest', 'Тест бичих framework'],
          ],
        },
        {
          t: 'choice',
          q: 'Flask-ийн аль dependency нь WSGI-г хэрэгжүүлдэг вэ?',
          options: ['Jinja', 'Werkzeug', 'Click', 'MarkupSafe'],
          a: 1,
          why: 'Werkzeug implements WSGI.',
        },
        {
          t: 'tf',
          q: 'Django бол Flask-аас илүү opinionated, full-stack framework.',
          a: true,
          why: 'Django ихэнх шийдвэрийг хөгжүүлэгчийн оронд гаргадаг.',
        },
        {
          t: 'choice',
          q: 'Dependency-ийн хувилбарыг pin хийх гол шалтгаан юу вэ?',
          options: [
            'Апп хурдан ажиллана',
            'Апп өөр орчинд адилхан сэргэж, автомат шинэчлэлтээс шинэ алдаа орохгүй',
            'Python шаардлагагүй болно',
            'Аюулгүй байдал унтарна',
          ],
          a: 1,
          why: 'Reproducible орчин.',
        },
        {
          t: 'match',
          q: 'Flask-ийн extension-ыг үүрэгтэй нь холбо',
          pairs: [
            ['Flask-CORS', 'Cross-origin хүсэлт'],
            ['Flask-Mail', 'SMTP мэйл'],
            ['Flask-Migrate', 'DB migration'],
            ['Celery', 'Background task queue'],
          ],
        },
        {
          t: 'blank',
          q: 'Untrusted оролтыг escape хийж injection-аас хамгаалдаг Flask dependency бол ___.',
          bank: ['MarkupSafe', 'Click', 'Werkzeug', 'Celery'],
          a: 'MarkupSafe',
          why: 'MarkupSafe нь Jinja-тай хамт ирдэг.',
        },
        {
          t: 'choice',
          q: 'Framework ба library-ийн гол ялгаа аль нь вэ?',
          options: [
            'Framework бүтэн аппын урсгал, архитектурыг өгнө; library зөвхөн тодорхой функц',
            'Library том, framework жижиг',
            'Ялгаагүй',
            'Framework зөвхөн тестэд',
          ],
          a: 0,
          why: 'Framework enables you to build the complete application.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26l2',
      kind: 'lesson',
      icon: '🚀',
      title: 'Анхны Flask апп ба route',
      subtitle: 'CRUD, @app.route, JSON, config',
      teach: {
        lead: 'Flask нь **CRUD**-ийг HTTP хүсэлтээр дэмждэг. Анхны аппаа бүтээж, route нэмж, **JSON** буцааж, тохиргоогоо хийе.',
        sections: [
          {
            h: 'CRUD ба HTTP method',
            table: {
              head: ['Үйлдэл', 'Method'],
              rows: [
                ['**Create**', '**POST** — жишээ нь хэрэглэгч үүсгэх'],
                ['**Read**', '**GET**'],
                ['**Update**', '**PUT, PATCH**'],
                ['**Delete**', '**DELETE**'],
              ],
            },
            note: 'Бодит практикт олон вэб апп **үүсгэх, шинэчлэх, устгахад POST**, **уншихад GET** хэрэглэдэг.',
          },
          {
            h: 'Hello world апп',
            example:
              '# app.py\nfrom flask import Flask\n\napp = Flask(__name__)\n\n\n@app.route("/")\ndef hello():\n    return "<b>My first Flask application in action!</b>"\n\n\nif __name__ == "__main__":\n    app.run(debug=True)',
            numbered: [
              '`pip install flask`',
              '`from flask import Flask` — Flask **класс**ыг flask **module**-аас импортлох.',
              '`app = Flask(__name__)` — апп обьект; `app` бол зүгээр **нэр**.',
              '`@app.route("/")` — **decorator**-оор route тодорхойлох. Method заагаагүй бол **GET**.',
              'Функц мөр (эсвэл HTML) **буцаана**.',
              '`__name__ == "__main__"` үед `app.run(debug=True)`.',
            ],
          },
          {
            h: 'Ажиллуулах',
            example: 'export FLASK_APP=app.py\nexport FLASK_ENV=development   # Flask 2.3-д deprecated\nflask run\n\n# эсвэл\nflask --app app --debug run',
            list: [
              'Анхдагч порт **5000** → `http://localhost:5000` (127.0.0.1:5000).',
              'Developer tools: method **GET**, статус **200**, content type **text/html**, сервер **Werkzeug**.',
              '`--debug` нь development горим + файл өөрчлөгдөхөд **автомат restart**.',
            ],
          },
          {
            h: 'JSON буцаах 2 арга',
            example:
              'from flask import jsonify\n\n@app.route("/")\ndef index():\n    return {"message": "Hello"}          # dict → JSON\n\n@app.route("/v2")\ndef index2():\n    return jsonify(message="Hello")       # jsonify',
            p: ['Хоёулаа статус **200**, content type **application/json** буцаана. Класс гэх мэт нарийн обьект буцаавал **serialize** хийгдэх боломжтой эсэхийг шалга.'],
          },
          {
            h: 'Тохиргоо (config)',
            table: {
              head: ['Түлхүүр', 'Утга'],
              rows: [
                ['ENV', 'production эсвэл development'],
                ['DEBUG', 'Debug горим'],
                ['TESTING', 'Тестийн горим'],
                ['**SECRET_KEY**', 'Session cookie-д **гарын үсэг** зурна'],
                ['SESSION_COOKIE_NAME', 'Session cookie-ийн нэр'],
                ['SERVER_NAME', 'Host ба port'],
                ['JSONIFY', 'Анхдагч нь application/json'],
              ],
            },
            p: ['Тохиргоог `app.config` обьектод шууд, **environment variable**-аас, эсвэл тусдаа JSON файлаас `from_file`-аар ачаална.'],
          },
          {
            h: 'Template ба static',
            list: [
              'Flask **templates/** хавтсаас HTML template хайна; `render_template("sample.html")`.',
              'Зураг, CSS, JS — **static/** хавтсанд (өөр нэр өгвөл тодорхой заана).',
              '**Dynamic** хуудас URL эсвэл request параметрээс утга авч бөглөгдөнө.',
              'Том аппад: module хавтас, config файл, static, templates, **tests** хавтас, virtual env.',
            ],
          },
        ],
        terms: [
          ['@app.route', 'URL-ийг функцтэй холбох decorator.'],
          ['Decorator', '@ тэмдэгтэй, функцийн зан төлөвийг өргөтгөх Python бичлэг.'],
          ['jsonify', 'Түлхүүр-утгаас JSON хариу үүсгэх Flask функц.'],
          ['FLASK_APP', 'Гол серверийн файлыг заах environment variable.'],
          ['SECRET_KEY', 'Session cookie-д гарын үсэг зурах түлхүүр.'],
          ['render_template', 'templates/ хавтсаас HTML render хийх.'],
        ],
        recap: [
          'CRUD: **POST** (create), **GET** (read), **PUT/PATCH** (update), **DELETE**.',
          '`app = Flask(__name__)` → `@app.route("/")` → буцаах; анхдагч method **GET**.',
          '`flask run` → **localhost:5000**; `--debug` = auto-restart.',
          'JSON: **dict** эсвэл **jsonify** → application/json; config: app.config, env, from_file.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'CRUD үйлдлийг HTTP method-той нь холбо',
          pairs: [
            ['Create', 'POST'],
            ['Read', 'GET'],
            ['Update', 'PUT / PATCH'],
            ['Delete', 'DELETE'],
          ],
        },
        {
          t: 'choice',
          q: '`@app.route("/")`-д method заагаагүй бол аль method-д хариулах вэ?',
          options: ['POST', 'GET', 'PUT', 'Бүгд'],
          a: 1,
          why: 'Анхдагч нь GET.',
        },
        {
          t: 'order',
          q: 'Анхны Flask апп бүтээх алхмуудыг эрэмбэл',
          items: [
            'pip install flask',
            'from flask import Flask',
            'app = Flask(__name__)',
            '@app.route("/") decorator-тай функц бичих',
            'app.run(debug=True)',
          ],
          why: 'Зөв дараалал.',
        },
        {
          t: 'blank',
          q: 'Flask апп анхдагчаар ___ порт дээр ажиллана.',
          bank: ['5000', '8080', '3000', '80'],
          a: '5000',
          why: 'http://localhost:5000.',
        },
        {
          t: 'choice',
          q: 'Python dict буцаахад Flask ямар content type-тай хариу өгөх вэ?',
          options: ['text/html', 'application/json', 'text/plain', 'image/png'],
          a: 1,
          why: 'Flask dict-ийг JSON болгоно.',
        },
        {
          t: 'tf',
          q: '`--debug` горим файл өөрчлөгдөхөд серверийг автоматаар дахин эхлүүлдэг.',
          a: true,
          why: 'Automatic restarts when source files are changed.',
        },
        {
          t: 'choice',
          q: 'Session cookie-д гарын үсэг зурахад аль тохиргоог ашиглах вэ?',
          options: ['DEBUG', 'SECRET_KEY', 'SERVER_NAME', 'TESTING'],
          a: 1,
          why: 'SECRET_KEY.',
        },
        {
          t: 'tf',
          q: 'Flask HTML template-ийг анхдагчаар templates/ хавтсаас хайдаг.',
          a: true,
          why: 'Templates directory under the root.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26l3',
      kind: 'lesson',
      icon: '📨',
      title: 'Request ба response обьект',
      subtitle: 'methods, args, get(), make_response, redirect, abort',
      teach: {
        lead: 'Flask руу ирэх **HTTP дуудлага бүр** `Flask.Request` классаас үүссэн **request обьект**-той, мөн буцах хариу нь **response обьект**.',
        sections: [
          {
            h: 'Route-ийн method тохируулах',
            example:
              '@app.route("/health", methods=["GET", "POST"])\ndef health():\n    if request.method == "GET":\n        return {"status": "OK", "method": "GET"}\n    return {"status": "OK", "method": "POST"}',
          },
          {
            h: 'Request обьектын мэдээлэл',
            table: {
              head: ['Attribute', 'Утга'],
              rows: [
                ['server', 'Серверийн (host, port) tuple'],
                ['headers / url', 'Header-ууд ба хүссэн нөөц'],
                ['access_route', 'Олон дамжсан хүсэлтийн IP-ууд'],
                ['full_path', 'Query string-тэй бүтэн зам'],
                ['is_secure', '**HTTPS/WSS** бол true'],
                ['is_json', 'JSON өгөгдөлтэй бол true'],
                ['cookies', 'Cookie-уудын dictionary'],
              ],
            },
            p: ['Header-ээс: **Cache-Control, Accept, Accept-Encoding, User-Agent, Accept-Language, Host**.'],
          },
          {
            h: 'Өгөгдөл авах',
            table: {
              head: ['Метод', 'Юу өгөх'],
              rows: [
                ['`get_data()`', 'POST-ийн өгөгдлийг **bytes** (өөрөө parse)'],
                ['`get_json()`', 'POST-ийг **JSON** болгож'],
                ['`args`', '**Query параметр** dictionary'],
                ['`json`', 'Өгөгдлийг dictionary болгоно'],
                ['`files`', 'Байршуулсан **файлууд**'],
                ['`form`', '**Form**-оор илгээсэн утгууд'],
                ['`values`', '**args + form** нийлүүлсэн'],
              ],
            },
          },
          {
            h: 'Утга задлах: index vs get()',
            example:
              '# /?course=Capstone&rating=10\ncourse = request.args["course"]       # байхгүй бол 400 Bad Request\nrating = request.args.get("rating")   # байхгүй бол None',
            note: 'Буцах төрөл нь **MultiDict, ImmutableMultiDict, CombinedMultiDict** — dictionary шиг ажиллана. **Index** нь түлхүүр байхгүй үед **400**-аар зогсоно; **get()** нь **None** буцаана.',
          },
          {
            h: 'Response обьект',
            list: [
              'Attribute: **status_code, headers, content_type, content_length, content_encoding, mimetype, expires**.',
              'Метод: **set_cookie**, **delete_cookie**.',
              'Route-оос өгөгдөл буцаахад **200** статустай **HTML** response автоматаар үүснэ; **jsonify** ч мөн.',
              '`make_response()` — **custom** хариу.',
              '`redirect()` — **302** статустай өөр URL руу шилжүүлнэ.',
              '`abort()` — **алдааны** нөхцөлтэй хариу.',
            ],
          },
        ],
        terms: [
          ['request', 'Ирсэн HTTP хүсэлтийн обьект.'],
          ['request.args', 'Query параметрүүд.'],
          ['request.form', 'Form-оор илгээсэн утгууд.'],
          ['make_response', 'Custom response үүсгэх.'],
          ['redirect', '302 статустайгаар өөр URL руу шилжүүлэх.'],
          ['abort', 'Алдааны статустай хариу буцаах.'],
        ],
        recap: [
          '`methods=["GET", "POST"]`; `request.method`-оор ялга.',
          'Өгөгдөл: **args** (query), **form**, **json**, **files**, **values**.',
          '`args["x"]` → байхгүй бол **400**; `args.get("x")` → **None**.',
          'Response: **make_response**, **redirect (302)**, **abort**; set/delete_cookie.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: 'Query параметр байхгүй үед `request.args.get("rating")` юу буцаах вэ?',
          options: ['400 алдаа', 'None', '0', 'Хоосон мөр'],
          a: 1,
          why: 'get() нь None буцаана; index бол 400.',
        },
        {
          t: 'choice',
          q: 'Query параметр байхгүй үед `request.args["course"]` юу болох вэ?',
          options: ['None буцаана', '400 Bad Request', '200 OK', '302 redirect'],
          a: 1,
          why: 'Index нь алдаа өгч 400 буцаана.',
        },
        {
          t: 'match',
          q: 'Request-ийн хэсгийг агуулгатай нь холбо',
          pairs: [
            ['args', 'Query параметрүүд'],
            ['form', 'Form-ын утгууд'],
            ['files', 'Байршуулсан файлууд'],
            ['values', 'args + form'],
          ],
        },
        {
          t: 'blank',
          q: '`redirect()` нь ___ статус кодтой хариу буцаана.',
          bank: ['302', '200', '404', '500'],
          a: '302',
          why: 'Redirect = 302.',
        },
        {
          t: 'tf',
          q: 'HTTPS-ээр ирсэн хүсэлтэд request.is_secure нь true байна.',
          a: true,
          why: 'HTTPS эсвэл WSS бол true.',
        },
        {
          t: 'choice',
          q: 'Route-ийг GET ба POST хоёуланд хариулдаг болгохын тулд юу бичих вэ?',
          options: ['@app.route("/health", methods=["GET", "POST"])', '@app.get_post("/health")', '@app.route("/health", type="both")', 'Тийм боломжгүй'],
          a: 0,
          why: 'methods аргумент.',
        },
        {
          t: 'multi',
          q: 'Response обьектын методууд',
          options: ['set_cookie', 'delete_cookie', 'get_json', 'args'],
          a: [0, 1],
          why: 'get_json, args нь request-ийнх.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26l4',
      kind: 'lesson',
      icon: '🛣️',
      title: 'Dynamic route ба гадаад API',
      subtitle: '<isbn>, <int:id>, <uuid:id>, requests',
      teach: {
        lead: 'RESTful API-д **resource-id**-г URL-ийн хэсэг болгон илгээдэг. Flask нь үүнд **dynamic routing**-ийг санал болгоно. Мөн **requests** library-аар гадаад API дуудаж болно.',
        sections: [
          {
            h: 'Гадаад API дуудах',
            example:
              'import requests\n\n@app.route("/author")\ndef author():\n    res = requests.get("https://openlibrary.org/search/authors.json?q=Michael Crichton")\n    if res.status_code == 200:\n        return res.json()\n    elif res.status_code == 404:\n        return {"message": "Something went wrong"}, 404\n    return {"message": "Server error"}, 500',
            p: ['Үр дүнг шууд буцааж эсвэл **боловсруулж** болно.'],
          },
          {
            h: 'Dynamic route',
            example:
              '@app.route("/book/<isbn>")\ndef book(isbn):\n    res = requests.get(f"https://openlibrary.org/isbn/{isbn}.json")\n    return res.json()\n\n@app.route("/terminals/<string:airport>")\ndef terminals(airport): ...\n\n@app.route("/network/<uuid:uuid>")\ndef network(uuid): ...',
            p: ['ISBN-ийг кодонд **hard-code** хийхийн оронд client **URL-ийн хэсэг** болгон илгээнэ.'],
          },
          {
            h: 'Параметрийн төрлүүд',
            table: {
              head: ['Төрөл', 'Тайлбар'],
              rows: [
                ['`string`', 'Мөр (анхдагч)'],
                ['`int`', 'Бүхэл тоо'],
                ['`float`', 'Бутархай тоо'],
                ['`path`', 'Вэб зам эсвэл хавтасны зам (/ агуулж болно)'],
                ['`uuid`', 'Давтагдашгүй ID (GUID)'],
              ],
            },
            note: 'Flask төрлийг ашиглан ирж буй хүсэлтийг **шалгадаг** — `<int:id>`-д үсэг ирвэл route таарахгүй.',
          },
        ],
        terms: [
          ['Dynamic route', 'URL-ийн хувьсах хэсэг — <isbn>.'],
          ['Converter', 'Параметрийн төрөл: string, int, float, path, uuid.'],
          ['UUID', 'Universally Unique Identifier — давтагдашгүй ID.'],
          ['requests', 'Python-ы HTTP хүсэлтийн library.'],
        ],
        recap: [
          '`requests.get(...)` → статусыг шалгаад JSON эсвэл алдаа буцаа.',
          'Dynamic route: `/book/<isbn>` — утга функцэд **аргумент** болж ирнэ.',
          'Төрөл: **string, int, float, path, uuid** — Flask шалгана.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: '`@app.route("/book/<isbn>")`-д `/book/12345` хүсэлт ирэхэд `isbn` юу байх вэ?',
          options: ['"12345"', '"book"', 'None', '"/book/12345"'],
          a: 0,
          why: 'Хувьсах хэсэг функцэд аргумент болно.',
        },
        {
          t: 'match',
          q: 'Converter-ийг утгатай нь холбо',
          pairs: [
            ['int', 'Бүхэл тоо'],
            ['float', 'Бутархай тоо'],
            ['path', 'Хавтас/вэб зам'],
            ['uuid', 'Давтагдашгүй ID'],
          ],
        },
        {
          t: 'tf',
          q: '`<int:id>` route-д `/item/abc` хүсэлт ирвэл тэр route таарахгүй.',
          a: true,
          why: 'Flask төрлөөр шалгадаг тул abc нь int биш — route таарахгүй.',
        },
        {
          t: 'blank',
          q: 'Python-оос гадаад API руу HTTP хүсэлт илгээхэд ___ library ашиглана.',
          bank: ['requests', 'jinja', 'click', 'pandas'],
          a: 'requests',
          why: 'requests library.',
        },
        {
          t: 'choice',
          q: 'ISBN-ийг кодонд hard-code хийхийн оронд юу хэрэглэх вэ?',
          options: ['Dynamic route', 'Static файл', 'Global хувьсагч', 'Cookie'],
          a: 0,
          why: 'Client ISBN-ийг URL-д илгээнэ.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26l5',
      kind: 'lesson',
      icon: '🚦',
      title: 'HTTP статус ба алдаа боловсруулах',
      subtitle: '1xx–5xx, 200/201/204/400/401/403/404/405/500, errorhandler',
      teach: {
        lead: 'HTTP хариу бүр **гурван оронтой статус код**-той; client түүнийг уншиж хариу үйлдэл хийнэ. Хүчинтэй код **100–599**, **100-аар** ангилагдана.',
        sections: [
          {
            h: 'Ангиллууд',
            table: {
              head: ['Муж', 'Утга'],
              rows: [
                ['**1xx**', 'Хүлээн авсан — **мэдээллийн**'],
                ['**2xx**', 'Хүлээн авч **амжилттай** гүйцэтгэсэн'],
                ['**3xx**', '**Redirect**'],
                ['**4xx**', '**Хүсэлтийн** (client) алдаа'],
                ['**5xx**', '**Серверийн** алдаа'],
              ],
            },
          },
          {
            h: 'Түгээмэл кодууд',
            table: {
              head: ['Код', 'Утга'],
              rows: [
                ['**200**', 'Амжилттай (анхдагч)'],
                ['**201**', 'Нөөц **үүсгэгдсэн**'],
                ['**202**', 'Хүлээн авсан, **боловсруулж** байна (batch)'],
                ['**204**', 'Амжилттай, **агуулгагүй** — хэрэглэгч хуудсандаа үлдэнэ'],
                ['**400**', '**Буруу хүсэлт** — параметр дутуу/буруу'],
                ['**401**', 'Credential **дутуу эсвэл буруу**'],
                ['**403**', 'Credential **хангалтгүй**'],
                ['**404**', 'Нөөц **олдсонгүй**'],
                ['**405**', 'Үйлдэл **дэмжигдэхгүй**'],
                ['**500**', '**Серверийн** алдаа'],
              ],
            },
          },
          {
            h: 'Статус буцаах',
            example:
              '@app.route("/")\ndef index():\n    return "<b>My first application in action</b>", 200   # tuple\n\n@app.route("/v2")\ndef index2():\n    return make_response("<b>...</b>", 200)\n\n@app.route("/search")\ndef search():\n    q = request.args.get("q")\n    if not q:\n        return {"message": "input parameter missing"}, 422\n    resource = fetch_from_database(q)\n    if resource:\n        return resource                      # 200\n    return {"message": "resource not found"}, 404',
          },
          {
            h: 'Апп түвшний error handler',
            example:
              '@app.errorhandler(404)\ndef not_found(e):\n    return {"message": "API not found"}, 404\n\n@app.errorhandler(500)\ndef server_error(e):\n    return {"message": "Something went wrong on the server"}, 500',
          },
        ],
        terms: [
          ['Status code', 'HTTP хариуны 3 оронтой үр дүнгийн код.'],
          ['201 Created', 'Нөөц амжилттай үүссэн.'],
          ['204 No Content', 'Амжилттай, агуулгагүй.'],
          ['401 vs 403', 'Credential байхгүй/буруу vs хангалтгүй.'],
          ['@app.errorhandler', 'Апп түвшний алдаа боловсруулагч.'],
        ],
        recap: [
          '1xx мэдээлэл · **2xx амжилт** · 3xx redirect · **4xx client** · **5xx server**.',
          '200, **201** (created), 202, **204** (no content), **400, 401, 403, 404**, 405, **500**.',
          'Статусыг **tuple** эсвэл **make_response**-оор; анхдагч **200**.',
          '`@app.errorhandler(404)` — апп түвшинд.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Статус кодыг утгатай нь холбо',
          pairs: [
            ['201', 'Нөөц үүсгэгдсэн'],
            ['204', 'Амжилттай, агуулгагүй'],
            ['401', 'Credential дутуу/буруу'],
            ['404', 'Нөөц олдсонгүй'],
            ['500', 'Серверийн алдаа'],
          ],
        },
        {
          t: 'choice',
          q: '4xx ангиллын кодууд юуг илэрхийлдэг вэ?',
          options: ['Амжилт', 'Redirect', 'Хүсэлтийн (client) алдаа', 'Серверийн алдаа'],
          a: 2,
          why: '400–499 = request error.',
        },
        {
          t: 'choice',
          q: 'Credential байгаа ч хүсэлтийг гүйцэтгэхэд хангалтгүй бол ямар код буцаах вэ?',
          options: ['401', '403', '404', '405'],
          a: 1,
          why: '403 Forbidden.',
        },
        {
          t: 'tf',
          q: 'Flask route-оос зүгээр утга буцаахад анхдагчаар 200 статус илгээгдэнэ.',
          a: true,
          why: 'Flask implicitly returns 200.',
        },
        {
          t: 'blank',
          q: 'Апп түвшинд 404 алдааг боловсруулахын тулд `@app.___(404)` decorator ашиглана.',
          bank: ['errorhandler', 'route', 'abort', 'redirect'],
          a: 'errorhandler',
          why: '@app.errorhandler(404).',
        },
        {
          t: 'choice',
          q: 'Batch боловсруулалтад хүсэлтийг хүлээн авч, явагдаж байгааг илэрхийлэх код аль нь вэ?',
          options: ['200', '201', '202', '204'],
          a: 2,
          why: '202 Accepted.',
        },
        {
          t: 'choice',
          q: 'Статус кодыг хариутай хамт буцаах нэг арга аль нь вэ?',
          options: ['return "body", 404', 'return 404("body")', 'status = 404 гэж глобал хувьсагч', 'print(404)'],
          a: 0,
          why: 'Tuple хэлбэрээр.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26l6',
      kind: 'code',
      icon: '⌨️',
      title: 'Flask-ийн логик код',
      subtitle: 'Статус ангилагч, route matcher, query parser — Python-оор',
      teach: {
        lead:
          'Flask дотор ажилладаг логикуудыг **Python**-оор өөрөө бичиж үзье: статус кодыг ангилах, **dynamic route** таарах эсэх, ' +
          '**query string**-ээс утга авах, CRUD-ыг HTTP method руу хөрвүүлэх. Ингэснээр framework «ид шид» биш болно.',
        sections: [
          {
            h: 'Route таарах санаа',
            p: ['Pattern ба замыг `/`-ээр хувааж, хэсэг бүрийг харьцуул. `<нэр>` хэсэг бол **параметр**, бусад нь **яг ижил** байх ёстой.'],
            code: {
              lang: 'python',
              src: 'print("/book/<isbn>".split("/"))   # [\'\', \'book\', \'<isbn>\']\nprint("/book/123".split("/"))      # [\'\', \'book\', \'123\']\n\nseg = "<isbn>"\nprint(seg.startswith("<") and seg.endswith(">"), seg[1:-1])',
            },
          },
          {
            h: 'Query string задлах',
            code: {
              lang: 'python',
              src: 'query = "course=Capstone&rating=10"\npairs = [kv.split("=", 1) for kv in query.split("&")]\nprint(pairs)\nprint(dict(pairs).get("rating"), dict(pairs).get("missing"))',
            },
            note: 'Бодит Flask-д `request.args.get("rating")` яг ингэж ажилладаг: түлхүүр байхгүй бол `None`.',
          },
        ],
        terms: [
          ['str.split', 'Мөрийг тусгаарлагчаар хуваах.'],
          ['//', 'Бүхэл хуваалт: `404 // 100 == 4`.'],
          ['dict.get', 'Түлхүүр байхгүй бол алдаа биш `None` (эсвэл өгсөн анхны утга) буцаана.'],
        ],
        recap: ['Статусын ангилал = **code // 100**.', 'Route = хэсэг бүрийг харьцуулах; `<...>` = параметр.', 'Query = `&`-ээр, дараа нь `=`-ээр хуваах.'],
      },
      exercises: [
        {
          t: 'code',
          lang: 'python',
          q: 'HTTP статусын ангилал',
          brief:
            'Статус код авч ангиллыг буцаах `status_class(code)` функц бич: 100–199 → `"informational"`, 200–299 → `"success"`, 300–399 → `"redirect"`, 400–499 → `"client error"`, 500–599 → `"server error"`, бусад → `"invalid"`.',
          fn: 'status_class',
          starter: 'def status_class(code):\n    pass\n',
          cases: [
            { args: [200], expect: 'success' },
            { args: [302], expect: 'redirect' },
            { args: [404], expect: 'client error' },
            { args: [500], expect: 'server error' },
            { args: [101], expect: 'informational' },
            { args: [700], expect: 'invalid' },
          ],
          hint: '`names = {1: "informational", 2: "success", ...}` гээд `names.get(code // 100, "invalid")` — гэхдээ 100-аас бага, 599-өөс их кодыг эхэлж шалга.',
          solution:
            'def status_class(code):\n    if code < 100 or code > 599:\n        return "invalid"\n    names = {1: "informational", 2: "success", 3: "redirect", 4: "client error", 5: "server error"}\n    return names[code // 100]',
        },
        {
          t: 'code',
          lang: 'python',
          q: 'Dynamic route matcher',
          brief:
            'Flask pattern (`"/book/<isbn>"`) ба замыг (`"/book/123"`) авч таарвал параметрүүдийн dict (`{"isbn": "123"}`), таарахгүй бол `None` буцаах `match_route(pattern, path)` функц бич.',
          fn: 'match_route',
          starter: 'def match_route(pattern, path):\n    pass\n',
          cases: [
            { args: ['/book/<isbn>', '/book/123'], expect: { isbn: '123' } },
            { args: ['/user/<name>/posts/<id>', '/user/bat/posts/7'], expect: { name: 'bat', id: '7' } },
            { args: ['/book/<isbn>', '/author/123'], expect: null },
            { args: ['/health', '/health'], expect: {} },
            { args: ['/book/<isbn>', '/book/1/extra'], expect: null },
          ],
          hint: 'Хоёуланг `/`-ээр хувааж уртыг харьцуул. Хэсэг бүрт: `<`-ээр эхэлбэл `params[нэр] = утга`, үгүй бол ижил биш үед `None`.',
          solution:
            'def match_route(pattern, path):\n    p, s = pattern.split("/"), path.split("/")\n    if len(p) != len(s):\n        return None\n    params = {}\n    for a, b in zip(p, s):\n        if a.startswith("<") and a.endswith(">"):\n            params[a[1:-1]] = b\n        elif a != b:\n            return None\n    return params',
        },
        {
          t: 'code',
          lang: 'python',
          q: 'request.args.get()',
          brief: 'Query string (`"course=Capstone&rating=10"`) ба түлхүүр авч утгыг буцаах `args_get(query, key)` функц бич. Түлхүүр байхгүй эсвэл query хоосон бол `None`.',
          fn: 'args_get',
          starter: 'def args_get(query, key):\n    pass\n',
          cases: [
            { args: ['course=Capstone&rating=10', 'rating'], expect: '10' },
            { args: ['course=Capstone&rating=10', 'course'], expect: 'Capstone' },
            { args: ['course=Capstone', 'rating'], expect: null },
            { args: ['', 'q'], expect: null },
          ],
          hint: 'Хоосон query-г эхлээд шалга. Дараа нь `for pair in query.split("&"):` → `k, _, v = pair.partition("=")`.',
          solution:
            'def args_get(query, key):\n    if not query:\n        return None\n    for pair in query.split("&"):\n        k, _, v = pair.partition("=")\n        if k == key:\n            return v\n    return None',
        },
        {
          t: 'code',
          lang: 'python',
          q: 'CRUD → HTTP method',
          brief:
            'CRUD үйлдлийн нэр авч харгалзах HTTP method-ыг буцаах `crud_method(action)` функц бич: create → `"POST"`, read → `"GET"`, update → `"PUT"`, delete → `"DELETE"`. Том жижиг үсэг ялгахгүй; бусад → `"UNKNOWN"`.',
          fn: 'crud_method',
          starter: 'def crud_method(action):\n    pass\n',
          cases: [
            { args: ['create'], expect: 'POST' },
            { args: ['Read'], expect: 'GET' },
            { args: ['UPDATE'], expect: 'PUT' },
            { args: ['delete'], expect: 'DELETE' },
            { args: ['patch'], expect: 'UNKNOWN' },
          ],
          hint: 'dict + `.get(action.lower(), "UNKNOWN")`',
          solution: 'def crud_method(action):\n    methods = {"create": "POST", "read": "GET", "update": "PUT", "delete": "DELETE"}\n    return methods.get(action.lower(), "UNKNOWN")',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26b1',
      kind: 'boss',
      icon: '🎓',
      title: 'Python & Flask — Эцсийн шалгалт',
      subtitle: 'Курсийн бүх модуль',
      teach: {
        lead: 'Python Flask курсийн **эцсийн шалгалт**. Модуль 3 (Watson AI-тай апп) нь практик төсөл тул энд Модуль 1, 2-ийг хамарна.',
        sections: [
          {
            h: 'Курсийн дүгнэлт',
            table: {
              head: ['Сэдэв', 'Санаж авах'],
              rows: [
                ['Мөчлөг', 'requirement → analysis → design → code & test → user & system test → production → maintenance'],
                ['Вэб апп / API', 'Бүх вэб апп API, бүх API вэб апп биш; REST, SOAP'],
                ['PEP 8', '4 space; snake_case функц, CamelCase класс, UPPER constant; PyLint'],
                ['Тест / package', 'unittest.TestCase, test_, assertEqual; __init__.py'],
                ['Flask', 'Micro; Werkzeug, Jinja; @app.route (анхдагч GET); jsonify; port 5000'],
                ['Request / response', 'args, form, json; get() → None; redirect 302; make_response; abort'],
                ['Route / алдаа', '<int:id>, <uuid:id>; 2xx/4xx/5xx; @app.errorhandler'],
              ],
            },
          },
        ],
        recap: ['Flask-ийн боомтыг давлаа — одоо AI апп бүтээхэд бэлэн!'],
      },
      exercises: [
        {
          t: 'choice',
          q: 'Flask-ийг ямар төрлийн framework гэж ангилдаг вэ?',
          options: ['Full-stack', 'Micro-framework', 'Front-end', 'Testing'],
          a: 1,
          why: 'Flask = micro-framework.',
        },
        {
          t: 'choice',
          q: 'Шинэ хэрэглэгч үүсгэх API-д ямар HTTP method ба амжилтын код тохирох вэ?',
          options: ['GET, 200', 'POST, 201', 'DELETE, 204', 'PUT, 404'],
          a: 1,
          why: 'Create = POST, created = 201.',
        },
        {
          t: 'choice',
          q: 'JSON хариу буцаах Flask функц аль нь вэ?',
          options: ['render_template', 'jsonify', 'redirect', 'abort'],
          a: 1,
          why: 'jsonify.',
        },
        {
          t: 'tf',
          q: 'Unit test классын test-ээр эхлээгүй методууд автоматаар ажилладаггүй.',
          a: true,
          why: 'Only functions that start with test are run.',
        },
        {
          t: 'match',
          q: 'Ойлголтуудыг холбо',
          pairs: [
            ['Werkzeug', 'WSGI'],
            ['Jinja', 'Template хэл'],
            ['PyLint', 'PEP 8 шалгагч'],
            ['__init__.py', 'Package'],
            ['@app.errorhandler', 'Апп түвшний алдаа'],
          ],
        },
        {
          t: 'choice',
          q: '`/search` endpoint-д шаардлагатай q параметр дутуу ирлээ. Аль статус кодыг буцаах нь зөв бэ?',
          options: ['200', '404', '422', '500'],
          a: 2,
          why: '422 Unprocessable Entity — хүсэлт ирсэн ч шаардлагатай параметр дутуу/буруу. (Flask-д 400 Bad Request ч түгээмэл.)',
        },
        {
          t: 'blank',
          q: 'Хувилбарын зөрчлөөс сэргийлж Flask-ийг суулгахаас өмнө ___ үүсгэхийг зөвлөдөг.',
          bank: ['virtual environment', 'database', 'template', 'cookie'],
          a: 'virtual environment',
          why: 'venv.',
        },
        {
          t: 'choice',
          q: 'Олон функционалтай аппыг зохион байгуулах шилдэг туршлага аль нь вэ?',
          options: ['Нэг файл', 'Тусдаа файлууд + төв програм', 'Код хуулбарлах', 'Global хувьсагч'],
          a: 1,
          why: 'Central program.',
        },
        {
          t: 'choice',
          q: 'Нөөц олдохгүй үед API ямар код буцаах ёстой вэ?',
          options: ['200', '302', '404', '500'],
          a: 2,
          why: '404 Not Found.',
        },
        {
          t: 'multi',
          q: 'Flask-ийн суулгагдсан dependency-ууд',
          options: ['Werkzeug', 'Jinja', 'ItsDangerous', 'Click', 'Django'],
          a: [0, 1, 2, 3],
          why: 'Django бол тусдаа framework.',
        },
        {
          t: 'tf',
          q: 'Static code analysis кодыг ажиллуулахгүйгээр алдаа олдог.',
          a: true,
          why: 'Without executing the code.',
        },
        {
          t: 'choice',
          q: '`@app.route("/item/<int:id>")` нь `/item/42`-д ямар төрлийн `id` дамжуулах вэ?',
          options: ['Мөр "42"', 'Бүхэл тоо 42', 'Бутархай 42.0', 'None'],
          a: 1,
          why: 'int converter.',
        },
      ],
    },
  ],
}
