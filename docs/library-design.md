# The Library — design record

The home page is a walkable library. Every book on it is real content from
`src/data`; nothing is invented. This file records the confirmed
FRONTEND-SPEC (December 2026) and the decisions taken while building it.

## Confirmed spec

| Dimension | Decision |
|---|---|
| Opening | Pinned scroll stage: one 1000vh track, sticky viewport, scroll = walking |
| Composition | Layered: day-lit 3D library with dark UI panels on the same screen |
| Routes | `/` library, `/quick-index` plain one-page index, `/work/[slug]` case study with an "Open the case file" book |
| Scene colour | Walnut `#7a5230`, wall cream `#e8dfcc`, daylight `#fff4dc` |
| UI colour | Existing obsidian ramp `#111110 / #191917 / #20201d`, ivory `#e9e5da`, muted `#a6a398`, one brass accent `#c9a45c` |
| Dossier paper | Page `#efe6d2`, ink `#2a241c`, stamp `#9e2b25` |
| Type | Instrument Serif (display) + Inter (reading). Approved mono exemption: JetBrains Mono for case numbers, stamps and field labels only |
| Geometry | Zero radius everywhere; tonal surfaces, hairline dividers only |
| Motion | UI 200ms `cubic-bezier(0.22,1,0.36,1)` on opacity/transform; damped camera (lerp 0.12); page turn 650ms; book turns in 12s |
| Reduced motion | Camera snaps between stops, book does not turn, pages swap without the turn |

## Scroll timeline (`src/data/library.ts`)

| Track | Scene |
|---|---|
| 0 – 0.06 | Entrance: dark wall, lit doorway, name plaque, Explore / Quick index |
| 0.06 – 0.66 | Aisle: five shelves (Case Files, Field Log, Self-Taught Archive, Reference Section, Research Wing); camera steps back and turns to face each |
| 0.66 – 0.90 | Exhibition hall: eight skill pedestals under a skylight |
| 0.90 – 1 | The librarian's desk: contact |

## Interaction

1. At a shelf, "Enter this shelf" pauses the walk (scroll position is held,
   not `overflow: hidden`, which would unpin the sticky viewport) and the
   camera steps up to the shelf.
2. A book turns in the corner. It is a real button.
3. The book opens to a two-page spread (one page under 900px): title page,
   contents, then two pages per record. Arrow keys, swipe or the buttons turn
   pages; Esc closes. Page sound is off by default.
4. "Back to the aisle" or Esc returns focus to the shelf's button.

The reader and the floating book render through a portal on `document.body`
so no page layer (the nav) can sit above them.

## Data

- `src/data/library.ts` — shelves; spine thickness = test count, colour = field.
- `src/data/dossiers.ts` — case books per shelf, built from projects,
  timeline, capabilities and research.
- `src/data/exhibits.ts` — hall pedestals; "proven in" is computed from each
  project's `tech` list.

## Fallbacks

- Phones (under 768px) and browsers without WebGL get `LibraryFallback`: the
  same aisle, hall and desk as HTML layers that scale and slide with scroll.
- The 3D room loads after first paint and fades in over the fallback; if it
  throws, the fallback stays.
- The books are geometry generated from data; there are no 3D model files.

## Open content

- "How I learned it" / "First contact" for every skill and exhibit is a
  marked blank (`firstContact: null`, dossier `pending`) until the owner
  writes it. Fill `firstContact` in `src/data/exhibits.ts`; add a
  `firstContact` source for skills in `src/data/dossiers.ts`.
