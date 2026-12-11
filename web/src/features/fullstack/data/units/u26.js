// Нэгж 26 — Flask: Python вэб апп ба API

const q = (text, options, a) => ({ q: text, options, a })

export default {
  id: 'u26',
  town: 'Flask-ийн боомт',
  title: 'Flask — вэб апп ба REST API',
  blurb:
    'HTTP-ийн үндэс, route, request ба response, Jinja template, REST API ба алдаа боловсруулалт, өгөгдлийн сан. ' +
    'Төгсгөлд нь бүрэн CRUD API-ийн бүтцийг гаргана.',
  hue: 160,
  icon: '⚗️',
  lessons: [
    /* ------------------------------------------------------------------ */
    {
      id: 'u26l1',
      kind: 'lesson',
      icon: '🌍',
      title: 'HTTP ба анхны Flask апп',
      subtitle: 'Request/response, method, header, status, JSON; Flask суулгах',
      teach: {
        lead:
          'Вэб нь **HTTP** протокол дээр ажилладаг: клиент (браузер, апп) **хүсэлт** илгээж, сервер **хариу** буцаана. ' +
          '**Flask** нь Python-ы жижиг (micro) framework — URL бүрт ямар функц ажиллахыг заахад л хангалттай.',
        sections: [
          {
            h: 'HTTP хүсэлт ба хариу',
            code: {
              lang: 'text',
              run: false,
              src: `GET /api/books?author=Tolkien HTTP/1.1      ← method, зам, query
Host: example.com
Accept: application/json                   ← header-ууд

HTTP/1.1 200 OK                             ← статус
Content-Type: application/json

[{"id": 1, "title": "The Hobbit"}]          ← бие (body)`,
            },
            table: {
              head: ['Method', 'Зорилго', 'Бие', 'Idempotent'],
              rows: [
                ['GET', 'Унших', 'Үгүй', 'Тийм'],
                ['POST', 'Шинээр үүсгэх', 'Тийм', 'Үгүй'],
                ['PUT', 'Бүхэлд нь солих', 'Тийм', 'Тийм'],
                ['PATCH', 'Хэсэгчлэн шинэчлэх', 'Тийм', 'Ихэвчлэн үгүй'],
                ['DELETE', 'Устгах', 'Үгүй', 'Тийм'],
              ],
            },
            note: '**Idempotent** — хэд дахин илгээсэн ч үр дүн нэг удаагийнхтай ижил. GET-ээр хэзээ ч өгөгдөл өөрчлөхгүй (браузер, кэш GET-ийг давтаж дуудаж болно).',
          },
          {
            h: 'Анхны апп',
            diagram: 'flask-flow',
            code: {
              lang: 'python',
              run: false,
              src: `# app.py
from flask import Flask, jsonify

app = Flask(__name__)

@app.route("/")
def home():
    return "Сайн уу, Flask!"            # str → text/html, 200

@app.get("/api/health")
def health():
    return jsonify(status="ok")          # JSON хариу

if __name__ == "__main__":
    app.run(debug=True)                  # http://127.0.0.1:5000`,
            },
            list: [
              '`@app.route("/")` — **decorator**: энэ URL ирэхэд доорх функцийг дууд.',
              'Функцийн буцаасан утга = хариу: `str` → HTML, `dict`/`jsonify` → JSON, `(body, 201)` → статустай.',
              '`debug=True` — код өөрчлөгдөхөд автоматаар дахин ачаална; **production-д хэзээ ч асаахгүй** (алдааны хуудсаар код гүйцэтгэх боломж нээгдэнэ).',
              'Ажиллуулах: `flask --app app run --debug` эсвэл `python app.py`.',
            ],
          },
          {
            h: 'Library ба framework',
            p: [
              '**Library** (requests, pandas) — **чи** түүнийг дуудна. **Framework** (Flask, Django) — **тэр** чиний кодыг дуудна (inversion of control): чи зөвхөн route функцээ бичээд, хүсэлт хүлээн авах, чиглүүлэх ажлыг framework хийнэ.',
              'Flask — жижиг, уян хатан, хэрэгтэйгээ өргөтгөлөөр нэмнэ. Django — «батарей орсон»: ORM, admin, auth бэлэн. FastAPI — async, төрлөөр автомат баримтжуулалт.',
            ],
          },
        ],
        terms: [
          ['HTTP', 'Клиент ба серверийн хүсэлт-хариуны протокол.'],
          ['Route', 'URL зам ба түүнийг боловсруулах функцийн холбоо.'],
          ['Decorator', '`@...` — функцийг өөр функцээр «боож» өргөтгөх.'],
          ['jsonify', 'Python объектыг JSON хариу болгох.'],
          ['Idempotent', 'Давтан илгээхэд үр дүн өөрчлөгдөхгүй.'],
        ],
        recap: [
          'Хүсэлт: method + зам + header + (бие); хариу: статус + header + бие.',
          'GET унших, POST үүсгэх, PUT/PATCH шинэчлэх, DELETE устгах.',
          '`@app.route` / `@app.get`; dict/jsonify → JSON.',
          'debug=True зөвхөн хөгжүүлэлтэд.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Үйлдлийг HTTP method-той холбо',
          pairs: [
            ['Номын жагсаалт авах', 'GET'],
            ['Шинэ ном нэмэх', 'POST'],
            ['Номын үнийг л өөрчлөх', 'PATCH'],
            ['Ном устгах', 'DELETE'],
          ],
        },
        {
          t: 'choice',
          q: 'Flask route функц `{"id": 3}` буцаавал хариу ямар байх вэ?',
          options: ['JSON, статус 200', 'HTML текст', 'Алдаа — заавал jsonify', 'Хоосон 204'],
          a: 0,
          why: 'Flask dict-ийг автоматаар JSON болгодог (jsonify-тай ижил).',
        },
        {
          t: 'tf',
          q: 'Production серверт `app.run(debug=True)` ашиглах нь алдааг хурдан олоход тул зөв.',
          a: false,
          why: 'Debug горимын интерактив консол нь гадны хүнд сервер дээр код ажиллуулах боломж өгнө.',
        },
        {
          t: 'codeorder',
          q: 'Анхны Flask апп-ыг эрэмбэл',
          lines: ['from flask import Flask', 'app = Flask(__name__)', '@app.route("/")', 'def home():', '    return "Сайн уу"'],
          why: 'Import → app үүсгэх → decorator → функц → хариу.',
        },
        {
          t: 'choice',
          q: 'Framework ба library-ийн гол ялгаа?',
          options: ['Framework чиний кодыг дууддаг (inversion of control)', 'Library үргэлж том', 'Framework зөвхөн frontend-д', 'Ялгаа байхгүй'],
          a: 0,
          why: 'Library-г чи дуудна; framework-д чи «залгах» код бичнэ.',
        },
        {
          t: 'terminal',
          q: 'Flask ажиллуулах',
          brief: 'Виртуал орчин идэвхтэй. Flask суулгаад `app.py`-ийг debug горимд ажиллуул.',
          shell: 'bash',
          steps: [
            { task: 'Flask суулга.', accept: ['pip install flask', 'pip3 install flask', 'python -m pip install flask'], output: 'Successfully installed flask', hint: '`pip install flask`' },
            {
              task: 'app.py-ийг debug горимд ажиллуул.',
              accept: ['flask --app app run --debug', 'flask run --debug', 'python app.py', 'python3 app.py'],
              output: ' * Running on http://127.0.0.1:5000\n * Debugger is active!',
              hint: '`flask --app app run --debug`',
            },
          ],
          why: '`flask --app <файл> run --debug` — хөгжүүлэлтийн сервер.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26l2',
      kind: 'lesson',
      icon: '🛤️',
      title: 'Route ба dynamic URL',
      subtitle: 'Converter, methods, url_for, blueprint',
      teach: {
        lead: 'Апп-ын URL бүтэц бол түүний **интерфейс**. Сайн route нь уншигдахуйц, тогтвортой, нөөцийг (resource) нэр үгээр илэрхийлдэг: `/books/42`, `/users/7/orders`.',
        sections: [
          {
            h: 'Dynamic хэсэг ба converter',
            code: {
              lang: 'python',
              run: false,
              src: `@app.get("/books/<int:book_id>")          # /books/42 → book_id = 42 (int)
def get_book(book_id):
    ...

@app.get("/users/<username>")              # string (анхдагч, / ороогүй)
def profile(username): ...

@app.get("/files/<path:filepath>")         # / орсон зам
def file(filepath): ...

@app.get("/orders/<uuid:order_id>")        # UUID
def order(order_id): ...`,
            },
            p: ['Converter таарахгүй бол (`/books/abc` → `int`) Flask автоматаар **404** өгнө — функц чинь буруу төрөлтэй утга хэзээ ч авахгүй.'],
          },
          {
            h: 'Нэг route — олон method',
            code: {
              lang: 'python',
              run: false,
              src: `from flask import request

@app.route("/books", methods=["GET", "POST"])
def books():
    if request.method == "POST":
        return create_book(), 201
    return list_books()

# Эсвэл тусдаа, илүү цэвэр:
@app.get("/books")
def list_books(): ...

@app.post("/books")
def create_book(): ...`,
            },
            p: ['Зөвшөөрөөгүй method-оор (`DELETE /books`) хандвал Flask **405 Method Not Allowed** буцаана.'],
          },
          {
            h: 'url_for ба blueprint',
            code: {
              lang: 'python',
              run: false,
              src: `from flask import url_for, redirect, Blueprint

url_for("get_book", book_id=42)      # "/books/42" — URL-ийг гараар бичихгүй
return redirect(url_for("list_books"))

# Том апп-ыг хэсэгчлэх
api = Blueprint("api", __name__, url_prefix="/api")

@api.get("/health")
def health():
    return {"ok": True}

app.register_blueprint(api)          # → /api/health`,
            },
            note: '`url_for` нь функцийн **нэрээр** URL үүсгэдэг тул замыг өөрчилсөн ч бүх холбоос автоматаар зөв хэвээр.',
          },
        ],
        terms: [
          ['Converter', '`<int:id>`, `<path:p>`, `<uuid:u>` — URL хэсгийн төрөл.'],
          ['url_for', 'Функцийн нэрээр URL үүсгэх.'],
          ['Blueprint', 'Route-уудыг бүлэглэж, prefix-тэй бүртгэх.'],
          ['405', 'Тухайн route энэ method-ыг зөвшөөрөхгүй.'],
        ],
        recap: [
          '`<int:id>` зэрэг converter; таарахгүй бол 404.',
          '`@app.get`/`@app.post` эсвэл `methods=[...]`; буруу method → 405.',
          'URL-ийг `url_for`-оор; том апп-д blueprint.',
        ],
      },
      exercises: [
        {
          t: 'choice',
          q: '`@app.get("/books/<int:book_id>")` route-д `/books/abc` хүсэлт ирвэл?',
          options: ['404 — converter таарахгүй', 'book_id = "abc"', '500 алдаа', 'book_id = 0'],
          a: 0,
          why: 'int converter тоо биш хэсгийг хүлээж авахгүй.',
        },
        {
          t: 'choice',
          q: 'Зөвхөн GET зөвшөөрсөн route-д POST илгээвэл статус?',
          options: ['405', '404', '400', '403'],
          a: 0,
          why: 'Method Not Allowed.',
        },
        {
          t: 'match',
          q: 'URL-ийг converter-тэй холбо',
          pairs: [
            ['/users/42', '<int:user_id>'],
            ['/docs/guide/intro.md', '<path:page>'],
            ['/u/sarah', '<username>'],
            ['/orders/9b1d…-…', '<uuid:order_id>'],
          ],
        },
        {
          t: 'tf',
          q: '`url_for("profile", username="bat")` нь route-ийн замыг өөрчилсөн ч зөв URL үүсгэнэ.',
          a: true,
          why: 'Функцийн нэрээр хайдаг.',
        },
        {
          t: 'bughunt',
          q: 'Алдаатай мөрийг ол',
          lines: ['@app.get("/books/<int:book_id>")', 'def get_book(id):', '    return BOOKS[id]'],
          bug: 1,
          why: 'URL хувьсагчийн нэр (`book_id`) функцийн параметрийн нэртэй таарах ёстой.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26l3',
      kind: 'lesson',
      icon: '📨',
      title: 'Request ба response',
      subtitle: 'request.args/form/json, headers, make_response, redirect, abort',
      teach: {
        lead: '`request` объект нь ирсэн хүсэлтийн бүх мэдээллийг, response нь буцах хариуг тодорхойлно. **Ирсэн өгөгдөлд хэзээ ч итгэхгүй** — шалгаж байж ашиглана.',
        sections: [
          {
            h: 'Хүсэлтээс өгөгдөл авах',
            code: {
              lang: 'python',
              run: false,
              src: `from flask import request

@app.get("/search")
def search():
    q = request.args.get("q", "").strip()           # ?q=...  (байхгүй бол "")
    page = request.args.get("page", 1, type=int)    # төрөл хөрвүүлнэ, буруу бол 1
    return {"q": q, "page": page}

@app.post("/login")
def login():
    email = request.form.get("email")               # HTML маягт
    ...

@app.post("/api/books")
def create():
    data = request.get_json(silent=True) or {}      # JSON бие
    token = request.headers.get("Authorization")
    ...`,
            },
            table: {
              head: ['Эх сурвалж', 'Хандах', 'Хэзээ'],
              rows: [
                ['Query string', '`request.args`', 'GET шүүлт, хайлт, хуудаслалт'],
                ['Маягт', '`request.form`', 'HTML form POST'],
                ['JSON бие', '`request.get_json()`', 'API (fetch, mobile)'],
                ['Header', '`request.headers`', 'Токен, хэл, content-type'],
                ['Файл', '`request.files`', 'Файл байршуулах'],
              ],
            },
            note: '`request.args["q"]` (дөрвөлжин хаалт) — байхгүй бол **400 Bad Request**. `.get()` — `None` эсвэл анхны утга.',
          },
          {
            h: 'Хариу бүтээх',
            code: {
              lang: 'python',
              run: false,
              src: `from flask import make_response, redirect, abort, url_for

@app.post("/api/books")
def create_book():
    data = request.get_json(silent=True) or {}
    if not data.get("title"):
        abort(400, description="title шаардлагатай")    # тэр дор нь зогсоож алдаа буцаана
    book = save(data)
    return book, 201, {"Location": url_for("get_book", book_id=book["id"])}

@app.get("/old-page")
def old():
    return redirect(url_for("home"), code=301)        # байнгын шилжилт

@app.get("/csv")
def csv():
    resp = make_response("a,b\\n1,2\\n")
    resp.headers["Content-Type"] = "text/csv"
    return resp`,
            },
          },
        ],
        terms: [
          ['request.args', 'URL query параметрүүд.'],
          ['request.get_json', 'JSON биеийг Python объект болгох.'],
          ['abort', 'Хүсэлтийг тэр дор нь алдааны статустай зогсоох.'],
          ['redirect', 'Өөр URL руу шилжүүлэх (301/302).'],
          ['make_response', 'Header тохируулах боломжтой хариу объект.'],
        ],
        recap: [
          'args (query), form, get_json(), headers, files.',
          '`.get()` аюулгүй; `[...]` байхгүй бол 400.',
          'Буцаах: body, статус, header; abort; redirect.',
          'Ирсэн өгөгдлийг үргэлж шалга.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Өгөгдлийг хаанаас авахыг холбо',
          pairs: [
            ['/search?q=python', 'request.args'],
            ['HTML маягтын POST', 'request.form'],
            ['fetch(..., { body: JSON.stringify(x) })', 'request.get_json()'],
            ['Authorization: Bearer …', 'request.headers'],
          ],
        },
        {
          t: 'choice',
          q: '`request.args.get("page", 1, type=int)` — `?page=abc` үед утга нь?',
          options: ['1', '"abc"', 'None', 'ValueError'],
          a: 0,
          why: 'Хөрвүүлэлт амжилтгүй бол анхны утга (1).',
        },
        {
          t: 'choice',
          q: 'Шинэ нөөц амжилттай үүссэний дараа буцаах статус?',
          options: ['201 Created', '200 OK', '204 No Content', '302 Found'],
          a: 0,
          why: '201 + Location header нь шинэ нөөцийн хаягийг заана.',
        },
        {
          t: 'predict',
          q: 'Энэ route `/greet` (q-гүй) хүсэлтэд юу буцаах вэ?',
          code: '@app.get("/greet")\ndef greet():\n    name = request.args.get("name", "Зочин")\n    return f"Сайн уу, {name}!"',
          options: ['Сайн уу, Зочин!', 'Сайн уу, None!', '400 Bad Request', 'Сайн уу, !'],
          a: 0,
          norun: true,
          why: '`.get` анхны утгыг өгнө.',
        },
        {
          t: 'tf',
          q: 'Клиентээс ирсэн JSON-д `price: -100` байсан ч сервер шууд хадгалж болно, учир нь frontend шалгасан.',
          a: false,
          why: 'Хэн ч frontend-ийг алгасаж API руу шууд хүсэлт илгээж чадна.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26l4',
      kind: 'lesson',
      icon: '🧾',
      title: 'Jinja template',
      subtitle: 'render_template, {{ }}, {% for %}, удамшил, автомат escape',
      teach: {
        lead: 'Серверээс HTML хуудас буцаахдаа өгөгдлийг **template**-д оруулна. Flask нь **Jinja2** ашигладаг: HTML дотор `{{ хувьсагч }}` ба `{% логик %}`.',
        sections: [
          {
            h: 'render_template',
            code: {
              lang: 'python',
              run: false,
              src: `# app.py
from flask import render_template

@app.get("/books")
def books_page():
    books = [{"title": "Хүний ёс", "year": 1937}, {"title": "Dune", "year": 1965}]
    return render_template("books.html", books=books, user="Бат")`,
            },
          },
          {
            h: 'Template бичлэг',
            code: {
              lang: 'html',
              run: false,
              src: `{# templates/books.html #}
{% extends "base.html" %}

{% block content %}
  <h1>Сайн уу, {{ user }}</h1>
  {% if books %}
    <ul>
      {% for b in books %}
        <li class="{{ loop.cycle('odd', 'even') }}">{{ b.title }} ({{ b.year }})</li>
      {% endfor %}
    </ul>
  {% else %}
    <p>Ном алга.</p>
  {% endif %}
  <a href="{{ url_for('home') }}">Нүүр</a>
{% endblock %}`,
            },
            list: [
              '`{{ … }}` — утга хэвлэх; `{% … %}` — if, for, block; `{# … #}` — тайлбар.',
              '`{{ name | upper }}`, `{{ price | round(2) }}`, `{{ text | truncate(50) }}` — **filter**.',
              '`{% extends "base.html" %}` + `{% block %}` — нэг layout-ыг бүх хуудас өвлөнө (header, footer нэг газарт).',
              'Статик файл: `{{ url_for("static", filename="style.css") }}`.',
            ],
          },
          {
            h: 'Автомат escape — XSS хамгаалалт',
            p: [
              'Jinja нь `{{ }}` доторх утгыг **автоматаар escape** хийдэг: хэрэглэгч `<script>` бичсэн ч текст болж харагдана. ' +
                '`{{ html | safe }}` гэвэл энэ хамгаалалтыг **унтраана** — зөвхөн өөрөө бүрэн хянадаг HTML-д.',
            ],
          },
        ],
        terms: [
          ['Template', 'Өгөгдөл оруулах «нүх»-тэй HTML.'],
          ['Jinja2', 'Flask-ийн template хөдөлгүүр.'],
          ['Filter', '`| upper` гэх мэт утгыг хувиргагч.'],
          ['Template inheritance', 'extends + block — нийтлэг layout.'],
          ['Autoescape', 'Утгыг HTML-д аюулгүй болгох автомат хувиргалт.'],
        ],
        recap: [
          '`render_template("file.html", **өгөгдөл)` — templates/ хавтсаас.',
          '`{{ }}` утга, `{% %}` логик, filter-ууд.',
          'extends/block — нэг layout.',
          'Autoescape асаалттай; `| safe` болгоомжтой.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Jinja бичлэгийг утгатай нь холбо',
          pairs: [
            ['{{ user }}', 'Утга хэвлэх'],
            ['{% for b in books %}', 'Давталт'],
            ['{% extends "base.html" %}', 'Layout өвлөх'],
            ['{{ name | upper }}', 'Filter'],
          ],
        },
        {
          t: 'choice',
          q: 'Хэрэглэгчийн сэтгэгдлийг template-д харуулахад аль нь аюулгүй?',
          options: ['{{ comment }}', '{{ comment | safe }}', '{% raw comment %}', 'Markup(comment)'],
          a: 0,
          why: 'Autoescape нь `<script>`-ийг текст болгоно; `safe` хамгаалалтыг унтраана.',
        },
        {
          t: 'codeorder',
          q: 'Template-ийн жагсаалтыг эрэмбэл',
          lines: ['<ul>', '{% for item in items %}', '  <li>{{ item }}</li>', '{% endfor %}', '</ul>'],
          why: 'for нь endfor-оор хаагдана, li давталт дотор.',
        },
        {
          t: 'tf',
          q: '`render_template("index.html")` нь анхдагчаар `templates/` хавтсаас файлыг хайна.',
          a: true,
          why: 'Тиймээс template-ууд `templates/`, CSS/JS `static/` хавтаст.',
        },
        {
          t: 'blank',
          q: 'Бүх хуудсанд нийтлэг header/footer-ийг нэг удаа бичихийн тулд `{% ___ "base.html" %}`.',
          bank: ['extends', 'include', 'import', 'block'],
          a: 'extends',
          why: 'extends + block — template inheritance.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26l5',
      kind: 'lesson',
      icon: '🔌',
      title: 'REST API ба алдаа боловсруулах',
      subtitle: 'CRUD endpoint, статус код, errorhandler, validation',
      teach: {
        lead: '**REST** API нь нөөцүүдийг (books, users) URL-ээр, үйлдлийг HTTP method-оор илэрхийлдэг. Сайн API **тогтвортой** формат, **зөв статус код**, **ойлгомжтой алдаа** буцаана.',
        sections: [
          {
            h: 'CRUD — номын API',
            diagram: 'rest-crud',
            code: {
              lang: 'python',
              run: false,
              src: `BOOKS = {}
next_id = 1

@app.get("/api/books")
def list_books():
    return list(BOOKS.values())

@app.get("/api/books/<int:book_id>")
def get_book(book_id):
    book = BOOKS.get(book_id)
    if book is None:
        abort(404, description="Ном олдсонгүй")
    return book

@app.post("/api/books")
def create_book():
    global next_id
    data = request.get_json(silent=True) or {}
    errors = validate_book(data)
    if errors:
        return {"errors": errors}, 422
    book = {"id": next_id, "title": data["title"].strip(), "year": int(data["year"])}
    BOOKS[next_id] = book
    next_id += 1
    return book, 201

@app.delete("/api/books/<int:book_id>")
def delete_book(book_id):
    if BOOKS.pop(book_id, None) is None:
        abort(404)
    return "", 204`,
            },
          },
          {
            h: 'Статус кодууд',
            diagram: 'http-status',
            table: {
              head: ['Код', 'Утга', 'Хэзээ'],
              rows: [
                ['200 OK', 'Амжилттай', 'GET, PUT/PATCH'],
                ['201 Created', 'Үүссэн', 'POST'],
                ['204 No Content', 'Бие алга', 'DELETE'],
                ['400 Bad Request', 'Буруу хүсэлт (JSON эвдэрхий)', ''],
                ['401 Unauthorized', 'Нэвтрээгүй', 'Токен алга/буруу'],
                ['403 Forbidden', 'Эрхгүй', 'Нэвтэрсэн ч зөвшөөрөлгүй'],
                ['404 Not Found', 'Нөөц алга', ''],
                ['409 Conflict', 'Зөрчил', 'Имэйл давхардсан'],
                ['422 Unprocessable', 'Validation алдаа', 'Талбар буруу'],
                ['500 Internal Error', 'Серверийн алдаа', 'Bug — клиентийн буруу биш'],
              ],
            },
          },
          {
            h: 'Алдааг нэг хэлбэрээр',
            code: {
              lang: 'python',
              run: false,
              src: `from werkzeug.exceptions import HTTPException

@app.errorhandler(HTTPException)
def http_error(e):
    return {"error": e.name, "message": e.description}, e.code

@app.errorhandler(Exception)
def unexpected(e):
    app.logger.exception(e)                     # дэлгэрэнгүйг лог-д
    return {"error": "Internal Server Error"}, 500   # клиентэд stack trace БИШ`,
            },
            note: 'Клиентэд stack trace, SQL алдаа зэрэг дотоод мэдээлэл буцаавал халдагчид систем чинь ил гарна. Дэлгэрэнгүйг **лог**-д, хэрэглэгчид ерөнхий мессеж.',
          },
          {
            h: 'Validation',
            code: {
              lang: 'python',
              src: 'def validate_book(data):\n    errors = {}\n    title = str(data.get("title", "")).strip()\n    if not title:\n        errors["title"] = "Заавал бөглөнө"\n    elif len(title) > 200:\n        errors["title"] = "200 тэмдэгтээс урт"\n    year = data.get("year")\n    if not isinstance(year, int) or not 0 < year <= 2026:\n        errors["year"] = "1–2026 хоорондох бүхэл тоо"\n    return errors\n\nprint(validate_book({"title": "Dune", "year": 1965}))\nprint(validate_book({"title": " ", "year": "1965"}))',
            },
          },
        ],
        terms: [
          ['REST', 'Нөөцийг URL-ээр, үйлдлийг method-оор илэрхийлэх API хэв маяг.'],
          ['CRUD', 'Create, Read, Update, Delete.'],
          ['errorhandler', 'Алдааг нэг хэлбэрийн хариу болгох функц.'],
          ['Validation', 'Ирсэн өгөгдлийн зөв эсэхийг шалгах.'],
        ],
        recap: [
          'GET /books, GET /books/1, POST /books (201), PUT/PATCH, DELETE (204).',
          '4xx — клиентийн алдаа, 5xx — серверийн.',
          'errorhandler — JSON алдаа; stack trace клиентэд биш.',
          'Validation → 422 + талбар бүрийн мессеж.',
        ],
      },
      exercises: [
        {
          t: 'match',
          q: 'Нөхцөлийг статустай холбо',
          pairs: [
            ['Ном амжилттай үүслээ', '201'],
            ['Устгасан, бие алга', '204'],
            ['Ийм id-тай ном алга', '404'],
            ['Нэвтрээгүй хэрэглэгч', '401'],
          ],
        },
        {
          t: 'choice',
          q: 'Нэвтэрсэн хэрэглэгч бусдын захиалгыг устгах гэж оролдлоо. Статус?',
          options: ['403 Forbidden', '401 Unauthorized', '404 Not Found', '400 Bad Request'],
          a: 0,
          why: '401 — хэн болохыг мэдэхгүй; 403 — мэдэж байгаа ч эрхгүй.',
        },
        {
          t: 'choice',
          q: 'Бүртгэлд аль хэдийн байгаа имэйлээр дахин бүртгүүлэх гэвэл?',
          options: ['409 Conflict', '500', '200', '404'],
          a: 0,
          why: 'Нөөцийн одоогийн төлөвтэй зөрчилдөж байна.',
        },
        {
          t: 'tf',
          q: 'Серверийн алдааг (500) клиентэд stack trace-тэй нь буцаах нь debug хийхэд тул зөв дадал.',
          a: false,
          why: 'Дотоод мэдээлэл задарна — лог-д хадгал.',
        },
        {
          t: 'order',
          q: 'POST /api/books хүсэлтийн боловсруулалтыг эрэмбэл',
          items: ['JSON биеийг унших', 'Validation — алдаа бол 422', 'Хадгалах', '201 + шинэ ном буцаах'],
          why: 'Шалгалгүйгээр хэзээ ч хадгалахгүй.',
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: 'u26l7',
      kind: 'lesson',
      icon: '🗄️',
      title: 'Өгөгдлийн сан',
      subtitle: 'SQL, SQLite, параметртэй асуулга, SQL injection, SQLAlchemy',
      teach: {
        lead: 'Санах ойн dict нь сервер унтрахад алга болно. Жинхэнэ апп өгөгдлөө **өгөгдлийн санд** хадгалдаг. Python-д SQLite стандарт санд бий — суулгах шаардлагагүй.',
        sections: [
          {
            h: 'SQL-ийн үндэс',
            code: {
              lang: 'python',
              src: 'import sqlite3\n\ndb = sqlite3.connect(":memory:")          # файлд: sqlite3.connect("app.db")\ndb.row_factory = sqlite3.Row\ndb.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, year INTEGER)")\ndb.executemany("INSERT INTO books (title, year) VALUES (?, ?)",\n               [("Dune", 1965), ("The Hobbit", 1937), ("Neuromancer", 1984)])\ndb.commit()\n\nfor row in db.execute("SELECT title, year FROM books WHERE year > ? ORDER BY year", (1950,)):\n    print(row["title"], row["year"])\n\nprint(db.execute("SELECT COUNT(*) FROM books").fetchone()[0])',
            },
            p: ['Лаб-ын **SQL** хэсэгт SELECT, JOIN, GROUP BY-ийг шууд дадлагажуулж болно.'],
          },
          {
            h: 'SQL injection — хамгийн аюултай алдаа',
            code: {
              lang: 'python',
              src: 'import sqlite3\ndb = sqlite3.connect(":memory:")\ndb.execute("CREATE TABLE users (name TEXT, is_admin INTEGER)")\ndb.execute("INSERT INTO users VALUES (\'bat\', 0), (\'admin\', 1)")\n\nevil = "x\' OR \'1\'=\'1"\n\n# ❌ Мөр залгах — хэрэглэгчийн текст SQL код болж ажиллана\nbad = db.execute(f"SELECT name FROM users WHERE name = \'{evil}\'").fetchall()\nprint("залгасан:", bad)       # бүх хэрэглэгч!\n\n# ✅ Параметр (?) — утга хэзээ ч код болохгүй\ngood = db.execute("SELECT name FROM users WHERE name = ?", (evil,)).fetchall()\nprint("параметр:", good)       # []',
            },
            note: 'Хэрэглэгчийн өгөгдлийг SQL-д **хэзээ ч** f-string, `+`-ээр бүү залга. Үргэлж параметр (`?`, `:name`) эсвэл ORM.',
          },
          {
            h: 'ORM — SQLAlchemy',
            code: {
              lang: 'python',
              run: false,
              src: `from flask_sqlalchemy import SQLAlchemy

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///app.db"
db = SQLAlchemy(app)

class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    year = db.Column(db.Integer)

with app.app_context():
    db.create_all()
    db.session.add(Book(title="Dune", year=1965))
    db.session.commit()
    recent = Book.query.filter(Book.year > 1950).order_by(Book.year).all()`,
            },
            p: [
              '**ORM** (Object-Relational Mapper) нь хүснэгтийг Python классаар, мөрийг объектоор илэрхийлж, SQL-ийг автоматаар (параметртэй) үүсгэнэ. Схемийн өөрчлөлтийг **migration** (Flask-Migrate/Alembic)-аар удирдана.',
            ],
          },
        ],
        terms: [
          ['PRIMARY KEY', 'Мөр бүрийг давтагдашгүй таних багана.'],
          ['Параметртэй асуулга', 'Утгыг `?`-ээр тусад нь дамжуулж SQL кодоос салгах.'],
          ['SQL injection', 'Хэрэглэгчийн текстээр SQL код ажиллуулах халдлага.'],
          ['ORM', 'Хүснэгт ↔ класс зураглагч (SQLAlchemy).'],
          ['Migration', 'Өгөгдлийн сангийн схемийн өөрчлөлтийг хувилбарлах.'],
        ],
        recap: [
          'CREATE TABLE, INSERT, SELECT … WHERE … ORDER BY; commit.',
          'Хэрэглэгчийн утга → **зөвхөн параметр**.',
          'ORM: Model класс, session.add/commit, query.',
        ],
      },
      exercises: [
        {
          t: 'bughunt',
          q: 'SQL injection-д өртөмтгий мөрийг ол',
          lines: ['def find_user(db, email):', '    sql = f"SELECT * FROM users WHERE email = \'{email}\'"', '    return db.execute(sql).fetchone()'],
          bug: 1,
          why: 'f-string залгалт. `db.execute("… WHERE email = ?", (email,))`.',
        },
        {
          t: 'predict',
          q: 'Юу хэвлэх вэ?',
          code: 'import sqlite3\ndb = sqlite3.connect(":memory:")\ndb.execute("CREATE TABLE t (n INTEGER)")\ndb.executemany("INSERT INTO t VALUES (?)", [(5,), (10,), (20,)])\nprint(db.execute("SELECT SUM(n) FROM t WHERE n >= ?", (10,)).fetchone()[0])',
          options: ['30', '35', '20', '10'],
          a: 0,
          why: '10 + 20 = 30.',
        },
        {
          t: 'choice',
          q: 'ORM-ийн гол давуу тал?',
          options: ['Хүснэгтийг класс, мөрийг объект болгож, SQL-ийг аюулгүй үүсгэнэ', 'Өгөгдлийн санг хэрэггүй болгоно', 'Үргэлж гараар бичсэн SQL-ээс хурдан', 'Зөвхөн SQLite-д ажиллана'],
          a: 0,
          why: 'Гэхдээ үүсгэж буй SQL-ээ мэдэж байх нь гүйцэтгэлд чухал.',
        },
        {
          t: 'match',
          q: 'Холбо',
          pairs: [
            ['PRIMARY KEY', 'Мөрийн давтагдашгүй таних тэмдэг'],
            ['commit()', 'Өөрчлөлтийг баталгаажуулах'],
            ['?', 'Параметрийн орлуулга'],
            ['migration', 'Схемийн өөрчлөлтийн хувилбар'],
          ],
        },
        {
          t: 'tf',
          q: 'Утгыг `str.replace("\'", "")`-аар цэвэрлээд f-string-ээр SQL-д оруулах нь параметр ашигласантай адил аюулгүй.',
          a: false,
          why: 'Гараар цэвэрлэх нь заавал ямар нэг тохиолдлыг алддаг. Параметр — цорын ганц найдвартай арга.',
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
      icon: '👑',
      title: 'Python & Flask — Эцсийн шалгалт',
      subtitle: 'HTTP, route, request/response, template, REST, өгөгдлийн сан',
      teach: {
        lead: 'Flask хэсгийн бүх ойлголтыг шалгана.',
        sections: [
          {
            h: 'Дүгнэлт',
            list: [
              'GET унших (idempotent), POST үүсгэх (201), DELETE (204); 401 vs 403; 404, 405, 409, 422, 500.',
              'Route converter (<int:id>), url_for, blueprint.',
              'request.args/form/get_json/headers; `.get()` аюулгүй; ирсэн өгөгдлийг шалга.',
              'Jinja: {{ }}, {% %}, extends/block, autoescape (safe болгоомжтой).',
              'errorhandler — JSON алдаа, stack trace лог-д.',
              'SQL: зөвхөн параметр; ORM; debug=True production-д биш.',
            ],
          },
        ],
        terms: [],
        recap: ['Аюулгүй, тогтвортой, ойлгомжтой API.'],
      },
      exercises: [
        { t: 'choice', q: 'Validation алдаатай POST-д тохирох статус?', options: ['422', '200', '201', '500'], a: 0, why: 'Unprocessable.' },
        { t: 'choice', q: 'URL-ийг кодонд гараар бичихгүйн тулд?', options: ['url_for', 'redirect', 'abort', 'jsonify'], a: 0, why: 'url_for.' },
        { t: 'tf', q: 'Jinja `{{ comment }}` автоматаар escape хийдэг.', a: true, why: 'Autoescape.' },
        { t: 'choice', q: 'SQL injection-ээс хамгаалах?', options: ['Параметртэй асуулга', 'f-string', 'str.replace', 'Урт хязгаар'], a: 0, why: 'Параметр.' },
        { t: 'match', q: 'Холбо', pairs: [['request.args', 'Query string'], ['abort(404)', 'Нөөц олдсонгүй'], ['@app.errorhandler', 'Алдааг нэг хэлбэрээр'], ['Blueprint', 'Route бүлэглэх']] },
        { t: 'choice', q: '`/search` endpoint-д шаардлагатай q параметр дутуу ирлээ. Хамгийн тохирох нь?', options: ['400 эсвэл 422 + тайлбар', '200 хоосон', '404', '500'], a: 0, why: 'Клиентийн алдаа — ойлгомжтой мессежтэй 4xx.' },
        {
          t: 'speed',
          q: 'Flask спид',
          seconds: 60,
          target: 8,
          questions: [
            q('Шинэ нөөц үүссэн?', ['201', '200', '204', '302'], 0),
            q('Нэвтрээгүй?', ['401', '403', '404', '500'], 0),
            q('Query параметр?', ['request.args', 'request.form', 'request.json', 'request.path'], 0),
            q('HTML хуудас буцаах?', ['render_template', 'jsonify', 'redirect', 'abort'], 0),
            q('Тоон URL хэсэг?', ['<int:id>', '<num:id>', '<id:int>', '{id}'], 0),
            q('Template утга?', ['{{ x }}', '{% x %}', '${x}', '<%= x %>'], 0),
            q('Буруу method?', ['405', '404', '400', '409'], 0),
            q('Устгасан, бие алга?', ['204', '200', '201', '410'], 0),
            q('Python ORM?', ['SQLAlchemy', 'Jinja', 'Werkzeug', 'pytest'], 0),
            q('Хөгжүүлэлтийн горим?', ['--debug', '--prod', '--fast', '--live'], 0),
          ],
          why: 'Flask-ийн суурь.',
        },
      ],
    },
  ],
}
