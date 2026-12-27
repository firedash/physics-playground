---
id: 7-6-mirror-maze
version: 1
class: 7
strand: light
level: 1
ncert:
  textbook: "Curiosity, Grade 7"
  chapter: 11
  chapterTitle: "Light: Shadows and Reflections"
  activity: ""
title: Mirror maze
bigQuestion: "When you look in a mirror, where exactly is your image?"
targetIntuition: "Light leaves a mirror at the same angle at which it arrives. The image appears as far behind the mirror as the object is in front."
simplified: "The mirrors are perfectly flat and lose no light. In the maze and the periscope, both sides of each mirror are shiny."
misconceptions:
  image-on-surface: "“The image is on the glass.” In the Child tab, follow the dashed lines: they meet behind the mirror, not on it. Move the child back and the image moves back too."
  image-fixed: "“The image stays in one place just behind the mirror.” Count the floor tiles on each side while the child moves."
  image-smaller-behind: "“The image is nearer than I am.” Many students think so because mirrors are thin. The tile counts always match."
  angle-from-mirror: "“Angles are measured from the mirror.” The maze draws the normal, a line standing straight up from the mirror, and marks both angles from it."
predict:
  question: "You stand two big steps in front of a mirror. Where does your image seem to be?"
  options:
    - { text: "On the surface of the glass", tag: image-on-surface }
    - { text: "Always just behind the glass, wherever I stand", tag: image-fixed }
    - { text: "Two big steps behind the mirror", tag: correct }
    - { text: "One step behind the mirror, because it looks smaller", tag: image-smaller-behind }
tryThis:
  - "Turn a mirror slowly. Compare the yellow angle with the blue one."
  - "Walk the child towards the mirror. Count the tiles on both sides."
  - "Hold up the word AMBULANCE. How must it be painted so that a driver ahead can read it in a mirror?"
challenges:
  - { id: mazes, text: "Hit the target in all three mazes: with one, two and three mirrors", hint: "Drag a mirror into the light first, then turn it. For the longer mazes, find the gaps in the walls and send light through them." }
  - { id: three, text: "In the Child tab: stand so that your image is exactly 3 m away from you", hint: "The distance from you to the image is in two equal parts: you to the mirror, and the mirror to the image." }
  - { id: scope, text: "Build a periscope: use two mirrors to see the giraffe over the wall", hint: "Put mirror 1 in the light, high up, and turn it so the light goes straight down. Put mirror 2 below it, level with the child's eye." }
exitTicket:
  transfer:
    question: "A cat sits 1 m in front of a mirror. It walks 1 m farther away from the mirror. How far is the cat from its image now?"
    options: ["1 m", "2 m", "3 m", "4 m"]
    correct: 3
    why: "The cat is now 2 m in front of the mirror, so its image is 2 m behind it. Together that is 4 m."
discussion:
  - "You stand 2 m from a mirror. How far away from you is your image?"
  - "You raise your right hand. On which side does your image raise its hand? What would a friend facing you say?"
  - "Why does a periscope need two mirrors, not one?"
strings:
  view.maze: Maze
  view.me: Child
  view.scope: Periscope
  c.level: Maze
  c.level.one: 1 mirror
  c.level.two: 2 mirrors
  c.level.three: 3 mirrors
  c.a1: Turn mirror 1
  c.a2: Turn mirror 2
  c.a3: Turn mirror 3
  c.d: Distance from the mirror
  c.hand: The child raises
  c.hand.none: No hand
  c.hand.left: Left hand
  c.hand.right: Right hand
  c.card: The child holds up
  c.card.none: Nothing
  c.card.word: "“AMBULANCE”"
  c.card.flipped: "“AMBULANCE” painted in reverse"
  c.dial: Normal and angles
  h.mirror: "Mirror {n}. Drag to move, tap to turn"
  maze.start: "Drag a mirror into the light. Tap it to turn it."
  maze.miss: "Keep turning. The two angles are always equal."
  maze.fewer: "You hit it, but not every mirror was used."
  maze.hit: "Hit! Now try the next maze."
  maze.all: "Hit! All three mazes are solved."
  scope.sees: What the child sees
  scope.miss: "Light from the giraffe does not reach the child’s eye yet. Only the wall is in view."
  scope.hit: "It works! Light from the giraffe comes over the wall and down to the eye."
  mirror: Mirror
  child: Child
  image: Image
  tiles: "{n} tiles"
  friend: A friend facing the child sees
  inmirror: The child sees in the mirror
  word: AMBULANCE
  r.bounces: Mirrors used
  r.child: Child to mirror
  r.image: Mirror to image
  say.hit: "The light hits the target. Mirrors used: {n}."
  say.miss: "The light misses the target. Mirrors used: {n}."
  say.me: "The child is {d} m in front of the mirror. The image is {d} m behind it. {card}"
  say.reversed: "In the mirror the word is reversed."
  say.reads: "In the mirror the word reads correctly."
---

**What you saw.** Light bounces off a mirror by a simple rule. Draw a line straight out from the mirror, called the normal. The light leaves on the other side of the normal, at the same angle.
[Show me a bounce](#show:bounce)

**Where the image is.** Your eye does not know that the light has turned. It looks back along straight lines, and those lines meet behind the mirror. The image seems to be there, just as far behind as you are in front.
[Show me the image](#show:image) [Show me closer](#show:close)

**Left and right.** In the mirror, writing looks reversed. So AMBULANCE is painted in reverse on the front of the van. The driver ahead reads it correctly in a mirror.
[Show me the word](#show:word)

**Around you.** A periscope uses two mirrors to bring light down from above a wall.
[Show me the first mirror](#show:scope)
