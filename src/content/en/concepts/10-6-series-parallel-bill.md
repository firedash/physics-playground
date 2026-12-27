---
id: 10-6-series-parallel-bill
version: 1
class: 10
strand: electricity-and-magnetism
level: 3
ncert:
  textbook: "Science, Class X"
  chapter: 11
  chapterTitle: "Electricity"
  activity: ""
title: Series, parallel and the electricity bill
bigQuestion: "At home, one bulb fuses and the rest stay on. In an old string of festival lights, one fuses and all go dark. Why?"
targetIntuition: "In series the same current passes through everything and the voltages add. In parallel each branch gets the full voltage and the currents add. Power, P = VI, is what the meter charges for over time."
simplified: "The mains is treated as a steady 220 V and the battery as a steady 6 V. A real bulb’s resistance falls when its filament is cooler; here it stays fixed, so the dim bulbs are only roughly right. Every unit costs ₹7 with no slabs, fixed charges or taxes, and the AC and geyser draw full power for all their hours."
phet: { title: "Circuit Construction Kit: DC", slug: circuit-construction-kit-dc }
misconceptions:
  share-current: "“Bulbs in parallel share out a fixed current, so each is dimmer, and the others brighten when one fuses.” Fuse one bulb in parallel: the others do not change, and the total current falls."
  first-brightest: "“The first bulb in a chain gets the current first and is brightest.” Three equal bulbs in series are equally bright, and every ammeter in the loop reads the same."
  one-out-all-out: "“If one bulb fails, the whole circuit fails.” That is true in series only. Switch between Series and Parallel with one bulb fused."
  more-watts-brighter: "“A higher-watt bulb is always brighter.” Put 60 W and 100 W bulbs in series: the 60 W bulb has more resistance and glows brighter."
predict:
  question: "Three equal bulbs are joined in parallel to the mains. The middle one fuses. What do the other two do?"
  options:
    - { text: "They glow brighter, because they now share its current", tag: share-current }
    - { text: "Only the bulb before the fused one stays on", tag: first-brightest }
    - { text: "They stay exactly as bright as before", tag: correct }
    - { text: "They both go dark", tag: one-out-all-out }
tryThis:
  - "Start in series. Tap one bulb to fuse it. Tap it again to put in a new one."
  - "Now change Series to Parallel. What happens to the brightness, and to the total current?"
  - "In Resistors, compare the heat from a 4 Ω and a 12 Ω resistor, first in series, then in parallel."
challenges:
  - { id: two-stay, text: "Wire three bulbs so that when one fuses, the other two stay on", hint: "Each bulb needs its own complete path to the mains. Choose the wiring, then tap a bulb to fuse it." }
  - { id: two-ohm, text: "Build 2 Ω from a 3 Ω and a 6 Ω resistor", hint: "2 Ω is less than either of them. Which way of joining resistors brings the total down?" }
  - id: sixty-hundred
    text: "Join a 60 W and a 100 W bulb in series on 220 V. Guess which glows brighter, then look"
    hint: "In Bulbs, choose two bulbs in series and set one to 60 W and the other to 100 W."
    ask: { question: "Which bulb glows brighter in series, and why?", options: ["The 100 W bulb, because it has more watts", "The 60 W bulb, because it has more resistance", "Both the same, because the current is the same", "Whichever comes first in the loop"], correct: 1 }
  - { id: cut-bill, text: "Cut the monthly bill by 20% or more, with the AC still on for at least 4 hours a day", hint: "Look for the longest bars. Watts and hours both matter. Try the LED bulbs too." }
exitTicket:
  transfer:
    question: "Two equal bulbs on a battery are joined in parallel. You add a third equal bulb, also in parallel. What happens to the current drawn from the battery?"
    options: ["It stays the same and is shared by three bulbs", "It becomes one and a half times as large", "It falls, because there is more to push through", "It falls to zero"]
    correct: 1
    why: "Each branch still gets the full voltage and draws its own current. Three equal branches draw 3 ÷ 2 = 1.5 times the current of two."
discussion:
  - "Why are the lights in a house wired in parallel?"
  - "A 5 W night lamp left on all day and a 1000 W iron used for ten minutes: which uses more units?"
  - "Many LED festival strings stay lit when one light fails. How might they be wired?"
strings:
  view.bulbs: Bulbs
  view.resistors: Resistors
  view.bill: Electricity bill
  title.bulbs: Tap a bulb to fuse it or replace it
  title.resistors: Tap a resistor to take it out or put it back
  c.join: Wiring
  c.join.series: Series
  c.join.parallel: Parallel
  c.join.mixed: "1, then 2 beside 3"
  c.n: How many
  c.n.2: "2"
  c.n.3: "3"
  c.w1: Bulb 1
  c.w1.40: 40 W
  c.w1.60: 60 W
  c.w1.100: 100 W
  c.w2: Bulb 2
  c.w2.40: 40 W
  c.w2.60: 60 W
  c.w2.100: 100 W
  c.w3: Bulb 3
  c.w3.40: 40 W
  c.w3.60: 60 W
  c.w3.100: 100 W
  c.r1: Resistor 1
  c.r2: Resistor 2
  c.r3: Resistor 3
  c.acH: AC, hours a day
  c.geyserH: Geyser, hours a day
  c.fanH: Fans, hours a day
  c.lampH: Lights, hours a day
  c.lamp: Kind of bulb
  c.lamp.filament: Filament, 60 W
  c.lamp.led: LED, 9 W
  h.bulbs: "Bulb {n}"
  h.resistors: "Resistor {n}"
  out.bulbs: fused
  out.resistors: "out"
  same: "One path, so the same current everywhere"
  total: total
  chart.V: "Voltage (V)"
  chart.I: "Current (A)"
  chart.P: "Power (W)"
  chart.H: "Heat so far (J)"
  r.total: Total current
  r.req: Total resistance
  r.power: Total power
  r.time: Time since last change
  r.bill: Bill for the month
  r.units: Units used
  r.amps: Current with everything on
  meter: units this month
  bill: Bill for 30 days
  unit: a unit
  old: old bill
  less: "{n}% less"
  more: "{n}% more"
  app.ac: Air conditioner
  app.geyser: Geyser
  app.fan: Ceiling fans
  app.filament: Filament bulbs
  app.led: LED bulbs
  app.fridge: Fridge (average)
  say.series: "Joined in series. The current is {I} amperes everywhere."
  say.parallel: "Joined in parallel. The total current is {I} amperes."
  say.mixed: "Number 1 is in series with the pair 2 and 3, which are in parallel. The total current is {I} amperes."
  say.part: "Number {n}: {V} volts, {I} amperes, {P} watts."
  say.out: "Number {n} is out."
  say.bill: "The home uses {units} units in a month and the bill is {bill} rupees."
  say.less: "That is {n} percent less than before."
  say.more: "That is {n} percent more than before."
---

**In series** there is one path, so the same current passes through everything. The voltages across the parts add up to the supply, and the resistances add: $R = R_1 + R_2 + R_3$. Break the path anywhere and everything stops. That is the old string of festival lights.
[Show me series](#show:series-three) [Show me one fused](#show:series-fused)

**In parallel** each bulb has its own path and gets the full 220 V. The branch currents add up, so the total resistance is less than the smallest one: $\dfrac{1}{R} = \dfrac{1}{R_1} + \dfrac{1}{R_2} + \dfrac{1}{R_3}$. When one bulb fuses, the others do not notice.
[Show me parallel](#show:parallel-three) [Show me one fused](#show:parallel-fused)

**Power decides brightness.** $P = VI = I^2R = V^2/R$. A 100 W bulb has less resistance than a 60 W bulb. On the full 220 V it glows brighter. What happens in series is one of your challenges. Heat follows the same rule: $H = I^2Rt$.
[Show me 60 W and 100 W](#show:sixty-hundred) [Show me the heat](#show:heat)

**Around you.** The meter at home adds up power × time. One unit is 1 kWh: 1000 W for one hour. A strong appliance used for a short time can cost less than a small one left on all day.
[Show me the bill](#show:bill) [Show me LED bulbs](#show:led)
