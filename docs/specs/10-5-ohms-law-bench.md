# 10.5 Ohm’s law bench

## Model
- One loop solved by `src/engines/circuits/solver.ts`: n cells of 1.5 V and 0.5 Ω each, key, ammeter (0.001 Ω), wire, second ammeter, voltmeter (10 kΩ) either across the wire or in the loop.
- Wire: R = ρl/A. ρ in Ω m: copper 1.62 × 10⁻⁸, aluminium 2.63 × 10⁻⁸, nichrome 1.0 × 10⁻⁶. l 1–4 m, A 0.25–1 mm², so nichrome runs from 1 to 16 Ω and copper stays far below 1 Ω.
- Mystery wire: 4.5 Ω, never printed.
- Charges move at 60 px/s per ampere with fixed spacing, so their speed is in proportion to the current.
- Graph: V up, I along, fixed scales, so slope is resistance and two wires can be compared. The line is the least-squares fit through the origin, drawn from two readings on.

## Simplifications (told to the student)
Steady wire temperature; cells have internal resistance; dots show conventional current, not real drift speed.

## Challenges
| id | Detected when |
| --- | --- |
| five-points | Five readings with different voltages recorded for the mystery wire; then R typed as 4.5 ± 0.15 Ω |
| six-ohm | Nichrome wire within 0.05 Ω of 6 Ω, carrying current |
| double-both | A wire with exactly half the present l and A was tried earlier in this run; then "stayed the same" |

## Checks
I = nE/(R + nr) · V/I = R · both ammeters agree at every setting · voltmeter in the loop: under 1 mA, reads the full push · open key · charge speed in proportion to current · all challenges won through the controls.

## Decisions
- **Mystery wire.** R = ρl/A is on screen for the known wires, so reading R from a slope would be pointless there. The five-point challenge uses a wire whose R is hidden.
- **Internal resistance of 0.5 Ω a cell** keeps the current at or below 3 A even with copper, and is honest: the voltmeter reads less than the cells' full voltage.
- **Resistivity of nichrome** is the accepted value, about 1.0 × 10⁻⁶ Ω m (100 × 10⁻⁸). **Check with textbook:** some printings of the NCERT table show alloys with a power of 10⁻⁶ against figures such as 100.
- **V-I-R bars** are an addition: the third view of "V pushes, R opposes, I results". The water picture takes their place when switched on.
