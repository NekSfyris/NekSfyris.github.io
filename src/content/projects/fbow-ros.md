---
title: "Place recognition for visual SLAM: a ROS wrapper for FBoW"
summary: "A ROS node that recognises places a robot has seen before from its camera, using a vocabulary built from my own RealSense recordings."
area: "Visual SLAM"
stack: ["C++", "ROS", "OpenCV", "FBoW", "Intel RealSense D435"]
repo: "https://github.com/NekSfyris/fbow_ros"
order: 8
cover: "/media/fbow-ros/place-recognition.webp"
coverAlt: "Diagram of a robot driving a loop. The current camera view shares visual words with an earlier keyframe, so the place is recognised as seen before"
published: 2026-11-29
---

Every SLAM system drifts. Loop closure is how it corrects itself: when the robot comes back to a place it has seen, it recognises it and pulls the map back into line. Fast bag-of-words (FBoW) is a quick way to do that recognition, and this package puts it inside ROS.

## What I built

- **A ROS node** that subscribes to a camera stream, converts each frame to grayscale and extracts up to 3,000 ORB features.
- **Bag-of-words scoring.** Each keyframe’s descriptors become a bag-of-words vector, scored against every place stored so far.
- **Place decisions.** Two configurable thresholds decide whether a frame is a place the robot has seen before or a new place to add to memory. Frames in between are ignored instead of forcing a guess.
- **A custom vocabulary.** I recorded my own environment with an Intel RealSense D435, turned the recording into an image set and trained a vocabulary from it (k=10, 6 levels). The README documents the steps so anyone can repeat them for their own site.

## Where this applies

Loop closure and relocalization for robots that revisit the same spaces, such as warehouses, farms, inspection routes and buildings. Training the vocabulary on the deployment site, as here, often matters more than the algorithm.
