---
id: 8-3-force-playground
version: 1
class: 8
strand: motion-and-forces
level: 2
ncert:
  textbook: "Curiosity, Grade 8"
  chapter: 5
  chapterTitle: "Exploring Forces"
  activity: ""
title: Force playground
bigQuestion: "A football rolling on the ground stops by itself. Is that because nothing is pushing it any more?"
targetIntuition: "A force is a push or pull between two things. Forces change speed, direction or shape. Friction is a force, and when forces balance nothing changes."
simplified: "The crate has a mass of 20 kg, and each floor gives one fixed friction while it slides and a slightly larger limit before it starts. Air is left out. In the tug of war, each team’s pull means how hard its feet push against the ground, passed on through the rope."
phet: { title: "Forces and Motion: Basics", slug: forces-and-motion-basics }
misconceptions:
  force-runs-out: "“The push stays inside a moving thing and slowly runs out.” Slide the crate on ice and let go: no push arrow is left, yet it glides on. Switch the floor to mud and the friction arrow stops it at once."
  stops-without-push: "“Things stop the moment nobody pushes.” Let go of a moving crate on each floor. How soon it stops depends on the friction arrow, not on the missing push."
  no-motion-no-force: "“It is not moving, so no force acts on it.” The scene opens with a crate that is being pushed hard and does not move: the push and friction arrows are equal. Switch on the up and down forces as well."
  weight-slows: "“It stops because it is heavy.” The weight arrow points straight down and is balanced by the ground. Only the friction arrow points backwards."
predict:
  question: "A crate is sliding across smooth ice. You stop pushing it. What happens next?"
  options:
    - { text: "It keeps sliding a long way, because almost nothing is slowing it", tag: correct }
    - { text: "It stops at once, because nothing is pushing it", tag: stops-without-push }
    - { text: "It slides until the push stored inside it runs out", tag: force-runs-out }
    - { text: "It soon stops, because its weight holds it back", tag: weight-slows }
tryThis:
  - "The crate is being pushed but does not move. Look at the two arrows, then push harder."
  - "Get the crate moving, press Let go, and change the floor while it slides."
  - "Open No touching. Bring the magnet slowly towards the pin. When does the pin move?"
challenges:
  - { id: steady, text: "Keep the crate moving at a steady speed for 3 seconds while you push it", hint: "Push hard to start it. Then ease the push until its arrow is exactly as long as the friction arrow." }
  - { id: fifty-newtons, text: "Win the tug of war with a net force of exactly 50 N", hint: "Multiply people by pull for each team. Can you make totals such as 300 N and 250 N?" }
  - id: contact-or-not
    text: "Sort six situations: does the force need touching, or not?"
    hint: "Ask: would it still work with a small gap between the two things?"
    sort:
      prompt: "Which kind of force is it?"
      bins:
        - { id: contact, text: Contact }
        - { id: non-contact, text: Non-contact }
      items:
        - { text: "A foot kicks a football", bin: contact }
        - { text: "The Earth pulls a mango down", bin: non-contact }
        - { text: "A magnet pulls a pin from 2 cm away", bin: non-contact }
        - { text: "Friction slows a bicycle on the road", bin: contact }
        - { text: "A rubbed balloon lifts paper bits off a table", bin: non-contact }
        - { text: "A bullock pulls a cart", bin: contact }
exitTicket:
  transfer:
    question: "A carrom striker slides much further on a powdered board than on a plain one, after the same flick. Why?"
    options: ["The powder pushes the striker along", "The flick stays inside the striker for longer", "The powder makes friction smaller", "The powder makes the striker lighter"]
    correct: 2
    why: "After the flick nothing pushes the striker forward on either board. Friction slows it, and powder makes friction smaller, so it takes longer to stop."
discussion:
  - "On ice the crate kept sliding. What was different from the mud road?"
  - "A book lies still on a table. Which forces act on it, and why does it not move?"
  - "Friction stops the football. When would a football player want more friction?"
strings:
  view.crate: Crate
  view.tug: Tug of war
  view.touch: No touching
  c.push: "Push (left or right)"
  c.surface: Floor
  c.surface.ice: Ice
  c.surface.tile: Tile
  c.surface.mud: Mud road
  c.surface.sand: Sand
  c.letgo: Let go
  c.updown: Up and down forces
  c.nl: People on the left
  c.fl: Pull of each person on the left
  c.nr: People on the right
  c.fr: Pull of each person on the right
  c.what: Pull without touching
  c.what.magnet: Magnet and pin
  c.what.balloon: Balloon and paper
  c.what.mango: Mango
  c.rubbed: Balloon rubbed on hair
  c.again: Drop or start again
  h.magnet: "Magnet. Drag it towards the pin"
  h.gap: "{n} cm from the pin"
  h.balloon: "Balloon. Drag it towards the paper bits"
  h.mango: "Mango. Tap to drop it, or to hang it up again"
  away: "Too fast to keep up! Nobody is pushing now."
  push: Push
  friction: Friction
  weight: Weight
  ground: "Ground’s push"
  speed: Speed
  still: Not moving
  sum: Forces added up
  net: Net force
  balanced: "Balanced: no change"
  faster: Speeding up
  slower: Slowing down
  graph.x: "time →"
  graph.y: speed
  left: Left team
  right: Right team
  win.left: "Left team wins!"
  win.right: "Right team wins!"
  tug.even: "Balanced: nobody moves"
  scale: newtons (N)
  gap: not touching
  gap.axis: "gap (cm)"
  limit: "friction’s limit: the pin slides"
  pull.magnet: "Magnet’s pull"
  pull.balloon: "Balloon’s pull"
  pull.earth: "Earth’s pull"
  pull.stalk: "Stalk’s pull"
  pull.ground: "Ground’s push"
  magnet.far: "The magnet is far away, so its pull on the pin is tiny."
  magnet.near: "The pull grows, but friction still holds the pin."
  magnet.stuck: "The pull beat friction, with nothing touching. Now the pin is stuck to the magnet."
  balloon.plain: "Not rubbed: the balloon does not pull the paper."
  balloon.far: "The balloon is rubbed. Bring it closer to the paper."
  balloon.near: "The paper is being pulled up, but its weight still holds it down."
  balloon.stuck: "The balloon’s pull beat the weight of the paper, across a gap."
  mango.hang: "Hanging still: two forces, balanced. Tap the mango."
  mango.fall: "Falling: only the Earth’s pull acts, and it needs no touching."
  mango.ground: "At rest: the ground now pushes up as hard as the Earth pulls down."
  say.still: "The crate is not moving. Floor: {floor}. Push {push} N, friction {friction} N."
  say.crate: "The crate moves at {v} m/s. Floor: {floor}. Push {push} N, friction {friction} N."
  say.tug: "The left team pulls with {l} N and the right team with {r} N. The net force is {n} N."
---

**What you saw.** On ice the crate kept gliding after you let go. On mud it stopped quickly. In both cases nothing was pushing it. The difference was the friction arrow: tiny on ice, long on mud. The football stops for the same reason. The ground’s friction slows it. No push is stored inside it, so nothing runs out.
[Show me ice](#show:ice) [Show me mud](#show:mud)

**Balanced forces.** A force is a push or a pull between two things. When the forces on a thing cancel, its motion does not change. If it is still, it stays still. If it is moving, it keeps moving at the same speed. So a crate at rest can have several forces on it, all balanced.
[Show me a still crate](#show:still) [Show me a steady crate](#show:steady) [Show me an even tug of war](#show:tug)

**Unbalanced forces.** When one side wins, a net force is left over. It can speed a thing up, slow it down, turn it or change its shape, as when you squeeze dough.
[Show me one team winning](#show:tug-win)

Some forces need contact: a push, a pull on a rope, friction. Others act across a gap: magnetic force, the electric force of a rubbed balloon, and the Earth’s pull, called gravitational force.
[Show me the magnet](#show:magnet) [Show me the mango](#show:mango)

**Around you.** Shoes grip the road by friction. Oil on a bicycle chain makes friction smaller. A fielder’s hand changes the direction of a cricket ball.
[Show me sand](#show:sand)
