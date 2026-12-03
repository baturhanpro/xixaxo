import { useEffect, useState } from 'react'

type Mark = 'X' | 'O' | null
type Scores = { X: number; O: number; D: number }

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

const ART: Record<'X' | 'O' | 'E', string[]> = {
  X: ['\\     /', '  \\ /  ', '   X   ', '  / \\  ', '/     \\'],
  O: [' .---. ', '/     \\', '|     |', '\\     /', " '---' "],
  E: ['       ', '       ', '       ', '       ', '       '],
}

const KEY = 'ascii-ttt-scores'
const THEME_KEY = 'ascii-ttt-theme'
const THEMES = ['light', 'dark', 'matrix', 'scarlet'] as const
type Theme = (typeof THEMES)[number]

function loadTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_KEY)
    if (THEMES.includes(t as Theme)) return t as Theme
  } catch { /* ignore */ }
  return 'light'
}

function winnerOf(b: Mark[]): { mark: Mark; line: number[] } | null {
  for (const l of LINES) {
    if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { mark: b[l[0]], line: l }
  }
  return null
}

function minimax(b: Mark[], turn: 'X' | 'O'): number {
  const w = winnerOf(b)
  if (w) return w.mark === 'O' ? 1 : -1
  if (b.every(Boolean)) return 0
  const scores: number[] = []
  b.forEach((c, i) => {
    if (!c) {
      const n = [...b]
      n[i] = turn
      scores.push(minimax(n, turn === 'X' ? 'O' : 'X'))
    }
  })
  return turn === 'O' ? Math.max(...scores) : Math.min(...scores)
}

function bestMove(b: Mark[]): number {
  let best = -2, move = -1
  b.forEach((c, i) => {
    if (!c) {
      const n = [...b]
      n[i] = 'O'
      const s = minimax(n, 'X')
      if (s > best) { best = s; move = i }
    }
  })
  return move
}

function loadScores(): Scores {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '')
    if (typeof s.X === 'number' && typeof s.O === 'number' && typeof s.D === 'number') return s
  } catch { /* ignore */ }
  return { X: 0, O: 0, D: 0 }
}

export default function App() {
  const [board, setBoard] = useState<Mark[]>(Array(9).fill(null))
  const [turn, setTurn] = useState<'X' | 'O'>('X')
  const [vsCpu, setVsCpu] = useState(true)
  const [scores, setScores] = useState<Scores>(loadScores)
  const [theme, setTheme] = useState<Theme>(loadTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try { localStorage.setItem(THEME_KEY, theme) } catch { /* ignore */ }
  }, [theme])

  const win = winnerOf(board)
  const draw = !win && board.every(Boolean)
  const over = !!win || draw

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(scores)) } catch { /* ignore */ }
  }, [scores])

  function play(i: number) {
    if (board[i] || over) return
    const n = [...board]
    n[i] = turn
    setBoard(n)
    setTurn(turn === 'X' ? 'O' : 'X')
    const w = winnerOf(n)
    if (w) setScores((s) => ({ ...s, [w.mark as 'X' | 'O']: s[w.mark as 'X' | 'O'] + 1 }))
    else if (n.every(Boolean)) setScores((s) => ({ ...s, D: s.D + 1 }))
  }

  useEffect(() => {
    if (vsCpu && turn === 'O' && !over) {
      const t = setTimeout(() => play(bestMove(board)), 350)
      return () => clearTimeout(t)
    }
  })

  function reset() {
    setBoard(Array(9).fill(null))
    setTurn('X')
  }

  const status = win ? `${win.mark} wins` : draw ? 'Draw' : `${turn} to move`
  const rule = '-------+-------+-------'

  function cell(i: number) {
    const m = board[i]
    const hot = win?.line.includes(i)
    const art = ART[m ?? 'E']
    return (
      <button
        key={i}
        onClick={() => play(i)}
        disabled={!!m || over}
        aria-label={m ? `Cell ${i + 1}, ${m}` : `Place ${turn} in cell ${i + 1}`}
        className={`min-h-[44px] px-0 py-1 border-0 cursor-pointer disabled:cursor-default transition-colors ${
          hot ? 'bg-t-fg text-t-on' : m ? 'bg-transparent' : 'bg-transparent hover:bg-t-hover'
        } focus:outline focus:outline-2 focus:outline-t-accent`}
      >
        <pre className="m-0 font-[inherit] text-[11px] sm:text-base leading-tight">
          {m ? art.join('\n') : art.map((l, k) => (k === 2 ? l.replace('   ', ` ${i + 1} `).replace(/ {3}$/, '   ') : l)).join('\n')}
        </pre>
      </button>
    )
  }

  function row(r: number) {
    return (
      <div key={r}>
        <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center">
          {cell(r * 3)}
          <pre className="m-0 font-[inherit] text-[11px] sm:text-base leading-tight" aria-hidden>{'|\n|\n|\n|\n|'}</pre>
          {cell(r * 3 + 1)}
          <pre className="m-0 font-[inherit] text-[11px] sm:text-base leading-tight" aria-hidden>{'|\n|\n|\n|\n|'}</pre>
          {cell(r * 3 + 2)}
        </div>
        {r < 2 && <pre className="m-0 font-[inherit] text-[11px] sm:text-base text-center" aria-hidden>{rule}</pre>}
      </div>
    )
  }

  const banner = [
    ' _____ _        _____             _____',
    '|_   _(_) ___  |_   _|_ _  ___   |_   _|__   ___',
    '  | | | |/ __|   | |/ _` |/ __|    | |/ _ \\ / _ \\',
    '  | | | | (__    | | (_| | (__     | | (_) |  __/',
    '  |_| |_|\\___|   |_|\\__,_|\\___|    |_|\\___/ \\___|',
  ].join('\n')

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-8 gap-6">
      <h1 className="sr-only">Tic Tac Toe</h1>
      <pre aria-hidden className="m-0 font-[inherit] text-[7px] sm:text-xs leading-tight overflow-hidden">{banner}</pre>

      <pre className="m-0 font-[inherit] text-sm sm:text-base" aria-live="polite">
        {`+--------------------------+\n| ${status.padEnd(24)} |\n+--------------------------+`}
      </pre>

      <div className="w-full max-w-[22rem] sm:max-w-md">{[0, 1, 2].map(row)}</div>

      <pre className="m-0 font-[inherit] text-sm sm:text-base">
        {`  X: ${String(scores.X).padStart(3)}   O: ${String(scores.O).padStart(3)}   Draws: ${String(scores.D).padStart(3)}  `}
      </pre>

      <div className="flex flex-wrap justify-center gap-3 text-sm sm:text-base">
        <button onClick={reset} className="min-h-[44px] px-4 border-2 border-t-fg bg-transparent hover:bg-t-fg hover:text-t-on cursor-pointer focus:outline focus:outline-2 focus:outline-t-accent">
          [ New game ]
        </button>
        <button
          onClick={() => { setVsCpu(!vsCpu); reset() }}
          className="min-h-[44px] px-4 border-2 border-t-fg bg-transparent hover:bg-t-fg hover:text-t-on cursor-pointer focus:outline focus:outline-2 focus:outline-t-accent"
        >
          [ Mode: {vsCpu ? 'vs computer' : 'two players'} ]
        </button>
        <button
          onClick={() => setScores({ X: 0, O: 0, D: 0 })}
          className="min-h-[44px] px-4 border-2 border-t-accent text-t-accent bg-transparent hover:bg-t-accent hover:text-t-on cursor-pointer focus:outline focus:outline-2 focus:outline-t-fg"
        >
          [ Clear scores ]
        </button>
      </div>

      <div role="group" aria-label="Theme" className="flex flex-wrap items-center justify-center gap-2 text-sm sm:text-base">
        <span aria-hidden>theme:</span>
        {THEMES.map((t) => (
          <button
            key={t}
            onClick={() => setTheme(t)}
            aria-pressed={theme === t}
            className={`min-h-[44px] px-3 border-2 border-t-fg cursor-pointer focus:outline focus:outline-2 focus:outline-t-accent ${
              theme === t ? 'bg-t-fg text-t-on' : 'bg-transparent hover:bg-t-hover'
            }`}
          >
            [ {t} ]
          </button>
        ))}
      </div>
    </main>
  )
}