---
id: 6-1-magnet-explorer
version: 1
class: 6
strand: electricity-and-magnetism
level: 1
ncert:
  textbook: "Curiosity, Grade 6"
  chapter: 4
  chapterTitle: "Exploring Magnets"
  activity: ""
title: Magnet explorer
bigQuestion: "Does a magnet pull everything made of metal?"
targetIntuition: "A magnet pulls only some materials, pulls hardest at its two ends, and can pull without touching."
simplified: "Every bar magnet here is equally strong. Things on the tray are pulled as if they were small pieces of iron, and the clip stays level as it jumps."
misconceptions:
  all-metals-magnetic: "“If it is metal, a magnet will pick it up.” Hold the magnet over the aluminium foil, copper wire and brass key: nothing moves, yet all three are metals."
  must-touch: "“A magnet has to touch the thing to pull it.” In the Through view the clip jumps up across the gap, and stays up with glass in between."
  one-pole-each: "“Cut a magnet and you get one north piece and one south piece.” Cut it in the Cut view, then bring the compass to the new ends."
  only-north-pulls: "“Only one end pulls iron.” Turn the magnet round over the nail: it is pulled to either end."
predict:
  question: "You hold a magnet just above four things: an iron nail, aluminium foil, a copper wire and a brass key. What happens?"
  options:
    - { text: "All four jump to it, because all four are metals", tag: all-metals-magnetic }
    - { text: "Nothing happens until the magnet touches them", tag: must-touch }
    - { text: "Only the iron nail jumps to it", tag: correct }
    - { text: "The nail jumps only if the north end is near it", tag: only-north-pulls }
tryThis:
  - "Bring one end of the magnet near each thing on the tray. Which ones move before they touch?"
  - "In the Through view, lower the magnet slowly. Do glass or water weaken the pull?"
  - "In the Cut view, look where the iron filings crowd together."
challenges:
  - id: sort-ten
    text: "Test all ten things with the magnet, then sort them"
    hint: "Hold one end of the magnet close to each thing. A small label shows the result."
    sort:
      prompt: "Which things does the magnet pull? One mistake is allowed."
      maxMistakes: 1
      bins:
        - { id: "yes", text: Pulled }
        - { id: "no", text: Not pulled }
      items:
        - { text: Iron nail, bin: "yes" }
        - { text: Aluminium foil, bin: "no" }
        - { text: Brass key, bin: "no" }
        - { text: Eraser, bin: "no" }
        - { text: Steel paper clip, bin: "yes" }
        - { text: Copper wire, bin: "no" }
        - { text: Pencil, bin: "no" }
        - { text: Sewing needle, bin: "yes" }
        - { text: Glass marble, bin: "no" }
        - { text: Plastic scale, bin: "no" }
  - { id: through-glass, text: "Lift the paper clip through a sheet of glass", hint: "Open the Through view and choose Glass. Bring the magnet down towards the clip." }
  - id: cut-three
    text: "Cut the magnet three times and count the poles"
    hint: "Count every N and every S you can see. A pole is one end of a piece."
    ask: { question: "How many poles are there after three cuts?", answer: 8, tolerance: 0 }
exitTicket:
  transfer:
    question: "A scrap dealer has a mixed heap of iron nails, copper wire and aluminium cans. What will a strong magnet pull out?"
    options: ["Everything, because it is all metal", "The nails only", "The copper wire and the cans", "Only the pieces it can touch"]
    correct: 1
    why: "Iron is pulled by a magnet. Copper and aluminium are metals too, but a magnet does not pick them up."
discussion:
  - "Aluminium is a metal. Did the magnet pull it? What does that tell you?"
  - "How could you find the strongest parts of a magnet using only paper clips?"
  - "Why can you never hold a piece of magnet that has only a north pole?"
strings:
  view.tray: Tray
  view.through: Through
  view.cut: Cut
  c.layer: Between magnet and clip
  c.layer.air: Air
  c.layer.paper: Paper
  c.layer.glass: Glass
  c.layer.water: Water
  c.flip: Turn magnet round
  c.putBack: Put things back
  c.cut: Cut the magnet
  c.sprinkle: Sprinkle filings again
  c.arrow: Show the pull
  c.filings: Iron filings
  item.nail: Iron nail
  item.foil: Aluminium foil
  item.key: Brass key
  item.eraser: Eraser
  item.clip: Steel paper clip
  item.copper: Copper wire
  item.pencil: Pencil
  item.needle: Sewing needle
  item.marble: Glass marble
  item.scale: Plastic scale
  pulled: pulled
  notPulled: not pulled
  pull: pull
  jumpTitle: How far away it jumped from
  tooFar: "The magnet is not above the clip. Slide it sideways."
  cutHint: "Tap the magnet to cut it. Then drag the compass to the new ends."
  cutMore: "Every piece has two poles. Check the new ends with the compass."
  cutEnd: "Even small pieces still have an N and an S."
  h.magnet: Bar magnet
  h.piece: "Cut piece {n} in half"
  h.compass: Compass
  r.tested: Things tested
  r.ofTen: "{n} of 10"
  r.cuts: Cuts made
  say.on: "Holding on to the magnet: {list}."
  say.none: "Nothing is holding on to the magnet."
  say.no: "Tested and not pulled: {list}."
  say.held: "The clip has jumped up and hangs below the magnet. Between them: {layer}."
  say.lies: "The clip lies on the table. Between it and the magnet: {layer}."
  say.whole: "The magnet is in one piece. Iron filings crowd at its two ends."
  say.cut: "The magnet is in {n} pieces. Each piece has a north end and a south end. Iron filings crowd at the ends."
---

**What you saw.** The nail, clip and needle jumped to the magnet. The foil, copper wire and brass key are metals too, but they did not move.
[Show me the nail](#show:iron) [Show me the other metals](#show:metals)

**Why it happens.** A magnet pulls iron, and also nickel and cobalt. Steel is mostly iron, so it is pulled too. The pull is strongest at the two ends, called poles.
[Show me the poles](#show:ends)

**No touching needed.** The pull reaches across a gap. It passes through paper, glass and water almost as if they were not there.
[Show me through glass](#show:glass)

**Cut it in two.** Each piece is a whole magnet, with its own north and south pole. You can never get one pole alone.
[Show me the cut](#show:halves)

**Around you.** Fridge doors and many pencil boxes stay shut this way.
[Show me again](#show:iron)
