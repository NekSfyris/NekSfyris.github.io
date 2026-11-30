---
title: "Drivable space, lanes and distance to cars from one camera"
summary: "Semantic segmentation and depth turned into a 3D ground plane, lane boundaries and the distance to vehicles ahead."
area: "Perception"
stack: ["Python", "OpenCV", "NumPy", "RANSAC"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/Road-and-Lane-Estimation"
order: 7
cover: "/media/road-lane-estimation/lanes-final.webp"
coverAlt: "Road scene with the estimated lane boundaries drawn in magenta"
published: 2026-11-29
---

A neural network’s segmentation tells you which pixels are road. A vehicle needs to know where the road is in metres. This project bridges the two.

## What I built

- **Pixels to 3D.** Each pixel’s x and y in the camera frame, computed from the depth map and the camera calibration matrix.
- **Ground plane.** A plane fitted with RANSAC to the 3D points labelled as road. RANSAC keeps the fit robust to the segmentation’s mistakes.
- **Lanes.** Lane markings found in the segmented image, merged and extrapolated into the two lane boundaries.
- **Distance to impact.** Detected cars filtered against the segmentation, then their distance read from the 3D points inside each box.

## Results

<figure class="media-trio">
  <img src="/media/road-lane-estimation/drivable.webp" alt="Drivable road area estimated from segmentation" width="367" height="275" loading="lazy">
  <img src="/media/road-lane-estimation/lanes.webp" alt="Estimated lane boundaries over the road image" width="373" height="288" loading="lazy">
  <img src="/media/road-lane-estimation/distance.webp" alt="Detected cars with their estimated distance" width="364" height="281" loading="lazy">
  <figcaption>Drivable space, lane boundaries, and the distance to each car ahead.</figcaption>
</figure>

## Where this applies

Camera-first perception for robots that drive on roads, paths or crop rows, wherever a full lidar is too costly and the camera has to provide geometry as well as labels.
