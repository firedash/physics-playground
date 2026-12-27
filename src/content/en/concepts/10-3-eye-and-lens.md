---
id: 10-3-eye-and-lens
version: 1
class: 10
strand: light
level: 3
ncert:
  textbook: "Science, Class X"
  chapter: 10
  chapterTitle: "The Human Eye and the Colourful World"
  activity: ""
title: The eye and its lens
bigQuestion: "How can one lens in your eye focus on a distant tree, and then on the book in your hand?"
targetIntuition: "The eye lens changes its curve to keep the image on the retina. In a defect the image falls in front of or behind the retina, and a spectacle lens moves it back."
simplified: "The cornea and eye lens are drawn as one lens, and the image's distance from the retina is drawn much larger than in a real eye. Distances to the left are squeezed: each equal step is several times farther."
misconceptions:
  lens-moves: "“The lens slides back and forth, as in a camera.” Switch between tree and book: the lens stays in place and changes shape."
  nothing-changes: "“The eye just sees; nothing has to change.” Switch off automatic focusing, look from the tree to the book, and see the page blur."
  pupil-focuses: "“The pupil does the focusing.” The pupil controls how much light enters. In the scene it never changes, yet the focus does."
  specs-strengthen: "“Spectacles make the eye stronger.” Correct the myopic eye, then set the spectacles back to 0 D. The blur returns at once: the eye is as it was."
  plus-fixes-all: "“Any defect is cured by a magnifying lens.” Give the myopic eye a + lens: the image moves even farther from the retina."
predict:
  question: "You look at a distant tree, then at the book in your hand. Both look sharp. What changed in your eye?"
  options:
    - { text: "The lens moved forward, as in a camera", tag: lens-moves }
    - { text: "The lens became thicker and more curved", tag: correct }
    - { text: "The pupil became smaller, and that does the focusing", tag: pupil-focuses }
    - { text: "Nothing changed. A healthy eye sees everything sharply at once", tag: nothing-changes }
tryThis:
  - "Switch between Tree and Book. Watch the eye lens."
  - "Switch automatic focusing off and focus the book by hand."
  - "Choose the myopic eye. Bring the object closer until it is sharp. How far can this eye see?"
challenges:
  - { id: myopic, text: "Myopic eye, far point 80 cm: find the weakest lens that makes the distant tree sharp", hint: "The lens must make the tree seem to be 80 cm away, so f = −0.80 m. Then P = 1/f." }
  - { id: hyper, text: "Hypermetropic eye, near point 1 m: find the weakest lens that lets it read at 25 cm", hint: "The book at u = −0.25 m must seem to be at v = −1 m. Use 1/f = 1/v − 1/u." }
  - id: presby
    text: "Presbyopic eye: find a lens for reading the book. Keep it on and look at the tree"
    hint: "Choose the presbyopic eye and the book. Add power until the page is sharp, then switch to the tree."
    ask: { question: "Which spectacles would let this person read and also see far things clearly?", options: ["A stronger reading lens", "Bifocals: a reading lens below, and plain glass above", "A concave lens for everything", "None. It cannot be helped"], correct: 1 }
exitTicket:
  transfer:
    question: "Asha sees the blackboard clearly from the first row, but not from the last. What does she have, and which lens helps?"
    options: ["Myopia, a concave lens", "Myopia, a convex lens", "Hypermetropia, a convex lens", "Hypermetropia, a concave lens"]
    correct: 0
    why: "Near things are clear and far things are blurred, so she is myopic: the image falls in front of the retina. A concave lens spreads the light a little and moves the image back."
discussion:
  - "For the myopic eye, where was the image before the spectacles, and which lens moved it?"
  - "If you wear spectacles for a year and take them off, has the eye itself been cured? What in the scene tells you?"
  - "Why do many people start to need reading glasses after about the age of 40?"
strings:
  c.eye: Eye
  c.eye.normal: Normal
  c.eye.myopic: Myopic
  c.eye.hyper: Hypermetropic
  c.eye.presby: Presbyopic
  c.look: Look at
  c.look.book: "Book (25 cm)"
  c.look.screen: "Computer (60 cm)"
  c.look.board: "Blackboard (3 m)"
  c.look.tree: "Tree (very far)"
  c.spec: Spectacle lens
  c.auto: Eye focuses by itself
  c.squeeze: Squeeze the eye lens
  h.object: The thing you look at
  veryfar: very far
  retina: Retina
  lens.thin: "Eye lens: thin, relaxed"
  lens.mid: "Eye lens: a little fatter"
  lens.fat: "Eye lens: fat, working hard"
  lens.max: "Eye lens: stiff, no fatter than this"
  seems: "Light now seems to start here"
  on: "The image is on the retina: sharp"
  front: "The image is in front of the retina"
  behind: "The image would be behind the retina"
  sees: This person sees
  range: Clear range
  range.say: "Clear from {a} to {b}"
  range.none: "Nothing is clear with this lens"
  here: here
  book.a: Aa
  book.b: Bb
  screen.text: Hello
  board.text: "7 × 8 = 56"
  r.add: Power added by the eye lens
  r.near: Near point
  r.far: Far point
  say: "{eye} eye, spectacles {spec} D, looking at something {d} away. {where}."
---

**What you saw.** The lens in your eye stays in place but changes shape. For a distant tree it is thin. For a book, a ring of muscle makes it thicker and more curved, so it bends light more. Either way the image lands on the retina. This is accommodation.
[Show me far](#show:far) [Show me near](#show:near)

**When it falls short.** A myopic eye bends light too much, or is too long. The image of a far object forms in front of the retina. A concave lens spreads the light a little first, and the image moves back onto the retina.
[Show me myopia](#show:myopic) [Show me the help](#show:myopic-help)

**When it falls behind.** A hypermetropic eye bends light too little for near things. A convex lens adds the missing power.
[Show me hypermetropia](#show:hyper)

**The right lens.** Power is $P = \frac{1}{f}$, in dioptres when $f$ is in metres. It is negative for concave lenses. A lens of the wrong sign makes things worse. And spectacles do not change the eye: take them off and the image goes back to where it was.
[Show me the wrong lens](#show:wrong-lens)

**Around you.** With age the eye lens stiffens and near things blur. That is presbyopia, the reason for reading glasses and bifocals.
[Show me presbyopia](#show:presby)
