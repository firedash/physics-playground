---
id: 9-5-energy-park
version: 1
class: 9
strand: energy-and-machines
level: 3
ncert:
  textbook: "Exploration"
  chapter: 7
  chapterTitle: "Work, Energy, and Simple Machines"
  activity: ""
title: Energy park
bigQuestion: "A swing never rises higher than the point you let it go from. Why?"
targetIntuition: "Energy is never used up. It moves between potential and kinetic forms, and friction turns some of it into heat."
simplified: "The rider is treated as a single point that stays on the track, like a bead on a wire. Air resistance is left out. Where the track ends low, a spring sends the rider back without losing energy."
phet: { title: "Energy Skate Park", slug: energy-skate-park }
prev: 8-3-force-playground
misconceptions:
  energy-used-up: "“Energy runs out.” Students expect the rider to die down even without friction. Run the U track with friction off and watch the total bar for a full minute."
  mass-sets-speed: "“Heavier means faster at the bottom.” Change the mass while the rider moves: every bar grows but the speed dial does not move."
  speed-is-free-energy: "“Speed picked up in the dip carries it higher.” Release below the middle hill of the W track and let the rider fail to clear it."
predict:
  question: "You let the rider go from the dashed line on the left. The hill on the right is taller than the line. There is no friction. What happens?"
  options:
    - { text: "It goes over the taller hill, because it picked up speed in the dip", tag: speed-is-free-energy }
    - { text: "It rises to the dashed line on the right, then rolls back", tag: correct }
    - { text: "It stops at the bottom of the dip", tag: energy-used-up }
    - { text: "It depends on how heavy the rider is", tag: mass-sets-speed }
tryThis:
  - "Pause at the top, then at the bottom. Which bar is tallest each time?"
  - "Double the mass. Watch the speed at the bottom."
  - "Switch friction on. Watch the total bar, then the heat bar."
challenges:
  - { id: just-over, text: "Just over: clear a 4 m hill with friction off, starting no higher than 4.3 m", hint: "Choose the W track. How high is its middle hill, and how high must you start?" }
  - { id: ten-club, text: "The 10 m/s club: pass the lowest point at 10 m/s", hint: "Set mgh equal to ½mv². The mass cancels, so h = v² ÷ 2g." }
  - id: heavier
    text: "Heavier, faster? Ride from the same height with two masses at least 30 kg apart"
    hint: "Let the rider pass the lowest point, change the mass, press Reset or change it back, and compare the speed at the lowest point."
    ask: { question: "What happened to the speed at the bottom?", options: ["The heavier rider was faster", "The lighter rider was faster", "No change"], correct: 2 }
  - { id: missing-energy, text: "Find the missing energy: switch friction on, wait for the rider to stop, then tap the bar where its energy went", hint: "The total bar has not changed. Which other bar is now as tall?" }
exitTicket:
  transfer:
    question: "A 2 kg coconut falls from a 10 m tree. Just before it lands, its kinetic energy is about:"
    options: ["20 J", "98 J", "196 J", "Cannot tell without its speed"]
    correct: 2
    why: "It starts with mgh = 2 × 9.8 × 10 = 196 J of potential energy. By the time it reaches the ground, all of that has become kinetic energy."
discussion:
  - "Where on the track is the rider fastest? How can you tell from the bars alone?"
  - "A classmate says the rider lost energy when friction was on. What would you show them?"
  - "Why can the first hill of a roller coaster never be lower than the hills that follow?"
strings:
  view.track: Track
  view.swing: Swing
  c.height: Release height
  c.angle: Release angle
  c.length: Rope length
  c.mass: Mass
  c.friction: Friction
  c.gravity: Gravity
  c.gravity.earth: Earth
  c.gravity.moon: Moon
  c.gravity.jupiter: Jupiter
  c.shape: Track shape
  c.shape.u: U
  c.shape.w: W
  c.shape.ramp: Ramp
  c.graph: Energy graph
  c.g10: "Use g = 10 m/s²"
  h.point: "Track point {n}"
  h.heat: Heat bar
  line: Release line
  metres: metres
  speed: Speed
  bar.ep: Potential
  bar.ek: Kinetic
  bar.heat: Heat
  bar.total: Total
  graph.x: "position (m)"
  graph.y: "energy (kJ)"
  r.speed: Speed
  r.height: Height
  r.low: Speed at lowest point
  say.moving: "The rider is {h} m up, moving at {v} m/s. Potential energy {ep} J, kinetic energy {ek} J, heat {heat} J."
  say.rest: "The rider has stopped at {h} m. Potential energy {ep} J, kinetic energy {ek} J, heat {heat} J."
---

**What you saw.** At the top the rider is high and slow, so the potential-energy bar is tall and the kinetic-energy bar is short. On the way down the bars swap. At the bottom the rider is fastest and nearly all its energy is kinetic. The total bar never changed.
[Show me the top](#show:top) [Show me the bottom](#show:bottom)

**Why it happens.** Lifting the rider to the start gave it potential energy, $E_p = mgh$. As it comes down, that energy becomes kinetic energy, $E_k = \tfrac{1}{2}mv^2$. Without friction, $E_p + E_k$ is the same at every point. This is the law of conservation of energy. It is also why the rider cannot climb above its release height: there is no extra energy to pay for extra height.
[Show me the far side](#show:equal-height) [Show me a hill it cannot clear](#show:two-hills)

**With friction.** Rubbing turns some energy into heat. The rider stops a little lower each time, but the total, counting the heat, is still the same. Energy is not used up. It spreads out as warmth.
[Show me where it stops](#show:friction-stop)

**Around you.** A swing, a mango falling from a tree, and water rushing down from a dam to spin a turbine all follow the same rule.
[Show me the swing](#show:swing)
