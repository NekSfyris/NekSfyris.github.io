---
title: "Camera trajectory from monocular visual odometry"
summary: "Feature-based visual odometry that recovers a car’s path from its camera images alone."
area: "Visual odometry"
stack: ["Python", "OpenCV", "ORB / SURF", "PnP"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/Monocular_Visual_Odometry"
order: 4
cover: "/media/monocular-visual-odometry/features.webp"
coverAlt: "Street scene with tracked image features marked in green"
published: 2026-11-29
---

Cameras are cheap, light and everywhere, which makes them the natural sensor for drones and small robots. Visual odometry turns a sequence of images into motion.

## What I built

- **Features.** Keypoints and descriptors extracted from each frame. I compared ORB and SURF.
- **Matching.** Matches between consecutive frames, with brute-force and FLANN matchers compared. A distance threshold rejects weak matches before they can corrupt the estimate.
- **Motion estimation.** Frame-to-frame rotation and translation recovered with Perspective-n-Point, using the depth of the first frame. Essential-matrix decomposition was kept as the alternative for pure monocular use.
- **Trajectory.** The relative motions chained into the camera’s path through the scene.

## Results

<figure class="media-pair">
  <img src="/media/monocular-visual-odometry/features.webp" alt="Tracked features overlaid on a street scene" width="1004" height="736" loading="lazy">
  <img src="/media/monocular-visual-odometry/trajectory.webp" alt="Recovered 3D camera trajectory and its top-down projection" width="865" height="638" loading="lazy">
  <figcaption>Features tracked between frames (left) and the recovered camera trajectory (right).</figcaption>
</figure>

## Where this applies

This is the front end of every visual SLAM system, the topic of my thesis. It is also a fallback when GNSS is unavailable: indoor drones, inspection robots and vehicles in urban canyons.
