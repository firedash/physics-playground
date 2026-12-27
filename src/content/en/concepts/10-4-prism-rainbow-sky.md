---
id: 10-4-prism-rainbow-sky
version: 1
class: 10
strand: light
level: 2
ncert:
  textbook: "Science, Class X"
  chapter: 10
  chapterTitle: "The Human Eye and the Colourful World"
  activity: ""
title: Prism, rainbow and blue sky
bigQuestion: "Sunlight looks white. So where do the colours of a rainbow come from?"
targetIntuition: "White light is a mixture. Each colour bends by a slightly different amount in glass or water, and very fine particles scatter blue far more than red."
simplified: "The colours are fanned out more than in real glass and water (8 and 4 times) so you can see them; the “Real spread” switch shows the true amount. Light is scattered only once in the sky view, and the air above the observer bends starlight far more than real air does."
misconceptions:
  prism-adds-colour: "“The prism colours the light.” Send only red into a second prism. If glass added colour, new colours would appear. Red stays red."
  colours-cancel: "“A second prism always undoes the first.” It does so only when it is upside down. Turned to bend the light more, it leaves the colours apart."
  prism-changes-colour: "“Glass turns one colour into another.” Try the green and violet filters too: what goes in comes out."
  sky-reflects-sea: "“The sky is blue because it reflects the sea.” Change the sea to a desert or a forest. The sky stays blue. Only the particle size changes it."
predict:
  question: "A prism spreads white light into colours. You let only the red light go on into a second prism. What comes out?"
  options:
    - { text: "All the colours again, because a prism makes colours", tag: prism-adds-colour }
    - { text: "White light, because the second prism undoes the first", tag: colours-cancel }
    - { text: "Another colour, because glass changes red", tag: prism-changes-colour }
    - { text: "Only red light, bent again", tag: correct }
tryThis:
  - "Add the upside-down prism and slide it towards the first. Watch the strip at the bottom."
  - "In the Raindrop tab, move the ray up and down. When is the angle for red largest?"
  - "In the Star tab, compare a star with a planet when the air is restless."
challenges:
  - { id: white, text: "Turn the spectrum back into white light", hint: "Use a second prism, upside down. The nearer it is to the first, the less the colours have drifted apart." }
  - id: red-only
    text: "Send only red light through a second prism"
    hint: "Choose the red filter, then add a second prism either way round."
    ask: { question: "Did the second prism split the red light?", options: ["Yes, into all seven colours", "Yes, into red and orange", "No, it only bent it", "No, it turned it white"], correct: 2 }
  - { id: white-sky, text: "Turn the sky from blue to white", hint: "Open the Sky tab. What size of particle scatters every colour equally?" }
exitTicket:
  transfer:
    question: "Seen from the Moon, the daytime sky is black, even with the Sun shining. Why?"
    options: ["The Moon is too far from the Sun", "The Moon has no sea to reflect", "The Moon has almost no air, so nothing scatters sunlight", "Moon dust absorbs the blue light"]
    correct: 2
    why: "We see a bright sky because particles in the air scatter sunlight towards us from every direction. Without air, light goes straight past and the sky looks black."
discussion:
  - "Why are clouds white when the sky around them is blue?"
  - "How would you convince a friend that a prism does not add colour?"
  - "You see a rainbow in the evening. Which way must you be facing, and where is the Sun?"
strings:
  view.prism: Prism
  view.drop: Raindrop
  view.sky: Sky
  view.star: Star
  c.second: Second prism
  c.second.none: None
  c.second.over: Upside down
  c.second.again: Turned to bend more
  c.filter: Filter after the first prism
  c.filter.all: No filter
  c.filter.red: Red only
  c.filter.green: Green only
  c.filter.violet: Violet only
  c.b: Where the ray meets the drop
  c.size: Particle size
  c.land: What lies below the sky
  c.land.sea: Sea
  c.land.desert: Desert
  c.land.forest: Forest
  c.what: Look at a
  c.what.star: Star
  c.what.planet: Planet
  c.alt: Height above the horizon
  c.stir: How restless the air is
  c.real: Real spread of colours
  c.many: Many rays
  h.prism: Second prism
  hue.violet: Violet
  hue.indigo: Indigo
  hue.blue: Blue
  hue.green: Green
  hue.yellow: Yellow
  hue.orange: Orange
  hue.red: Red
  white: White light
  filter: Filter
  screen: Screen
  strip: "The light on the screen, magnified"
  say.split: "White light fans out. Violet bends most, red least."
  say.edges: "Real glass: a thin fan, coloured at the edges."
  say.closer: "The colours are parallel now. Bring the prism closer."
  say.white: "All the colours overlap again: white light!"
  say.more: "Bent the same way again: the colours stay apart."
  say.one: "The filter lets one colour through."
  say.still: "Bent again, but not split."
  sunlight: "Sunlight →"
  drop: Raindrop, close up
  step.one: Bends as it enters
  step.two: Reflects inside
  step.three: Bends as it leaves
  eye.say: "Each drop sends one colour to your eye: higher drops red, lower drops violet."
  air.title: "Sunlight in air, close up"
  part.fine: Air molecules, finest dust
  part.smoke: Fine smoke
  part.mist: Mist
  part.cloud: Cloud droplets
  sky.title: The sky you see
  sky.blue: Blue
  sky.pale: Pale blue
  sky.white: White
  share: Light scattered
  star.real: Star is here
  star.seems: Seems here
  air.thin: thin air
  air.dense: dense air
  bright: Brightness, last 4 seconds
  looks: How it looks
  r.red: "Red comes back at (real)"
  r.violet: "Violet comes back at (real)"
  r.size: Particle diameter
  r.alt: Real height above the horizon
  r.shift: Seems higher by
  say.drop: "The ray bends into the drop, reflects inside and bends out. Red comes back at {a}° to the sunlight."
  say.sky: "Particles {size} micrometres across. The sky looks: {sky}."
  say.star: "Starlight bends in layers of air, so the star seems higher than it is. The layers move, so it twinkles."
  say.planet: "A planet is a small disc. Light from its many points averages out, so it hardly twinkles."
---

**What you saw.** The prism adds nothing. White light already holds every colour. Glass slows violet a little more than red, so violet bends more and the colours fan out. An upside-down prism bends them back together into white.
[Show me the spectrum](#show:split) [Show me two prisms](#show:join) [Show me one colour](#show:filter)

**The rainbow.** Each raindrop is a tiny prism with a mirror behind it. Light bends going in, reflects inside, and bends coming out. Red comes back at about 42° to the sunlight and violet at about 40°. So you always see a rainbow with the Sun behind you.
[Show me a raindrop](#show:drop)

**The blue sky.** Air molecules and the finest dust are smaller than the wavelength of light. They scatter blue much more than red, so blue reaches your eyes from all over the sky. The sea has nothing to do with it.
[Show me the blue sky](#show:blue) [Show me a desert](#show:desert)

**White clouds.** Cloud droplets are far larger than the wavelength. They scatter all colours equally, and all colours together look white.
[Show me a cloud](#show:cloud)

**Twinkling stars.** Layers of air bend starlight, so a star seems slightly higher than it is. The layers keep moving, so its light flickers.
[Show me a star](#show:star)
