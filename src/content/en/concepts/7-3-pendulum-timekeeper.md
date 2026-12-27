---
id: 7-3-pendulum-timekeeper
version: 1
class: 7
strand: motion-and-forces
level: 2
ncert:
  textbook: "Curiosity, Grade 7"
  chapter: 8
  chapterTitle: "Measurement of Time and Motion"
  activity: ""
title: Pendulum timekeeper
bigQuestion: "What decides how long a swing takes to go to and fro?"
targetIntuition: "The time for one swing depends on the length of the string. The weight of the bob and the size of a small swing do not matter. That is why a pendulum can keep time."
simplified: "Air and the string’s own weight are left out, so the pendulum never slows down. A 20° swing really takes a tiny bit longer than a 5° swing, by less than 1 part in 100."
phet: { title: "Pendulum Lab", slug: pendulum-lab }
misconceptions:
  heavier-is-slower: "“A heavy bob is hard to move, so it swings slowly.” In the race, give A and B strings of the same length and different bobs. They stay side by side, swing after swing."
  bigger-takes-longer: "“A bigger swing has further to go, so it takes longer.” Race a 5° swing against a 20° swing. The wide one also moves faster, so both return almost together."
  anything-changes-it: "“Change anything and the time changes.” Time 10 swings with only one thing changed each time, and compare the bars in the list."
predict:
  question: "Meena wants her pendulum to take longer for each to-and-fro swing. What should she change?"
  options:
    - { text: "Use a heavier bob", tag: heavier-is-slower }
    - { text: "Pull it further to the side before letting go", tag: bigger-takes-longer }
    - { text: "Any of these will do it", tag: anything-changes-it }
    - { text: "Use a longer string", tag: correct }
tryThis:
  - "Tap the stopwatch. It stops by itself after 10 swings. Now change only the bob and time it again."
  - "Change the bob while the pendulum is swinging. Does anything else change?"
  - "Open the Race. Give A and B the same string length, but different release angles."
challenges:
  - id: time-ten
    text: "Set the string to 60 cm and time 10 swings. How long does one swing take?"
    hint: "Set the length, tap the stopwatch and wait. It stops after 10 swings. Divide the time by 10."
    ask: { question: "Time for one swing (the time period), in seconds:", answer: 1.55, tolerance: 0.05, unit: s }
  - { id: in-step, text: "In the Race, make two pendulums with different bobs keep step for 5 swings", hint: "A and B must take the same time for each swing. Which one thing has to be equal?" }
  - { id: two-seconds, text: "Build a pendulum that takes 2 seconds for one swing, and let it swing 3 times", hint: "60 cm is too quick. Try longer strings, and time 10 swings. You are looking for 20 seconds." }
exitTicket:
  transfer:
    question: "A small child and a grown-up sit on two playground swings with ropes of the same length. Both swing gently. Who takes longer to go to and fro?"
    options: ["The child", "The grown-up", "Both take about the same time", "Whoever was pushed harder"]
    correct: 2
    why: "The ropes are equally long, so each swing takes about the same time. A person’s weight does not change it, and neither does a slightly harder push."
discussion:
  - "You changed three things. Which one changed the time period?"
  - "Why is it better to time 10 swings and divide by 10 than to time just one?"
  - "A pendulum clock is running slow. Should its pendulum be made longer or shorter?"
strings:
  view.one: One pendulum
  view.race: Race
  c.length: String length
  c.bob: Bob
  c.bob.light: light
  c.bob.heavy: heavy
  c.angle: Release angle
  c.length2: String length of B
  c.bob2: Bob of B
  c.bob2.light: light
  c.bob2.heavy: heavy
  c.angle2: Release angle of B
  c.release: Let go again
  h.a: "Starting place of the bob. Drag to change the string and the angle"
  h.b: "Starting place of bob B. Drag to change the string and the angle"
  h.watch: "Stopwatch. Tap to start or stop"
  log.title: "Time for 10 swings"
  log.empty: "Tap the stopwatch. Your timings will line up here so you can compare them."
  log.row: "{cm} cm · {bob} · {deg}°"
  watch.off: Tap to start
  watch.on: "Counting…"
  watch.done: "10 swings done"
  count: "{n} of 10 swings"
  swings: Swings done
  graph.y: "side to side"
  graph.x: "time →"
  r.period: Time for one swing
  r.periodA: One swing of A
  r.periodB: One swing of B
  say.one: "A {bob} bob on a {cm} cm string, let go at {deg}°. It has made {n} full swings."
  say.timing: "Timing a {bob} bob on a {cm} cm string, let go at {deg}°. The stopwatch shows {time} seconds."
  say.done: "10 swings of a {bob} bob on a {cm} cm string, let go at {deg}°, took {time} seconds."
  say.race: "A has a {ba} bob on {la} cm of string and has made {na} swings. B has a {bb} bob on {lb} cm and has made {nb} swings."
---

**What you saw.** A longer string made each swing slower. A heavier bob changed nothing, and neither did a wider release.
[Show me short against long](#show:length) [Show me light against heavy](#show:bob)

**Why it happens.** A heavy bob is pulled down more strongly, but it is also harder to get moving. The two balance out. A bob released from a wider angle has further to go, but it also moves faster. So a small swing and a wider one return almost together.
[Show me small against wide](#show:angle)

**Around you.** One full to-and-fro swing is called an oscillation, and the time it takes is the time period. A pendulum’s time period stays the same as its swings slowly shrink, so clocks were built around it. A string about 1 metre long gives a time period of 2 seconds.
[Show me the 2-second pendulum](#show:seconds)
