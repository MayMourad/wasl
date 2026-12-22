# v0.4 design reference register

What was looked at before choosing the direction, what was taken from it (a principle, never the look), and what it costs. "Visited" means the page was opened and inspected during research on 22 Dec 2026. Nothing was copied: no layout, code, asset or branding from any reference ships in WASL.

| Reference | Visited | Technique observed | WASL application | Adaptation | Dependency | Licence / cost |
|---|---|---|---|---|---|---|
| Benchmark A: portfolio-three-mu-gsl4zfgp6x.vercel.app | Yes | One collectible-object metaphor (postage stamps on a desk) organises every piece of content; focus-and-lift transition | One governing object for the whole product: the majlis in plan | Object and transition not reused; only the "one physical metaphor carries everything" principle | None | Inspiration only |
| Benchmark B: the-family-that-doesnt-exist.vercel.app | Yes | One artefact is the protagonist and changes as the visitor acts; honesty labels are part of the design | The woven plan changes when a thread is pulled; synthetic-data label sits in the room's selvedge | Riso/poster look and chapter stepper not reused | None | Inspiration only |
| Framer template "Faculty" | Yes | Dark education template | Negative reference: the category default the brief refuses | n/a | None | Paid template, not used |
| Framer template "Vellum Edition" | Yes | Architecture editorial; split headline around an image | Plan-drawing vocabulary (walls as poché, door swing) supports the majlis plan | Layout not reused | None | Paid ($49), inspiration only |
| Framer "Ostraa" | No (not reached in the time box) | n/a | n/a | n/a | n/a | n/a |
| Recent: "Fabric Map Component" | Yes | Card unfolds into a dotted city map with route pins and info panels | Hubs map stays a precise, labelled map; demand drawn as woven diamonds | Dark card and halftone city not reused | None | Inspiration only |
| Recent: "Aave website navigation" | Yes | Page-to-page transitions, quiet editorial nav | Header reduced to plain links with a knot for the current page | Visual style not reused | None | Inspiration only |
| Skiper UI skiper40 (CssLink) / skiper58 (text-roll nav) | Yes | Stacked hover link effects; text-roll navigation | The existing v0.3 text-roll nav was kept; no Skiper code added | Not copied | None | Free tier components exist; none installed |
| Spline community | Yes | Hosted 3D scenes | Rejected: scenes load from Spline's servers and add weight; 3D not needed for the thesis | n/a | Would add a runtime + remote asset | Not used |
| Codrops Creative Hub | Yes | WebGL/three.js demos (physics, procedural) | Rejected for v0.4: SVG + CSS masks carry the woven material at a fraction of the cost | n/a | None | Not used |
| reactbits, magicui, aceternity, motion-primitives, 21st.dev, hover.dev, uiverse, shadcn | Not opened individually | Component libraries | Not needed: every component in the world is authored for it; the 21st.dev MCP failed to authenticate this session | n/a | None | Not used |
| motion.dev, GSAP, three.js, R3F, drei, Lenis, Rive, Lottie, Unicorn Studio | Not opened; known from the installed skills (gsap-*, threejs, motion-design) | Animation and 3D runtimes | Not needed: the signature motion is CSS (stroke-dash draw, mask-size and width transitions). No scroll hijacking, so no Lenis | n/a | None added | n/a |
| Awwwards, siteinspire, godly, lapa, Behance, Dribbble | Not opened | Galleries | Not consulted beyond the benchmarks above | n/a | n/a | n/a |
| Al Sadu weaving (UNESCO Intangible Cultural Heritage, inscribed 2011, UAE) | Background knowledge | Named motifs: dhurs al-khail (horse teeth), eyoun (eyes), shajarah (tree); bands in red, black and white | Seat cushions, carpet selvedge, woven option bars and loom swatches | Motifs redrawn from scratch as small geometric SVG tiles and recoloured to the WASL palette; no photograph or specific textile reproduced | None | Traditional public cultural forms; tiles are original work (see ASSET_REGISTER.md) |
| The Emirati majlis seen in plan | Background knowledge | Seating along the walls, open floor, single entrance | The landing's composition: seats on three walls, plan on the floor, CTA in the doorway | Architectural plan conventions (hatched poché walls, door swing, north arrow) | None | n/a |

## How the register shaped the build

- Benchmarks A and B gave the two rules the direction is built on: one governing object, and an artefact that changes when the visitor acts.
- Every 3D or WebGL route was rejected on cost grounds. The thesis needed woven material and live engine numbers, not a scene, and the landing ships with no new dependency.
- The Al Sadu motifs are the only material taken from outside, and they were redrawn, not copied.
