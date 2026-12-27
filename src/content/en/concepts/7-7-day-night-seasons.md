---
id: 7-7-day-night-seasons
version: 1
class: 7
strand: sky-and-earth
level: 1
ncert:
  textbook: "Curiosity, Grade 7"
  chapter: 12
  chapterTitle: "Earth, Moon, and the Sun"
  activity: ""
title: Day, night and seasons
bigQuestion: "Earth is closest to the Sun in early January. Why is January cold in India?"
targetIntuition: "Day and night come from Earth's spin. Seasons come from its tilt, which changes how directly sunlight falls and how long the day lasts. Eclipses need the Sun, Earth and Moon in one line."
simplified: "Sizes and distances are not to scale, and the Moon's height is stretched so you can see it. The day is counted from the middle of the Sun crossing a flat horizon. Clocks here show time by the Sun, so 12 noon is when the Sun is highest. Clouds, wind and the sea also affect how hot a place gets."
misconceptions:
  nearer-is-summer: "“Summer comes when Earth is nearer the Sun.” In January the distance bar is at its shortest, yet Delhi is cold. Switch to Sydney on the same day: same distance, but summer."
  sun-goes-round: "“The Sun goes round the Earth.” Open the Day and night view. The Sun stays still, the pin is carried round, and the bowl of sky below shows the Sun seeming to move."
  sun-cools: "“The Sun gives out less heat in winter.” The beam is the same all year. Only the patch of ground it covers changes."
predict:
  question: "In early January, Earth is at its nearest to the Sun. Why is it cold in Delhi then?"
  options:
    - { text: "Our part of Earth leans away from the Sun, so sunlight comes at a slant and days are short", tag: correct }
    - { text: "It can't be: Earth must be farther from the Sun in winter", tag: nearer-is-summer }
    - { text: "The Sun gives out less heat in winter", tag: sun-cools }
    - { text: "The Sun moves round to the other side of Earth", tag: sun-goes-round }
tryThis:
  - "Go from January to June. Which bar changes a lot, and which hardly moves?"
  - "Stay in January and switch from Delhi to Sydney."
  - "In Day and night, drag the red pin into the light. What does the Sun seem to do?"
challenges:
  - id: no-tilt
    text: "Stand up straight: set the tilt to zero, then go through at least half a year"
    hint: "Slide the tilt to the left end. Then slide the date slowly from January to July, or press “Let a year pass”."
    ask: { question: "With no tilt, what happens to the seasons in Delhi?", options: ["Summer and winter get stronger", "Summer and winter change places", "There are no seasons: every day is 12 hours long, all year"], correct: 2 }
  - id: longest-day
    text: "Longest day: find the month with the longest day in Delhi"
    hint: "Watch the day-length bar while you move the date. Earth's north end should lean toward the Sun."
    ask: { question: "About how long is daylight in Delhi in that month?", options: ["10 hours", "12 hours", "14 hours", "24 hours"], correct: 2 }
  - { id: line-up, text: "Line them up: make a total solar eclipse, then a total lunar eclipse", hint: "Look from above and from the side. The Moon must be in line in both pictures. For a solar eclipse it goes between the Sun and Earth." }
exitTicket:
  transfer:
    question: "It is June. In which place are the days short and cool?"
    options: ["Delhi, north of the equator", "Sydney, south of the equator", "Both, because Earth is far from the Sun", "Neither, June is summer everywhere"]
    correct: 1
    why: "In June the north end of Earth leans toward the Sun and the south end leans away. So Sydney has short days and slanting sunlight: it is winter there."
discussion:
  - "With zero tilt, what happened to summer and winter? What does that prove?"
  - "If the Sun went round Earth once a day, would the sky look different to us? What else could we check?"
  - "There is a new Moon every month. Why don't we get a solar eclipse every month?"
strings:
  view.seasons: Seasons
  view.day: Day and night
  view.eclipse: Eclipses
  c.day: Date
  c.tilt: "Tilt of Earth's axis"
  c.city: Your city
  c.city.delhi: Delhi
  c.city.chennai: Chennai
  c.city.sydney: "Sydney (Australia)"
  city.delhi: Delhi
  city.chennai: Chennai
  city.sydney: Sydney
  closeUp: "Close up, turned to face the Sun"
  c.year: Let a year pass
  c.patch: Sunlight patch
  c.speed: Spin speed
  c.look: Look at Earth
  c.look.side: From the side
  c.look.top: Above the North Pole
  c.angle: Move the Moon round Earth
  c.lift: Move the Moon up or down
  h.pin: "City pin: turn the Earth"
  h.moon: Moon, seen from above
  h.lift: Moon, seen from the side
  date: "{d} {m}"
  m0: January
  m1: February
  m2: March
  m3: April
  m4: May
  m5: June
  m6: July
  m7: August
  m8: September
  m9: October
  m10: November
  m11: December
  am: "{h} am"
  pm: "{h} pm"
  h: hours
  hours: "{h} hours"
  mkm: "{d} million km"
  sunlight: Sunlight
  night: Night
  day: Day
  fromTop: "Seen from above the North Pole"
  fromSide: "Seen from the side"
  sunOver: "The Sun's path over {city}"
  sun.down: "The Sun is below the horizon. It is night."
  sun.east: "The Sun is climbing in the eastern sky."
  sun.west: "The Sun is going down in the western sky."
  sun.high: "The Sun is at its highest."
  turning: "The Sun stays still. Your city is being turned."
  W: W
  E: E
  S: S
  path: "Earth's path round the Sun"
  nearest: Nearest to the Sun
  farthest: Farthest from the Sun
  season.summer: "{city}: summer"
  season.winter: "{city}: winter"
  season.between: "{city}: in between"
  season.none: "{city}: no seasons"
  g.day: Length of the day
  g.strength: Sunlight at midday
  g.distance: Distance to Sun
  r.alt: Height of midday Sun
  patch: Ground one beam covers
  above: Seen from above
  side: Seen from the side
  earth: Earth
  sun: Sun
  over: above
  under: below
  e.solarTotal: Total solar eclipse
  e.solarPartial: Partial solar eclipse
  e.lunarTotal: Total lunar eclipse
  e.lunarPartial: Partial lunar eclipse
  e.solarMiss: No eclipse
  e.lunarMiss: No eclipse
  e.notInLine: Not in line
  w.solarTotal: "The Moon's shadow falls on Earth. People inside it see the Sun fully covered."
  w.solarPartial: "The Moon covers only a part of the Sun."
  w.lunarTotal: "The Moon is inside Earth's shadow and turns a dull red."
  w.lunarPartial: "Only a part of the Moon is in Earth's shadow."
  w.solarMiss: "The Moon passes {side} the Sun. Its shadow misses Earth."
  w.lunarMiss: "The Moon passes {side} Earth's shadow and stays bright."
  w.notInLine: "Bring the Moon between Earth and the Sun, or to the far side of Earth."
  say.day: "It is {time} in {city}."
  say.season: "{date}. {season}. The day is {hours} hours long. The midday Sun is {alt} degrees high. The Sun is {dist} million km away."
  say.eclipse: "{result}."
---

**What you saw.** In January Earth is nearest to the Sun, yet the distance bar hardly changes all year. The other two bars change a lot. Delhi's day is short, and midday sunlight comes at a slant.
[Show me January](#show:january) [Show me June](#show:june)

**Why it happens.** Earth's axis is tilted, and it leans the same way all year. In June our half leans toward the Sun; in December, away. A slanting beam spreads over more ground, so it warms less. Without tilt, there are no seasons.
[Show me Sydney in January](#show:sydney) [Show me no tilt](#show:no-tilt)

**Day and night.** Earth spins once in 24 hours. Your city is carried into sunlight and out again.
[Show me the spin](#show:spin) [Show me sunrise](#show:sunrise)

**Eclipses.** These need the Sun, Earth and Moon in one line. Most months the Moon passes above or below. Never look straight at the Sun, even during an eclipse.
[Show me a solar eclipse](#show:solar) [Show me a lunar eclipse](#show:lunar) [Show me a miss](#show:miss)
