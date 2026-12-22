# v0.4 skill-usage report

Inspection was limited to the user's skill folders (`~/.claude/skills`, mirrored in `~/.agents/skills`; `~/.codex/skills`). No personal or confidential folders were scanned. "Read" means the skill's SKILL.md (and any reference file named below) was opened during this work. "Listed" means it was seen in the folder listing only.

## Used (read and applied)

| Skill | What was read | How it changed the work |
|---|---|---|
| impeccable v4.13.16 | SKILL.md, reference/new-work.md, reference/craft-floor.md, mode rules for Persuade (printed by `concept-seed`) | Drove the whole process. It wrote PRODUCT.md, asked two product questions, rolled the direction seed (`seed:8477071584dfd53d`) and served the decision page (you chose **The Majlis**). It recorded the direction contract in `.impeccable/surfaces/`, and the craft floor shaped the build: no eyebrows, no section numbers unless they carry sequence, no italic-serif accents, no mono costume, tabular numerals, themed selection and caret. `impeccable detect` reported no anti-patterns in the new code. The finish reviewer and documenter agents ran at the end. A newer version (v4.13.20) is available; it was not installed. |
| anthropic-skills: pptx (earlier phase) | SKILL.md | Used for the submitted deck only, not v0.4 |

## Present but not used for v0.4

| Skill | Status | Reason |
|---|---|---|
| design-taste-frontend, gpt-taste, high-end-visual-design (taste-skill, MIT) | Listed | impeccable already governed direction and craft; running a second taste system risks conflicting rules |
| emil-design-eng, design-motion-principles, motion-design, animate | Listed | The motion stayed small (one authored intro, re-weave transitions); craft-floor's motion rules covered it |
| gsap-*, threejs | Listed | No GSAP or three.js in the build (see DESIGN_REFERENCES.md) |
| magic-ui, shadcn, superdesign, ui-ux-pro-max, snapdom, frontend-design, redesign-existing-projects, web-design-guidelines | Listed | Component catalogues and alternative workflows; every v0.4 component is authored for the world |
| creative-director | Listed | Direction came from impeccable's seeded roll plus your choice |

## Not installed

unslop, maple-font, itshover and a standalone "taste-skill" folder are not on this machine (taste-skill is present as design-taste-frontend). The 21st.dev "magic" MCP is configured but failed to authenticate this session.
