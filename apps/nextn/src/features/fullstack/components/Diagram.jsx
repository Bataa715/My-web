import { Suspense, lazy } from 'react'

// Диаграмууд (framer-motion SVG) тусдаа chunk — хичээл уншигдаж эхлэхэд л ачаална
const Lazy = lazy(() => import('./diagrams/index.jsx'))

export default function Diagram({ id, props }) {
  return (
    <Suspense
      fallback={
        <div className="dg dg-loading" role="status">
          Диаграм ачаалж байна…
        </div>
      }
    >
      <Lazy id={id} props={props} />
    </Suspense>
  )
}
