// Жижиг Markdown renderer: **зузаан**, `код`, ```кодын блок```, мөр шилжилт ба догол мөр.

function Inline({ text }) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <b key={i}>{p.slice(2, -2)}</b>
    if (p.startsWith('`') && p.endsWith('`') && p.length > 2) return <code key={i}>{p.slice(1, -1)}</code>
    return <span key={i}>{p}</span>
  })
}

export default function Md({ text }) {
  const src = String(text ?? '')
  // Fast path: the common single-line case keeps its old, inline-only rendering
  if (!src.includes('\n')) return <Inline text={src} />
  const blocks = src.split(/(```[\w-]*\n[\s\S]*?```)/g).filter((b) => b !== '')
  return (
    <>
      {blocks.map((b, i) => {
        const fence = b.match(/^```([\w-]*)\n([\s\S]*?)```$/)
        if (fence) {
          return (
            <pre key={i} className="md-code" data-lang={fence[1] || undefined}>
              <code>{fence[2].replace(/\n$/, '')}</code>
            </pre>
          )
        }
        return b
          .split(/\n{2,}/)
          .filter((para) => para.trim())
          .map((para, j) => (
            <span key={`${i}-${j}`} className="md-p">
              {para.split('\n').map((line, k, arr) => (
                <span key={k}>
                  <Inline text={line} />
                  {k < arr.length - 1 && <br />}
                </span>
              ))}
            </span>
          ))
      })}
    </>
  )
}
