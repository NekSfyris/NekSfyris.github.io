---
title: "Wheel odometry and lidar landmarks fused with an EKF"
summary: "A mobile robot’s 2D pose estimated from wheel odometry and lidar range and bearing to known landmarks."
area: "Localization"
stack: ["Python", "NumPy", "Extended Kalman filter"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/EKF_Lidar_Odometry"
order: 5
cover: "/media/ekf-lidar-odometry/estimated.webp"
coverAlt: "Estimated figure-eight trajectory and heading of a mobile robot"
published: 2026-11-29
---

This is the classic localization set-up for a wheeled robot in a mapped space. Wheel odometry gives smooth motion but drifts without limit. A 2D lidar sees landmarks whose positions are known. An extended Kalman filter combines the two.

## What I built

- **Motion model.** A unicycle model driven by measured forward and angular velocity. I derived its Jacobians with respect to both the state and the input noise.
- **Measurement model.** The range and bearing from the lidar to each landmark centre, accounting for the sensor’s offset from the robot’s centre. Bearings are wrapped to ±π so the update never jumps by a full turn.
- **Tuning.** The input and measurement noise variances were tuned by hand against ground truth. The measured variances were a starting point, not the answer.

## Results

<figure class="media-pair">
  <img src="/media/ekf-lidar-odometry/estimated.webp" alt="Estimated x-y trajectory and heading over time" width="515" height="707" loading="lazy">
  <img src="/media/ekf-lidar-odometry/groundtruth.webp" alt="Ground-truth x-y trajectory and heading over time" width="1239" height="451" loading="lazy">
  <figcaption>The estimated path (left) against ground truth (right): the figure-eight and the heading history match.</figcaption>
</figure>

## Where this applies

Warehouse AMRs, lawn and agricultural robots on known plots, and any indoor platform with fiducials or mapped features. The same structure carries over to UWB beacons, AprilTags or reflectors.
