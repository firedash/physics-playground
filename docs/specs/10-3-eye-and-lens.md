# 10.3 The eye and its lens

## Model
All in dioptres, at the eye, spectacles taken as touching it.
- Light from an object at d metres needs power 1/d more than the relaxed normal eye gives.
- Each eye: `err` (relaxed error, + is too strong) and `amp` (the most its lens can add).

| Eye | err | amp | Far point | Near point |
| --- | --- | --- | --- | --- |
| normal | 0 | 4 | ∞ | 25 cm |
| myopic | +1.25 | 4 | 80 cm | 19 cm |
| hypermetropic | −3 | 4 | ∞ (with effort) | 1 m |
| presbyopic | 0 | 1 | ∞ | 1 m |

- Left-over power off = err + accommodation + spectacles − 1/d. Positive: image in front of the retina; negative: behind. Sharp when |off| ≤ 0.1 D.
- Accommodation moves to its target with a 0.35 s time constant, or is set by hand.
- Blur in the picture grows in proportion to |off|.
- With spectacles on, the dashed lines go back to where the light now seems to start: 1/(1/d − P) metres.

## Simplifications (told to the student)
One lens for cornea and eye lens. The image's shift is drawn with a 10 D model eye, about four times larger than life. The distance axis is logarithmic.

## Challenges
| id | Detected when |
| --- | --- |
| myopic | Myopic eye, tree, sharp, spectacles exactly −1.25 D |
| hyper | Hypermetropic eye, book at 25 cm, sharp, spectacles exactly +3 D |
| presby | Presbyopic eye read the book with some lens, then looks at the tree with the same lens and it is blurred; then the bifocal question |

## Checks
Near and far points as in the table · normal eye sharp from 25 cm outward, not at 20 cm · signs of the error for each defect · −1.5 D and −2 D also look sharp but do not win.

## Decisions
- **"Weakest lens".** A myopic eye with −1.5 D still sees the tree sharply by accommodating, so the challenge asks for the weakest lens that works, which is the prescribed one.
- Presbyopia challenge added: the eye is in the spec's controls and leads to bifocals.
