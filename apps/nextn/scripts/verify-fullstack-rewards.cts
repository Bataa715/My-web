/* Phase 4 логик: даалгавар, сандаг, SRS. Ажиллуулах: npx tsx scripts/verify-fullstack-rewards.cts */
const assert = require('node:assert/strict')

async function main() {
  const R = await import('../src/features/fullstack/data/rewards.js')

  // даалгавар: тогтмол, 3 өөр
  const a = R.questsForDay('2026-11-01')
  const b = R.questsForDay('2026-11-01')
  assert.deepEqual(a, b)
  assert.equal(a.length, 3)
  assert.equal(new Set(a.map((q) => q.id)).size, 3)
  const days = new Set()
  for (let d = 1; d <= 28; d++) days.add(R.questsForDay(`2026-11-${String(d).padStart(2, '0')}`).map((q) => q.id).join())
  assert.ok(days.size > 3, 'өдөр бүр янз бүр байх ёстой')

  // карт: нэр томьёо бүр өвөрмөц
  assert.equal(new Set(R.CARDS.map((c) => c.key)).size, R.CARDS.length)
  assert.ok(R.CARDS.some((c) => c.rarity === 'epic') && R.CARDS.some((c) => c.rarity === 'rare'))

  // сандаг: эзэмшээгүй карт түрүүлнэ, давхардахгүй
  const r = R.rollChest('gold', {})
  assert.equal(r.cards.length, 3)
  assert.equal(new Set(r.cards).size, 3)
  assert.ok(r.gems >= 50 && r.gems <= 90)
  const owned = Object.fromEntries(R.CARDS.slice(1).map((c) => [c.key, { n: 1 }]))
  assert.equal(R.rollChest('wood', owned).cards[0], R.CARDS[0].key)

  // boss
  assert.equal(R.bossFor('u20b1').name, 'CTO-ийн Сүүдэр')
  assert.equal(R.bossFor('zzz'), R.DEFAULT_BOSS)

  // store reducer-ийг шууд шалгах боломжгүй (JSX) тул эх кодыг статик шалгана
  const fs = require('node:fs')
  const src = fs.readFileSync(__dirname + '/../src/features/fullstack/state/store.jsx', 'utf8')
  for (const t of ['claimQuest', 'openChest', 'srsFail', 'srsPass']) assert.ok(src.includes(`case '${t}'`), t)

  console.log('rewards ok')
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
