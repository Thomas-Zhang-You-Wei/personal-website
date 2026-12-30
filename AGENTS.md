# Maintenance Notes (AGENTS.md)

Architecture and editing conventions for maintainers and AI assistants working on this repository.

## Design Decisions

- **Purpose**: Bilingual (EN / 繁體中文) personal portfolio and resume site. Static frontend only — no backend, login, or guestbook.
- **Visual Direction**: Dark background (`#0c0a0b`), large native WebGL particle cloud, astaxanthin red (`#ff5a3c`) accent.
- **Section Order**: Hero → UAV Swarm (`uav`) → RunSpace Award (`award`) → Bioreactor (`bioreactor`) → Clinostat (`clinostat`) → Multi-Agent Collaboration (`journal`) → Satellite Handover (`handover`) → Off the Clock (`life`) → Contact (`about`).
  - UAV swarm communication is the primary ongoing research and stays first; satellite handover is first-year research and stays toward the end.
- **Public Repository Discipline**: Pushing to this repository publishes publicly. Never commit private company experimental data, unpublished research metrics, or partner names without explicit approval.
- **Copy Style**: Concise copy, keep technical terms in English, and only claim real work. Avoid redundant inline code comments; document architecture here.

## File Map

| Area | File |
|---|---|
| Copy & links (keep `zh` and `en` in sync) | `src/content.jsx` |
| Section order & page structure | `src/App.jsx` (`SECTIONS` and `<main>`) |
| Particle shapes | `src/engine/shapes.js` |
| WebGL particle renderer & scroll morphing | `src/engine/particles.js` |
| Interactive 2D canvas animations | `src/engine/toys.js` |
| Interactive panels & controls | `src/components/Toys.jsx` |
| Command palette (`⌘K` / `Ctrl+K`) | `src/components/CommandPalette.jsx` |
| Hero chapter orbit overview | `src/components/HeroOrbit.jsx` |
| Optional measured growth chart | `src/components/GrowthChart.jsx` |
| Styles & responsive layout | `src/index.css` |
| Images, video, OG preview | `src/assets/`, `public/` |

## Reordering Sections

Update all three locations together so indices match:

1. `SECTIONS` and `<main>` order in `src/App.jsx`
2. `SHAPES` array in `src/engine/shapes.js` (`x` > 0 places particles on the right; `x` < 0 on the left)
3. Right-aligned text selectors (`margin-left: auto`) in `src/index.css` (sections with particles on the left align text on the right)

## Particle Shape Contract

Each shape function receives `(f, i)` (`f` in `[0, 1]`, `i` particle index) and returns `[x, y, z, group, heat]`:
- `group`: `STILL`, `OUTER` / `INNER` (clinostat frames), `BUBBLE` (rising), `ORBIT` (revolving)
- `heat`: `0` (warm white) to `1` (astaxanthin red)

## Optional Bioreactor Growth Data

When `src/data/od-run.json` exists, `#bioreactor` renders `GrowthChart` instead of `YeastToy`. Because experimental run data requires approval before public release, `src/data/od-run.json` is listed in `.gitignore`. Expected schema (48 readings per unit over 24 hours):

```json
{ "stepHours": 0.5, "readings": 0, "totalHours": 0, "units": [[0.4], [0.4]] }
```

## Verification Before Pushing

```bash
npm run lint
npm run build
```

Verify desktop (`1280×720`) and mobile (`390×800`) viewports in both `en` and `zh` with zero horizontal overflow and zero console/page errors.
