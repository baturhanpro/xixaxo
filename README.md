# xixaxo

A tic-tac-toe game drawn entirely in ASCII art. There are no images or bitmaps: the board, the X and O marks, the banner and the score line are all text in a monospace font.

## Features

- Full ASCII board, with 5-line-tall X and O marks and numbered empty cells
- Play against the computer (unbeatable minimax AI) or against a friend on the same device
- Persistent scoreboard for X wins, O wins and draws, saved in your browser
- Four themes: **light**, **dark**, **matrix** (green on black with a glow) and **scarlet** (scarlet and white)
- Your theme choice is remembered between visits
- Responsive layout, keyboard-focusable controls and 44px touch targets

## Tech stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3, with CSS variables driving the themes

The app is written in TypeScript and does not use Rust.

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build in dist/
```

## How to play

1. Click a cell to place your mark. X always goes first.
2. In **vs computer** mode the computer plays O after a short pause.
3. **New game** clears the board and keeps the scores.
4. **Mode** switches between vs computer and two players, and starts a new game.
5. **Clear scores** resets the scoreboard to zero.
6. Pick a theme with the buttons at the bottom.

## Data storage

Everything stays in your browser's `localStorage`. There is no server or account.

| Key | Contents |
| --- | --- |
| `ascii-ttt-scores` | X, O and draw counts |
| `ascii-ttt-theme` | selected theme |

## Project structure

```
src/
  App.tsx      game logic, AI, ASCII rendering, theme switcher
  index.css    Tailwind setup and theme variables
  main.tsx     entry point
```

## License

Add a license of your choice before publishing, for example MIT.