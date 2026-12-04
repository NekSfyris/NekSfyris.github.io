---
title: "Behaviour and motion planning for a self-driving car in CARLA"
summary: "A full planning stack that follows lanes, stops at stop signs, follows a lead car and avoids parked vehicles."
area: "Motion planning"
stack: ["Python", "CARLA", "SciPy optimization", "PID / Stanley control"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/Motion_Planning_CARLA"
order: 1
cover: "/media/motion-planning-carla/run-poster.webp"
coverAlt: "Simulated car driving in CARLA with live speed, throttle, brake and steering plots"
coverKind: "video"
coverVideo: "/media/motion-planning-carla/card.mp4"
published: 2026-11-29
---

Perception and localization tell a vehicle what is around it. Planning decides what to do about it. This project runs the whole decision chain in closed loop in the CARLA simulator.

## What I built

- **Behaviour planner.** A state machine that switches between lane following, decelerating to a stop, and staying stopped. It looks ahead for stop lines and for a lead vehicle to follow.
- **Local planner.** A set of candidate paths to goal points offset across the lane. Each one is a cubic spiral found by constrained optimization with SciPy.
- **Collision checking.** Circle-based checks of every candidate against parked cars. The safest path closest to the lane centre wins.
- **Velocity planner.** Speed profiles for cruising, stopping and following that respect acceleration limits.
- **Controller.** PID control for throttle and brake, and a Stanley-style lateral controller that uses heading and cross-track error.

## Results

<figure class="media-wide">
  <video autoplay muted loop playsinline preload="none" poster="/media/motion-planning-carla/run-poster.webp" width="1280" height="554"><source src="/media/motion-planning-carla/run.mp4" type="video/mp4"></video>
  <figcaption>The car approaches the stop sign, stops, waits and pulls away. The live plots show speed, throttle, brake and steering (played at 2x speed).</figcaption>
</figure>

<figure class="media-pair">
  <video autoplay muted loop playsinline preload="none" poster="/media/motion-planning-carla/lead-poster.webp" width="600" height="260"><source src="/media/motion-planning-carla/lead.mp4" type="video/mp4"></video>
  <img src="/media/motion-planning-carla/trajectory.webp" alt="Top-down vehicle trajectory with start, lead car and stop sign marked" width="800" height="800" loading="lazy">
  <figcaption>Following the lead vehicle (left), and the full route with the start, the lead car and the stop sign (right).</figcaption>
</figure>

## Where this applies

The same layering of behaviour, local path and speed carries over to delivery robots, agricultural vehicles working along rows, and autonomous yard tractors.
