---
id: 6-7-night-sky
version: 1
class: 6
strand: sky-and-earth
level: 1
ncert:
  textbook: "Curiosity, Grade 6"
  chapter: 12
  chapterTitle: "Beyond Earth"
  activity: ""
title: Night sky and solar system
bigQuestion: "How big is the solar system, really?"
targetIntuition: "The solar system is almost entirely empty space. Stars keep their patterns as they rise and set, and one star hardly moves at all."
simplified: "Planets move on circles here; the real paths are slightly oval. In the first picture, sizes and distances are not to scale. The sky is drawn for Delhi in the middle of April, with only the brighter stars, and without the Moon and planets. Clocks show time by the Sun."
misconceptions:
  planets-close: "“Planets sit close together, as in the book.” Switch on true scale and walk: after Mars the student crosses 28 metres of nothing to reach Jupiter."
  stars-gone-by-day: "“Stars are not there in the daytime.” In the sky view, go to noon and switch off the daylight: the stars were there all along, hidden by the bright sky."
  stars-fixed: "“Stars stay in one place all night.” Let the night pass: the patterns stay the same, but the whole sky turns around Dhruva Tara."
  sun-size: "“Planets are nearly as big as the Sun.” With the Sun as a cricket ball, even Jupiter is only about 7 mm wide, the size of a pea."
predict:
  question: "Make the Sun as small as a cricket ball. How far away should you put Earth?"
  options:
    - { text: "About 10 cm, like in the textbook picture", tag: planets-close }
    - { text: "About 1 metre, and Earth is as big as a marble", tag: sun-size }
    - { text: "About 8 metres, and Earth is as small as a grain of sugar", tag: correct }
tryThis:
  - "Watch the planets go round. Which one finishes most rounds?"
  - "Switch on true scale and walk past Mars. How long before you meet another planet?"
  - "In the sky view, let the night pass. Which star stays where it is?"
challenges:
  - id: planet-order
    text: "Who is quickest? Put the planets in order of the time they take to go round the Sun"
    hint: "Planets near the Sun have a short path and also move faster. Look at the rounds counter."
    order: { prompt: "Tap the planets, shortest time first.", items: [Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune] }
  - { id: far-planet, text: "The long walk: at true scale, walk all the way to Neptune", hint: "Switch on true scale, then use the walk slider or “Walk to the next planet”. Neptune is more than 200 metres away." }
  - { id: pole-star, text: "Find Dhruva Tara: face north, switch on the pointer stars and tap the star they lead to", hint: "The two end stars of Saptarishi are the pointers. Go on along their line for about five times the gap between them." }
  - id: noon-stars
    text: "Stars at noon: go to 12 noon and find out where the stars are"
    hint: "Move the time slider to noon. You see only blue. Now switch off the daylight."
    ask: { question: "Where are the stars at noon?", options: ["They have gone to the other side of Earth", "They are in the sky, but the bright daylight hides them", "They stop shining in the day"], correct: 1 }
exitTicket:
  transfer:
    question: "During a total solar eclipse the sky goes dark in the middle of the day. What might you see?"
    options: ["Only a black sky", "Some bright stars", "The stars falling", "The planets moving faster"]
    correct: 1
    why: "The stars are always there. When the Moon covers the Sun, the daylight fades and the brightest stars and planets show up."
discussion:
  - "The picture in the book and the true-scale view look very different. Why do books draw it the first way?"
  - "How could people find north at night before there were maps on phones?"
  - "If Earth is a tiny grain 8 metres from a cricket ball, what is in between?"
strings:
  view.planets: Solar system
  view.sky: Night sky
  c.scale: True scale
  c.speed: Speed
  c.walk: Walk away from the Sun
  c.next: Walk to the next planet
  c.hours: Time after 6 pm
  c.facing: Face
  c.facing.north: North
  c.facing.east: East
  c.facing.south: South
  c.facing.west: West
  c.dark: Switch off the daylight
  c.night: Let the night pass
  c.lines: Star patterns
  c.pointers: Pointer stars
  c.trails: Star trails
  h.star: "A bright star, {n} degrees high"
  mercury: Mercury
  venus: Venus
  earth: Earth
  mars: Mars
  jupiter: Jupiter
  saturn: Saturn
  uranus: Uranus
  neptune: Neptune
  sun: "Sun (cricket ball)"
  book: "As drawn in books"
  true: "True distances"
  inner: "Mercury, Venus, Earth and Mars are all in here"
  rounds: "Rounds finished in {n} Earth years"
  days: "{n} days"
  year: 1 year
  years: "{n} years"
  walked: "{n} m from the Sun"
  empty: Empty space
  lens: "{name}: {mm} mm wide"
  am: "{h} am"
  pm: "{h} pm"
  noon: 12 noon
  midnight: 12 midnight
  off: Daylight switched off
  tap: "Tap a bright star to see its name."
  follow: "Follow the pointers from Saptarishi for five gaps. Tap the star you reach."
  glare: "The sky is too bright to see any stars. Are they still there?"
  fig.saptarishi: "Saptarishi (Big Dipper)"
  fig.littleBear: Little Bear
  fig.cassiopeia: Cassiopeia
  fig.orion: "Orion (Mriga)"
  fig.leo: "Leo (Simha)"
  fig.scorpius: "Scorpius (Vrishchika)"
  fig.twins: "Gemini (Mithuna)"
  fig.bull: "Taurus (Vrishabha)"
  fig.charioteer: Auriga
  fig.bigDog: Canis Major
  fig.virgo: "Virgo (Kanya)"
  fig.bootes: Bootes
  fig.crow: "Corvus (Hasta)"
  fig.lyre: Lyra
  fig.eagle: Aquila
  fig.swan: Cygnus
  fig.archer: "Sagittarius (Dhanu)"
  fig.pegasus: Pegasus and Andromeda
  star.polaris: "Dhruva Tara, the Pole Star. It stays above the north all night."
  star.dubhe: "Dubhe, one of the two pointer stars of Saptarishi."
  star.mizar: "Vasishtha (Mizar), in the tail of Saptarishi. Faint Arundhati is beside it."
  star.kochab: "Kochab, in the Little Bear. It circles Dhruva Tara."
  star.sirius: "Lubdhaka (Sirius), the brightest star in the night sky."
  star.arcturus: "Swati (Arcturus)."
  star.capella: "Brahmahridaya (Capella)."
  star.vega: "Abhijit (Vega)."
  star.rigel: "Rigel, a foot of Orion."
  star.betelgeuse: "Ardra (Betelgeuse), a red star in Orion."
  star.spica: "Chitra (Spica)."
  star.antares: "Jyeshtha (Antares), the red heart of Scorpius."
  star.regulus: "Magha (Regulus), in Leo."
  star.aldebaran: "Rohini (Aldebaran), in Taurus."
  star.pollux: "Pollux, in Gemini, beside Castor."
  star.procyon: "Procyon, in the Little Dog."
  star.altair: "Shravana (Altair)."
  star.deneb: "Deneb, in the tail of Cygnus."
  star.krittika: "Krittika (the Pleiades), a small cluster of stars."
  star.shaula: "Mula (Shaula), the sting of Scorpius."
  star.fomalhaut: "Fomalhaut, low in the south."
  star.canopus: "Agastya (Canopus), the second brightest star in the night sky."
  star.schedar: "Schedar, in Cassiopeia."
  star.alphard: "Alphard, alone in a dark part of the sky."
  r.pole: Height of Dhruva Tara
  r.years: Earth years gone by
  say.book: "Eight planets going round the Sun, not to scale. {n} Earth years have passed."
  say.walk: "You are {n} metres from the cricket ball. Here: {what}."
  say.sky: "It is {time}. You are facing {dir}."
---

**What you saw.** Books squeeze the planets together so that they fit on the page. At true scale, with the Sun as a cricket ball, Earth is a grain under 1 mm wide, about 8 metres away. Neptune is about 230 metres away. Almost everything in between is empty.
[Show me the book picture](#show:book) [Show me true scale](#show:true) [Show me the gap](#show:gap)

**The turning sky.** Stars rise in the east and set in the west because Earth spins. Their patterns do not change. Dhruva Tara lies almost straight above Earth's North Pole, so it hardly moves. The two end stars of Saptarishi point to it.
[Show me stars rising](#show:rising) [Show me the turning sky](#show:turning) [Show me the pointers](#show:pole)

**Around you.** Stars shine all day too. The bright sky hides them, as sunlight hides a small torch. Travellers have long used Dhruva Tara to find north.
[Show me the stars at noon](#show:noon)
