// Code Lab — хэл бүрийн жишээ программ. Жишээ бүр нэг ойлголтыг харуулна.

export const LAB_EXAMPLES = {
  js: [
    {
      title: 'Хувьсагч, төрөл, template literal',
      code: `const name = 'Бат'
let age = 20
age += 1

console.log(\`\${name} \${age} настай\`)
console.log(typeof name, typeof age, typeof true, typeof null, typeof undefined)
console.log('5' + 1, '5' - 1, 0.1 + 0.2)   // хөрвүүлэлтийн «гэнэтийн» үр дүн
console.log(Number('42') + 1, String(42) + 1)`,
    },
    {
      title: 'Массив: map, filter, reduce',
      code: `const scores = [72, 95, 58, 88, 64]

const passed = scores.filter(s => s >= 60)
const curved = scores.map(s => Math.min(100, s + 5))
const average = scores.reduce((sum, s) => sum + s, 0) / scores.length

console.log('Тэнцсэн:', passed)
console.log('Нэмэгдсэн:', curved)
console.log('Дундаж:', average.toFixed(1))
console.log('Хамгийн их:', Math.max(...scores))`,
    },
    {
      title: 'Объект ба давхардал тоолох',
      code: `const text = 'to be or not to be that is the question'

const counts = {}
for (const word of text.split(' ')) {
  counts[word] = (counts[word] ?? 0) + 1
}

console.log(counts)
const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3)
console.log('Хамгийн олон:', top)`,
    },
    {
      title: 'Функц, closure',
      code: `function makeCounter(start = 0) {
  let n = start            // гаднаас харагдахгүй «хувийн» төлөв
  return {
    next: () => ++n,
    reset: () => { n = start },
  }
}

const c = makeCounter(10)
console.log(c.next(), c.next(), c.next())
c.reset()
console.log(c.next())`,
    },
    {
      title: 'Класс ба өв залгамжлал',
      code: `class Shape {
  constructor(name) { this.name = name }
  area() { return 0 }
  describe() { return \`\${this.name}: \${this.area().toFixed(2)}\` }
}

class Circle extends Shape {
  constructor(r) { super('Тойрог'); this.r = r }
  area() { return Math.PI * this.r ** 2 }
}

class Rect extends Shape {
  constructor(w, h) { super('Тэгш өнцөгт'); this.w = w; this.h = h }
  area() { return this.w * this.h }
}

for (const s of [new Circle(2), new Rect(3, 4)]) console.log(s.describe())`,
    },
    {
      title: 'Async / await ба Promise',
      code: `const wait = (ms, value) => new Promise(resolve => setTimeout(() => resolve(value), ms))

async function main() {
  console.log('Эхэллээ')
  const a = await wait(300, 'нэг')
  console.log('Дараалсан:', a)

  const t0 = Date.now()
  const all = await Promise.all([wait(300, 'A'), wait(300, 'B'), wait(300, 'C')])
  console.log('Зэрэг:', all, '≈', Date.now() - t0, 'мс')
}

await main()`,
    },
    {
      title: 'Алдаа барих (try / catch)',
      code: `function parseAge(input) {
  const n = Number(input)
  if (!Number.isInteger(n) || n < 0) throw new RangeError(\`Буруу нас: "\${input}"\`)
  return n
}

for (const x of ['21', '-3', 'abc']) {
  try {
    console.log('OK', parseAge(x))
  } catch (e) {
    console.error(e.name, '-', e.message)
  }
}`,
    },
    {
      title: 'Оролт унших (prompt)',
      stdin: '5\n3',
      code: `// Доорх «Оролт» талбарт мөр бүрт нэг утга бич
const a = Number(prompt())
const b = Number(prompt())
console.log(\`\${a} + \${b} = \${a + b}\`)`,
    },
  ],
  python: [
    {
      title: 'Хувьсагч, төрөл, f-string',
      code: `name = "Бат"
age = 20
age += 1

print(f"{name} {age} настай")
print(type(name), type(age), type(3.5), type(True), type(None))
print(7 / 2, 7 // 2, 7 % 2, 2 ** 10)`,
    },
    {
      title: 'Жагсаалт ба list comprehension',
      code: `scores = [72, 95, 58, 88, 64]

passed = [s for s in scores if s >= 60]
curved = [min(100, s + 5) for s in scores]
average = sum(scores) / len(scores)

print("Тэнцсэн:", passed)
print("Нэмэгдсэн:", curved)
print(f"Дундаж: {average:.1f}")
print("Эрэмбэлсэн:", sorted(scores, reverse=True))`,
    },
    {
      title: 'Dictionary — үг тоолох',
      code: `text = "to be or not to be that is the question"

counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1

print(counts)
top = sorted(counts.items(), key=lambda kv: kv[1], reverse=True)[:3]
print("Хамгийн олон:", top)`,
    },
    {
      title: 'Функц, default ба *args',
      code: `def greet(name, greeting="Сайн уу"):
    return f"{greeting}, {name}!"

def total(*numbers):
    return sum(numbers)

print(greet("Сараа"))
print(greet("John", greeting="Hello"))
print(total(1, 2, 3, 4))`,
    },
    {
      title: 'Класс ба dataclass',
      code: `from dataclasses import dataclass

@dataclass
class Account:
    owner: str
    balance: float = 0

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Дүн эерэг байх ёстой")
        self.balance += amount

acc = Account("Бат")
acc.deposit(5000)
print(acc)

try:
    acc.deposit(-10)
except ValueError as e:
    print("Алдаа:", e)`,
    },
    {
      title: 'Оролт унших (input)',
      stdin: 'Сараа\n1999',
      code: `# Доорх «Оролт» талбарт мөр бүрт нэг утга бич
name = input("Нэр: ")
year = int(input("Төрсөн он: "))
print(f"\\n{name}, чи {2026 - year} настай.")`,
    },
    {
      title: 'Рекурс ба мемоизаци',
      code: `from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print([fib(i) for i in range(15)])
print("fib(90) =", fib(90))`,
    },
    {
      title: 'Unit test (unittest)',
      code: `import unittest

def is_palindrome(s):
    clean = "".join(ch.lower() for ch in s if ch.isalnum())
    return clean == clean[::-1]

class TestPalindrome(unittest.TestCase):
    def test_simple(self):
        self.assertTrue(is_palindrome("level"))
    def test_sentence(self):
        self.assertTrue(is_palindrome("A man, a plan, a canal: Panama"))
    def test_false(self):
        self.assertFalse(is_palindrome("hello"))

unittest.main(argv=["x"], exit=False, verbosity=2)`,
    },
  ],
  web: [
    {
      title: 'Тоолуур (DOM + event)',
      html: `<main>
  <h1>Тоолуур</h1>
  <p id="value">0</p>
  <button id="minus">−</button>
  <button id="plus">+</button>
</main>`,
      css: `body { font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 90vh; margin: 0; }
main { text-align: center; }
#value { font-size: 64px; margin: 8px 0 16px; }
button { font-size: 24px; width: 56px; height: 56px; margin: 0 6px; cursor: pointer; }`,
      js: `let count = 0
const value = document.querySelector('#value')
const render = () => { value.textContent = count; value.style.color = count < 0 ? 'crimson' : 'inherit' }

document.querySelector('#plus').addEventListener('click', () => { count++; render() })
document.querySelector('#minus').addEventListener('click', () => { count--; render() })
console.log('Бэлэн')`,
    },
    {
      title: 'Хийх ажлын жагсаалт',
      html: `<h1>Хийх ажлууд</h1>
<form id="form">
  <input id="task" placeholder="Шинэ ажил…" required>
  <button>Нэмэх</button>
</form>
<ul id="list"></ul>`,
      css: `body { font-family: system-ui, sans-serif; max-width: 420px; margin: 24px auto; }
form { display: flex; gap: 8px; }
input { flex: 1; padding: 8px; }
li { padding: 6px 0; cursor: pointer; }
li.done { text-decoration: line-through; color: #888; }`,
      js: `const form = document.querySelector('#form')
const input = document.querySelector('#task')
const list = document.querySelector('#list')

form.addEventListener('submit', (e) => {
  e.preventDefault()                // хуудсыг дахин ачаалахгүй
  const li = document.createElement('li')
  li.textContent = input.value
  li.addEventListener('click', () => li.classList.toggle('done'))
  list.append(li)
  input.value = ''
  console.log('Нэмэгдлээ:', li.textContent)
})`,
    },
    {
      title: 'Flexbox ба Grid layout',
      html: `<header>Header</header>
<nav>Nav</nav>
<main>
  <div class="card">1</div><div class="card">2</div><div class="card">3</div>
  <div class="card">4</div><div class="card">5</div><div class="card">6</div>
</main>
<footer>Footer</footer>`,
      css: `body { margin: 0; font-family: system-ui; display: grid; grid-template: auto 1fr auto / 160px 1fr; min-height: 100vh; }
header, footer { grid-column: 1 / -1; background: #111; color: #fff; padding: 12px; }
nav { background: #eee; padding: 12px; }
main { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 12px; padding: 12px; }
.card { display: flex; align-items: center; justify-content: center; height: 80px; background: #c41212; color: #fff; font-size: 24px; }
@media (max-width: 500px) { body { grid-template-columns: 1fr; } nav { display: none; } }`,
      js: ``,
    },
    {
      title: 'Form шалгалт',
      html: `<form id="f" novalidate>
  <label>Имэйл <input id="email" type="email"></label>
  <label>Нууц үг <input id="pw" type="password"></label>
  <p id="msg"></p>
  <button>Бүртгүүлэх</button>
</form>`,
      css: `body { font-family: system-ui; max-width: 360px; margin: 24px auto; }
label { display: block; margin-bottom: 10px; }
input { display: block; width: 100%; padding: 8px; box-sizing: border-box; }
.error { color: crimson; } .ok { color: green; }`,
      js: `document.querySelector('#f').addEventListener('submit', (e) => {
  e.preventDefault()
  const email = document.querySelector('#email').value.trim()
  const pw = document.querySelector('#pw').value
  const msg = document.querySelector('#msg')
  const errors = []
  if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email)) errors.push('Имэйл буруу')
  if (pw.length < 8) errors.push('Нууц үг 8+ тэмдэгт')
  if (!/\\d/.test(pw)) errors.push('Нууц үгэнд тоо оруул')
  msg.className = errors.length ? 'error' : 'ok'
  msg.textContent = errors.length ? errors.join(' · ') : 'Амжилттай!'
})`,
    },
  ],
  sql: [
    {
      title: 'SELECT, WHERE, ORDER BY',
      code: `SELECT name, age, city
FROM students
WHERE age >= 20
ORDER BY age DESC;`,
    },
    {
      title: 'GROUP BY ба агрегат',
      code: `SELECT city, COUNT(*) AS students, ROUND(AVG(age), 1) AS avg_age
FROM students
GROUP BY city
HAVING COUNT(*) >= 2
ORDER BY students DESC;`,
    },
    {
      title: 'JOIN — хэн ямар хичээл үзэж байна',
      code: `SELECT s.name, c.title, e.grade
FROM enrollments AS e
JOIN students AS s ON s.id = e.student_id
JOIN courses  AS c ON c.id = e.course_id
ORDER BY s.name, c.title;`,
    },
    {
      title: 'LEFT JOIN — хичээл үзээгүй оюутан',
      code: `SELECT s.name
FROM students AS s
LEFT JOIN enrollments AS e ON e.student_id = s.id
WHERE e.student_id IS NULL;`,
    },
    {
      title: 'INSERT, UPDATE, DELETE',
      code: `INSERT INTO students (name, age, city) VALUES ('Номин', 19, 'Дархан');
UPDATE students SET age = age + 1 WHERE name = 'Бат';
DELETE FROM enrollments WHERE grade < 60;

SELECT * FROM students;
SELECT COUNT(*) AS enrollments_left FROM enrollments;`,
    },
    {
      title: 'Дэд асуулга (subquery)',
      code: `-- Дундаж онооноос өндөр дүнтэй бичлэгүүд
SELECT s.name, e.grade
FROM enrollments e JOIN students s ON s.id = e.student_id
WHERE e.grade > (SELECT AVG(grade) FROM enrollments)
ORDER BY e.grade DESC;`,
    },
  ],
}

/** Жишээ өгөгдлийн сан (SQL Lab болон SQL бодлогууд). Ажиллуулах бүрт шинээр үүснэ. */
export const SAMPLE_DB = `CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL, age INTEGER, city TEXT);
CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL, credits INTEGER);
CREATE TABLE enrollments (student_id INTEGER REFERENCES students(id), course_id INTEGER REFERENCES courses(id), grade INTEGER);
INSERT INTO students (id, name, age, city) VALUES
  (1, 'Бат', 20, 'Улаанбаатар'), (2, 'Сараа', 22, 'Дархан'), (3, 'Тэмүүлэн', 19, 'Улаанбаатар'),
  (4, 'Ану', 21, 'Эрдэнэт'), (5, 'Болд', 23, 'Улаанбаатар'), (6, 'Мишээл', 20, 'Дархан');
INSERT INTO courses (id, title, credits) VALUES (1, 'Python', 3), (2, 'Web', 3), (3, 'SQL', 2), (4, 'Algorithms', 4);
INSERT INTO enrollments (student_id, course_id, grade) VALUES
  (1, 1, 88), (1, 2, 72), (2, 1, 95), (2, 3, 81), (3, 2, 55), (3, 4, 67), (4, 1, 91), (4, 3, 78), (5, 4, 49);`
