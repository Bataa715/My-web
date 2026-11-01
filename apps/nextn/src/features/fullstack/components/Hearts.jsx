import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '../state/store.jsx'
import { MAX_HEARTS, HEART_REGEN_MS, GEMS_PER_HEART, GEMS_REFILL_ALL, fmtClock } from '../data/game.js'
import { sfx } from '../lib/sound.js'

/** Дараагийн зүрх сэргэтэл үлдсэн хугацаа (мс). Зүрх дүүрэн бол 0. */
export function useHeartClock() {
  const { state } = useStore()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (state.hearts >= MAX_HEARTS) return undefined
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [state.hearts])
  const msToNext = state.hearts >= MAX_HEARTS ? 0 : Math.max(0, state.heartsAt + HEART_REGEN_MS - now)
  return { hearts: state.hearts, msToNext }
}

/** Зүрхний тоо — өнгө + дүрс + тоо (зөвхөн өнгөөр ялгахгүй) */
export function HeartsStat({ infinite = false }) {
  const { hearts, msToNext } = useHeartClock()
  const label = infinite
    ? 'Энэ горимд амь хасагдахгүй'
    : hearts >= MAX_HEARTS
      ? `${hearts} амь — дүүрэн`
      : `${hearts} амь, дараагийнх ${fmtClock(msToNext)}-ийн дараа`
  return (
    <span className={`stat hearts${hearts === 0 && !infinite ? ' empty' : ''}`} title={label} aria-label={label} role="status">
      <span className="ico" aria-hidden>
        {infinite ? '♾️' : hearts === 0 ? '💔' : '❤️'}
      </span>
      {!infinite && (
        <>
          {hearts}
          {hearts < MAX_HEARTS && <span className="stat-sub">{fmtClock(msToNext)}</span>}
        </>
      )}
    </span>
  )
}

/** Амь дууссан үеийн цонх: хүлээх / очираар сэргээх / гарах */
export function OutOfHearts({ onLeave }) {
  const { state, dispatch } = useStore()
  const { msToNext } = useHeartClock()
  const canBuy1 = state.gems >= GEMS_PER_HEART
  const canBuyAll = state.gems >= GEMS_REFILL_ALL

  return (
    <div className="modal-back" role="dialog" aria-modal="true" aria-labelledby="hearts-h">
      <motion.div
        className="modal"
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      >
        <div className="modal-emoji" aria-hidden>
          💔
        </div>
        <h2 id="hearts-h" className="h2" style={{ margin: 0 }}>
          Амь дууслаа
        </h2>
        <p className="sub">
          Буруу хариулт бүр 1 амь хасдаг. Зүрх <b>30 минут тутамд 1</b> сэргэнэ — эсвэл очираар шууд аваарай.
        </p>
        <div className="pill amber" style={{ alignSelf: 'center' }}>
          ⏳ Дараагийн зүрх: {fmtClock(msToNext)}
        </div>

        <div className="modal-actions">
          <button
            className="btn btn-blue"
            disabled={!canBuy1}
            onClick={() => {
              sfx.tap()
              dispatch({ type: 'buyHeart', count: 1 })
            }}
          >
            💎 {GEMS_PER_HEART} → 1 зүрх
          </button>
          <button
            className="btn btn-green"
            disabled={!canBuyAll}
            onClick={() => {
              sfx.tap()
              dispatch({ type: 'buyHeart', count: 'all' })
            }}
          >
            💎 {GEMS_REFILL_ALL} → бүх зүрх
          </button>
          <button className="btn btn-ghost" onClick={onLeave}>
            Гарах · хүлээх
          </button>
        </div>
        <div className="faint" style={{ fontSize: 12 }}>
          Таны очир: 💎 {state.gems}. «Дасгал» таб дахь давталт амь хасахгүй.
        </div>
      </motion.div>
    </div>
  )
}
