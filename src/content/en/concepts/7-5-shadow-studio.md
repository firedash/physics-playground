---
id: 7-5-shadow-studio
version: 1
class: 7
strand: light
level: 1
ncert:
  textbook: "Curiosity, Grade 7"
  chapter: 11
  chapterTitle: "Light: Shadows and Reflections"
  activity: ""
title: Shadow studio
bigQuestion: "Why is your shadow long in the evening and short at noon?"
targetIntuition: "Light travels in straight lines. A shadow is simply the place the light cannot reach."
simplified: "The lamp is taken as a tiny point of light, so shadows have crisp edges. The Sun is shown passing straight overhead, which happens only on some days and in some places."
misconceptions:
  shadow-belongs: "“A shadow has its own fixed size.” Slide the cut-out between lamp and screen: same cut-out, very different shadows."
  shadow-sent-out: "“The object throws out its shadow, so it fades with distance.” Switch the rays on. Nothing leaves the cut-out on the dark side. Light is stopped there, and that is all."
  shadow-is-picture: "“A shadow shows the object's colours and details.” It shows only an outline, because it is missing light."
  pinhole-upright: "“The pinhole picture is the right way up.” Follow the ray from the tip of the flame: it goes down through the hole."
predict:
  question: "A lamp throws the shadow of a kite cut-out on a wall. You move the cut-out closer to the lamp. What happens to the shadow?"
  options:
    - { text: "It stays the same size, because the cut-out has not changed", tag: shadow-belongs }
    - { text: "It gets bigger, because the cut-out blocks more of the light", tag: correct }
    - { text: "It gets smaller and weaker, because it has farther to travel to the wall", tag: shadow-sent-out }
    - { text: "It starts to show the colours of the cut-out", tag: shadow-is-picture }
tryThis:
  - "Move the cut-out, then the lamp, then the screen. Which way makes the shadow grow?"
  - "Swap the card for butter paper, then clear plastic."
  - "In the Pinhole tab, make the hole very small. What gets better? What gets worse?"
challenges:
  - { id: double, text: "Make a shadow exactly twice as tall as the cut-out", hint: "Use the lines marked 1×, 2× and 3×. How far is the screen from the lamp, compared with the cut-out?" }
  - { id: equal, text: "In the Sun: make the shadow exactly as long as the person is tall", hint: "Open the Sun tab. Stop the Sun halfway between the ground and overhead. The dashed green line helps." }
  - id: pinhole
    text: "Get a pinhole picture that is both sharp and bright: both bars past the mark"
    hint: "A big hole blurs, a tiny hole dims. Try sizes in between. A shorter box also helps the brightness."
    ask: { question: "What did you have to trade off?", options: ["A small hole gives a sharp picture, but a dim one", "A small hole gives a bright picture, but a blurred one", "A big hole turns the picture the right way up", "Nothing: a smaller hole is always better"], correct: 0 }
exitTicket:
  transfer:
    question: "You hold your hand between a torch and a wall. How can you make the shadow of your hand smaller?"
    options: ["Move your hand towards the wall", "Move your hand towards the torch", "Use a brighter torch", "Spread your fingers"]
    correct: 0
    why: "Near the wall, the light that just passes the edges of your hand has little distance left to spread, so the shadow is hardly bigger than the hand."
discussion:
  - "Why is the pinhole picture upside down? Trace one ray from the top of the flame."
  - "Can you have a shadow in a completely dark room? Why?"
  - "Where would the Sun have to be for you to have no shadow at all?"
strings:
  view.lamp: Lamp
  view.sun: Sun
  view.pinhole: Pinhole
  c.stuff: The cut-out is made of
  c.stuff.opaque: "Card (opaque)"
  c.stuff.translucent: "Butter paper (translucent)"
  c.stuff.transparent: "Clear plastic (transparent)"
  c.who: Who stands in the Sun
  c.who.child: Child
  c.who.adult: Grown-up
  c.day: Let the day pass
  c.hole: Hole size
  c.len: Box length
  c.rays: Light rays
  lamp: Lamp
  cutout: Cut-out
  screen: Screen
  candle: Candle
  hole: Hole
  h.sun: The Sun
  h.times: "shadow {n} times as tall"
  dark.opaque: Dark shadow
  dark.translucent: Faint shadow
  dark.transparent: Hardly any shadow
  toobig: "More than 3×"
  morning: Morning
  noon: Noon
  evening: Evening
  graph: Shadow length through the day
  height: as long as the person is tall
  picture: Picture on the screen
  sharp: Sharp
  bright: Bright
  ok: Good
  low: Not enough
  mark: good from here
  r.times: Shadow ÷ cut-out
  r.sun: Height of the Sun
  r.shadow: Shadow ÷ person
  r.size: Picture height
  r.smear: Blur
  say.lamp: "{dark}, {n} times as tall as the cut-out."
  say.sun: "The Sun is {a}° above the ground. The shadow is {n} times as long as the person is tall."
  say.pinhole: "The candle's picture is upside down, {a} and {b}."
  say.sharp: sharp
  say.blurred: blurred
  say.bright: bright
  say.dim: dim
---

**What you saw.** Light left the lamp in straight lines. The card stopped some of it. The dark patch on the screen is the place that light could not reach. That is all a shadow is.
[Show me the rays](#show:lamp) [Show me a bigger shadow](#show:near)

**What it is made of.** Card stops all the light. Butter paper lets some through, so its shadow is faint. Clear plastic lets nearly all of it pass.
[Show me butter paper](#show:paper)

**Morning to evening.** When the Sun is low, light skims past your head and lands far away. Your shadow is long. At noon the light comes from high up, so the shadow is short.
[Show me evening](#show:evening) [Show me noon](#show:noon)

**A picture through a hole.** Light from the top of the flame goes straight through the hole to the bottom of the screen. So the picture is upside down.
[Show me the pinhole](#show:pinhole)
