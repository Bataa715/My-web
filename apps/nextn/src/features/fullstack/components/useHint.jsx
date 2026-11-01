import { useState } from 'react'
import { useStore } from '../state/store.jsx'
import { HINT_COST } from '../data/game.js'
import { sfx } from '../lib/sound.js'

/**
 * Сануулга / хариуг оньсоор (gems) нээх.
 * Нэг удаа төлсөн зүйл дахин нээхэд үнэгүй. Сануулгыг эхлээд авч байж хариуг нээнэ.
 */
export function useHint() {
  const { state, dispatch } = useStore()
  const [paid, setPaid] = useState({}) // 'hint' | 'solution' -> true
  const [open, setOpen] = useState({})
  const [broke, setBroke] = useState(false)

  const toggle = (k) => {
    if (paid[k]) {
      setOpen((o) => ({ ...o, [k]: !o[k] }))
      return
    }
    if (k === 'solution' && !paid.hint) return
    if (state.gems < HINT_COST) {
      sfx.wrong()
      setBroke(true)
      return
    }
    setBroke(false)
    dispatch({ type: 'spendGems', amount: HINT_COST, hint: true })
    setPaid((p) => ({ ...p, [k]: true }))
    setOpen((o) => ({ ...o, [k]: true }))
  }

  const cost = (k) => (paid[k] ? '' : ` · ${HINT_COST}💎`)
  return {
    isOpen: (k) => Boolean(open[k]),
    toggle,
    cost,
    broke,
    canOpenSolution: Boolean(paid.hint),
    gems: state.gems,
  }
}

export function BrokeNote({ show }) {
  if (!show) return null
  return (
    <div className="hint-box" role="alert">
      💎 Сануулга авахад {HINT_COST} оньс хэрэгтэй. Хичээл дуусгаж, өдрийн даалгавраа биелүүлж оньс цуглуулаарай.
    </div>
  )
}
