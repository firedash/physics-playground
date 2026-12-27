---
id: 8-8-moon-phases
version: 1
class: 8
strand: sky-and-earth
level: 2
ncert:
  textbook: "Curiosity, Grade 8"
  chapter: 11
  chapterTitle: "Keeping Time with the Skies"
  activity: ""
title: Moon phases and calendars
bigQuestion: "On a crescent night, where is the rest of the Moon?"
targetIntuition: "Half of the Moon is always lit by the Sun. The phase is how much of that lit half faces Earth as the Moon goes around us."
simplified: "Sizes and distances are not to scale. The Moon moves on a circle at a steady speed, and rise and set times are for an average day of the year in the middle of India. Real times differ by up to an hour or so. Festival dates are worked out from average months and can be a day or two off."
misconceptions:
  earth-shadow: "“The dark part is Earth's shadow.” Switch on Earth's shadow and set a crescent: the shadow points away from the Sun, and the Moon is nowhere near it. Earth's shadow touches the Moon only in a lunar eclipse, at purnima."
  own-light: "“The Moon glows, and some of it switches off.” Drag the Moon all the way round: exactly half of it is bright at every point, always the half facing the Sun."
  goes-away: "“The missing part is not there.” Look at the close-up: the dark part of the disc is still drawn, and on a clear crescent evening students can often see it faintly."
predict:
  question: "Tonight you see a thin crescent Moon. Why can't you see the rest of it?"
  options:
    - { text: "Earth's shadow is covering it", tag: earth-shadow }
    - { text: "That part of the Moon has stopped glowing", tag: own-light }
    - { text: "That part is there, but sunlight is not falling on it", tag: correct }
    - { text: "That part has gone away until purnima", tag: goes-away }
tryThis:
  - "Drag the Moon around Earth. Does the bright half of the Moon ever turn away from the Sun?"
  - "Set a crescent, then switch on Earth's shadow. Which way does the shadow point?"
  - "Find a day when the Moon is up at dawn but not in the evening."
challenges:
  - { id: half-evening, text: "Half and high: put a half-lit Moon in the evening sky", hint: "Two days in a month show a half-lit Moon. Only one of them has the Moon up in the evening. Try the week after amavasya." }
  - id: after-purnima
    text: "One week later: set the Moon to purnima, then predict what it will look like seven days after"
    hint: "Seven days is about a quarter of the month. A quarter of the way round from purnima, how much of the lit half can we see?"
    ask: { question: "Seven days after purnima, the Moon looks:", options: ["Still round and full", "Half-lit, and growing (shukla paksha)", "Half-lit, and shrinking (krishna paksha)", "Dark: it is amavasya"], correct: 2 }
  - id: short-year
    text: "The short year: in the Calendar view, drag the marker to the day when the 12th lunar month ends"
    hint: "Twelve lunar months of 29.5 days take 354 days. Now compare with 365."
    ask: { question: "About how many days is a year of 12 lunar months shorter than a solar year?", answer: 11, tolerance: 1, unit: days }
exitTicket:
  transfer:
    question: "At sunset you see a full Moon. Where is it in the sky?"
    options: ["Low in the west, near the setting Sun", "Rising in the east, opposite the Sun", "High overhead", "It could be anywhere"]
    correct: 1
    why: "We see the whole lit half only when the Moon is on the side of Earth opposite the Sun. When the Sun sets in the west, the full Moon is rising in the east."
discussion:
  - "On amavasya the Moon is still there. Why can't you see it?"
  - "A friend says the crescent is Earth's shadow on the Moon. Where would the Moon have to be for that shadow to reach it?"
  - "Why does Diwali always come in October or November, while Eid moves through all the seasons over the years?"
strings:
  view.moon: Moon phases
  view.calendar: Calendars
  c.day: Days after amavasya
  c.time: Look at the sky
  c.time.evening: Evening
  c.time.midnight: Midnight
  c.time.dawn: Before dawn
  c.month: Let a month pass
  c.shadow: "Earth's shadow"
  c.years: Years later
  c.festival: Festival
  c.festival.eid: Eid-ul-Fitr
  c.festival.diwali: Diwali
  h.moon: Moon on its orbit
  h.mark: Day marker
  sunlight: Sunlight
  earth: Earth
  weSee: "The half that faces us"
  day: "Day {n}"
  lit: "Day {n}, {k}% lit"
  am: "{h} am"
  pm: "{h} pm"
  noon: noon
  midnight: midnight
  terrace: "From your terrace, {time}"
  noMoon: "Amavasya: the Moon rises and sets with the Sun, and its dark half faces us."
  below: "The Moon has not risen or has already set. Today it rises at about {time}."
  shadow.away: "Earth's shadow points away from the Sun and misses the Moon."
  shadow.near: "Purnima: the Moon usually passes above or below the shadow."
  dir.E: East
  dir.S: South
  dir.W: West
  ph.new: Amavasya
  ph.waxCrescent: Growing crescent
  ph.firstHalf: Half Moon
  ph.waxGibbous: More than half
  ph.full: Purnima
  ph.wanGibbous: More than half
  ph.lastHalf: Half Moon
  ph.wanCrescent: Shrinking crescent
  pk.shukla: Shukla paksha
  pk.krishna: Krishna paksha
  solarYear: "Solar year: 365 days, once round the Sun"
  lunarYear: "12 lunar months, purnima in the middle of each"
  markDay: "Day {n}"
  title.eid: "Eid-ul-Fitr: always 12 lunar months apart"
  title.diwali: "Diwali: an extra month is added when needed"
  about: "about {d} {m}"
  extra: extra month
  days: days
  m0: Jan
  m1: Feb
  m2: Mar
  m3: Apr
  m4: May
  m5: Jun
  m6: Jul
  m7: Aug
  m8: Sep
  m9: Oct
  m10: Nov
  m11: Dec
  r.lit: Lit part we see
  r.rise: Moon rises about
  r.set: Moon sets about
  r.lunar: 12 lunar months
  r.month: One lunar month
  say.up: "Day {day} after amavasya, {name}. At {time} the Moon is up, toward the {side}."
  say.down: "Day {day} after amavasya, {name}. At {time} the Moon is below the horizon."
  say.calendar: "The marker is on day {mark}. After {years} years, {name} falls {shift} days away from its first date."
---

**What you saw.** The Sun always lights half of the Moon: the half that faces the Sun. That never changed as the Moon went round Earth. What changed was how much of the bright half was turned toward us.
[Show me a whole month](#show:month)

**Why it happens.** On amavasya the Moon is on the Sun's side of Earth, so its bright half faces away from us. As it moves round, we see a thin crescent, then a half, then the full disc at purnima. This growing fortnight is shukla paksha. Then the lit part shrinks through krishna paksha. One round of phases takes about 29.5 days.
[Show me amavasya](#show:dark) [Show me the half Moon](#show:half-moon) [Show me purnima](#show:full)

**It is not Earth's shadow.** Our shadow points straight away from the Sun. A crescent Moon is on the Sun's side, far from that shadow. The dark part is simply the Moon's own night side.
[Show me the shadow on a crescent night](#show:shadow-away)

**Around you.** After sunset, a young crescent hangs in the west with its bright edge toward the Sun. Before dawn, an old crescent rises in the east.
[Show me the dawn crescent](#show:dawn-crescent)

**Calendars.** Twelve lunar months make 354 days, about 11 days less than a solar year. So Eid comes about 11 days earlier each year. The calendar used for Diwali adds an extra month, adhika maasa, every two or three years to stay in step with the seasons.
[Show me Eid](#show:calendar) [Show me Diwali](#show:extra-month)
