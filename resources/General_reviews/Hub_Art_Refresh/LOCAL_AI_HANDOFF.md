# Local AI handoff — Task 477

You are executing Task 477 in the local checkout of `radmanmilos/Games-for-kids`.

Read the full work order first:
`resources/General_reviews/Hub_Art_Refresh/TASK_477_SPEC.md`

Then read all five prompt briefs:
- `resources/General_reviews/Asset_Generation/prompts/hub-little-explorer.md`
- `resources/General_reviews/Asset_Generation/prompts/hub-fastcat.md`
- `resources/General_reviews/Asset_Generation/prompts/hub-cat-forest.md`
- `resources/General_reviews/Asset_Generation/prompts/hub-candy-match.md`
- `resources/General_reviews/Asset_Generation/prompts/hub-racing3d.md`

## Your mission

Generate five real raster illustrations through the repository's existing Cloudflare Workers AI pipeline, prepare clean production cut-outs, stage the hub integration, and produce evidence so the owner can approve the actual artwork.

This is not permission to invent new character designs, replace canonical references, redesign the hub, use SVG/emoji/vector art, or skip approval.

## Mandatory execution sequence

1. Verify the checkout, current branch and HEAD. Fetch latest `main` before work. Do not overwrite other local changes; inspect `git status` and preserve them.
2. Read the mandatory preflight, style bible, production pipeline, generation prompt template, Cloudflare bear/star lesson and the game/source files listed in Task 477.
3. Inspect the actual source art and prepare the five subject reference PNGs exactly as the task spec requires. If a source is missing, ambiguous, visually uninspectable or cannot be rendered (Racing 3D/WebGL), report the blocker instead of guessing.
4. Verify Cloudflare credentials are available only from the documented environment/temp file. Never show secrets. Check current daily neuron budget before generation.
5. For each prompt, run `node tools/asset_generate.js --dry-run` first. Confirm the intended subject is image 0 and bear/star are style-only images 1/2. Keep the existing `@cf/black-forest-labs/flux-2-klein-4b` model. Generate at most two candidates per target.
6. Generate 1024×1024 PNGs under `tools/.cache/regen/`. Do not overwrite the existing hub SVGs or any approved source assets.
7. Inspect every candidate at full size and at actual hub scale. Reject bad anatomy, changed identities, wrong species, bear/star leakage, poor grid readability, bad framing, paper/edge artefacts, excessive texture or generic AI-mascot styling. Revise only within the two-candidate cap.
8. Run technical QA and create transparent 512×512 WebP cut-outs using the commands in Task 477. Confirm alpha, edge cleanliness, 5–8% margin, file size ≤60 KB and no paper/ground-shadow remnants. Technical QA does not replace visual review.
9. Create a five-image review sheet on light, dark and actual hub tile backgrounds. Capture a staged local hub preview using the five candidates and inspect phone portrait, phone landscape, tablet portrait, tablet landscape and desktop. Do not use the old SVGs as the preview artwork.
10. **STOP and request owner visual approval.** Present the contact sheet, five individual assets, subject-reference provenance and any QA warnings. Do not mark them approved or production-ready. Do not commit or push runtime integration until the owner approves the actual generated images.
11. After explicit approval, finish integration as specified in Task 477: new WebP files, five hub mappings, docs mirror, offline cache lists/manifests and exact hashes, hub smoke updates, fresh screenshots, art inventory/progress notes, standard Fast/Release checks, coherent commit and push.
12. Verify final branch/commit/changed files and CI status from GitHub. Report actual tests run and results; do not infer success from a local exit code if the command did not run to completion.

## Cloudflare command pattern

For each target, use its prompt file, prepared subject ref and pinned canonical references:

```powershell
node tools/asset_generate.js `
  --prompt resources/General_reviews/Asset_Generation/prompts/hub-fastcat.md `
  --subject-ref tools/.cache/regen/hub-fastcat-subject.png `
  --ref-files bear.png,star.png `
  --out tools/.cache/regen/hub-fastcat-candidate-01.png
```

Use the matching prompt, subject ref and output name for each of the five assets. Use the existing documented credentials mechanism; never paste credentials into commands, logs or files.

## Required final report to the owner

- branch and starting HEAD;
- source references inspected for each image;
- exact generation command/model and candidate paths;
- neuron usage and whether any generation failed;
- QA measurements and visual review findings;
- contact-sheet and viewport-preview paths;
- whether the integration was only staged or actually applied;
- exact tests/checks and outcomes;
- approval status;
- commit SHA and CI run only if independently verified.

If a requirement cannot be verified, say so and stop at the relevant gate. Do not silently substitute.
