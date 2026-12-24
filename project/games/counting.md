# 🔢 Animal Counting

Moved verbatim from `README.md` (2026-10-13 refactor). Keep this file current when the game's behaviour changes; the README only links here.

Purpose:

Practice counting and number recognition with familiar animals.

Gameplay:

- Show a picture with a number of animals.
- Offer large, touch-friendly number choices.
- Immediate positive feedback for correct answers, gentle assistance for mistakes.
- Animal cards are scaled to command the stage even at small counts, with a subtle warm stage treatment, while the 64 px number-choice touch floor is preserved.

Educational goals:

- Counting
- Number recognition

---

## All-games polish (task 496, 2026-12-24)
- Counting card is now a compact paper tray (max 34rem) with larger rounded animal tiles (up to 128px), so small counts no longer float in a large empty card. Complies with the 64px choice floor and the 390×844 / 844×390 composition guards.
- Page uses the shared cozy garden backdrop (`body.playroom`).
