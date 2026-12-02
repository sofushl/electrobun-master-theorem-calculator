# Master Theorem Calculator

A compact desktop app for analyzing divide-and-conquer recurrences with the Master
Theorem. Built with Electrobun (Bun main process + system webview), React,
TypeScript, Vite, and Tailwind CSS v4. Initialized from the Electrobun
`react-tailwind-vite` template.


> [!WARNING] 
> | [![AI:X](https://raw.githubusercontent.com/NamtaoProductions/0rwx.com/refs/heads/main/static/50x50/AI-X-50x50.png)](http://0rwx.com) | AI:X LLM's wrote the code and documentation for this repository. |
> |-|-|


## The App

Enter the parameters of a recurrence `T(n) = aT(n/b) + n^k`:

- **a** — number of recursive calls per level (≥ 1)
- **b** — division factor (≥ 2)
- **k** — exponent of the non-recursive work (≥ 0)

The app computes `log_b(a)`, compares it with `k`, and reports the Master
Theorem case:

| Case | Condition      | Result                              | Bar color |
| ---- | -------------- | ----------------------------------- | --------- |
| 1    | `log_b(a) > k` | Θ(n^log_b(a)) — leaves dominate     | Green     |
| 2    | `log_b(a) = k` | Θ(n^k log n) — equal work per level | Blue      |
| 3    | `log_b(a) < k` | Θ(n^k) — root dominates             | Orange    |

It also charts the relative work at each recursion level (proportional to
`(a/b^k)^level`), so you can see _why_ the winning case wins: growing bars for
case 1, flat bars for case 2, shrinking bars for case 3.

Three algorithm presets are included:

- **Merge Sort** — `T(n) = 2T(n/2) + n` → case 2, Θ(n log n)
- **Binary Search** — `T(n) = T(n/2) + 1` → case 2 (with k = 0), Θ(log n)
- **Matrix Multiplication** — `T(n) = 8T(n/2) + n²` → case 1, Θ(n³)

## Getting Started

Everything goes through the scripts in `package.json`:

```bash
# Install dependencies (also regenerates .hutch/ via `postinstall`)
bun install

# Regenerate .hutch/ by hand if it was deleted
bunx electrobun prepare

# Development without HMR (Electrobun rebuilds and serves bundled assets)
bun run dev

# Development with HMR (recommended — two terminals)
bunx vite          # 1. Vite dev server on http://localhost:5173
bun run dev        # 2. Electrobun detects it and loads views from Vite

# Build for production (cleans dist/ and build/, then vite build + electrobun build)
bun run build

# Run the built app
bun run app
```

The scripts behind them:

| Script  | Command                          |
| ------- | -------------------------------- |
| `dev`   | `electrobun dev --watch`         |
| `build` | `vite build && electrobun build` |
| `app`   | `electrobun run`                 |

### How HMR works

The main process (`src/bun/index.ts`) probes `http://localhost:5173` at
startup:

- **Vite dev server running** → the webview loads from it, so React component edits update instantly without a page reload.
- **Not running** → the webview loads `views://mainview/index.html` from the assets copied into the Electrobun bundle, so the frontend must be rebuilt (`bun run build`) to see changes.

## Learning `bunx`

`bunx` is the package runner that ships with Bun — the equivalent of `npx` for
npm. You type `bunx <package>` and it finds (or fetches) an executable and runs
it. `bun x` is the same thing as a subcommand.

### What it actually does

Given `bunx some-tool`, Bun checks, in order:

1. **Local binaries first.** If `some-tool` is a dependency of this project, its executable is run straight from `node_modules/.bin` — nothing is downloaded, and the version respects `bun.lock`.
2. **Auto-install otherwise.** If the package isn't installed, Bun downloads it into its global cache and runs it anyway — _without_ adding it to `package.json` or touching your lockfile.

That second behavior is the double-edged sword: `bunx` is frictionless, but it
means typing `bunx <name>` downloads and executes arbitrary code on the word
of a package name. Only run packages you trust, and pin versions when it
matters:

```bash
bunx create-electrobun-app@1.2.3   # pinned
bunx some-tool@latest              # explicit, but still floating
```

### `bunx` vs `bun run`

They are easy to confuse. The difference is what they look for:

| Command            | Looks in                         | Auto-installs? |
| ------------------ | -------------------------------- | -------------- |
| `bun run <script>` | `package.json` scripts           | No             |
| `bun run <bin>`    | `node_modules/.bin`              | No             |
| `bunx <package>`   | `node_modules/.bin`, then remote | **Yes**        |

So `bun run dev` runs _this project's_ `dev` script, while `bunx vite` runs the
Vite CLI whether or not you were in a project that depends on Vite.

### Real examples from this repo

```bash
# Build just the frontend into dist/ (Vite comes from node_modules)
bunx vite build

# Start the Vite dev server for HMR
bunx vite

# Type-check with the locally installed TypeScript
bunx tsc --noEmit
```

Because Vite and TypeScript are devDependencies here, all three resolve to the
pinned, local versions — the same behavior as `./node_modules/.bin/vite build`,
without the typing.

Two more flags worth knowing:

- `--bun` — run the package's executable with Bun's runtime instead of Node (binaries default to Node when it's installed, for compatibility): `bunx --bun vite build`.
- `--version` sanity check — when a command behaves oddly, `bunx tsc --version` quickly shows _which_ binary you're actually executing.

## Project Structure

```
├── src/
│   ├── bun/
│   │   └── index.ts            # Main process (Electrobun/Bun): window + view URL
│   └── mainview/
│       ├── App.tsx            # React app component
│       ├── main.tsx           # React entry point
│       ├── MasterTheorem.tsx  # Calculator component (all the math)
│       ├── MasterTheorem.css  # Component styles (scoped under .master-theorem)
│       ├── index.html         # HTML template
│       └── index.css          # Tailwind CSS v4 entry (@import "tailwindcss")
├── electrobun.config.ts        # Electrobun config (copies dist/ into the app bundle)
├── vite.config.ts              # Vite config (root: src/mainview, outDir: dist/)
├── .hutch/                     # Electrobun devkit (generated, git-ignored — don't edit)
└── package.json
```

Tailwind v4 is configured CSS-first: there is no `tailwind.config.js`; the theme
lives in `src/mainview/index.css` via `@import "tailwindcss"`.

## Gotchas learned the hard way

- **Component styles are scoped under** `.master-theorem`**.** The root element of `MasterTheorem.tsx` must keep `className="master-theorem"`. Tailwind's preflight reset deliberately strips native styling (heading sizes, button chrome, input borders) _before_ component styles re-apply it — so if the class is missing, the app renders as unstyled text even though the CSS loads fine. If everything suddenly looks flat, check the class name first.
- `bunx tsc --noEmit` **currently fails** with `TS5102: Option 'baseUrl' has been removed`. The `baseUrl` comes from the generated `.hutch/devkit/tsconfig.json`, which is managed tooling. It doesn't affect builds (Vite uses esbuild and does its own transforms, no type check), so fix or ignore at your own discretion.
- **Frontend changes without HMR require a rebuild** — Electrobun serves the bundled `views/mainview/` assets, not `src/` directly.
