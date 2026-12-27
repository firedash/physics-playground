---
id: 7-4-speed-check
version: 1
class: 7
strand: motion-and-forces
level: 2
ncert:
  textbook: "Curiosity, Grade 7"
  chapter: 8
  chapterTitle: "Measurement of Time and Motion"
  activity: ""
title: Speed check
bigQuestion: "How can you tell whether a bus is moving at a steady speed without looking at its speedometer?"
targetIntuition: "Speed is the distance covered in each unit of time. Steady motion covers equal distances in equal times."
simplified: "The road is straight and level. Vehicles start at full speed at once, and they are not drawn to the scale of the road. The ride to school is shown 10 times faster than real life."
misconceptions:
  ahead-is-faster: "“Whoever is in front is faster.” In the Race tab the cycle starts 40 m ahead but covers only 4 m in each second. The autorickshaw is behind and still faster."
  speed-is-distance: "“It has gone further, so its speed is more.” Distance tells where you are; speed tells how much road you cover in one second. Compare the two pairs of bars in the Race tab."
  vehicle-sets-speed: "“Autos are always faster than cycles.” In the Race tab, set the autorickshaw slower than the cycle. Speed is what the vehicle is doing now, not what kind it is."
predict:
  question: "A cycle and an autorickshaw are both moving along a straight road. Right now the cycle is ahead. Which one is faster?"
  options:
    - { text: "The cycle, because it is ahead", tag: ahead-is-faster }
    - { text: "The cycle, because it has gone a longer distance", tag: speed-is-distance }
    - { text: "We cannot tell until we see how far each one goes in one second", tag: correct }
    - { text: "The autorickshaw, because autos are always faster", tag: vehicle-sets-speed }
tryThis:
  - "Watch the dots behind the bus. It drops one every second. Are the gaps equal?"
  - "Press Speed up. What happens to the gaps, and to the numbers in the yellow row?"
  - "In the Race tab, let the one behind be faster. What happens in the end?"
challenges:
  - { id: school, text: "School is 600 m away. Reach it in exactly 2 minutes", hint: "How many seconds are there in 2 minutes? Share 600 m equally among them." }
  - { id: odd-trail, text: "Look at the four trails. Pick the one that shows non-uniform motion", hint: "Wide gaps are not the clue. Look for gaps that are not equal to each other." }
  - id: convert
    text: "Switch on the speedometer and drive at a steady 36 km/h for a few seconds"
    hint: "Move the speed slider until the speedometer shows 36. Then read the yellow row of the table."
    ask: { question: "How many metres does it cover in each second? That is 36 km/h in m/s.", answer: 10, tolerance: 0, unit: m/s }
exitTicket:
  transfer:
    question: "A bus drops a dot on the road every second. What do the dots look like while the bus is speeding up?"
    options: ["The gaps are all equal", "The gaps get wider and wider", "The gaps get narrower and narrower", "The dots land on top of each other"]
    correct: 1
    why: "A bus that is speeding up covers more road in each second than in the one before. So every gap is wider than the last."
discussion:
  - "You are inside a train at night. How could you find out if it is moving at a steady speed?"
  - "Can someone who is behind in a race be faster at that moment? How would you show it?"
  - "A bus takes one hour for 40 km. Was it moving at 40 km/h all the time?"
strings:
  view.road: Road
  view.race: Race
  view.trails: Four trails
  view.school: To school
  c.who: Vehicle
  c.who.cycle: Cycle
  c.who.auto: Auto
  c.who.bus: Bus
  c.who.train: Train
  c.speed: Set the speed
  c.pedal: Pedal
  c.pedal.slow: Slow down
  c.pedal.steady: Keep steady
  c.pedal.fast: Speed up
  c.lead: "Cycle starts ahead by"
  c.va: Speed of the cycle
  c.vb: Speed of the autorickshaw
  c.pick: "Which trail is non-uniform?"
  c.pick.a: A
  c.pick.b: B
  c.pick.c: C
  c.pick.d: D
  c.pace: Cycling speed
  c.again: Start again
  c.strip: "Distance–time graph"
  c.meter: Speedometer
  h.trail: "Trail {k}"
  dots.key: "One dot every second"
  tab.time: "time (s)"
  tab.total: "distance (m)"
  tab.step: "in this second"
  verdict.wait: "Watch the dots appear"
  verdict.even: "Equal steps: uniform motion"
  verdict.uneven: "Unequal steps: non-uniform motion"
  verdict.still: "Not moving at all"
  g.d: "distance (m)"
  g.t: "time (s)"
  cycle: Cycle
  auto: Auto
  race.where: "Distance: how far along the road?"
  race.step: "Speed: how far in each second?"
  race.ahead: ahead
  race.faster: faster
  race.go: "Compare the gaps between the dots"
  race.odd: "The one behind is the faster one!"
  race.level: "Side by side, but not at the same speed"
  race.over: "Finished. Change something and race again"
  pick.ask: "Which trail is non-uniform? Tap a letter"
  pick.yes: "Yes, C. Its gaps keep changing"
  pick.no: "Its gaps are all equal, so it is uniform"
  school.fast: "10 times faster than real life"
  school.need: "Be there in exactly 2 min"
  school.dots: "One dot every 10 s"
  school.exact: "2 min. Exactly on time!"
  school.late: "It took {m} min {s} s. Too slow"
  school.early: "It took {m} min {s} s. Too fast"
  r.time: Time
  r.dist: Distance
  r.speed: Speed
  f.speed: speed
  f.average: average speed
  f.distance: distance
  f.time: time
  say.start: "The vehicle has just set off. It drops a dot on the road every second."
  say.still: "After {t} s the vehicle is standing still, {d} m from the start."
  say.even: "After {t} s it has gone {d} m. In every second it covers the same distance, {step} m, so the dots are evenly spaced."
  say.uneven: "After {t} s it has gone {d} m. The distance in each second keeps changing. In the last second it was {step} m."
  say.race: "After {t} s the cycle is at {a} m and the autorickshaw at {b} m. The cycle covers {va} m in each second, the autorickshaw {vb} m."
  say.trails: "Four vehicles drop one dot every second. Three trails have equal gaps and one does not."
  say.school: "After {t} s the cyclist has covered {d} m of the 600 m to school."
  say.arrived: "The cyclist reached school, 600 m away, after {t} s."
---

**What you saw.** The bus drops a dot every second. When its speed is steady, all the gaps are equal. This is uniform motion. When it speeds up, each gap is wider than the one before. This is non-uniform motion.
[Show me equal gaps](#show:even) [Show me growing gaps](#show:uneven)

**Why it happens.** Speed is the distance covered in one unit of time. So the gap between two dots *is* the speed. To find it, divide the distance by the time taken.
[Show me the ride to school](#show:school)

**Ahead is not faster.** The cycle had a head start. But the autorickshaw covers more road in every second, so it is faster, even while it is behind.
[Show me the race](#show:race)

**Around you.** Next time you are on a bus, count the seconds between the kilometre stones. Equal times mean a steady speed.
[Show me the bus](#show:even)
