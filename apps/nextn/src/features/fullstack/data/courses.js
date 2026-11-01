// Курс бүр = тусдаа «ертөнц»: өөрийн дүр (mascot), өнгө, хотын нэр, урам өгөх үгс.
// unitIds нь UNITS-ийн дарааллыг дагана — замын түгжээ (PATH) өөрчлөгдөхгүй.

export const COURSES = [
  {
    id: 'se',
    title: 'Software Engineering',
    world: 'Инженерийн хот',
    mascot: '🛵',
    mascotName: 'Мото',
    hue: 215,
    units: ['u1', 'u2', 'u3', 'u3b', 'u4', 'u5', 'u5b', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19', 'u20'],
    lines: [
      'Сайн уу! Би Мото. Хамтдаа инженерчлэлийн замаар давхия!',
      'Сайн программ бол сайн үйл явцаас эхэлдэг шүү.',
      'Алдаа бол алдаа биш — сургамж. Цаашаа!',
    ],
  },
  {
    id: 'html',
    title: 'HTML',
    world: 'Тоосгон хот',
    mascot: '🧱',
    mascotName: 'Тоосго',
    hue: 18,
    units: ['u21'],
    lines: [
      'Би Тоосго! Вэб хуудас бүр тоосгоор баригддаг — таг бүр нэг тоосго.',
      'Бүтцээ зөв тавибал хана бат байна.',
      'Семантик таг = цэвэр, ойлгомжтой барилга.',
    ],
  },
  {
    id: 'css',
    title: 'CSS',
    world: 'Будгийн гудамж',
    mascot: '🎨',
    mascotName: 'Будаг',
    hue: 320,
    units: ['u22'],
    lines: [
      'Би Будаг! Хоосон хананд өнгө, хэлбэр оруулья.',
      'Box model-ыг ойлговол layout чамд дуулгавартай болно.',
      'Flexbox: нэг мөр код — бүх зүйл төвд!',
    ],
  },
  {
    id: 'js',
    title: 'JavaScript',
    world: 'Аянгын хөндий',
    mascot: '⚡',
    mascotName: 'Аянга',
    hue: 48,
    units: ['u23', 'u24'],
    lines: [
      'Би Аянга! Хуудсыг амилуулдаг нь JavaScript.',
      'Event бүр нэг аянга — handler-ээ бэлд.',
      'DOM-ыг сайн мэдвэл хуудас чиний гарт.',
    ],
  },
  {
    id: 'python',
    title: 'Python',
    world: 'Могойн цех',
    mascot: '🐍',
    mascotName: 'Могой',
    hue: 130,
    units: ['u25'],
    lines: [
      'Сс… Би Могой! Python-д догол мөр бол синтакс.',
      'Тест бичсэн код нойрондоо ч найдвартай.',
      'PEP 8 — кодын ёс жудаг.',
    ],
  },
  {
    id: 'flask',
    title: 'Flask',
    world: 'Колбоны боомт',
    mascot: '⚗️',
    mascotName: 'Колба',
    hue: 175,
    units: ['u26'],
    lines: [
      'Би Колба! Route бүр нэг шингэн — холиод вэб апп гарга.',
      'Хүсэлт орж ирнэ → view ажиллана → хариу гарна.',
      'Статус код зөв буцаавал клиент чамайг ойлгоно.',
    ],
  },
]

export const COURSE_BY_UNIT = Object.fromEntries(COURSES.flatMap((c) => c.units.map((u) => [u, c])))

/** Хичээлийн id-ээс тогтвортой «санамсаргүй» мөр сонгоно */
export function mascotLine(course, seed = '') {
  if (!course?.lines?.length) return ''
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return course.lines[h % course.lines.length]
}
