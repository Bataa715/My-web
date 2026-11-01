import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { useStore } from '../state/store.jsx'
import { CARDS, CARD_BY_KEY, CHEST_TIERS, RARITY, rollChest } from '../data/rewards.js'
import { sfx } from '../lib/sound.js'

function CardFace({ card, count }) {
  const r = RARITY[card.rarity]
  return (
    <div className={`tcard r-${card.rarity}`} style={{ '--rc': r.color }}>
      <div className="tcard-top">
        <span className="tcard-rarity">{r.name}</span>
        {count > 1 && <span className="tcard-n">×{count}</span>}
      </div>
      <div className="tcard-name">{card.term}</div>
      <div className="tcard-desc">{card.desc}</div>
      {card.module && <div className="tcard-src">{card.module}</div>}
    </div>
  )
}

/** Сандаг нээх цонх */
function ChestModal({ chest, onClose }) {
  const { state, dispatch } = useStore()
  const [reveal, setReveal] = useState(null)
  const tier = CHEST_TIERS[chest.tier] || CHEST_TIERS.wood

  const open = () => {
    const result = rollChest(chest.tier, state.cards)
    sfx.levelUp?.()
    setReveal(result)
    dispatch({ type: 'openChest', id: chest.id, result })
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.55 }, disableForReducedMotion: true })
  }

  return (
    <div className="modal-back" role="dialog" aria-modal="true" aria-label={tier.name}>
      <motion.div className="modal chest-modal" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        {!reveal ? (
          <>
            <motion.div
              className="chest-big"
              animate={{ rotate: [0, -6, 6, -4, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, repeatDelay: 0.8 }}
              aria-hidden
            >
              {tier.icon}
            </motion.div>
            <h2 className="h2">{tier.name}</h2>
            <p className="sub">Дотор нь 💎 оньс ба нэр томьёоны карт байна.</p>
            <div className="row" style={{ gap: 8, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={onClose}>
                Дараа
              </button>
              <button className="btn btn-green" onClick={open} autoFocus>
                Нээх
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="h2">🎉 Шагнал</h2>
            <div className="pill amber" style={{ fontSize: 16 }}>
              +{reveal.gems} 💎
            </div>
            <div className="chest-cards">
              {reveal.cards.map((k, i) => (
                <motion.div
                  key={k}
                  initial={{ opacity: 0, y: 30, rotateY: 90 }}
                  animate={{ opacity: 1, y: 0, rotateY: 0 }}
                  transition={{ delay: 0.25 + i * 0.25, type: 'spring', stiffness: 180, damping: 16 }}
                >
                  <CardFace card={CARD_BY_KEY[k]} />
                </motion.div>
              ))}
            </div>
            <button className="btn btn-green mt-12" onClick={onClose} autoFocus>
              Үргэлжлүүлэх
            </button>
          </>
        )}
      </motion.div>
    </div>
  )
}

export default function Collection() {
  const { state } = useStore()
  const [opening, setOpening] = useState(null)
  const [rarity, setRarity] = useState('all')
  const owned = state.cards
  const have = CARDS.filter((c) => owned[c.key]).length

  const shown = useMemo(() => CARDS.filter((c) => rarity === 'all' || c.rarity === rarity), [rarity])

  return (
    <>
      <p className="sub">
        Хичээл бүрийн төгсгөлд сандаг олдоно: алдаагүй дуусгавал 📦, шалгалтын босс ялбал 🧰, өдрийн 3 даалгаврыг авбал 🎁.
        Нэр томьёо бүр нэг карт.
      </p>

      <div className="chest-row" aria-label="Сандаг">
        {state.chests.length === 0 ? (
          <div className="empty-state" style={{ padding: 14 }}>
            Нээгдээгүй сандаг алга. Хичээл дуусгаарай!
          </div>
        ) : (
          state.chests.map((c) => (
            <button key={c.id} className="chest-btn" onClick={() => setOpening(c)} aria-label={`${CHEST_TIERS[c.tier].name} нээх`}>
              <span aria-hidden style={{ fontSize: 34 }}>
                {CHEST_TIERS[c.tier].icon}
              </span>
              <small>{CHEST_TIERS[c.tier].name}</small>
            </button>
          ))
        )}
      </div>

      <div className="row mt-16" style={{ justifyContent: 'space-between' }}>
        <span className="eyebrow">
          Цуглуулга {have} / {CARDS.length}
        </span>
        <div className="row wrap" style={{ gap: 6 }}>
          {['all', 'common', 'rare', 'epic'].map((r) => (
            <button
              key={r}
              className={`pill${rarity === r ? ' amber' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setRarity(r)}
            >
              {r === 'all' ? 'Бүгд' : RARITY[r].name}
            </button>
          ))}
        </div>
      </div>

      <div className="card-grid mt-8">
        {shown.map((c) =>
          owned[c.key] ? (
            <CardFace key={c.key} card={c} count={owned[c.key].n} />
          ) : (
            <div key={c.key} className="tcard locked" aria-label="Нээгдээгүй карт">
              <div className="tcard-name">???</div>
              <div className="tcard-desc">Сандгаас олдоно</div>
            </div>
          ),
        )}
      </div>

      <AnimatePresence>{opening && <ChestModal chest={opening} onClose={() => setOpening(null)} />}</AnimatePresence>
    </>
  )
}
