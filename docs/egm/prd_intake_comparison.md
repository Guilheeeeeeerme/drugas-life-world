# PRD intake comparison (working note)

* **Author:** Guilheeeeeeerme
* **Date:** 2026-12-15
* **Status:** Working hypothesis written — see `docs/egm/fusion_working_hypothesis.md`. Awaiting readiness gate.
* **Author stance (2026-12-15):** Final product must be a **fusion of PRD A + B + C**; shipped S may be nuked. Inference: dollhouse spine + C fantasies as stages/unlocks (not dual fail economies).

## Inputs

| Label | Source | Closest commercial family (white-label maps to) |
| --- | --- | --- |
| **PRD A** | Dollhouse life-sim 2.5D, 6 locais | Dense Avatar World–style city secrets + staged item states |
| **PRD B** | Kids dollhouse, 8 cenários / 2 bairros | Toca Boca World–style multi-neighborhood toy + parental gate |
| **PRD C** | Farm / craft / mines / community life, pixel top-down | Stardew Valley–style day/energy/economy RPG |
| **Shipped S** | Drugas Life World MVP (4 buildings) | Dollhouse subset already cut from earlier A/B-like specs |

## Reference research (external, 2026-12-15)

Sources used for pillars, not for cloning brands into the brief.

### Dollhouse / free-play family (A–B–S)

- [Spin Master / Toca: “game with no rules”](https://www.spinmaster.com/en-US/corporate/a-game-with-no-rules-how-toca-boca-world-puts-kids-in-creative-control): create characters, decorate, invent stories; no prescribed outcome.
- [PlayLab review of Toca Boca World](https://blogs.tuni.fi/playlab/game-reviews/toca-boca-world-a-whole-new-level-of-dollhouse/): drag-drop for young kids; no rush, score, or fail; weakness called out — players who need tasks may find it aimless; content often expands via packs.
- [Toca Play Store positioning](https://play.google.com/store/apps/details?id=com.tocaboca.tocalifeworld): icon-first, no high scores/time limits; map locations; Friday post gifts; secrets; COPPA / no strangers.
- [Botsi onboarding teardown](https://www.botsi.com/resources/flows/apps/toca-boca-world): map *is* the tutorial; discovery over text; gift tags pull exploration.
- [Critplay on Toca Life World verbs](https://critplay.com/blog/games/toca-boca-world): **Explore / Customize / Tell stories** — farm exists as a *location for pretend*, not as an energy economy.
- Avatar World guides ([BlueStacks tips](https://www.bluestacks.com/blog/game-guides/avatar-world-games-for-kids/aw-tips-tricks-en.html), [secrets roundup](https://guided.news/en/guides/avatar-world-best-secrets/)): home DIY, item-on-NPC reactions, hidden codes/safes, mini-challenges layered *on* open drag play — closer to PRD A’s secret mural + PRD B’s discovery list than to Stardew bundles.

### Farm RPG family (C)

- [Stardew core loops](https://teemo.dev/game-design/stardew-valley/systems/core-gameplay-loops/): day clock (~14 real minutes) + energy budget bound every action; micro → meso → seasonal loops.
- [Stardew high-level pillars](https://teemo.dev/game-design/stardew-valley/systems/high-level-game-overview/): open-ended *within* meters and prices; parallel skills; visible mastery purchases; scheduled town; discovery — but **gold, tools, and energy are the spine**.
- [Community Center as progression](https://shadowignition.github.io/content/blog/how-stardew-valleys-community-center-shapes-progression.html): bundles force system diversity on a calendar.

### Why literal “sum” hybrids are rare

- Dollhouse design rejects goals/scores; farm RPG *is* goals under soft failure (pass-out, gold loss, seasons).
- [Polygon on farm-sim sameness](https://www.polygon.com/farming-sims-2026-trends/): industry copies Stardew’s structure; hybrids usually mean “farming *and* X,” still keeping the day/energy spine — not grafting that spine onto a textless dollhouse.
- Content-scale critiques of Sims/AC-style sandboxes: depth comes from mountains of props and systems, not from stacking a second full genre.

## Genre verdict

**A and B** = same family as **S** (side-view tactile dollhouse).  
**C** = different product (top-down meter RPG).

Author wants **fusion of all three**. That is a product identity claim, not yet a coherent interaction contract.

## Fusion stress-test (critique first)

### Contradiction that does not dissolve by averaging

| Pillar | Dollhouse (A/B/S + Toca/Avatar research) | Farm RPG (C + Stardew research) |
| --- | --- | --- |
| Success | Player invents the story | Player advances meters, gold, skills, bundles |
| Failure | None / restore mess | Pass-out, exhaustion, season crop death |
| Time | Optional day/night *look* | Mandatory clock that spends the day |
| Input | Multi-object drag, surfaces, containers | Hotbar tools, tile target, inventory grid |
| Camera | Side 2.5D rooms | Top-down tile grid |
| Text | Play is icon-first; parental text only (B) | Names, prices, dates, menus are load-bearing |
| “Farm” | Stage for pretend (Toca Farm location pattern) | Engine of money and schedule |

**Literal sum** (ship every system from A+B+C) fails on:

1. **UI contract:** textless play vs 8-digit gold + skill sheets + bundle pedestals.
2. **Feel of a session:** five-minute story staging vs fourteen-minute optimized day.
3. **Scope math:** S already struggles to finish Unity parity on *four* dollhouse buildings; A/B expand to 6–8; C adds full seasonal tables, 30 bundles, 120-floor mines — “MVP” language in all three docs is already inflated.
4. **Save/restore:** A trophies / B keep decor / C multi-slot year-season cards — three incompatible memory models.
5. **Dual-track repo:** Phaser dollhouse + Unity ship path assume shared world rules in `shared/`; adding Stardew meters forks the domain or rewrites it.

### Strongest counter-argument *for* fusion

Players (and authors) often want **both** “play with dolls forever” *and* “something to unlock over weeks.” Avatar World already sprinkles light challenges/secrets on dollhouse play; Stardew already claims “open-ended” *inside* meters. A fusion *can* work if it picks **one spine** and imports the other family as **content shape**, not as a second spine.

### Transforms that resolve (not compromise-by-stacking)

These are candidates for Ideal Final Result — **not** decided:

1. **Dollhouse spine + farm as location(s):** Keep drag, no energy/gold fail. Farm/beach/mine rooms are *stages* (plant/water as toys; “ore” as drag props; “bundles” as optional secret mural / community playset). Imports C’s *fantasy nouns* without C’s meters. Aligns with Toca’s farm-as-location and with S’s existing secret/gift soft progression.
2. **Dollhouse spine + Stardew-lite optional layer:** Soft “day stamp” and collectible streaks that never block play (like post gifts / secrets) — no pass-out tax. Risk: half-built meters that feel fake to farm fans and noisy to dollhouse kids.
3. **Farm spine + dollhouse presentation:** Top-down or iso farm game that *looks* cute and has decorate/dress — actually a new product; abandons S’s interaction geometry. Matches C; discards most of A/B/S code leverage.
4. **Two apps / two modes:** Honest split; not a fusion. Rejects the author’s “one final game” wording unless modes share identity weakly.

**Rejected without author override:** “Implement 100% of A + 100% of B + 100% of C in one MVP.” Research and repo capacity both argue that produces an unshippable pile with a broken play feel.

## Dollhouse cluster conflicts (still open inside A vs B)

Even after dropping C’s meters, A vs B still fight: 6 vs 8 map, human hospital vs vet, cooking models, restore rules, parental gate, age band. Fusion of A+B alone still needs a cut — S already performed one.

## Shipped S leverage

If fusion keeps **dollhouse spine**, S is the substrate: 4 buildings, drag/containers/recipes/secrets/gifts/creator/decor, Phaser lab + partial Unity. Expansion then means choosing which A/B rooms and which C *toys* enter next waves — not rewriting into Stardew.

If fusion keeps **farm spine**, S is mostly art/reference debt; new domain.

## Open decisions (need author — fusion edition)

1. **Spine:** When dollhouse “no fail / no gold” and farm “energy / sell box / pass-out” disagree in the same minute of play, which one wins?
2. **What “sum” means:** one spine + imported fantasies, or literal system union?
3. **Camera / space:** keep S side-view rooms, or adopt C top-down grid (forces rewrite)?
4. **First expansion wave after S:** school+clinic (A), vet+beach (B), or farm/mine *as dollhouse stages* (C nouns on S verbs)?
5. **Success metric:** session of pretend play completed; or Year-1 community center cleared; or both measured how without killing one?

## Next EGM step

Do **not** Goldfish until spine + “sum” meaning are answered. Then anchor a 2–3 sentence hypothesis and run the readiness gate.
