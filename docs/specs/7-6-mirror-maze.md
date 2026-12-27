# 7.6 Mirror maze

## Model
- **Maze and periscope.** One ray traced through plane mirrors (46 px long, both sides shiny) and walls: d′ = d − 2(d·n)n. The normal and both angles are drawn from the traced hit, not from the slider.
- Maze layouts are chosen so that n mirrors are necessary: every line from the beam to the target is blocked by a wall. Tests sweep one mirror along the beam for mazes 2 and 3, and two mirrors for maze 3.
- **Child view.** Image distance = object distance. The ray from height y meets the glass at the height that divides the path in proportion, which gives equal angles; the dashed line continues it to the image. 48 px = 1 m; floor tiles are 0.5 m.
- The mirror picture is the friend's picture flipped left to right, drawn once and mirrored, so hands and writing cannot disagree.

## Simplifications (told to the student)
Perfect flat mirrors, no light lost, shiny on both sides.

## Challenges
| id | Detected when |
| --- | --- |
| mazes | Target hit using every mirror on offer, in all three mazes (remembered across resets) |
| three | Child view, 1.5 m from the mirror |
| scope | Light reaches the child's eye after both mirrors |

## Checks
Equal angles at every 5° of turn · no shorter solution found for mazes 2 and 3 · each maze and the periscope solved by dragging and turning.

## Decisions
- **Periscope tab** separate from the maze, so the wall, the child's eye and what the child sees can be shown.
- Mirrors turn with a slider (1° steps) or by tapping (15° steps); dragging snaps to 5 px.
- "3 m away" challenge added for the image-distance idea, which the spec's two challenges do not test.
- A giraffe is used as the thing behind the wall: tall enough that its head is truly above it.
