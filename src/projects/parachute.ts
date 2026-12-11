import type { Project } from "./types";

/**
 * Data-driven parachute design.
 *
 * NYU Tandon course project, finished in simulation. The team chose a
 * simulation-only scope, so there were no physical drops: every number here is
 * a CFD or surrogate estimate and is labelled as one. The midway result (the GA
 * rediscovering a central vent) is kept, marked as midway, because it is why
 * the question changed.
 */
export const parachute: Project = {
  slug: "parachute",
  subdomain: "parachute",
  title: "Data-Driven Parachute Design",
  subtitle: "Land as slowly as possible, and come back upright when tilted.",
  status: "completed",
  year: "2026",
  role: "Author, course team project",
  category: "robot-systems",
  order: 0,

  thesis:
    "Once the canopy also has to right itself after a tilt, the obvious answer (a hole in the middle) stops working, and a CFD-in-the-loop search finds a six-armed star with a vent that no hand-made design matched.",

  summary:
    "OpenFOAM CFD on form-found canopies, a Gaussian-process surrogate, and Bayesian optimisation, a GA and random search on one budget. At midway the search only rediscovered the central vent. With a self-righting constraint added, BO found a six-armed star that lands at 6.48 m/s and is stable at 10° and 20° of tilt, where all nine hand-made porous designs failed. Simulation only.",

  links: [
    {
      label: "Repository (midway state; final code not yet pushed)",
      href: "https://github.com/00PrabalK00/DataDriven",
      kind: "repo",
    },
  ],

  stack: [
    "OpenFOAM",
    "Python",
    "scikit-learn",
    "pymoo",
    "MATLAB",
    "MuJoCo",
  ],

  problem: {
    heading: "Problem",
    body: [
      "250 cm² of plastic cut into any flat shape, six lines, a payload of about 95 g. The goal is the lowest landing speed. Free fall lands at 8.9 m/s, a plain round canopy at about 6.46 m/s.",
      "At midway, every method converged on a plain canopy with a central vent, and every optimiser was within about 0.05 m/s of random search. The feedback was fair: the search had found the obvious answer, and the ranking was inside the noise. So the question changed. A design now also has to be self-righting (pitch moment slope Cm_α below zero, so a tilted canopy swings back), cuttable from one sheet, and inflate steadily. The 12% vent fails that test: its Cm_α is +2.3e-3.",
    ],
  },

  built: {
    heading: "What I built",
    body: [
      "The full pipeline, from shape encoding to the final CFD campaign, with every output tagged as a simulation estimate.",
    ],
    points: [
      "A 9-variable shape encoding: heights of smooth bumps in 9 groups with six-fold symmetry; every design must be cuttable from one sheet",
      "Form-finding by dynamic relaxation, turning a flat cut pattern into an inflated canopy; only designs that inflate steadily go on to CFD",
      "OpenFOAM v2406 CFD, steady RANS k-ω SST at 7 m/s, at 0°, 10° and 20° of tilt; 345 runs in the final campaign",
      "A Gaussian-process surrogate (Matérn 5/2) on 7 shape features, trained only on designs that inflate",
      "Bayesian optimisation with CFD in the loop (4 rounds of 5), a GA on the fixed surrogate, and random search, compared on designs sent to CFD",
      "Midway: PCA, autoencoder and VAE over 1,883 sampled shapes, a MuJoCo drop simulator, and a seven-optimiser benchmark (later dropped, see below)",
    ],
  },

  deepDive: [
    {
      heading: "1. The plan: simulate, then drop for real",
      body: [
        "The project started as a sim-to-real study. The plan was to compare data-driven design methods in simulation, then settle the question with physical drops from 4 m.",
        "That first phase built a lot of machinery. Shape encodings at 3, 7 and 9 variables. PCA, an autoencoder and a VAE over 1,883 sampled shapes; the 9-D autoencoder reconstructed held-out shapes at 0.97 IoU. A MuJoCo drop simulator with a virtual BNO085 IMU and a virtual RealSense camera, writing the same data a real drop would. A sim/real estimation pipeline with ArUco pose, LED clock sync and an EKF with RTS smoothing. ESP32-S3 logger firmware and a printed drop-day kit with cutting templates.",
      ],
      media: {
        file: "parachute-encoding.mp4",
        type: "video",
        caption: "How nine variables make a canopy, always 250 cm² of plastic",
      },
    },
    {
      heading: "2. Midway: the search finds a hole in the middle",
      body: [
        "A 780-run CFD inflation scan and 45 form-found designs showed that a small central vent, about 10–12% open, lands slowest: 6.31 m/s against 6.45 m/s for the plain canopy. Then seven optimisers searched the 9-variable space on a GP surrogate.",
        "The best of them, a GA, rediscovered the central vent. Fresh CFD put its winner at 6.33 m/s, slightly worse than the vent itself, and the surrogate turned out 0.06–0.17 m/s optimistic on the winners. The optimiser ranking was within about 0.05 m/s of random search. A power estimate also showed that three physical drops per design could not separate gaps this small.",
      ],
      media: {
        file: "parachute-ga-search.mp4",
        type: "video",
        caption: "Midway: the GA searching for speed alone, rediscovering the vent",
      },
    },
    {
      heading: "3. Changing the question",
      body: [
        "The midway feedback was that the GA had only found the obvious answer and that a 7-way ranking inside the noise meant nothing. We agreed.",
        "So the problem gained a constraint that removes the obvious answer. A design must be self-righting: when tilted, its pitch moment pushes it back (Cm_α < 0). The 12% vent is not; it tips further. At the same time the scope was cut down to what could be done well. The project became simulation only, with no physical drops. The search space became just the 9 symmetric bump weights, without the autoencoder. The methods became BO with CFD in the loop, a GA on a fixed surrogate, and random search.",
      ],
    },
    {
      heading: "4. Four rounds of Bayesian optimisation",
      body: [
        "Round 1 was wasted: 4 of its 5 picks never inflated, because they went straight to CFD. From then on every candidate was form-found first, and 65 of 89 candidates passed that check over the campaign.",
        "In rounds 2 and 3, all 10 picks were hole-ring designs, and all were unstable. They were still useful: they showed the surrogate where the stability edge lay. Along the way BO found three loopholes in the rules (see the experiments below), and each one was closed and its results thrown away. The surrogate was rebuilt on 7 shape features, trained only on designs that inflate. That raised its Cm_α rank correlation from −0.15 to 0.73–0.84.",
        "In round 4 BO picked bo_r4_2 with an estimated 30% chance of being stable. CFD said it was: 6.48 m/s, Cm_α −11.7e-3 at 10° and −14.2e-3 at 20°.",
      ],
      media: {
        file: "parachute-final-progress.png",
        type: "image",
        caption: "Best self-righting landing speed against designs sent to CFD",
      },
    },
    {
      heading: "5. The answer, and how new it is",
      body: [
        "The final design is a six-armed star whose arms fold down into a deep bell, with a hexagonal vent in the middle. It gives up 0.17 m/s against the unstable vent. Getting stability from holes instead costs 0.89 m/s. None of the nine hand-made porous designs self-righted. A hand-drawn star, made only after the data pointed to arms, was stable at 10° but failed at 20°.",
        "The physics is not new: the shape resembles a cross (cruciform) parachute. What the data-driven search contributed is that it found the arms without being told, and tuned them together with a vent so that the design holds up at 20° where the hand-made version did not.",
      ],
      media: {
        file: "parachute-final-gallery.png",
        type: "image",
        caption:
          "Cut pattern and inflated shape: plain, vent, holes, random sample, hand-drawn star, GA and BO designs",
      },
    },
  ],

  flows: [
    {
      title: "One BO round",
      caption:
        "Every candidate is form-found before it costs a CFD run. Round 1 skipped that step and 4 of its 5 picks never inflated.",
      steps: [
        {
          label: "BO proposes 5 designs",
          detail: "From the surrogate's estimate of speed and stability.",
        },
        {
          label: "Form-find each one",
          tone: "decision",
          branches: [
            { label: "Flaps or never inflates: dropped", tone: "bad" },
            { label: "Inflates steadily: on to CFD", tone: "good" },
          ],
        },
        {
          label: "CFD at 0° and 10°",
          detail: "Landing speed from drag; Cm_α from the moment change with tilt.",
        },
        {
          label: "Self-righting?",
          tone: "decision",
          branches: [
            { label: "Cm_α ≥ 0: unstable, but teaches the surrogate", tone: "bad" },
            { label: "Cm_α < 0: candidate, re-checked at 20°", tone: "good" },
          ],
        },
        {
          label: "Refit the surrogate, next round",
        },
      ],
    },
  ],

  metrics: [
    {
      value: "6.48 m/s",
      label: "Landing speed, best self-righting design",
      context:
        "bo_r4_2, from BO round 4: a six-armed star with a hexagonal central vent. CFD estimate; Cm_α −11.7e-3 over 0–10° and −14.2e-3 over 0–20°. Not a physical measurement.",
    },
    {
      value: "0 of 9",
      label: "Hand-made porous designs that self-right",
      context:
        "Vents of 20, 30 and 40%, hole rings, slots, a vent plus ring. All landed at 6.33–6.57 m/s, and all had positive Cm_α in CFD.",
    },
    {
      value: "0.17 m/s",
      label: "Speed cost of stability from arms",
      context:
        "Relative to the 12% vent (6.31 m/s, unstable). Getting stability from holes instead costs 0.89 m/s: the best stable hole design needs 49% open area and lands at 7.20 m/s.",
    },
    {
      value: "345",
      label: "CFD runs in the final campaign",
      context:
        "328 finished and 317 force-converged. Median 23.1 min per run on 6 cores (n = 88). 65 of 89 candidates inflated steadily enough to be run.",
    },
  ],

  tables: [
    {
      title: "Methods on the final problem",
      caption:
        "Designs each method sent to CFD, how many self-righted, and the best landing speed among those. Not a ranking: the budgets differ and BO had CFD in the loop. CFD estimates.",
      head: ["Method", "To CFD", "Self-righting", "Best (m/s)"],
      rows: [
        ["Bayesian optimisation", "16", "3", "6.48"],
        ["GA on fixed surrogate", "5", "3", "6.54 (weakly stable), 6.56"],
        ["Random search", "9", "2", "7.14"],
      ],
    },
    {
      title: "Surrogate, midway against final",
      caption:
        "Leave-one-out on 64 to 80 designs. Better inputs (7 shape features, non-inflating shapes removed) did more than more data.",
      head: ["Measure", "Midway", "Final"],
      rows: [
        ["CdA rank correlation", "0.25", "0.83–0.90"],
        ["Cm_α rank correlation", "−0.15", "0.73–0.84"],
        ["Stable / unstable called correctly", "", "94–97%"],
      ],
    },
    {
      title: "Midway optimiser benchmark (superseded)",
      caption:
        "Median best surrogate landing speed, 200 evaluations × 10 runs, before the stability constraint. The spread is within the noise, which is why this comparison was dropped.",
      head: ["Method", "Median (m/s)", "IQR (m/s)"],
      rows: [
        ["GA", "6.260", "0.020"],
        ["PSO", "6.271", "0.018"],
        ["Multi-objective GA", "6.288", "0.041"],
        ["Bayesian optimisation", "6.293", "0.023"],
        ["Simulated annealing", "6.303", "0.043"],
        ["Random search", "6.312", "0.016"],
        ["Tabu search", "6.475", "0.248"],
      ],
    },
  ],

  experiments: [
    {
      name: "Midway: can a search beat the vent?",
      question:
        "Does a search over nine shape variables find a canopy that lands slower than a 12% central vent?",
      method:
        "GA on the GP surrogate, 200 evaluations, with the best designs re-checked by fresh CFD.",
      result:
        "The GA reinvented the central hole. Its best design predicted 6.27 m/s and checked at 6.33 m/s, against 6.31 m/s for the vent. Speed alone had an obvious answer, which is what led to the stability constraint.",
      negative: true,
    },
    {
      name: "What a person would try",
      question:
        "Can a hand-made porous design be both slow and self-righting?",
      method:
        "Nine designs (vents, hole rings, slots, combinations) run through the same CFD at 0° and 10°.",
      result:
        "None self-righted. Holes alone only give stability near 50% open area, which lands at 7.2 m/s.",
      negative: true,
    },
    {
      name: "The hand-drawn star",
      question:
        "Once the data pointed to arms, could we just draw a star ourselves?",
      method:
        "A hand-drawn six-arm star, run through CFD at 0°, 10° and 20°.",
      result:
        "It lands at 6.46 m/s and is stable at 10° (Cm_α −2.7e-3), but unstable at 20° (+6.1e-3). BO's design is stable at both.",
      negative: true,
    },
    {
      name: "The optimiser found every loophole",
      question: "What does BO exploit when the rules are incomplete?",
      method:
        "Inspect every BO pick before trusting its score; close each loophole with a rule and throw the affected results away.",
      result:
        "Three loopholes. Two-lobed shapes from a grid artefact, stable in only one tilt plane, fixed with a six-fold symmetry rule. Stars that hang to one side, fixed with a centring rule. A flat sheet that never inflated but scored 5.95 m/s in CFD, fixed by requiring at least 1 cm of inflated depth with all lines loaded.",
      negative: true,
    },
  ],

  limitations: [
    "Simulation only. The team chose not to do physical drops, so no number on this page is a measurement.",
    "Steady CFD at one airspeed and two or three tilt angles; there is no dynamic simulation of a full fall.",
    "Form-finding is one-way with a uniform pressure load, and the payload (about 95 g) and canopy (about 3 g) masses are assumed, not weighed.",
    "On BO's own picks the surrogate was optimistic by 0.115 m/s on average (RMSE 0.162), and only 2 of 12 designs it predicted stable were stable. Leave-one-out accuracy overstates how well it does on optimiser picks.",
    "The data set leans towards compact shapes, because shapes that flap never reach CFD.",
    "The physics is not new: the result resembles a cross (cruciform) parachute. What the search added was finding the arms on its own and tuning them together with a vent.",
  ],

  gallery: [
    {
      file: "parachute-star-inflation.mp4",
      type: "video",
      caption:
        "Form-finding the final design: the six arms fold down into a deep bell",
    },
    {
      file: "parachute-final-gallery.png",
      type: "image",
      caption:
        "Cut pattern and inflated shape: plain, vent, holes, random sample, hand-drawn star, GA and BO designs",
    },
    {
      file: "parachute-final-progress.png",
      type: "image",
      caption: "Best self-righting landing speed against designs sent to CFD",
    },
    {
      file: "parachute-star-tilt20.png",
      type: "image",
      caption: "The final design at 20° of tilt, pitching back upright",
    },
    {
      file: "parachute-encoding.mp4",
      type: "video",
      caption: "How nine variables make a canopy, always 250 cm² of plastic",
    },
    {
      file: "parachute-ga-search.mp4",
      type: "video",
      caption: "Midway: the GA searching for speed alone, rediscovering the vent",
    },
    {
      file: "parachute-open-area.jpg",
      type: "image",
      caption: "Midway: landing speed against open area, 45 converged designs",
    },
  ],

  timeline: [
    { when: "Nov 3, 2026", what: "Midway presentation: the GA rediscovers the central vent" },
    { when: "Nov 2026", what: "Self-righting constraint added; search space cut to the 9 bump weights" },
    { when: "Nov 26, 2026", what: "Final CFD campaign finished; BO round 4 finds the star" },
    { when: "Dec 1, 2026", what: "Final presentation" },
  ],

  attribution: [
    {
      kind: "built-by-me",
      detail:
        "All code, CFD, surrogate modelling, optimisation and analysis, run in my environment.",
    },
    {
      kind: "my-contribution-in-a-team",
      detail:
        "Course team project for ROB-GY 7863B (Data-Driven Design) at NYU Tandon with Pranav Lavande and Walter Kimball. Scope decisions, including simulation only and the BO / GA / random comparison, were made together, and the hand-drawn star was drawn by the team.",
    },
    {
      kind: "based-on-external-research",
      detail:
        "OpenFOAM, pymoo, scikit-learn and MuJoCo are upstream tools; dynamic relaxation (Day, 1965), k-ω SST (Menter, 1994), Gaussian-process regression and the level-set shape encoding are upstream methods. The stability reframing came from the course feedback at midway.",
    },
  ],

  related: ["wren", "ripple"],
};
