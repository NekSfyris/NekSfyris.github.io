---
title: "Occupancy grid mapping from 2D lidar"
summary: "A probabilistic map of free and occupied space, built scan by scan with an inverse sensor model and log-odds updates."
area: "Mapping"
stack: ["Python", "NumPy", "Inverse sensor model", "Log-odds"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/occupancy_grid_mapping_2DLidar"
order: 6
cover: "/media/occupancy-grid-mapping/occupancy-grid-belief-map-poster.webp"
coverAlt: "Occupancy grid belief map converging toward the true map"
coverKind: "video"
coverVideo: "/media/occupancy-grid-mapping/card.mp4"
published: 2026-11-29
---

Before a robot can plan, it needs to know which space is free. An occupancy grid splits the world into cells and keeps, for each one, a belief that it is occupied.

## What I built

- **Simulated lidar.** Range measurements generated from a moving vehicle against a known map, so every result can be checked against ground truth.
- **Inverse scanner model.** Each beam marks cells as likely free (in front of the return), likely occupied (at the return) or unknown (beyond it or outside the beam).
- **Log-odds updates.** Each scan updates every cell’s belief in log-odds form. This is cheap, numerically stable and easy to tune.

## Results

<figure class="media-trio">
  <video autoplay muted loop playsinline preload="none" poster="/media/occupancy-grid-mapping/ground-truth-poster.webp" width="432" height="288"><source src="/media/occupancy-grid-mapping/ground-truth.mp4" type="video/mp4"></video>
  <video autoplay muted loop playsinline preload="none" poster="/media/occupancy-grid-mapping/measured-belief-map-poster.webp" width="432" height="288"><source src="/media/occupancy-grid-mapping/measured-belief-map.mp4" type="video/mp4"></video>
  <video autoplay muted loop playsinline preload="none" poster="/media/occupancy-grid-mapping/occupancy-grid-belief-map-poster.webp" width="432" height="288"><source src="/media/occupancy-grid-mapping/occupancy-grid-belief-map.mp4" type="video/mp4"></video>
  <figcaption>Ground truth, the beliefs from a single scan, and the accumulated occupancy grid converging toward the true map.</figcaption>
</figure>

## Where this applies

Costmaps for navigation stacks such as ROS 2 Nav2, obstacle maps for agricultural and warehouse robots, and the local maps a drone uses for avoidance.
