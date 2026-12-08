---
title: "Camera trajectory from monocular visual odometry"
summary: "Feature-based visual odometry that recovers a car's path from its camera images alone, with SURF features, the essential matrix and RANSAC outlier rejection."
area: "Visual odometry"
stack: ["Python", "OpenCV", "SURF", "Essential matrix", "RANSAC"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/Monocular_Visual_Odometry"
order: 4
cover: "/media/monocular-visual-odometry/features.webp"
coverAlt: "Street scene with tracked image features marked in green"
published: 2026-11-29
---

Cameras are cheap, light and everywhere, which makes them the natural sensor for drones and small robots. Visual odometry turns a sequence of images into motion.

## System design

The pipeline estimates the camera's motion between every pair of consecutive frames and chains those motions into a trajectory.

### Features and matching

Keypoints and descriptors come from SURF, with a Hessian threshold of 500. ORB and BRIEF were tried as well. Descriptors are matched with FLANN on a k-d tree, asking for the two nearest neighbours of every descriptor, and a match is kept only if it passes Lowe's ratio test.

$$
\lVert \mathbf{d} - \mathbf{d}_1 \rVert < 0.6\,\lVert \mathbf{d} - \mathbf{d}_2 \rVert
$$

The test throws away features that look alike in several places, such as repeated windows or road markings. Those are the matches that would otherwise corrupt the motion estimate.

### Motion from epipolar geometry

For a camera that moves by rotation $\mathbf{R}$ and translation $\mathbf{t}$, every correct match between normalized image points $\hat{\mathbf{x}}_1$ and $\hat{\mathbf{x}}_2$ satisfies the epipolar constraint.

$$
\hat{\mathbf{x}}_2^{\top}\,\mathbf{E}\,\hat{\mathbf{x}}_1 = 0,
\qquad
\mathbf{E} = [\mathbf{t}]_\times\,\mathbf{R},
\qquad
\hat{\mathbf{x}} = \mathbf{K}^{-1}\begin{bmatrix} u \\ v \\ 1 \end{bmatrix}
$$

The essential matrix $\mathbf{E}$ is estimated with the five-point algorithm inside RANSAC, so outlier matches are rejected again. Decomposing $\mathbf{E}$ gives four possible $(\mathbf{R},\ \mathbf{t})$ pairs. The correct one is the only pair that puts the triangulated points in front of both cameras, which is the cheirality check.

### Building the trajectory

The estimated motion maps points from frame $k$ into frame $k+1$. The camera's own motion is its inverse, and the trajectory is the running product of those inverses.

$$
\mathbf{T}_{k,k+1} = \begin{bmatrix} \mathbf{R}^{\top} & -\mathbf{R}^{\top}\mathbf{t} \\ \mathbf{0}^{\top} & 1 \end{bmatrix},
\qquad
\mathbf{T}_{0,k+1} = \mathbf{T}_{0,k}\,\mathbf{T}_{k,k+1}
$$

The camera position at each frame is the translation part of $\mathbf{T}_{0,k}$.

### Scale

A single camera cannot measure distance. The epipolar constraint holds for any scaling of $\mathbf{t}$, so each step is recovered with $\lVert\mathbf{t}\rVert = 1$. The shape of the path is right, but its size is not, and each step's length is a guess.

## Results

<figure class="media-pair">
  <img src="/media/monocular-visual-odometry/features.webp" alt="Tracked features overlaid on a street scene" width="1004" height="736" loading="lazy">
  <img src="/media/monocular-visual-odometry/trajectory.webp" alt="Recovered 3D camera trajectory and its top-down projection" width="865" height="638" loading="lazy">
  <figcaption>Features tracked between frames (left) and the recovered camera trajectory (right).</figcaption>
</figure>

## Limits and next steps

- **Metric scale.** The dataset also provides depth for every frame. Lifting the first frame's matches to 3D and solving Perspective-n-Point, $\min_{\mathbf{R},\mathbf{t}} \sum_i \lVert \mathbf{u}_i - \pi\!\left(\mathbf{K}(\mathbf{R}\mathbf{X}_i + \mathbf{t})\right) \rVert^2$, gives each step in metres. On a real robot, an IMU or wheel odometry plays the same role.
- **Drift.** Chaining frame-to-frame motions accumulates error without bound. A local bundle adjustment over a window of keyframes, and loop closure, are what turn visual odometry into SLAM.

## Applications

This is the front end of every visual SLAM system, the topic of my thesis. It is also a fallback when GNSS is unavailable: indoor drones, inspection robots and vehicles in urban canyons.
