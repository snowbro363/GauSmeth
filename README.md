# GauSmeth

GauSmeth is an interactive Gauss-Seidel method solver for 2–10 unknowns. Edit the coefficient matrix and constant vector, inspect every sweep, and compare variable trajectories with the largest change in variable magnitude (Eₐ). The equation animation plays for at least two seconds and continues during longer calculations. Select **Skip animation** or press **Esc** to dismiss it while the solver continues. Reduced-motion preferences skip the animation automatically.

## Run locally

Use Node.js 22.12 or newer and npm. From the project folder run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To build and preview the production version:

```sh
npm run build
npm run preview
```

Run the numerical and validation checks with `npm test`.

## Use the solver

1. Choose **Load Sample Example** or set the matrix size and enter each coefficient and right-hand-side constant. The tinted diagonal cells must be nonzero.
   Use **Auto-rearrange equations** to find a diagonally dominant row order. Each equation moves together with its constant and the variable labels keep their original meaning. Strict dominance means the diagonal coefficient's magnitude exceeds the sum of the other magnitudes in that row. A weakly dominant arrangement still prompts for **Solve Anyway**. If no suitable ordering exists, the app explains this and preserves the input.
2. Set the tolerance in the **same units as the variables** and choose a positive integer iteration limit. The starting vector is always zero.
3. Select **Solve**. If the matrix lacks strict diagonal dominance, review the warning and select **Solve Anyway** to continue.
4. Choose **Decimal places** (0–15, default 6) to format the displayed variables and Eₐ like Excel cells. At two places, 0.9375 appears as 0.94 and −1 appears as −1.00. You can change the display before or after solving. The equations and tolerance checks use the worksheet’s six-decimal calculations throughout. Hover over a table cell or open the worked calculations to see the underlying value.
   **Tolerance by variable** shows each variable’s error, shared tolerance, and status for the last complete sweep. A sweep meets the worksheet criterion when every Eₐ is less than or equal to the shared tolerance. Under the iteration table, open **For the meticulous people** to follow every sweep in order. Each sweep shows the variable updates, numerical substitutions, magnitude differences, individual tolerance checks, and resulting solution vector. Long runs load more worked sweeps as you scroll.
5. **Clear** empties the system at the current size and restores the default tolerance and iteration limit. Editing an input clears the previous result. Short sounds accompany loading an example, clearing inputs, opening the guide, and solver feedback. Use the speaker button to mute them. Sound and theme preferences are stored locally.

## Numerical verification

The sample has coefficient rows `[10, 1, 1]`, `[2, 10, 1]`, and `[2, 2, 10]`, with constants `[12, 13, 14]`. Its exact solution is `[1, 1, 1]`. Starting at zero, the first sweep gives:

- x₁ = 12 / 10 = 1.2
- x₂ = (13 − 2 × 1.2) / 10 = 1.06
- x₃ = (14 − 2 × 1.2 − 2 × 1.06) / 10 = 0.948

At the default tolerance of 0.0001, the sample meets the stopping rule after five sweeps. Eₐ is the absolute difference between the magnitudes of the new and previous values. A sign change from −1 to +1 therefore has Eₐ = 0. The table shows each variable’s Eₐ. The variable convergence chart plots each variable’s value from the initial guess through the last completed sweep. Non-finite variable updates or magnitudes above 10¹² stop the run at the last complete sweep.

Open **How it works → Load nodal example** to reproduce the worksheet. The first sweep is [0.75, 1.75, −1]. All three Eₐ values first meet 0.0001 on sweep 6, displaying approximately [0.000026, 0.000002, 0.000004].

## Source layout

- `src/lib/gaussSeidel.ts` implements the numerical method from scratch using plain loops.
- `src/lib/validation.ts` validates numeric input and checks row diagonal dominance.
- `src/lib/solver.worker.ts` runs the calculation off the UI thread.
- `src/components/` contains the input, results, charts, table, formula panel, navigation, and locally styled shadcn/ui primitives backed by Radix UI.
- `src/App.tsx` manages the workspace and calculation lifecycle.
- `public/art/` contains the supplied references and two backgrounds extended with built-in ImageGen.
- `tests/solver.test.ts` covers numerical history, stopping conditions, and invalid inputs.

Built with React, Vite, TypeScript, Tailwind CSS, Framer Motion, Recharts, KaTeX via react-katex, and Lucide React. Inter and JetBrains Mono are bundled locally.

<details>
<summary>Artwork and generation prompts</summary>

**[Atlas panorama](public/art/atlas-panorama.jpg)**

Outpaint the Atlas etching into one continuous, wide mathematical chalkboard panorama. Keep the kneeling Atlas on the right third, supporting a large celestial sphere. Grow the sphere's arcs into compass constructions, fine coordinate lines and orbital diagrams that extend to the right edge and fade gradually into deep forest black on the left. Use the second reference for the geometry. Fine ivory and muted mint engraving on near-black green, no frames, lettering or UI. Wide landscape composition for a responsive web background.

**[Orbital study](public/art/orbital-study.jpg)**

Extend the supplied historical spaceflight sketch into a single uninterrupted tall mathematical drafting plate. Make the launch vehicle a slender vertical detail on the outer right, its trajectory and construction lines continuing into broad elliptic orbits, a wireframe sphere and compass arcs across the entire sheet. Low-contrast ivory and seafoam engraving on near-black forest green. Open dark space toward the left, continuous drawing to top, bottom and right edges. Portrait composition for the right margin of a scientific web workspace. No panel borders, labels or UI.

</details>
