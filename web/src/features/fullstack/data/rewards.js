// Өдрийн даалгавар, сандаг, цуглуулдаг карт, boss-ууд.

import { GLOSSARY } from './glossary.js'

/* ----------------------------------------------------------------- Даалгавар */

/** metric: correct | code | perfect | combo (дээд утга) | lessons | xp */
export const QUEST_POOL = [
  { id: 'code3', metric: 'code', goal: 3, icon: '⌨️', title: '3 гар ажиллагаатай даалгавар хий', gems: 15 },
  { id: 'perfect1', metric: 'perfect', goal: 1, icon: '💎', title: 'Нэг хичээлийг алдаагүй дуусга', gems: 20 },
  { id: 'combo10', metric: 'combo', goal: 10, icon: '⚡', title: '10 цуваа зөв хариул', gems: 20 },
  { id: 'correct25', metric: 'correct', goal: 25, icon: '✅', title: '25 зөв хариулт өг', gems: 15 },
  { id: 'lessons2', metric: 'lessons', goal: 2, icon: '📘', title: '2 хичээл дуус', gems: 15 },
  { id: 'xp100', metric: 'xp', goal: 100, icon: '⭐', title: '100 XP цуглуул', gems: 15 },
]

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0
  return h
}

/** Өдөр бүр ижил (тогтмол) 3 даалгавар — тухайн өдрөөс хамаарна */
export function questsForDay(day) {
  const pool = [...QUEST_POOL]
  const out = []
  let h = hash(day)
  while (out.length < 3 && pool.length) {
    const i = h % pool.length
    out.push(pool.splice(i, 1)[0])
    h = hash(`${day}:${h}`)
  }
  return out.map((q) => ({ id: q.id, metric: q.metric, goal: q.goal, icon: q.icon, title: q.title, gems: q.gems }))
}

/** Даалгаврын явц: хуримтлагдсан эсвэл (combo-д) дээд утга */
export function questProgress(quest, progress) {
  return Math.min(quest.goal, progress?.[quest.metric] || 0)
}

/* -------------------------------------------------------------------- Сандаг */

export const CHEST_TIERS = {
  wood: { name: 'Модон сандаг', icon: '📦', gems: [8, 16], cards: 1, color: '#9a6b3a' },
  silver: { name: 'Мөнгөн сандаг', icon: '🧰', gems: [20, 40], cards: 2, color: '#7b8794' },
  gold: { name: 'Алтан сандаг', icon: '🎁', gems: [50, 90], cards: 3, color: '#c9971c' },
}

/* ---------------------------------------------------------------------- Карт */

export const RARITY = {
  common: { name: 'Энгийн', color: '#6b7a99', weight: 70 },
  rare: { name: 'Ховор', color: '#2563eb', weight: 25 },
  epic: { name: 'Домогт', color: '#9333ea', weight: 5 },
}

/** Нэр томьёо бүр нь карт. Ховор байдал нь нэрээс тогтмол тодорно. */
export const CARDS = GLOSSARY.filter((g, i, arr) => arr.findIndex((x) => x.t === g.t) === i).map((g) => {
  const r = hash(g.t) % 100
  const rarity = r < RARITY.epic.weight ? 'epic' : r < RARITY.epic.weight + RARITY.rare.weight ? 'rare' : 'common'
  return { key: g.t, term: g.t, desc: g.d, module: g.m, video: g.v, rarity }
})
export const CARD_BY_KEY = Object.fromEntries(CARDS.map((c) => [c.key, c]))

const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1))

/** Сандаг нээхэд олгох зүйлс. Эзэмшээгүй картыг түрүүлж өгнө. */
export function rollChest(tier, owned = {}) {
  const t = CHEST_TIERS[tier] || CHEST_TIERS.wood
  const unowned = CARDS.filter((c) => !owned[c.key])
  const picks = []
  const pool = unowned.length ? [...unowned] : [...CARDS]
  for (let i = 0; i < t.cards && pool.length; i++) {
    // ховор карт нэг сандагт бага тохиолдоно
    const weights = pool.map((c) => RARITY[c.rarity].weight)
    const total = weights.reduce((a, b) => a + b, 0)
    let roll = Math.random() * total
    let idx = 0
    for (; idx < pool.length; idx++) {
      roll -= weights[idx]
      if (roll <= 0) break
    }
    picks.push(pool.splice(Math.min(idx, pool.length - 1), 1)[0].key)
  }
  return { gems: rnd(t.gems[0], t.gems[1]), cards: picks }
}

/* ------------------------------------------------------------------- Boss-ууд */

export const BOSSES = {
  u2b1: { name: 'Waterfall Луу', emoji: '🐉', taunt: 'Үе шат бүрийг дуусгалгүй цааш яваарай!' },
  u6b1: { name: 'Хувилбарын Хаан', emoji: '👑', taunt: 'v1.0.0 хүртэл замыг чи мэдэх үү?' },
  u8b1: { name: 'Хуарангийн Харуул', emoji: '🛡️', taunt: 'Багийн нууц үгийг хэлээрэй!' },
  u10b1: { name: 'Стекийн Цамхагийн Дарга', emoji: '🗼', taunt: 'Давхарга бүр надаар дамжина!' },
  u13b1: { name: 'Логикийн Шидтэн', emoji: '🧙', taunt: 'Миний давталтаас гарч чадах уу?' },
  u16b1: { name: 'Production-ийн Дракон', emoji: '🔥', taunt: 'Орой нь сервер унана, хахаха!' },
  u19b1: { name: 'Ёс Зүйн Шүүгч', emoji: '⚖️', taunt: 'Зөв үйлдлийг сонго!' },
  u20b1: { name: 'CTO-ийн Сүүдэр', emoji: '🌑', taunt: 'Бүх замыг туулсан ч эцсийн тулаан үлдсэн!' },
  u21b1: { name: 'Эвдэрсэн Тоосго Голем', emoji: '🧱', taunt: 'Миний бүтцийг барьж чадах уу?' },
  u22b1: { name: 'Будгийн Чөтгөр', emoji: '👹', taunt: 'Бүх өнгийг самбарлаад хаясан!' },
  u24b1: { name: 'Аянгын Луу', emoji: '🐲', taunt: 'Event бүр миний аянга!' },
  u25b1: { name: 'Могойн Хаан', emoji: '🐍', taunt: 'Догол мөрөө алдвал шааж орхино!' },
  u26b1: { name: 'Колбоны Мангас', emoji: '🧪', taunt: 'Route-уудыг холих гэж үү?' },
}
export const DEFAULT_BOSS = { name: 'Шалгалтын Мангас', emoji: '👾', taunt: 'Надтай тулаарай!' }
export const bossFor = (lessonId) => BOSSES[lessonId] || DEFAULT_BOSS

/* ----------------------------------------------------------- Spaced repetition */

/** Алдсан асуултыг 1 → 3 → 7 хоногийн дараа давтуулна */
export const SRS_DAYS = [1, 3, 7]
export const DAY_MS = 86400000
