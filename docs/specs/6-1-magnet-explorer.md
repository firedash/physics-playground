# 6.1 Magnet explorer

## Model (`src/engines/fields/field.ts`)
- Bar magnet: a north and a south pole, field Σ q r/r³, lengths in scene pixels.
- Pull on a small piece of soft iron ∝ ∇B². It points to stronger field, so either pole pulls.
- Tray: iron things slide once the pull beats friction (one pole 50 px away) and hold on round the nearest pole. The other seven have no pull at all.
- Through: the clip rises when the pull is larger than its weight (magnet 96 px above). Paper 3 px, glass 9 px, water 20 px thick; all have the magnetic effect of air.
- Cut: each piece is a full magnet with poles as strong as the first pair. 600 filings turn along B and creep along ∇B² while the card is tapped. The compass is a damped needle in the same field.

## Simplifications
All magnets equally strong; tray things act as small pieces of iron; the clip stays level; things on the magnet hold on at six fixed places. The student is told the first three.

## Challenges
| id | Detected when |
| --- | --- |
| sort-ten | An end of the magnet has been held near all ten things; then the sorting task, one mistake allowed |
| through-glass | Glass chosen and the clip held under it for 0.5 s |
| cut-three | Exactly three cuts made; then "how many poles?" = 8 |

## Checks
Iron, steel clip and needle are pulled by both poles, the other seven never move · the clip jumps from the same distance (within 3 px) through air, paper, glass and water · n cuts give n + 1 north and n + 1 south poles · filings gather at the ends over four times as densely as at the middle.

## Decisions
- **Same jump distance shown as bars.** Lifting a clip through glass shows that glass does not stop the pull. The four equal bars show that it does not weaken it either.
- **Magnet is lifted away when the sheet changes**, so each material gets the same slow approach.
- **Four cuts at most**, so the pieces and their letters stay readable at 360 px.
