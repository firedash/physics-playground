---
id: 9-6-work-and-power
version: 1
class: 9
strand: energy-and-machines
level: 3
ncert:
  textbook: Exploration
  chapter: 7
  chapterTitle: "Work, Energy, and Simple Machines"
  activity: ""
title: Work and power
bigQuestion: "A porter stands still with a heavy trunk on his head for ten minutes. Has he done any work on the trunk?"
targetIntuition: "Work is done only when a force moves something along the direction of the force. Power is how quickly work is done."
simplified: "The porter walks at a steady speed on level ground, and the bucket and the climbers rise at a steady speed. The rope and the well’s pulley are light and have no friction. The tiredness bar is only a picture, not a measurement: muscles use up energy even when they do no work on the load."
misconceptions:
  tired-means-work: "“He is tired, so he did a lot of work.” Run the wall and the porter: the tiredness bar fills while the work bar stays at 0 J."
  moving-means-work: "“The trunk moved 6 m, so carrying it was work.” In the carrying case the force is up and the motion is sideways. The work bar does not move."
  force-is-work: "“A bigger force means more work.” Push with 100 N for 1.5 m, then 25 N for 6 m. Both give 150 J, and the two areas on the graph are equal."
  power-is-force: "“Powerful means strong.” Two climbers of equal mass use the same force and do the same work. Only the time differs, and so does the power."
predict:
  question: "A porter carries a trunk on his head and walks 10 m along a level platform at a steady speed. How much work does he do on the trunk?"
  options:
    - { text: "A lot. The trunk is heavy and he gets tired", tag: tired-means-work }
    - { text: "None, because he pushes the trunk up but it moves sideways", tag: correct }
    - { text: "Weight × 10 m, because the trunk moved 10 m", tag: moving-means-work }
    - { text: "It depends only on how hard he holds it", tag: force-is-work }
tryThis:
  - "Push the crate with 10 N. Does it move? How much work is done?"
  - "In Work or no work, run all three jobs. Compare the work bar with the tiredness bar."
  - "In Stairs, halve the time of one climber. What happens to the work? And to the power?"
challenges:
  - { id: two-hundred, text: "Do exactly 200 J of work on the crate in two different ways", hint: "Work is force × distance. Which pairs of numbers multiply to 200? Let the crate reach the foam block each time." }
  - id: ninety-eight
    text: "Raise a 20 kg child through 5 m of stairs in 10 s. What is the power?"
    hint: "Open Stairs. Set the mass, the height and one of the times, and wait for the climb to end. Work is mgh. Then divide by the time."
    ask: { question: "Power, in watts:", answer: 98, tolerance: 1, unit: W }
  - id: work-or-not
    text: "Work or no work? Sort six jobs"
    hint: "Ask two things. Does it move? Is any part of that motion along the force?"
    sort:
      prompt: "Is work done on the thing being pushed, pulled or held?"
      bins:
        - { id: work, text: Work done }
        - { id: none, text: No work }
      items:
        - { text: "A girl lifts her school bag onto a table", bin: work }
        - { text: "A boy pushes a parked truck that does not move", bin: none }
        - { text: "A waiter carries a tray across a level floor at a steady speed", bin: none }
        - { text: "A bullock pulls a cart along the road", bin: work }
        - { text: "A weightlifter holds a bar still above their head", bin: none }
        - { text: "A crane raises a steel beam", bin: work }
exitTicket:
  transfer:
    question: "Two pumps each raise 1000 kg of water by 5 m. Pump A takes 50 s and pump B takes 100 s. Which statement is right?"
    options: ["A does more work than B", "Both do the same work, and A has twice the power", "Both have the same power", "B does more work because it runs longer"]
    correct: 1
    why: "Each pump does mgh = 1000 × 9.8 × 5 = 49 000 J of work. A takes half the time, so its power is 980 W and B’s is 490 W."
discussion:
  - "Two students of equal weight climb the same stairs. One runs. Who did more work? Who had more power?"
  - "The porter lifts the trunk from the ground onto his head, then walks. In which part does he do work on the trunk?"
  - "A motor and a child can both raise the same bucket. What does the higher power of the motor buy you?"
strings:
  view.crate: Push a crate
  view.jobs: Work or no work
  view.stairs: Stairs
  c.force: Push
  c.distance: Distance
  c.job: Job
  c.job.wall: Push a wall
  c.job.carry: Carry a trunk
  c.job.lift: Lift a bucket
  c.push: Push on the wall
  c.load: Load
  c.far: Distance moved
  c.mass: Mass of each climber
  c.height: Height of the stairs
  c.ta: Time for Asha
  c.tb: Time for Kabir
  c.again: Do it again
  force: Force
  work: Work
  work.load: Work done on the load
  power: Power
  moved: Moved
  up: Up
  area: "area = work"
  stuck: "Friction holds the crate. It has not moved, so no work is done on it."
  did: "{f} N × {d} m = {w} J"
  graph.x: "distance (m)"
  graph.y: "push (N)"
  tired: "How tired it feels"
  tired.1: a little
  tired.2: tired
  tired.3: very tired
  why.wall: "The wall does not move. Force × 0 m = 0 J."
  why.stand: "Standing still: the load does not move. Force × 0 m = 0 J."
  why.carry: "The force is up, the motion is sideways. None of the motion is along the force: 0 J."
  why.lift: "The bucket moves up, along the force. Work is done."
  a: Asha
  b: Kabir
  r.a: "Asha’s power"
  r.b: "Kabir’s power"
  say.crate: "A push of {f} N has moved the crate {d} m. Work done: {w} J."
  say.stuck: "A push of {f} N cannot move the crate. Work done: 0 J."
  say.job: "Force {f} N, moved {d} m, work done on the load {w} J."
  say.stairs: "Both climbers do {w} J of work. Asha takes {ta} s, a power of {pa} W. Kabir takes {tb} s, a power of {pb} W."
---

**What you saw.** The crate’s work meter filled only while the crate moved. A strong push over a short distance and a gentle push over a long one can do the same work. On the graph they are two rectangles of equal area.
[Show me the strong push](#show:strong) [Show me the gentle push](#show:gentle)

**What counts as work.** Work is force times the distance moved along the force: $W = F \times s$. It is measured in joules (J). If nothing moves, no work is done, however tired you feel. If the motion is at right angles to the force, no work is done by that force either. The porter pushes the trunk up. Standing still, or walking on level ground, he does no work on it.
[Show me the porter standing](#show:stand) [Show me the porter walking](#show:carry) [Show me the wall](#show:wall)

**When work is done.** Lifting is different. The bucket rises along the pull, so the work is $W = mgh$, and the bucket gains that much potential energy.
[Show me the bucket](#show:lift)

**Power.** Power is how quickly work is done: $P = \dfrac{W}{t}$, in watts (W). One watt is one joule every second. Two climbers of equal mass do the same work on the same stairs. The faster one has more power, not more work.
[Show me the stairs](#show:stairs)
