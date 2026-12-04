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

## The approach

The system couples two methods that fail in different ways.

- **DSO, a direct method**, uses every pixel with a usable gradient. It tracks well in low texture and under fast motion, but it drifts and cannot close loops.
- **ORB-SLAM2, a feature-based method**, builds a consistent map and closes loops, but it loses track more easily.

DSO tracks every frame and initialises the system. When it marginalizes a keyframe, it hands the pose and points to ORB-SLAM2, which refines them with bundle adjustment, maintains the map and closes loops.

<figure class="media-wide">
  <img src="/media/hybrid-visual-slam/system-overview.webp" alt="System diagram. DSO handles tracking and initialisation and passes marginalized keyframes to ORB-SLAM2, which handles local mapping, loop closing and relocalization" width="1378" height="619" loading="lazy">
  <figcaption>DSO tracks and initialises. ORB-SLAM2 maps, closes loops and relocalizes.</figcaption>
</figure>

## Taking it onto a real robot

The original system only read recorded datasets. Running it on NAO took three pieces of work.

- **Live camera input.** A new ROS node tracks the robot's camera stream in real time instead of reading image folders, with a live bridge from DSO to ORB-SLAM2.
- **Full camera calibration.** DSO needs the camera's response curve, its vignetting and the exposure time of every frame, and none of these are documented for NAO. The intrinsics came from a checkerboard calibration. For the photometric part, a ROS package records images with their exposure times while a Choregraphe behaviour sweeps the exposure, and TUM's calibration tools estimate the response curve and vignette from those recordings.
- **Pose from the robot's own motion.** An experimental node combines NAO's odometry with its head and neck joints to estimate the camera pose, as a first step towards fixing the scale of the map.

<figure class="media-wide">
  <img src="/media/hybrid-visual-slam/photometric-calibration.webp" alt="Estimated inverse response curve of the NAO camera, and its vignette map" width="864" height="360" loading="lazy">
  <figcaption>Photometric calibration of the NAO camera. The estimated response curve on the left, the vignette on the right.</figcaption>
</figure>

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

## Where this applies

The same problem appears on any robot that has to localize from a camera where GNSS is weak or absent: drones flying indoors or under structures, legged and wheeled robots in warehouses and buildings, and inspection platforms in tunnels and plants. Getting a camera calibrated properly, photometrically as well as geometrically, is often what separates a SLAM demo from a system that works in the field.
