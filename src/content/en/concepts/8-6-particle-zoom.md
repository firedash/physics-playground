---
id: 8-6-particle-zoom
version: 1
class: 8
strand: heat-and-matter
level: 1
ncert:
  textbook: "Curiosity, Grade 8"
  chapter: 7
  chapterTitle: "Particulate Nature of Matter"
  activity: ""
title: Particle zoom
bigQuestion: "Why can you squeeze the air in a syringe but not the water?"
targetIntuition: "Everything is made of tiny particles that never stop moving. They shake in place in a solid, slide past each other in a liquid and fly far apart in a gas. Heat makes them move faster."
simplified: "Real particles are far too small to see and far too many to count. This model shows a flat slice of at most 200 round ones, slowed down, all of one kind. Real ink in still water takes hours to spread; here the glass is only a few particles wide."
phet: { title: "States of Matter: Basics", slug: states-of-matter-basics }
misconceptions:
  particles-change: "“The particles melt, swell or squash.” Heat the solid until it becomes a gas. Only the speed and the spacing change. The size mark under the picture never moves."
  air-between: "“There is air between the particles.” Switch on “What is in between?” in the syringe of air. The particles are the air, so between them there is nothing at all."
  solid-still: "“Particles in a solid are still.” Follow one particle in the cold solid. It shakes without ever leaving its place."
  water-squeezes: "“Press hard enough and water squeezes too.” Push both plungers equally. The air shrinks to less than half and the water hardly moves."
predict:
  question: "Two syringes are blocked at the tip. One is full of air, the other full of water. You push both plungers hard. What happens?"
  options:
    - { text: "Both squeeze by the same amount, because the push is the same", tag: water-squeezes }
    - { text: "The air squeezes, because each air particle gets squashed smaller", tag: particles-change }
    - { text: "The air squeezes, because there is empty space between its particles", tag: correct }
    - { text: "The water squeezes, because there is air between its particles", tag: air-between }
tryThis:
  - "Push both plungers as hard as you can. Then switch on “What is in between?”"
  - "In “Heat it”, follow one particle and warm the solid slowly. When does it leave its place?"
  - "Drop ink in cold water, then in hot water. Which spreads first?"
challenges:
  - { id: ink, text: "Spread the ink right through the water in under 20 seconds", hint: "Faster particles carry the ink along sooner. What makes particles move faster?" }
  - id: halve
    text: "Halve the volume of the air, then look at the water"
    hint: "Push harder until the plunger passes the “half” line. Both syringes get the same push."
    ask: { question: "With that same push, the water shrank:", options: ["to half, like the air", "to about three quarters", "by so little you can hardly see it"], correct: 2 }
  - id: same-size
    text: "Take one sample from solid to liquid to gas"
    hint: "Move the heat slider up in small steps and give the particles a few seconds to settle."
    ask: { question: "What happened to each particle on the way?", options: ["It got bigger", "It melted", "It stayed the same size but moved faster", "It turned into air"], correct: 2 }
exitTicket:
  transfer:
    question: "You can smell samosas frying from the next room even with no wind. Why?"
    options: ["Particles from the samosas move about and spread through the air", "The smell is pushed along by light", "Air particles turn into samosa particles", "Hot things send out smell in straight lines, like light"]
    correct: 0
    why: "Particles of the food's smell never stop moving. They wander between the air particles until some of them reach your nose. Hot food smells stronger because faster particles escape and spread sooner."
discussion:
  - "When ice melted, what changed about the particles and what stayed the same?"
  - "If there is nothing between air particles, what stops a football from going flat?"
  - "Why does tea leave colour in hot water faster than in cold water?"
strings:
  view.states: Heat it
  view.squeeze: Squeeze it
  view.ink: Let it spread
  c.heat: Heat
  c.push: Push on both plungers
  c.medium: Drop
  c.medium.water: Ink in water
  c.medium.air: Smoke in air
  c.warm: "How warm it is"
  c.again: New drop
  c.trail: Follow one particle
  c.gaps: "What is in between?"
  state.solid: Solid
  state.liquid: Liquid
  state.gas: Gas
  same-one: this one
  nothing: "nothing here: empty space"
  no-change: never changes
  bar.speed: Speed of particles
  bar.gap: Space between them
  bar.size: Size of one particle
  bar.spread: How far it has spread
  all-over: all over
  spread-in: "spread in {s} s"
  start: start
  half: half
  air: Air
  water: Water
  same-push: "Tips blocked. The same push on both plungers."
  ink.water: Ink in still water
  ink.air: Incense smoke in still air
  r.air: Air volume
  r.water: Water volume
  r.time: Time since the drop
  r.speed: Average speed
  r.gap: "Spacing (particle widths)"
  say.solid: "Solid. The particles are packed in rows and each one shakes in its own place."
  say.liquid: "Liquid. The particles stay close but slide past one another."
  say.gas: "Gas. The particles are far apart and fly about the whole box."
  say.squeeze: "The same push on two blocked syringes. The air is at {air}% of its starting volume and the water at {water}%."
  say.ink: "Ink in water, {s} seconds after the drop. It has spread {k}% of the way."
  say.smoke: "Smoke in air, {s} seconds after the puff. It has spread {k}% of the way."
---

**Solids are never still.** In a cold solid the particles sit in rows and pull on their neighbours. Each one shakes without stopping, but it keeps its place. That is why a solid keeps its shape.
[Show me a solid](#show:solid)

**Heating.** Warm particles move faster. Soon they shake hard enough to slide past one another, and the solid has become a liquid. Heat them more and they break away and fly about: a gas. The particles themselves did not melt, swell or change. Only their speed and the space between them did.
[Show me a liquid](#show:liquid) [Show me a gas](#show:gas)

**The syringe.** Between the particles of air there is nothing, just empty space. So a push can bring them closer together. In water they are already touching. There is almost no space left to close up, so the plunger hardly moves.
[Show me the empty space](#show:empty) [Show me the squeeze](#show:squeeze)

**Spreading by itself.** Nobody stirs the glass, yet the ink spreads. Moving water particles knock it in every direction until it is everywhere. In hot water they move faster, so it spreads sooner. This is called diffusion. The smell of incense crosses a room in the same way.
[Show me the ink](#show:ink)
