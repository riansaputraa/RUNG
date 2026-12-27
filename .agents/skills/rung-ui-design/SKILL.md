---
name: rung-ui-design
description: Design, implement, or review RUNG learning interfaces, including Soft Liquid Glass, responsive states, Figma handoff, and the React migration. Use for RUNG screen or component work, especially Beranda, Belajar, and Kamus.
---

# RUNG UI design

Read the relevant checklist in `BRIEF-RUNG.md` and the repository's `AGENTS.md`. Use the project's current approved screens for production changes. The independent R17A proposal lives in `design/r17a/`. Look up the selected state in `docs/R17A-design-system.md` before promoting a proposal.

## Build a screen

- Keep the Indonesian voice and the existing book mark, Plus Jakarta Sans, penguin and topic illustrations in `rung/dist/assets/`. Use the RUNG icon set in `rung/dist/icons.js`. Match the original file for artwork and keep the subject clear of text at every breakpoint.
- Read `design/r17a/tokens.css` first. Reuse its roles for foreground, primary action, focus, glass, opaque reading surface, radii and motion. When using affectUI in React, keep its components intact and map the shared `--aui-` properties to these roles. Consult the installed item reference before choosing props.
- Keep one dominant next action in the current view. Use the stronger glass effect on navigation and summaries. Put long explanations, quiz choices and dictionary entries on the reading surface. Check contrast over both light and dark ends of the backdrop. Keep a solid fallback without blur.
- Preserve the six main destinations, their active state and deep links. Keep Cari arti, Per tema and Kata saya in Kamus. Preserve the user's position, search and pending answers across returns. Use real RUNG content. Keep demo state separate from student data.
- Provide visible keyboard focus, accessible names, minimum 44 px control targets and text for success and errors. Pair status colors with labels or icons. Respect reduced motion. Prefer short local feedback and avoid continuous animated backgrounds.

## Verify

Exercise the primary path by keyboard and touch emulation. Include 360 and 390 px phones, 757 px tablet and 1280 px desktop, both themes, reduced motion and unavailable blur. Inspect the desktop and mobile screenshots for text clipping, horizontal overflow, obscured controls and overlaps. Use `npm run test:r17a` for the proposal. Check the relevant existing RUNG suites for live changes.

Record evidence, sample data limits and device conditions in the related brief. Match approved screens in the existing Figma file and verify prototype destinations after edits. Keep experimental frames separate from published references until approved.
