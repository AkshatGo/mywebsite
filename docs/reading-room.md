# The reading room (December 2026)

## Why it changed

The walking library looked like a game level: a long corridor, hundreds of
prop books, dark panels over a sunlit room, and ten screens of scrolling before
any proof of work. The owner asked for something bright and light that puts
the work first.

## Concept

One sunlit room. The opening screen shows it from the door with an index card
that says who this is; scrolling brings the camera down onto the desk, where
the case files are. Everything below is the desk and the room's furniture:

| Section | Object | Content |
| --- | --- | --- |
| Opening | the room, an index card | name, one line, what he is looking for |
| Case files | manila folders on the desk | every project |
| Open file | a folder spread | typed report + exhibits |
| Field log | index cards on a linen board | timeline |
| Card catalogue | drawers of index cards | skills, each tied to projects |
| Write to me | a letter | contact (unknown addresses left blank) |

## The evidence (the part that has to be true)

Each open case file carries exhibits:

- **The live demo**: a screenshot taken of the running demo, with the date and
  address. Only demos that were up on 2026-12-20 are shown (LabelLens,
  Highlight Extractor, RackSense).
- **Test record**: the counted tests from the repository.
- **Commit record**: from `src/data/evidence.json`, produced by
  `scripts/evidence-snapshot.py` from bare clones of the public repositories.
  When a file is opened, the browser also asks GitHub's public API for the
  latest commit and says so; if that fails, the filed record stands alone.
- **Still unresolved**: the project's own limitations, under a red stamp.

Muster's repository is private, so it has no commit record; the file says so.

Workbench's demo address returned 404 on 2026-12-20 and the domain now serves
another app, so the link was removed from `projects.ts`.

To refresh the commit record:

```bash
for r in PipelineIQ workbench food-label-scanner-backend highlight-extractor IBVAP_SOLUTION racksense Cryptoreseacrh; do
  git clone --bare --filter=blob:none https://github.com/AkshatGo/$r.git /tmp/gh/$r.git
done
python3 scripts/evidence-snapshot.py /tmp/gh
```

## Design tokens

- Colour: limewash walls `#ECEEEA`, paper `#FBFBF7`, manila `#E4C789`, blue-black
  ink `#1D2942`, stamp red `#B3302A` (stamps and pins only), brass `#94762F`.
- Type: Newsreader (variable, optical sizes) for everything read; Courier Prime
  for what is typed on a case file.
- Layout: left-aligned, objects slightly out of true (folders and cards rotated
  by a degree or so) the way they lie on a real desk.
- Motion: the camera's move from the door to the desk, and the folder cover
  swinging open. Both are skipped under reduced motion.

## 3D

`src/three/room/` reuses the Blender bookcase and book models and the generated
texture sets (`assets/`), plus pale oak and ash variants derived from them.
Lighting: Poly Haven "Quarry 01" sky (CC0), a morning sun through the window
bars (real geometry, so their shadows fall across the floor), area light from
each window, neutral tone mapping. Phones and browsers without WebGL see
`public/room/room.webp` and `desk.webp`, portrait renders of the same scene.

## Woody pass (21 December 2026)

The owner asked for it "realistic and woody". Changes:

- `assets/make_wood.py` draws wood the way it grows: annual rings cut at an
  angle (flat-sawn arches), open pores along the grain, board-to-board colour
  variation and real seams. It makes `oak_floor` (staggered honey-oak boards),
  `walnut` (desk, bookcase, beams) and `oak_panel` (wall panelling).
- The room is panelled in oak to picture-rail height with warm plaster above,
  oak window frames, walnut beams over a boarded ceiling, a green wool rug,
  a walnut pedestal desk with a leather top, and a fuller bookcase.
- Warmer sun, the desk lamp switched on.
- On the page: the desk section is walnut, the field log is a cork board in an
  oak frame, the catalogue drawers are oak with brass labels, and the ink is
  walnut-brown instead of blue-black.

Photo textures were considered and not used: Poly Haven is not reachable from
the build machine, and the photographic wood in the three.js repository has no
licence note, so it can't be shipped in a public site.
