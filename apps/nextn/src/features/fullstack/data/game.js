// Тоглоомын механикийн тогтмолууд — нэг газар.

export const MAX_HEARTS = 5
/** 1 зүрх сэргэхэд шаардагдах хугацаа */
export const HEART_REGEN_MS = 30 * 60 * 1000
export const GEMS_PER_HEART = 10
export const GEMS_REFILL_ALL = 30
export const HINT_COST = 5

/** Combo-ийн XP үржвэр: 3+ → ×2, 6+ → ×3 */
export function comboMultiplier(combo) {
  if (combo >= 6) return 3
  if (combo >= 3) return 2
  return 1
}

/** mm:ss */
export function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(s / 60)
  return `${m}:${String(s % 60).padStart(2, '0')}`
}
