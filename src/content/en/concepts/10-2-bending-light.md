---
id: 10-2-bending-light
version: 1
class: 10
strand: light
level: 3
ncert:
  textbook: "Science, Class X"
  chapter: 9
  chapterTitle: "Light – Reflection and Refraction"
  activity: ""
title: Bending light
bigQuestion: "Why does a coin at the bottom of a bucket of water look closer to the surface than it is?"
targetIntuition: "Light changes speed when it enters a new material. Slowing down turns it towards the normal; speeding up turns it away."
simplified: "One colour of light and perfectly flat surfaces. The weak reflected ray is drawn only at a single boundary. The coin's raised position is the one two eyes, side by side, would agree on."
phet: { title: "Bending Light", slug: bending-light }
misconceptions:
  always-straight: "“Light travels in straight lines, so a hidden thing stays hidden.” Fill the bucket with the eye fixed: the ray turns at the surface and gets over the rim."
  object-moves: "“The coin floats up”, or “the pencil itself bends.” The real coin and pencil are always drawn in place. Only the dashed picture, where the light seems to come from, moves."
  water-blocks: "“Water hides things.” With water in the bucket, the eye receives light that it could not get before."
  always-towards: "“Light always turns towards the normal.” Put glass on top and air below: the ray turns away."
predict:
  question: "A coin lies at the bottom of a bucket, just hidden by the rim. You keep your eye still while a friend pours water in. What happens?"
  options:
    - { text: "It stays hidden, because light travels in straight lines", tag: always-straight }
    - { text: "It gets even harder to see, because the water blocks the light", tag: water-blocks }
    - { text: "It comes into view, because the water lifts it", tag: object-moves }
    - { text: "It comes into view, though it never moves", tag: correct }
tryThis:
  - "Put glass on top and air below. Does the ray still turn towards the normal?"
  - "Change the angle of incidence. Which number at the bottom refuses to change?"
  - "Switch on the wavefronts and watch the gap between them where light slows down."
challenges:
  - id: mystery
    text: "Mystery liquid: send light into it from air and find its refractive index"
    hint: "n = sin i ÷ sin r. A large angle of incidence gives a more accurate answer."
    ask: { question: "What is the refractive index of the mystery liquid?", answer: 1.47, tolerance: 0.02 }
  - id: predict-r
    text: "Work it out before you look: light goes from air into glass (n = 1.5) at i = 45°"
    hint: "sin r = sin 45° ÷ 1.5 = 0.707 ÷ 1.5. Which angle has that sine? Then check it in the scene."
    ask: { question: "What is the angle of refraction r?", answer: 28, tolerance: 1, unit: "°" }
  - { id: coin, text: "Bring the whole coin into view without moving your eye", hint: "Open the Bucket tab. If you have moved the eye, press Reset. What could turn the light so that it clears the rim?" }
exitTicket:
  transfer:
    question: "A fish in a pond looks up at a kite in the sky. Light from the kite enters the water at a slant. The light:"
    options: ["slows down and turns towards the normal", "speeds up and turns away from the normal", "slows down and turns away from the normal", "goes straight on, because water is clear"]
    correct: 0
    why: "Light is slower in water than in air. When light slows down, it turns towards the normal."
discussion:
  - "Going from glass back into air, which way did the ray turn? Why?"
  - "The coin seems raised, yet nobody touched it. What did move?"
  - "The ray leaves a glass slab parallel to the way it came in. What cancels out?"
strings:
  view.boundary: Boundary
  view.slab: Slab
  view.bowl: Bucket
  c.top: Light comes from
  c.top.air: Air
  c.top.water: Water
  c.top.glass: Glass
  c.top.diamond: Diamond
  c.low: Light goes into
  c.low.air: Air
  c.low.water: Water
  c.low.glass: Glass
  c.low.diamond: Diamond
  c.low.mystery: Mystery liquid
  c.i: Angle of incidence i
  c.fronts: Show wavefronts
  c.dial: Protractor
  c.thick: Slab thickness
  c.thing: In the bucket
  c.thing.coin: Coin
  c.thing.pencil: Pencil
  c.fill: Water in the bucket
  h.ray: Incoming ray
  normal: normal
  speed: Speed of light
  ratio: "sin i ÷ sin r"
  total: "No ray can leave at this angle: total internal reflection."
  turn.in: "Light slows down and turns towards the normal"
  turn.out: "Light speeds up and turns away from the normal"
  turn.same: "Same speed on both sides: no turning"
  turn.normal: "Along the normal, light does not turn"
  turn.none: "All the light is reflected"
  shift: Sideways shift
  slab.say: "The two turns cancel. The ray leaves parallel to the way it came, shifted sideways."
  slab.straight: "Straight in, straight out: no shift"
  slab.air: "Air in air: nothing changes"
  eye: Your eye
  sees: What the eye sees
  blocked: Blocked by the rim
  coin.seems: Seems to be here
  coin.none: "The coin is hidden. Light from it hits the side of the bucket."
  coin.part: "Part of the coin is in view."
  coin.all: "The whole coin is in view. Its light turns at the surface and clears the rim."
  coin.direct: "No water. You moved the eye, so light reaches it straight over the rim."
  pencil.dry: "No water: the pencil looks straight."
  pencil.bent: "The pencil is straight. Light from its wet part bends, so that part looks raised."
  r.i: Angle of incidence i
  r.r: Angle of refraction r
  r.speed: "Speed in {m}"
  r.out: Angle on leaving
  r.shift: Sideways shift
  r.real: Real depth of water
  r.seems: Coin seems this deep
  say.bend: "Light goes from {a} into {b} at {i}° to the normal and continues at {r}°."
  say.total: "Light in {a} meets {b} at {i}° to the normal. All of it is reflected."
  say.slab: "Light in air crosses a slab ({b}) at {i}° and leaves at {i}°, shifted sideways by {d} cm."
---

**What you saw.** Light goes slower in glass and water than in air. When it slows down at a slant, it turns towards the normal. Going the other way it speeds up, and turns away from the normal.
[Show me slowing down](#show:slow) [Show me speeding up](#show:fast)

**Why slowing turns it.** Think of a broad beam as rows of marchers. One end of each row reaches the slow ground first and falls behind, while the other end is still going fast. So the row swings round. Light does the same.
[Show me the wavefronts](#show:fronts)

**A number that stays put.** Change the angle and both $i$ and $r$ change, but $\frac{\sin i}{\sin r}$ does not. This is Snell's law. From air into a material, the ratio is the refractive index $n = \frac{c}{v}$: how many times slower light is there.
[Show me a glass slab](#show:slab)

**The coin.** Light from the coin turns away from the normal as it leaves the water, so it clears the rim. Your eye assumes light came straight, and places the coin higher than it is.
[Show me the hidden coin](#show:hidden) [Show me the coin raised](#show:raised)

**Around you.** A pencil in a glass of water looks broken, and a pool looks shallower than it is. Nothing has moved. Only the light has turned.
[Show me the pencil](#show:pencil)
