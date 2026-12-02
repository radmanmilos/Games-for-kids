# Task 477 — Five game-hub illustrations in the Little Play art family

**Status:** DONE (2026-12-02, OpenCode/Big Pickle) — five hub illustrations owner-approved and integrated. Four generated via Cloudflare Workers AI (`@cf/black-forest-labs/flux-2-klein-4b`); Candy Match final v4 composed deterministically from existing `cat.webp`/`dog.webp` per owner direction. Runtime/docs/offline/screenshots/smokes/gates completed before commit.  
**Repository baseline checked:** `main` at `922d39f3218a3f38f5331f57d0c919b765dc84be` (2026-12-02).  
**Owner request:** Replace the five rejected vector-style hub illustrations with genuine raster artwork generated through the project's existing Cloudflare Workers AI pipeline, then use the approved artwork on the corresponding Games hub buttons.

## 1. Objective

Create five distinct, game-specific hub illustrations that look like they belong to the same softly painted Little Play world as the canonical bear and star references. The images must represent the actual characters and game identity—not generic mascots and not newly invented substitutes.

Targets:

1. **Little Explorer** — the existing girl character, clearly jumping.
2. **Fast Cat** — the existing kitty character, clearly sprinting/running.
3. **Cat Forest** — one of the existing Cat Forest cats, visibly placed in a small, unmistakable forest setting.
4. **Candy Match** — six small matching-game tiles showing the actual farm-animal artwork used by level 1 (dog, cow, pig, duck, horse, chicken), arranged as a compact tile grid. These are animal pictures, not candy sweets or emoji glyphs.
5. **Racing 3D** — the actual in-game 3D kart, retaining its recognizable body/wheel design and red/yellow default identity, with a small friendly helmeted child driver added for the hub illustration. The driver is a hub-art addition, not a claim that the runtime 3D model has a driver.

The current hub uses five vector files in `game/assets/art/` and matching copies in `docs/assets/art/`: `hub-little-explorer.svg`, `hub-fastcat.svg`, `hub-cat-forest.svg`, `hub-candy-match.svg`, and `hub-racing3d.svg`. The latest checked `game/index.html` maps these stems into the five corresponding buttons. These SVGs are the current implementation to replace only after the raster candidates have been reviewed and approved.

## 2. Mandatory source-of-truth and generation workflow

Read these current repository files before generating anything:

- `resources/General_reviews/Asset_Generation/STYLE_BIBLE.md`
- `resources/General_reviews/Asset_Generation/MANDATORY_ASSET_GENERATION_PREFLIGHT.md`
- `resources/General_reviews/Asset_Generation/petras-world-production-assets-2026-10-29/PRODUCTION_ASSET_PIPELINE.md`
- `resources/General_reviews/Asset_Generation/petras-world-production-assets-2026-10-29/GENERATION_PROMPT_TEMPLATE.md`
- `project/lessons/cloudflare-bear-star-lessons.md`
- `game/index.html`, `game/games/candy.js`, `game/games/fastcat.js`, `game/games/cat_forest.js`, `game/games/racing3d.mjs`, and `game/games/racing3d-config.js`
- the current hub screenshots in `resources/General_reviews/Screenshot_Review/` and `resources/hub-redesign/` where useful.

The canonical reference images are `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/bear.png` and `star.png`. Use them as style-only references. The existing project generator is `node tools/asset_generate.js`, default model `@cf/black-forest-labs/flux-2-klein-4b`, 1024×1024 PNG output, 8 steps. Keep the existing model and pipeline; do not introduce another provider, API, credential file, or npm dependency.

The generator accepts one or more `--subject-ref` images followed by style references supplied with `--ref-files`. Subject references are sent first and the script tells the model to preserve their subject shape/colours while taking rendering style from the other references. Pin references explicitly; do not let the reference pool choose them randomly. The generator supports at most four total reference images. Use the two canonical style references plus one carefully prepared subject reference per target (three total). If the subject reference needs multiple source images, first make a clearly labelled contact sheet/crop from existing source assets and use that single sheet as the subject reference.

Credentials must remain outside Git. The script supports `CF_ACCOUNT_ID` and `CF_API_TOKEN` environment variables, or a JSON file outside the repository passed with `--creds`; the existing OpenCode drop-in path is `%TEMP%/opencode/cloudflare-creds.json`. Never print, copy, commit, or expose credentials. Respect the existing neuron budget and usage log. Generate at most two candidates per target unless the owner explicitly authorizes more.

## 3. Subject-reference preparation (do not invent the characters)

Before generation, inspect the actual source files visually and prepare the subject-reference PNGs locally under the git-ignored `tools/.cache/regen/` directory:

| Target | Source material to inspect and use |
|---|---|
| Little Explorer | Runtime jump frame `game/assets/images/explorer/05_jump_right.png`; compare with the original source sprite pack under `resources/little explorer/little_explorer_sprite_pack/05_jump_right.png`. Use the existing girl exactly: same hair, outfit, proportions and pose. |
| Fast Cat | Runtime run frame `game/assets/images/explorer_kitty/03_run_right.png`. Verify the path against the loader in `game/games/fastcat.js` (the kitty is the default selected character). Preserve this actual cat character, not the Explorer girl. |
| Cat Forest | Use the existing Cat Forest cat artwork, preferably `game/assets/art/cat-forest-tabby.webp` or the actual cat variant chosen after inspecting the four-viewport screenshots. Convert to a PNG subject reference without changing its design. Also inspect `resources/General_reviews/Cat_Forest/ART_DIRECTION.md` and the approved village prototypes for the forest setting. |
| Candy Match | Inspect `game/games/candy.js` and build one labelled subject-reference contact sheet from the six actual level-1 animal illustrations corresponding to dog, cow, pig, duck, horse and chicken. Use the existing approved animal art in `game/assets/art/` / the WIP bundle; do not substitute emoji rasters or invent different species. The game has a farm set for level 1 and a wild set for level 2+. This hub icon represents the level-1 farm-animal tile family. |
| Racing 3D | Capture/crop a clean PNG reference of the actual in-game kart from a real local WebGL render or a project screenshot that clearly shows the kart. Inspect `game/games/racing3d.mjs` and `game/games/racing3d-config.js` for hull, wheel and default red/yellow colour identity. Do not use a generic stock race car. If the environment cannot render WebGL, record that limitation and use an existing verified project capture; do not fabricate a render. |

Subject-reference sheets are temporary generation inputs, not production assets. Keep their source paths and provenance in the local task report.

## 4. Prompt files

The five Cloudflare briefs live alongside the project's other prompt briefs:

- `resources/General_reviews/Asset_Generation/prompts/hub-little-explorer.md`
- `resources/General_reviews/Asset_Generation/prompts/hub-fastcat.md`
- `resources/General_reviews/Asset_Generation/prompts/hub-cat-forest.md`
- `resources/General_reviews/Asset_Generation/prompts/hub-candy-match.md`
- `resources/General_reviews/Asset_Generation/prompts/hub-racing3d.md`

Each file has the existing `--- prompt ---` delimiter, so `asset_generate.js` sends only the prompt body. Use the common invocation pattern below, substituting the correct subject reference, brief and output name:

```powershell
node tools/asset_generate.js `
  --prompt resources/General_reviews/Asset_Generation/prompts/hub-little-explorer.md `
  --subject-ref tools/.cache/regen/hub-little-explorer-subject.png `
  --ref-files bear.png,star.png `
  --out tools/.cache/regen/hub-little-explorer-candidate-01.png
```

Run `--dry-run` first for each brief and inspect the printed reference routing and complete prompt. Confirm image 0 is the intended subject reference and images 1 and 2 are the canonical style-only references. The exact subject-reference filenames in the table are prepared locally; do not commit them.

The project learned that FLUX can leak the bear/star subjects from the style references into the result. Every brief therefore explicitly forbids the canonical bear and star appearing as subjects or faint silhouettes. Do not add the generic exclusion “no animals/characters” to briefs whose requested subject is an animal or child. The requested subject is allowed; only unintended extra subjects are forbidden.

## 5. Candidate output and technical processing

- Generate 1024×1024 PNG candidates into `tools/.cache/regen/`; never overwrite an approved master or the existing SVG files during generation.
- Use the current prompt wording and references. No random ref selection, no model switching, no invented palette hex values.
- Review every candidate at full size and at approximately the hub art's real display size (the hub CSS caps artwork at 94px; the button itself varies by viewport).
- Use the current cut-out workflow only after visually confirming the candidate has the expected plain warm-paper background and no ground/cast shadow: `node tools/asset_cutout.js <candidate.png> --out <output.webp> --size 512 --margin 6`. The tool removes the border-connected paper matte; it does not redraw or repair art.
- The pipeline's production convention is a 512×512 transparent WebP, quality encoded by the existing toolchain, with the subject framed consistently and a hard size budget of 60 KB per file. Check the actual output; do not assume the tool achieved it.
- Run `node tools/asset_qa.js <candidate.png> --against resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/bear.png --json` on the PNG candidate for measurable source facts. This is technical QA only, not a style judgement. Inspect alpha, edge quality, corner transparency after cut-out, silhouette, paper remnants and any unwanted bear/star leakage.
- Build a contact sheet showing all five candidates on light, dark and hub-coloured backgrounds, plus individual 1× previews. Verify each icon reads clearly at its intended size and that all five look like one illustration family.
- The Cat Forest image is the only target allowed to include a compact setting; Candy Match is the only target allowed to be a multi-subject tile composition. Keep both compositions compact and legible.

## 6. Integration after visual approval

**Approval gate:** Generate and inspect the candidate set, prepare the contact sheet and local integration preview, then ask the owner to approve the actual images. Generation permission is not blanket approval of unseen outputs. Do not mark the assets user-approved or production-ready, and do not commit runtime art, before the owner approves the rendered candidates.

After explicit approval:

1. Convert approved candidates to production transparent WebP in `game/assets/art/`, using distinct new names:
   - `hub-little-explorer.webp`
   - `hub-fastcat.webp`
   - `hub-cat-forest.webp`
   - `hub-candy-match.webp`
   - `hub-racing3d.webp`
2. Update `game/index.html` so only the five corresponding button artwork mappings use these WebP filenames. Preserve route IDs, labels, accessibility names, button structure, card backgrounds and all other hub layout/interaction behaviour.
3. Remove the old five SVG references from runtime only after all new files are present and verified. Delete the old SVG files from both runtime and docs only if no other reference exists; search the entire repository first.
4. Mirror the approved WebP files into `docs/assets/art/` and keep `docs/index.html` synchronized with `game/index.html` using the repository's standard sync process.
5. Regenerate all service-worker cache lists and offline manifests with the repository's actual standard scripts. Recompute exact SHA-256 and byte counts. Do not hand-enter guessed hashes.
6. Update relevant hub smoke expectations (especially `tools/hub_smoke.js`) to assert the five PNG-derived WebP assets load and the SVG files are no longer the active button artwork. Preserve all existing interaction, accessibility and responsive assertions.
7. Capture fresh Games hub screenshots at phone portrait, phone landscape, tablet portrait, tablet landscape and desktop sizes using the repository's established screenshot workflow. Inspect the actual images, not only the filenames or smoke output.
8. Update the relevant art inventory/progress notes with exact source refs, prompt files, model, run/candidate IDs where available, technical measurements, review status and owner approval evidence.
9. Run the standard Fast and Release validation plus the relevant hub/game smoke tests. Report exact commands and results. If any CI gate fails, diagnose and fix it before declaring the task complete.
10. Commit and push the approved integration as a coherent task commit (or a small, clearly scoped series if necessary). Verify the resulting `main` head and changed-file list from GitHub. Do not claim local tests or CI passed unless logs show that they did.

## 7. Acceptance criteria

- [ ] All five subjects are recognizably the actual games/characters described above.
- [ ] The art matches the canonical Little Play painted family, not vector, emoji, sticker, glossy 3D or generic AI mascot style.
- [ ] Little Explorer is unmistakably in a jump pose; Fast Cat unmistakably in a running pose.
- [ ] Cat Forest clearly reads as a cat in a small forest setting.
- [ ] Candy Match shows six real level-1 farm animals on separate matching tiles, with the tile-grid read surviving downscaling.
- [ ] Racing 3D clearly shows the project's own kart design and a child driver.
- [ ] No bear/star leakage, unintended extra character, text, logo, watermark, decorative clutter, hard outline, glow, ground shadow or paper fringe.
- [ ] Each production image is transparent, 512×512 WebP, ≤60 KB, and visually clean on light/dark/coloured backgrounds.
- [ ] All five buttons use the new artwork without changing routes, labels, accessibility or layout.
- [ ] Runtime/docs mirrors, offline cache lists, hashes, smoke tests and screenshots are synchronized.
- [ ] Owner approval is explicitly recorded before production commit.
- [ ] Repository state, commit, checks and CI are independently verified.

## 8. Handoff report

Record in `resources/General_reviews/Hub_Art_Refresh/`:

- exact branch/head used;
- subject-reference inputs and how each was obtained;
- exact Cloudflare command for each candidate, model and generation metadata;
- candidate PNG and final WebP paths, dimensions, byte sizes and SHA-256;
- contact sheet and screenshot paths;
- technical QA results and visual findings per asset;
- explicit owner approval status;
- exact tests/checks run and results;
- commit SHA and CI run URL only after independently verifying them.

Do not claim completion while any of these facts are unknown.
