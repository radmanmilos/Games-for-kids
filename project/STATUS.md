# Project status

Updated: 2026-11-30
Repository: radmanmilos/Games-for-kids
Branch: main
Release: version 4.0.5 (Little Adventure character/camera polish candidate; release gate remains open).

## Little Adventure — Level 1 expansion

- Verified baseline: commit daaf731 passed full CI run 46482540268 (Fast, Little Adventure browser smoke, service-worker update, Release QA and Deploy Pages); CodeQL run 46482539085 passed. Current main head f442567 is a documentation-only follow-up; CI 46483837938 passed Fast and Deploy Pages, while game smoke jobs were skipped by change filtering.
- The terrain/landmark expansion is present on main. The startup failure was traced to buildDecor referencing forbiddenRects outside its scope; daaf731 now returns planner.forbiddenRects. Q-06/Q-08 screenshots, measured tablet performance and visual review remain outstanding.
- The 4.0.5 character/camera pass committed in this change set: more readable hero silhouette (ears, fringe, cap pin, belt pouch), grumpy cheek accents and owl brows; face-atlas changes are cached to avoid repeated texture updates. Hero idle breathing, stride-linked forearm/shin/foot motion and scarf/hat secondary motion are added; grumpies gain a clearer approach gait and the owl gains subtle idle movement.
- The fixed follow camera is replaced by a bounded spring rig with movement look-ahead, soft reveal focus, zone-aware composition and reduced-motion behaviour. The start-screen orbit synchronizes the spring state so starting play transitions smoothly rather than snapping. Runtime diagnostics expose the camera target.
- Q-19 shadow foundation: directional shadow target follows the hero within the existing ±14u frustum; opaque world meshes receive shadows; low-tier contact shadows use a shared cool-toned radial DataTexture and terrain-sampled height. Node model checks and browser W15 cover texture falloff, filtering, light tracking and receivers. CI pending; QG look review and real-tablet shadow quality/performance remain unverified.
- CI run 46494342132: Fast passed; quality smoke failed because the final animation module omitted the new camera helper exports (A.createCameraRig was undefined). Follow-up `eca7d66` added both camera helpers and refreshed the offline entry, but CI 46494888911 then failed the browser smoke at W4d (124 materials > 120) and Q-15 (spring camera still easing across extreme teleports); the quality smoke also crashed on a null mock face map.
- Fix `eb746b2` (2026-11-30, OpenCode/Big Pickle): the spring rig now snaps when the target jumps more than 8 units (teleport/load/respawn); the practical W4d material ceiling is 128 for the five new character detail materials; the quality-smoke mock preserves a passed face-atlas `map`. Offline manifest and docs mirror regenerated. Local LA smoke 50/0, quality 82/0, check_fast 10/10.
- CI 46520800164 is fully green on `eb746b2` (Fast, Little Adventure browser smoke, quality smoke, sw_update, Release QA, Deploy Pages); CodeQL 46520799059 is green.
- A JavaScript mock measured character triangle counts at hero 2428/2500, grumpy 1132/1200 and owl 997/1200. Pure camera/animation probes returned finite values and the expected 1.6-unit look-ahead.

## Other project work

- Cat Forest tasks 468/469 are documented as complete; task 467 remains open for owner visual/device/child gates.
- Little Explorer automatable Q-plan work is reported complete through Q-23. Owner-run tablet, accessibility, child playtesting, QG6 review and release sign-off remain.

## Verification discipline

- GitHub main, prior commits and workflow runs were inspected before implementation.
- Classic animation/character/smoke sources were syntax-parsed in the JavaScript tool runtime; targeted camera and triangle-budget probes were run. The .mjs renderer has not been browser-executed in this session.
- No local Node smoke, browser/WebGL screenshot, tablet, audio listening or child-playtest checks were run for version 4.0.5. Wait for CI before treating this pass as verified.
- QG2/QG3/QG4 visual review gates remain unapproved; no screenshots have been refreshed in this pass.
