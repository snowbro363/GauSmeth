import { useRef, useSyncExternalStore } from 'react'
import { useInView } from 'framer-motion'
import './chalk-writer.css'

type Point = [number, number]

// Each stroke starts with a pen lift. The same points drive the chalk and the writing arm.
const letters: Record<string, Point[][]> = {
  '0': [[[5, 0], [2, 1], [0, 6], [0, 10], [2, 12], [5, 11], [7, 7], [7, 2], [5, 0]]],
  '1': [[[0, 4], [5, 0], [3, 12]]],
  '7': [[[0, 1], [8, 0], [3, 7], [1, 12]]],
  '5': [[[8, 0], [2, 1], [1, 6], [5, 5], [7, 7], [6, 10], [3, 12], [0, 11]]],
  '.': [[[1, 11], [1.5, 12]]],
  '−': [[[0, 7], [7, 7]]],
}

const examples = {
  footer: { formula: 'V₁ = (3 + 0 + 0)/4', variable: 'V₁', answer: '0.75', margin: 'k = 1', duration: '7.8s' },
  left: { formula: 'V₂ = (9 + 2V₁ − V₃)/6', variable: 'V₂', answer: '1.75', margin: 'k = 1', duration: '8.6s' },
  right: { formula: 'V₃ = (−6 + V₁ − V₂)/7', variable: 'V₃', answer: '−1', margin: 'k = 1', duration: '6.9s' },
}

function handwriting(answer: string) {
  let x = 45
  const strokes: Point[][] = []
  for (const digit of answer) {
    for (const stroke of letters[digit]) {
      strokes.push(stroke.map(([dx, dy]) => [x + dx, 64 + dy]))
    }
    x += digit === '.' ? 5 : 10
  }
  strokes.push([[44, 81], [x - 6, 80], [x + 1, 79]])
  const frames: { time: number; tip: Point }[] = [{ time: 0, tip: [84, 86] }]
  let time = 12
  const ink = strokes.map((points) => {
    time += 4
    const start = time
    points.forEach((tip, i) => {
      if (i) time += Math.hypot(tip[0] - points[i - 1][0], tip[1] - points[i - 1][1])
      frames.push({ time, tip })
    })
    return { points, start, end: time }
  })
  frames.push({ time: time + 12, tip: [84, 86] }, { time: time + 45, tip: [84, 86] })
  return { frames, ink, total: time + 45 }
}

function arm([x, y]: Point) {
  const dx = x - 104
  const dy = y - 77
  const distance = Math.hypot(dx, dy)
  const bend = Math.sqrt(Math.max(0, 32 ** 2 - (distance / 2) ** 2)) / distance
  return `M104 77 L${104 + dx / 2 + dy * bend} ${77 + dy / 2 - dx * bend} L${x + 2} ${y + 3}`
}

const writing = {
  footer: handwriting(examples.footer.answer),
  left: handwriting(examples.left.answer),
  right: handwriting(examples.right.answer),
}

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
function subscribeToMotion(onChange: () => void) {
  motionPreference.addEventListener('change', onChange)
  return () => motionPreference.removeEventListener('change', onChange)
}

export function ChalkWriter({ placement }: { placement: keyof typeof examples }) {
  const ref = useRef<SVGSVGElement>(null)
  const visible = useInView(ref)
  const reduced = useSyncExternalStore(subscribeToMotion, () => motionPreference.matches)
  const moving = visible && !reduced
  const { formula, variable, margin, duration } = examples[placement]
  const { ink, frames, total } = writing[placement]
  const timing = { dur: duration, repeatCount: 'indefinite' }
  const keyTimes = frames.map(({ time }) => time / total).join(';')

  return (
    <svg ref={ref} className={'chalk-writer chalk-' + placement} data-moving={moving}
      viewBox="0 0 157 148" aria-hidden="true" focusable="false">
      <g className="chalk-notes">
        <text x="11" y="26" className="chalk-index">{margin}</text>
        <text x="10" y="46" transform="rotate(-2 10 46)">{formula}</text>
        <text x="12" y="76">{variable} =</text>
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path className="chalk-faint" d="M10 30l23-1m-23 22 103-3m-40 89 58-2m-49 5 32-1" />
        <g className="chalk-answer" strokeWidth="1.9">
          {ink.map(({ points, start, end }, i) => (
            <polyline key={i} points={points.map(p => p.join(',')).join(' ')}
              pathLength="1" strokeDasharray="1 1">
              {moving && <animate attributeName="stroke-dashoffset" values="1;1;0;0"
                keyTimes={`0;${start / total};${end / total};1`} {...timing} />}
            </polyline>
          ))}
          {moving && <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.91;1" {...timing} />}
        </g>
        <g stroke="currentColor" strokeWidth="2.8">
          <g className="chalk-head">
            <path d="M104 72c-6 0-11-5-10-11s6-11 12-10 10 6 9 12-5 9-11 9Z" />
            <path d="m96 61 2 .3" strokeWidth="1.8" />
          </g>
          <path d="M104 73q-3 15 4 31m-1-26 14 13-9 10m-5 3-9 16-8 13-6 1m24-30 5 15 7 13 6-1" />
          <path d={arm([84, 86])}>
            {moving && <animate attributeName="d" values={frames.map(f => arm(f.tip)).join(';')}
              keyTimes={keyTimes} {...timing} />}
          </path>
          <g transform="translate(84 86)">
            {moving && <animateTransform attributeName="transform" type="translate"
              values={frames.map(f => f.tip.join(' ')).join(';')} keyTimes={keyTimes} {...timing} />}
            <path d="m0 0 4 5" className="chalk-answer" strokeWidth="3" />
          </g>
        </g>
      </g>
    </svg>
  )
}
