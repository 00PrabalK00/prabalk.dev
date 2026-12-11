import type { Project } from "./types";

/**
 * Relay.
 *
 * NYU Tandon course project (ROB-GY 6003, Foundations of Robotics), three
 * authors. Sources: the team's project page (D:\FOR\lekiwi_dock\docs) and the
 * training logs. The page states that no repeated trials were run, so there
 * are no success rates here, only what ran and what did not.
 */
export const relay: Project = {
  slug: "relay",
  subdomain: "relay",
  title: "Relay",
  subtitle: "One robot brings it, another takes it away",
  status: "completed",
  year: "2026",
  role: "Co-author, three-person course team",
  category: "robot-systems",
  order: 0,

  thesis:
    "Two cheap robots hand a cube from one to the other using nothing but an overhead camera and printed tags: a cart plans its way to a meeting point, and a mobile arm docks wherever the cart stopped, picks the cube and puts it away.",

  summary:
    "An ESP32 cart drives to a meeting point with A* and pure pursuit, steered over Wi-Fi from an overhead camera. A LeKiwi mobile manipulator then docks at the cart, picks the red cube with a scripted inverse-kinematics grab, drives to a box, drops it in and parks. ACT and Wren policies were also trained on the team's own demonstrations; the scripted grab worked, the learned pick was not reliable.",

  hero: {
    file: "relay-carry.mp4",
    type: "video",
    caption: "LeKiwi turning towards the box with the cube",
  },

  links: [
    {
      label: "Repository",
      href: "https://github.com/relay-robot/FOR",
      kind: "repo",
    },
  ],

  stack: [
    "Python",
    "OpenCV ArUco",
    "A* + pure pursuit",
    "LeRobot",
    "ACT",
    "PyTorch",
    "LeKiwi",
    "SO-101",
    "RealSense D435i",
    "ESP32",
  ],

  problem: {
    heading: "Problem",
    body: [
      "Hand-offs between robots usually need a motion-capture room or a shared map. The question here was whether two low-cost robots could pass an object between them with only a single overhead USB camera and printed ArUco tags as their shared view of the world.",
      "The chain has five steps: the cart brings the cube to a meeting point, the LeKiwi docks at the cart wherever it stopped, picks the cube, carries it to a box and drops it, then parks. Every step has to hand a usable state to the next one.",
    ],
  },

  built: {
    heading: "What we built",
    body: [
      "The whole chain, from the cart's planner to the arm's grab, plus a learned-policy path trained on our own demonstrations.",
    ],
    points: [
      "Cart: an obstacle grid from tag poses, obstacles inflated by a safety margin, A* with path straightening, pure pursuit and a PID heading loop. It only re-plans when the goal moves over 3 cells, the cart drifts over 50 px off the path, or the path stays blocked for 5 frames",
      "Docking: tag poses become a bird's-eye map, and the table edge is detected by colour and treated as a wall. The base slides without turning so its tag stays in view. The last turn into the taught pick pose runs on wheel odometry, corrected by a calibrated factor, because the arm hides the tag there",
      "Scripted grab: the wrist camera finds the red cube; if it is out of view, the RealSense D435i locates it in 3D. The camera is calibrated to the arm without a marker: 7 arm poses with the gripper opening and closing, then a Kabsch fit. Inverse kinematics brings the gripper over the cube, and the arm steps down until the cube looks as big as it did in the demonstrations",
      "Mission and relay: a state machine for pick, drop in the box and park, a coordinator for the cart-to-LeKiwi hand-over, and a simulated end-to-end test",
      "Learned pick: ACT and Wren policies trained on our own LeKiwi demonstrations, with a runtime that loads the full weights and runs Wren under a CUDA graph",
    ],
    media: {
      file: "relay-car-planner.jpg",
      type: "image",
      caption:
        "Cart planner: obstacle tags, inflated safety margins and the straightened A* path",
    },
  },

  deepDive: [
    {
      heading: "Two plans that fought each other",
      body: [
        "The first version re-planned every frame, and consecutive plans jumped by up to 8.6° in heading, so the cart wobbled between routes. Making each new plan continue from the previous one brought that to 0°. A 'stickiness' cost keeps the route from flipping to the other side of an obstacle when two routes are nearly equal.",
      ],
    },
    {
      heading: "Why the learned pick hovered",
      body: [
        "The trained policies reached towards the cube and then hovered above it instead of grasping. Two things in the data explain most of it. 38% of demonstration frames had no motion at all, so standing still was a large part of what the policy learned. And only 7 of 48 demonstrations reached cubes that were far away, so far cubes were rarely in the training data. A second Wren run with the idle frames removed was trained, but not evaluated on the robot.",
        "Wren matched the demonstrations to about 1° per joint, but that was on training frames, so it shows the policy learned the data, not that it succeeds on the robot.",
      ],
      media: {
        file: "relay-hover.jpg",
        type: "image",
        caption:
          "Two demonstration grasps, and the learned policy hovering above the cube",
      },
    },
  ],

  metrics: [
    {
      value: "26 ms",
      label: "One Wren prediction on a laptop GPU",
      context:
        "RTX 5060 laptop GPU with a CUDA graph, against 112 ms run normally. Speed only, not task success.",
    },
    {
      value: "8.6° → 0°",
      label: "Heading jump between consecutive cart plans",
      context:
        "Before and after making each new A* plan continue from the previous one.",
    },
    {
      value: "~15%",
      label: "Wheel odometry over-reports turns",
      context:
        "Measured during calibration; the factor corrects the blind last turn into the pick pose.",
    },
    {
      value: "57",
      label: "Demonstrations recorded for the learned pick",
      context:
        "Two cameras, 20,199 frames. Training data, not a result: no repeated on-robot trials were run, so there are no success rates.",
    },
  ],

  tables: [
    {
      title: "What ran",
      caption:
        "Each step of the chain, as tested. Single runs, not repeated trials.",
      head: ["Step", "Result"],
      rows: [
        ["Cart path planning", "Works"],
        ["LeKiwi docking at the cart", "Works"],
        ["Scripted IK grab", "Picked up the cube"],
        ["Drive to the box and drop", "Ran to completion"],
        ["Learned pick (ACT, Wren)", "Not reliable: hovers above the cube"],
        ["Parking, cart-to-LeKiwi hand-over", "Written; hand-over tested in simulation only"],
      ],
    },
    {
      title: "Training runs",
      caption: "Context for the learned pick, not evidence of success.",
      head: ["Model", "Data", "Training", "Final loss"],
      rows: [
        ["ACT", "48 episodes, wrist camera", "40k steps, batch 16", "0.070"],
        ["ACT", "57 episodes, two cameras", "20k steps, batch 32, about 62 min", "0.079"],
        ["Wren", "57 episodes, two cameras", "7.5k steps, batch 128, 19.8 min", "0.007"],
        ["Wren, idle frames removed", "same", "+4k steps, 12.5 min", "0.008"],
      ],
    },
  ],

  limitations: [
    "No repeated trials, so no success rates. Every result above is a single run.",
    "The learned pick is not reliable, and the final models are largely untested on the robot.",
    "Parking and the cart-to-LeKiwi hand-over are written but not verified on the robot; the hand-over ran only in simulation.",
    "The blind last turn into the pick pose cannot be stopped from the keyboard and does not check the table edge.",
    "Camera focal length, tag sizes and arm link lengths are estimates, and colour detection assumes a red cube, a pink cart and a grey table.",
    "If the PC freezes, the wheels keep their last commanded speed.",
  ],

  gallery: [
    {
      file: "relay-grab.mp4",
      type: "video",
      caption: "Scripted grab: the arm picks and lifts the cube (2× speed)",
    },
    {
      file: "relay-carry.mp4",
      type: "video",
      caption: "Carrying the cube towards the box",
    },
    {
      file: "relay-car.mp4",
      type: "video",
      caption: "The cart driving its planned path between tags",
    },
    {
      file: "relay-car-planner.jpg",
      type: "image",
      caption: "Cart planner view: inflated obstacles and the A* path",
    },
    {
      file: "relay-rig.jpg",
      type: "image",
      caption: "The overhead camera pole and RealSense stand",
    },
    {
      file: "relay-hover.jpg",
      type: "image",
      caption: "Demonstration grasps against the policy hovering",
    },
  ],

  attribution: [
    {
      kind: "my-contribution-in-a-team",
      detail:
        "ROB-GY 6003 (Foundations of Robotics) course project at NYU Tandon with Pincheng Fan and Xinchenglei. My part, by the LeKiwi repository's commit history: docking, the scripted grab and camera-to-arm calibration, the mission state machine, the relay coordinator, the policy runtime, Wren training and the project page. The cart and its path planner are team work and not claimed here.",
    },
    {
      kind: "based-on-external-research",
      detail:
        "LeRobot, ACT (Zhao et al., 2023), the LeKiwi and SO-101 open hardware designs, OpenCV ArUco and the RealSense SDK are upstream. Wren is my own policy, described separately.",
    },
  ],

  related: ["wren", "parachute"],
};
