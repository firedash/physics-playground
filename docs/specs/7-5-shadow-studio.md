# 7.5 Shadow studio

## Model
- **Lamp.** Point lamp at (lx, ly), flat cut-out at ox, screen at sx. Light past height y lands at ly + (y − ly)(sx − lx)/(ox − lx), so shadow ÷ cut-out = (sx − lx)/(ox − lx) wherever the lamp hangs. Card stops all the light, butter paper half, clear plastic 8%.
- **Sun.** Parallel rays. Shadow length = height ÷ tan(elevation). The Sun runs along a half-circle that passes overhead, 16° to 164°; the graph shows the length along the same path.
- **Pinhole.** Candle 60 mm tall, `far` mm from the hole, box `len` mm long. Picture height = 60·len/far. Each point paints a disc of width hole·(far + len)/far. Brightness goes as (hole ÷ len)². Both meters read one half at the pass mark: blur 8.5% of the picture height, hole/len = 0.018.

## Simplifications (told to the student)
Point lamp, so crisp shadows. Sun straight overhead at noon. The blur that light waves add at very small holes is not modelled; the smallest hole offered is 0.5 mm.

## Challenges
| id | Detected when |
| --- | --- |
| double | Ratio 2 ± 0.03 with card or butter paper |
| equal | Sun tab, day not running, shadow within 5% of the person's height |
| pinhole | Both meters at the pass mark or beyond; then the trade-off question |

## Checks
Ratio exact for three lamp heights · 45° gives equal length on either side of noon · a smaller hole is always sharper and dimmer · all challenges won through handles and the hole slider.

## Decisions
- Sun and lamp are separate tabs: parallel and spreading rays need different scales.
- "Equal" challenge added so the Sun tab, which answers the big question, has a goal too.
