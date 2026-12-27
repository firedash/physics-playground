---
id: 9-8-sound-lab
version: 1
class: 9
strand: sound
level: 3
ncert:
  textbook: "Exploration"
  chapter: 10
  chapterTitle: "Sound Waves: Characteristics and Applications"
  activity: ""
title: Sound lab
bigQuestion: "Sound reaches you through air. Does the air itself travel from the speaker to your ear?"
targetIntuition: "Sound is a to-and-fro shake handed from particle to particle. Each particle stays near home while the squeeze travels on. Frequency sets pitch, amplitude sets loudness, and the delay of an echo tells the distance."
simplified: "The to-and-fro movement is drawn millions of times too big, or you would see nothing. Time is slowed down. The particles' own random motion is left out, and sound here spreads along a line, so it does not grow weaker with distance."
phet: { title: "Sound Waves", slug: sound-waves }
misconceptions:
  air-travels: "“Sound carries the air along.” Watch the marked particle and its home line. It swings to and fro while the squeezes pass all the way to the ear."
  loud-is-high: "“Louder means higher pitched.” Change only the amplitude. The waves get taller but stay just as far apart, and the pitch bar does not move."
  fastest-in-air: "“Sound travels fastest in air.” Run the race in air, water and steel, and compare the three arrival times."
predict:
  question: "A speaker starts to hum. One air particle halfway to your ear is painted orange. What does it do while the sound goes past?"
  options:
    - { text: "It flies along with the sound and reaches your ear", tag: air-travels }
    - { text: "It moves only if the hum is high-pitched, because only high sounds are strong", tag: loud-is-high }
    - { text: "It stays perfectly still, because sound slips through air faster than through anything else", tag: fastest-in-air }
    - { text: "It shakes to and fro near its place, and the sound moves on without it", tag: correct }
tryThis:
  - "Follow the orange particle. How far does it get while the sound crosses the screen?"
  - "Change only the amplitude, then only the frequency. What changes in the graph each time?"
  - "Send the sound through air, then water, then steel. Compare the arrival times."
challenges:
  - { id: nearest-echo, text: "Find the nearest cliff that still gives a clear echo", hint: "The ear keeps hearing the clap for 0.1 s. In 0.1 s sound goes 34.4 m, there and back." }
  - id: sonar
    text: "Sound the sea bed from the ship, then work out a depth yourself"
    hint: "Choose the ship and wait for the echo. The sound goes down and comes back, so use d = vt ÷ 2 with v = 1500 m/s."
    ask: { question: "Another ship hears its echo after 4 s. How deep is the sea there?", answer: 3000, tolerance: 30, unit: m }
  - { id: match, text: "Match the mystery tone", hint: "Switch the sound on and swap between the two tones. No sound? Count the waves in each trace and make the counts equal." }
exitTicket:
  transfer:
    question: "Astronauts on the Moon stand one metre apart, but must use radios to talk. Why?"
    options: ["The Moon has weak gravity, so sound falls slowly", "It is too cold for sound", "There is no air between them to pass the shake along", "Their voices would echo off the ground"]
    correct: 2
    why: "Sound needs particles to hand the shake along. The Moon has almost no air. Radio waves need no particles, so they cross empty space."
discussion:
  - "Watch the marked particle. How far did it travel while the sound crossed the screen?"
  - "In a classroom the walls are closer than 17 m. Where do the echoes go?"
  - "You see lightning first and hear thunder later. How could you use the delay to tell how far away the storm is?"
strings:
  view.wave: Wave
  view.jar: Bell jar
  view.echo: Echo
  view.tone: Match a tone
  c.freq: Frequency
  c.amp: Amplitude
  c.medium: Sound travels through
  c.medium.air: Air
  c.medium.water: Water
  c.medium.steel: Steel
  c.air: Air left in the jar
  c.place: Where
  c.place.cliff: Clap at a cliff
  c.place.sea: Ship at sea
  c.dist: Distance to the cliff
  c.depth: Depth of the sea
  c.clap: Send the sound again
  c.tune: Your frequency
  c.play: Listen to
  c.play.mystery: Mystery tone
  c.play.mine: Your tone
  c.check: Check my match
  c.next: New mystery tone
  c.sound: "Sound on (quiet)"
  c.blind: "Hide the waves, use only your ears"
  h.cliff: Cliff
  h.bed: Sea bed
  slowed: "slowed down {n} times"
  home: home
  high: high
  low: low
  normal: normal
  pressure: Pressure along the line
  key: "C squeezed   R stretched"
  arrival: Time to reach the ear
  pitch: Pitch
  pitch.lo: low
  pitch.hi: high
  loud: Loudness
  loud.lo: soft
  loud.hi: loud
  loud.none: silent
  heard: What you hear
  pump: Pump
  jar.air: "Air in the jar: {n}%"
  jar.ringing: The bell is ringing
  jar.silent: "The bell still rings, but no sound gets out"
  ringing: still hearing the clap
  echo: echo
  clear: "A clear, separate echo"
  merged: "Too soon: the echo blurs into the clap"
  listening: "Listening…"
  sea.done: "The echo came back after {s} s"
  hidden: Listen only
  span: "Each trace shows one hundredth of a second"
  tone.how: "Swap between the two tones, then change yours until they agree."
  tone.off: "Sound is off. Match the number of waves, or switch the sound on."
  verdict.match: "That is a match!"
  verdict.low: "Not yet. Yours is too low."
  verdict.high: "Not yet. Yours is too high."
  r.speed: Speed of sound
  r.period: Time for one shake
  r.echo: Echo after
  say.start: "{m}: a sound of {f} Hz has left the speaker and is on its way to the ear."
  say.wave: "{m}: a sound of {f} Hz travels at {v} m/s. The marked particle shakes to and fro about its home."
  say.jar: "A bell rings in a jar with {n}% of its air. The sound outside is weaker when there is less air."
  say.vacuum: "The bell rings in an empty jar. No sound reaches the ear."
  say.waiting: "The sound is on its way. The distance is {d} m."
  say.clear: "The cliff is {d} m away. A clear echo came back after {s} s."
  say.merged: "The cliff is {d} m away. The echo came back after {s} s, too soon to hear it apart from the clap."
  say.sea: "The sea is {d} m deep. The echo came back after {s} s."
  say.tone: "Your tone is {f} Hz. Compare it with the mystery tone."
---

**The particle stays, the sound goes.** The cone pushes the particles next to it. They push the next ones, then spring back. Follow the orange particle: it only shakes to and fro about its home. What travels to your ear is the pattern of squeezes (compressions, C) and stretches (rarefactions, R).
[Show me the marked particle](#show:stay)

**Loud is not high.** Amplitude is how strongly the air is squeezed; it sets loudness. Frequency is how many shakes there are each second; it sets pitch. A loud sound can be low, and a soft one can be high.
[Show me loud and low](#show:loud) [Show me soft and high](#show:high)

**What it travels through.** Sound needs particles to pass on the shake. Steel is stiff, so its particles pass it on far faster than air does. With no air at all, there is nothing to pass it on. Speed, frequency and wavelength are linked by $v = f\lambda$.
[Show me steel](#show:steel) [Show me a jar with no air](#show:vacuum)

**Echoes measure distance.** Sound bounces off a cliff and comes back, so it covers the distance twice: $d = vt \div 2$. We hear a separate echo only if it returns at least 0.1 s after the clap. Ships find the depth of the sea in the same way.
[Show me a cliff too near](#show:near) [Show me a clear echo](#show:echo) [Show me the ship](#show:sonar)
