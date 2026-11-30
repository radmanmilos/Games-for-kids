# Project status

Updated: 2026-11-30
Repository: `radmanmilos/Games-for-kids`
Branch: `main`
Verified art candidate head: `53b935fd54398d8f31e31eb3f8bb144520dbdb62`; CI run `46384379669` is green.

## Release/version

- Deployed baseline: `3.0.28`.
- Cat Forest full-overhaul candidate: `4.0.0`.
- Do not release until generated artifacts, offline inventory, smoke, release/accessibility, visual review and owner device/playtest gates are complete.

## Cat Forest — task 467

**Status: IN PROGRESS**

- Approved scope: village, pond, woodland, workshop, keepsake crafting, reversible fixed-anchor decoration and expanded cat diary.
- The expansion implementation, save schema v3, four scenes, responsive navigation, resource/crafting flow and smoke coverage are already on `main`.
- Verified pre-art-refresh CI: run [46372957146](https://github.com/radmanmilos/Games-for-kids/actions/runs/46372957146) passed Fast, Cat Forest smoke, Release QA (offline E2E/accessibility), Cat Forest visual capture and Pages deployment for `c054523`.
- Screenshot refresh commit [3d9b707](https://github.com/radmanmilos/Games-for-kids/commit/3d9b707de938cb17b9ddd46d757df9fc01c30922) refreshed the four-viewport, seven-state battery on 2026-11-30. Manual inspection confirmed the portrait candidates still read too geometric/sparse in woodland and the workshop still lacks convincing lived-in detail.
- Candidate art set for all four scenes in both landscape and portrait compositions is committed with updated offline hashes and generated docs mirrors. CI run [46384379669](https://github.com/radmanmilos/Games-for-kids/actions/runs/46384379669) passed Fast, Cat Forest smoke, Release QA and Pages deployment. Its visual screenshot job was skipped because scene SVG assets were excluded from affected-smoke selection. Follow-up commits [742b411](https://github.com/radmanmilos/Games-for-kids/commit/742b4119fca88025c49364d63ce886afb1766040) and [fa778e7](https://github.com/radmanmilos/Games-for-kids/commit/fa778e7e3207509ff48d426c0dbba87660671737) add the mapping, but CI runs [46386708716](https://github.com/radmanmilos/Games-for-kids/actions/runs/46386708716) and [46386811915](https://github.com/radmanmilos/Games-for-kids/actions/runs/46386811915) failed in Fast validation before screenshot/release gates. The validator assertion read the wrong source file; the current candidate corrects it and implements porch-anchored feeding bowls. Visual approval remains pending.
- Save schema v3 migrates live v2 saves; v1 is discarded as explicitly approved in the 2026-11-26 decision.
- Feeding UX: three-dimensional bowls remain positioned from authored porch coordinates projected through the scene image's cover crop; cat eating position is aligned to the bowl. CI run 46394041592 exposed a short-landscape hit-test collision between the bowls and the bottom-centred treat tray; the tray is moved to the top-centre at short landscape only. Awaiting fresh CI and screenshot review.
- Remaining owner-run gates: real Android device performance, audio/readability, reduced-motion behavior, child playtesting, and final visual-art approval.

## Other project work

- Little Explorer: Q-plan implementation is reported complete through Q-23. Remaining owner-run tablet performance/visual/audio/readability checks, flashing/leak/acne checks, child playtesting, QG6 four-viewport package review and release sign-off remain.
- Follow `AGENTS.md` and `project/PROCESS.md` for task lifecycle, generated docs, screenshot refresh and release checks.

## Process note

The current main head and pre-art-refresh CI were inspected before this change. The user explicitly authorized implementation and pushes to `main` for this work.
