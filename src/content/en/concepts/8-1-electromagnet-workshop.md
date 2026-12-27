---
id: 8-1-electromagnet-workshop
version: 1
class: 8
strand: electricity-and-magnetism
level: 2
ncert:
  textbook: "Curiosity, Grade 8"
  chapter: 4
  chapterTitle: "Electricity: Magnetic and Heating Effects"
  activity: ""
title: Electromagnet workshop
bigQuestion: "How does a scrapyard crane pick up iron and then drop it at the flick of a switch?"
targetIntuition: "A current makes a magnet. More turns and more current make it stronger, switching off ends it, and reversing the current swaps its poles."
simplified: "Each cell adds the same current, and the number of clips lifted grows in step with turns × current. A real nail stops getting stronger after a while, and may hold a clip or two after you switch off."
phet: { title: "Magnets and Electromagnets", slug: magnets-and-electromagnets }
misconceptions:
  nail-stays-magnet: "“The nail becomes a permanent magnet.” Lift some clips, then open the switch: they all fall."
  cell-is-magnet: "“The magnetism comes from the cell.” With four cells connected and the switch open, nothing is lifted. It is the current that counts."
  current-always-same-pole: "“The head of the nail is always north.” Hold the compass near the head and reverse the cells: the needle turns round."
predict:
  question: "A coil on an iron nail is holding up paper clips. You open the switch. What happens to the clips?"
  options:
    - { text: "They stay, because the nail has now become a magnet", tag: nail-stays-magnet }
    - { text: "They stay as long as the cells are still connected to the coil", tag: cell-is-magnet }
    - { text: "They are pushed away by the opposite pole", tag: current-always-same-pole }
    - { text: "They fall", tag: correct }
tryThis:
  - "In the Wire view, open and close the switch. Then reverse the cells."
  - "In the Nail view, change the turns, then the cells. Which changes lift more clips?"
  - "Pull the nail out of the coil while the current flows."
challenges:
  - { id: twelve-clips, text: "Lift exactly 12 clips", hint: "Double the turns and the number of clips doubles. The same goes for the cells." }
  - { id: three-loads, text: "Move all three loads of scrap to the truck with the crane", hint: "Lower the magnet on to a load with the current on. Dots show how many cells a load needs. Switch off over the truck." }
  - { id: south-head, text: "Make the head of the nail a south pole and prove it with the compass", hint: "Unlike poles attract. The red end of the needle is its north end, so it points at a south pole." }
exitTicket:
  transfer:
    question: "An electric bell uses an electromagnet to pull its hammer again and again. Why not a permanent magnet?"
    options: ["It would be too heavy", "It would never let the hammer go", "It would use more electricity", "It would pull only copper"]
    correct: 1
    why: "The hammer must be pulled and let go many times a second. An electromagnet can be switched on and off. A permanent magnet cannot."
discussion:
  - "What happened to the clips when you opened the switch? Why is that useful?"
  - "Name two ways to make the electromagnet twice as strong. How could you check?"
  - "Why is the crane’s core made of soft iron and not of a permanent magnet?"
strings:
  view.wire: Wire
  view.nail: Nail
  view.crane: Crane
  c.on: Switch closed
  c.turns: Turns of wire
  c.cells: Cells
  c.reverse: Reverse the cells
  c.nail: Iron nail inside
  h.switch: Switch
  h.compass: Compass
  h.crane: Crane magnet
  closed: closed
  open: open
  current: current
  above: the wire passes above the compass
  head: head
  lifted: clips lifted
  "on": "ON"
  "off": "OFF"
  tooWeak: "Too heavy for this current. Add a cell."
  inTruck: "In the truck: {n} of 3"
  dots: "Dots: cells needed"
  r.current: Current
  r.swing: Needle has turned
  r.product: "Turns × current"
  r.loads: Loads in the truck
  say.wireOff: "No current. The needle rests, pointing north."
  say.east: "Current flows south above the compass. The needle has turned {deg} degrees, its north end towards the east."
  say.west: "Current flows north above the compass. The needle has turned {deg} degrees, its north end towards the west."
  say.nailOff: "No current. The nail is not a magnet and holds {n} clips."
  say.nailOut: "Current flows but the nail is out of the coil. The bare coil is a weak magnet and holds {n} clips."
  say.headN: "Current flows. The nail’s head is a north pole and it holds {n} clips."
  say.headS: "Current flows the other way. The nail’s head is a south pole and it holds {n} clips."
  say.craneOn: "The crane magnet is on and carries nothing. Loads in the truck: {n}."
  say.craneOff: "The crane magnet is off. Loads in the truck: {n}."
  say.carry: "The crane magnet is carrying a load. Loads in the truck: {n}."
---

**What you saw.** A wire with current in it turned the compass needle, just as a magnet does. Reverse the cells and the needle turned the other way.
[Show me the needle](#show:wire-on) [Show me with the cells reversed](#show:wire-back)

**Why it happens.** A current makes a magnetic field around its wire. Wind the wire into a coil and the fields of all the turns add up. Put iron inside, and the iron becomes a magnet too, which makes the pull many times stronger. This is an electromagnet.
[Show me the nail at work](#show:lift)

**Make it stronger.** More turns or more current lift more clips. Reversing the current swaps the north and south poles.
[Show me the strongest](#show:strong) [Show me a south pole at the head](#show:poles)

**Switch it off.** The magnetism comes from the current, not from the cell or the nail. Stop the current and it is gone, so the clips fall.
[Show me switching off](#show:off)

**Around you.** That is how a scrapyard crane picks up iron and lets it go. Electric bells, loudspeakers and motors use electromagnets too.
[Show me the crane](#show:crane)
