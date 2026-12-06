---
title: "Hybrid visual SLAM running live on a NAO humanoid"
summary: "Real-time monocular SLAM on a walking robot, combining a direct and a feature-based method, with full geometric and photometric camera calibration."
area: "Visual SLAM"
stack: ["C++", "ROS", "DSO", "ORB-SLAM2", "OpenCV", "Choregraphe"]
repo: "https://github.com/NekSfyris/hybrid_visual_slam"
order: 0
cover: "/media/hybrid-visual-slam/amphitheater-poster.webp"
coverAlt: "Live SLAM views from the NAO robot, with the camera frame, the keyframe map and the DSO trajectory"
coverKind: "video"
coverVideo: "/media/hybrid-visual-slam/card.mp4"
published: 2026-12-03
credits: "Built on LCSD-SLAM by S. H. Lee and J. Civera, which couples DSO and ORB-SLAM2. Diploma thesis, Technical University of Crete, 2019."
---

A robot that walks has a hard time knowing where it is. The camera shakes with every step, the light changes from room to room, and a single camera cannot tell how big the world is. This project runs a hybrid visual SLAM system live on the NAO humanoid, using only its head camera, while the robot walks through corridors, labs, stairways and outdoor spaces.

## System design

The system couples two methods that fail in different ways.

- **DSO, a direct method**, uses every pixel with a usable gradient. It tracks well in low texture and under fast motion, but it drifts and cannot close loops.
- **ORB-SLAM2, a feature-based method**, builds a consistent map and closes loops, but it loses track more easily.

DSO tracks every frame and initializes the system. When it marginalizes a keyframe, it hands the pose and points to ORB-SLAM2, which refines them with bundle adjustment, maintains the map and closes loops.

### The direct front end

DSO estimates poses and inverse depths by minimizing a photometric error directly on image intensities. A point $\mathbf{p}$ hosted in frame $i$ with inverse depth $d_{\mathbf{p}}$ is projected into frame $j$ by $\mathbf{p}' = \Pi_c\!\left(\mathbf{R}\,\Pi_c^{-1}(\mathbf{p},\ d_{\mathbf{p}}) + \mathbf{t}\right)$, and its error is summed over a small pattern $\mathcal{N}_{\mathbf{p}}$ of 8 pixels around it.

$$
E_{\mathbf{p}j} = \sum_{\mathbf{q}\,\in\,\mathcal{N}_{\mathbf{p}}} w_{\mathbf{q}} \left\lVert \left(I_j[\mathbf{q}'] - b_j\right) - \frac{t_j\,e^{a_j}}{t_i\,e^{a_i}}\left(I_i[\mathbf{q}] - b_i\right) \right\rVert_{\gamma}
$$

The exposure times $t_i,\ t_j$ and the affine brightness terms $a,\ b$ absorb lighting changes between frames, $\lVert\cdot\rVert_{\gamma}$ is the Huber norm, and the weight $w_{\mathbf{q}}$ lowers the influence of pixels with high gradient. The total energy over a sliding window of keyframes is minimized with Gauss-Newton, and old keyframes are marginalized with the Schur complement so their information is kept without keeping their variables.

This is why the photometric calibration below matters. The model compares raw intensities, so the camera's response and vignetting have to be removed first, and the exposure time has to be known for every frame.

### The feature-based back end

ORB-SLAM2 re-observes the same keyframes with ORB features and refines poses $\mathbf{T}_k$ and map points $\mathbf{X}_j$ with bundle adjustment, a robust least-squares fit of reprojection errors.

$$
\min_{\{\mathbf{T}_k\},\,\{\mathbf{X}_j\}} \ \sum_{k,\,j} \rho\!\left( \left\lVert \mathbf{x}_{kj} - \pi\!\left(\mathbf{T}_k\,\mathbf{X}_j\right) \right\rVert^2_{\boldsymbol{\Sigma}_{kj}^{-1}} \right)
$$

With one camera, scale is unobservable and drifts along the trajectory. Loop closures are therefore solved as similarity transforms, which correct rotation, translation and scale together.

$$
\mathbf{S} = \begin{bmatrix} s\,\mathbf{R} & \mathbf{t} \\ \mathbf{0}^{\top} & 1 \end{bmatrix} \in \mathrm{Sim}(3)
$$

The correction is spread over the whole trajectory with a pose graph optimization, followed by a global bundle adjustment.

### Why couple them this way

DSO's dense photometric tracking is the part that survives a walking robot's camera shake and the low-texture walls of corridors. ORB-SLAM2's descriptors are the part that can recognize a place again from a different viewpoint. Passing marginalized keyframes from one to the other gives each method the job it does best.

## Hardware integration

The original system only read recorded datasets. Running it on NAO took three pieces of work.

- **Live camera input.** A new ROS node tracks the robot's camera stream in real time instead of reading image folders, with a live bridge from DSO to ORB-SLAM2.
- **Full camera calibration.** DSO needs the camera's response curve, its vignetting and the exposure time of every frame, and none of these are documented for NAO. The intrinsics came from a checkerboard calibration. For the photometric part, a ROS package records images with their exposure times while a Choregraphe behaviour sweeps the exposure, and TUM's calibration tools estimate the response curve and vignette from those recordings.
- **Pose from the robot's own motion.** An experimental node combines NAO's odometry with its head and neck joints to estimate the camera pose, as a first step towards fixing the scale of the map.

<figure class="media-wide">
  <img src="/media/hybrid-visual-slam/photometric-calibration.webp" alt="Estimated inverse response curve of the NAO camera, and its vignette map" width="864" height="360" loading="lazy">
  <figcaption>Photometric calibration of the NAO camera. The estimated response curve on the left, the vignette on the right.</figcaption>
</figure>


The photometric model DSO relies on describes each observed intensity as the scene irradiance $B$, attenuated by the lens vignette $V$, scaled by the exposure time $t$ and passed through the camera's nonlinear response $G$.

$$
I(\mathbf{x}) = G\big(t\,V(\mathbf{x})\,B(\mathbf{x})\big)
\qquad \Longrightarrow \qquad
I'(\mathbf{x}) = t\,B(\mathbf{x}) = \frac{G^{-1}\big(I(\mathbf{x})\big)}{V(\mathbf{x})}
$$

With $G$ and $V$ estimated from the exposure sweep, every frame is corrected to $I'$ before tracking, and the recorded exposure times enter the energy above. The geometric calibration gave focal lengths of $555.9$ and $557.9$ pixels at $640 \times 480$.

## Results

<figure class="media-wide">
  <video autoplay muted loop playsinline preload="none" poster="/media/hybrid-visual-slam/amphitheater-poster.webp" width="1100" height="628"><source src="/media/hybrid-visual-slam/amphitheater.mp4" type="video/mp4"></video>
  <figcaption>NAO climbing stairs and mapping an outdoor amphitheater live. The ORB-SLAM2 camera view and map are on top, the DSO map and trajectory below, sped up 7 times.</figcaption>
</figure>

<figure class="media-wide">
  <img src="/media/hybrid-visual-slam/amphitheater-loop-closure.webp" alt="Amphitheater map before and after loop closure" width="1357" height="466" loading="lazy">
  <figcaption>Loop closure in the amphitheater. Drift made part of the map overwrite itself, then a detected loop and a global bundle adjustment pulled the two ends of the trajectory back together.</figcaption>
</figure>

<figure class="media-wide">
  <video autoplay muted loop playsinline preload="none" poster="/media/hybrid-visual-slam/outdoor-poster.webp" width="1280" height="730"><source src="/media/hybrid-visual-slam/outdoor.mp4" type="video/mp4"></video>
  <figcaption>From a covered parking area out onto a garden path, with large changes in light, sped up 12 times.</figcaption>
</figure>

<figure class="media-pair">
  <img src="/media/hybrid-visual-slam/corridor-loop.webp" alt="Indoor loop map with three turns and a large change in brightness" width="1357" height="603" loading="lazy">
  <img src="/media/hybrid-visual-slam/stairway.webp" alt="Reconstruction of a stairway climbed by the robot" width="1357" height="698" loading="lazy">
  <figcaption>An indoor loop with three 90 degree turns and a large change in brightness (left), and a stairway, where keyframes have to be created quickly to capture the change in height (right).</figcaption>
</figure>

<figure class="media-wide">
  <img src="/media/hybrid-visual-slam/lab-robots.webp" alt="Dense reconstruction of robots on a lab table" width="1357" height="656" loading="lazy">
  <figcaption>Mapping the robots in the Kouretes lab. Seeing the same scene from many viewpoints gives a denser map than expected from a sparse method.</figcaption>
</figure>

Strong reflections, as in a classroom, could break the coupled map even when tracking held, and a poor initialisation could leave the map at the wrong scale, the usual weakness of a single camera.

## Applications

The same problem appears on any robot that has to localize from a camera where GNSS is weak or absent: drones flying indoors or under structures, legged and wheeled robots in warehouses and buildings, and inspection platforms in tunnels and plants. Getting a camera calibrated properly, photometrically as well as geometrically, is often what separates a SLAM demo from a system that works in the field.
