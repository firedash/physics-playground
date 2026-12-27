---
id: 10-1-ray-optics-bench
version: 1
class: 10
strand: light
level: 3
ncert:
  textbook: "Science, Class X"
  chapter: 9
  chapterTitle: "Light – Reflection and Refraction"
  activity: ""
title: Ray optics bench
bigQuestion: "If you slide an object towards a mirror or lens, where does its image go, and how big does it get?"
targetIntuition: "Two rays are enough to find an image: it forms where they meet, or where they seem to meet. The mirror and lens formulas are shorthand for that drawing."
simplified: "Rays bend at one flat plane (a thin lens, or a small part of a mirror), which is accurate for rays close to the axis. With a mirror, the screen is shown in the light's path but is taken not to block the object."
phet: { title: "Geometric Optics", slug: geometric-optics }
misconceptions:
  image-follows: "“The image comes closer when the object comes closer.” Slide the object towards the convex lens and watch v grow as u shrinks."
  image-at-focus: "“The image always forms at F.” That is true only for a very distant object. Slide the object and read v each time."
  same-size: "“The image just gets sharper; its size is fixed.” Compare m at 40 cm and at 22.5 cm."
  virtual-on-screen: "“You can catch any image on a screen.” Put the object inside F, switch the screen on, and try every position."
  half-lens-half-image: "“Cover half the lens and half the image goes.” Cover the top half with many rays showing. Every point of the object still sends light through the open half."
  signs-are-decoration: "“The minus sign can be dropped.” The u, v and f arrows on the bench point left for minus and right for plus. Change the lens or mirror and watch them flip."
predict:
  question: "An object stands far from a convex lens. You slide it closer, but stop before it reaches F. What does the image on the other side do?"
  options:
    - { text: "It comes closer to the lens too", tag: image-follows }
    - { text: "It stays at F on the other side", tag: image-at-focus }
    - { text: "It moves away from the lens and gets bigger", tag: correct }
    - { text: "It stays the same size, only sharper", tag: same-size }
tryThis:
  - "Slide the object past F of a convex lens. When does the image jump to the other side?"
  - "Switch the screen on and move it until the picture is sharp. Compare its place with v."
  - "Swap the convex lens for a concave one. Which arrows flip?"
challenges:
  - { id: double, text: "Twice the size: get a real image exactly twice as tall as the object with a convex lens", hint: "Real images are inverted, so m = −2 and v = −2u. Put that into the lens formula to find u in terms of f." }
  - id: find-f
    text: "Mystery lens: save three readings at different object distances, then work out its focal length"
    hint: "Choose the mystery lens. For each reading, 1/f = 1/v − 1/u, and u is negative. Take the average of the three."
    ask: { question: "What is the focal length of the mystery lens?", answer: 18, tolerance: 0.5, unit: cm }
  - { id: dentist, text: "Dentist's mirror: get an upright, enlarged image with a concave mirror", hint: "How close must the tooth be, compared with F?" }
  - id: half-lens
    text: "Half a lens: cover half the convex lens and catch a sharp image on the screen"
    hint: "Keep the object outside F. Place the screen where the rays meet, at the red arrow."
    ask: { question: "How is this image different from the one made by the whole lens?", options: ["Half of it is missing", "It is complete but dimmer", "It is half as tall", "Nothing at all has changed"], correct: 1 }
exitTicket:
  transfer:
    question: "A flower is 20 cm in front of a convex lens of focal length 10 cm. Its image is:"
    options: ["10 cm behind the lens, very small", "20 cm behind the lens, inverted, the same size", "20 cm in front of the lens, upright", "Not formed at all"]
    correct: 1
    why: "1/v = 1/f + 1/u = 1/10 − 1/20 = 1/20, so v = +20 cm. Then m = v/u = 20/(−20) = −1: inverted and the same size."
discussion:
  - "You covered half the lens. What happened to the image, and why?"
  - "An image is virtual. How would you prove it with a sheet of paper?"
  - "If you lost the lens formula, how could you still find the image with a ruler and a pencil?"
strings:
  c.el: Mirror or lens
  c.el.concave-mirror: Concave mirror
  c.el.convex-mirror: Convex mirror
  c.el.convex-lens: Convex lens
  c.el.concave-lens: Concave lens
  c.el.mystery: Mystery lens
  c.f: Focal length
  c.card: Card over the lens
  c.card.none: No card
  c.card.top: Top half
  c.card.bottom: Bottom half
  c.screen: Screen
  c.save: Save this reading
  c.third: Third ray (through F)
  c.many: Many rays
  object: Object
  image: Image
  off.right: "Image is off the bench →"
  off.left: "← Image is off the bench"
  off.never: "Rays leave parallel: no image"
  image.title: The image
  screen.title: On the screen
  screen.sharp: Sharp picture
  screen.dim: Sharp, complete, dimmer
  screen.blur: Blurred. Move the screen
  screen.none: "No picture anywhere: virtual"
  tag.real: "Real: rays meet"
  tag.virtual: "Virtual: only seem to"
  tag.upright: Upright
  tag.inverted: Inverted
  tag.bigger: Bigger
  tag.smaller: Smaller
  tag.same: Same size
  tag.none: "No image: rays parallel"
  table: Saved readings
  table.empty: "Slide the object, then save a reading"
  r.u: Object distance u
  r.v: Image distance v
  r.m: Magnification m
  r.p: Power P
  say.real: "{el}, object {d} cm away. A real, inverted image forms {v} cm from it, {m} times as tall as the object."
  say.virtual: "{el}, object {d} cm away. A virtual, upright image appears {v} cm from it, {m} times as tall as the object."
  say.never: "{el}, object {d} cm away, at the focus. The rays leave parallel and no image forms."
  say.sharp: "The screen shows a sharp picture."
  say.nosharp: "The screen shows no sharp picture."
---

**What you saw.** Every point of the object sends out light in all directions, but two rays from the tip are enough to find the image. Ray 1 goes in parallel to the axis and comes out through F. Ray 2 goes straight through the centre of the lens. Where they meet, the image of the tip forms.
[Show me the two rays](#show:meet)

**When they do not meet.** With the object inside F, the rays spread apart. Your eye traces them back to a point where they only seem to meet: the dashed arrow. No light is there, so a screen shows nothing. The image is virtual.
[Show me a virtual image](#show:spread) [Show me the empty screen](#show:no-catch)

**The formula says the same.** Measure from the pole. Distances along the incoming light are positive, those against it negative. For a lens, $\frac{1}{v} - \frac{1}{u} = \frac{1}{f}$. For a mirror, $\frac{1}{v} + \frac{1}{u} = \frac{1}{f}$. The sign is a direction, so it tells you which side the image is on.
[Show me the signs](#show:signs)

**Half a lens.** Cover half the lens and each point of the object still sends light through the open half. The rays meet at the same place. The image is complete, only dimmer.
[Show me half a lens](#show:half-card)

**Around you.** A camera forms a small real image. A magnifying glass gives a large virtual one.
[Show me the magnifier](#show:spread)
