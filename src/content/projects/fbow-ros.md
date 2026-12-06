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

## System design

A ROS node subscribes to a camera stream, picks keyframes at a fixed interval, converts each one to grayscale and extracts up to 3,000 ORB features. Each keyframe is then turned into a bag-of-words vector and compared with every place stored so far.

### From descriptors to words

The vocabulary is a tree built by hierarchical k-means on ORB descriptors, with branching factor $k = 10$ and $L = 6$ levels, so it holds up to $k^L = 10^6$ visual words. A descriptor is assigned to a word by descending the tree and choosing the closest child, by Hamming distance, at each level.

$$
\text{comparisons per descriptor} = k \cdot L = 60
\qquad
\text{instead of}\ \ k^{L} = 10^{6}
$$

That logarithmic lookup is what makes the conversion fast enough to run on every keyframe.

### Scoring two places

Each image becomes a sparse vector $\mathbf{v}$ whose entries are the weights of the words it contains. Words that appear in many places carry little information, so the vocabulary weights them down. The vector is normalized to unit length, and two places are compared with the L2-based score of Nistér and Stewénius.

$$
s(\mathbf{v},\ \mathbf{w}) = 1 - \tfrac{1}{\sqrt{2}}\,\lVert \mathbf{v} - \mathbf{w} \rVert_2 = 1 - \sqrt{1 - \mathbf{v}^{\top}\mathbf{w}},
\qquad
\lVert\mathbf{v}\rVert = \lVert\mathbf{w}\rVert = 1
$$

The score lies between 0 and 1, and because both vectors are sparse the dot product only touches the words the two images share.

### Place decisions

The best score $s^{*}$ against all stored places decides what happens to the keyframe.

$$
\text{decision} =
\begin{cases}
\text{seen before} & \text{if } s^{*} \ge 0.07 \\
\text{new place, stored} & \text{if } s^{*} \le 0.005 \\
\text{ignored} & \text{otherwise}
\end{cases}
$$

The gap between the two thresholds is deliberate. Frames that are neither clearly new nor clearly familiar are not stored, which keeps ambiguous views out of the place database.

### A vocabulary for the site

The vocabulary was trained on images recorded on site with an Intel RealSense D435. The README documents the steps so anyone can repeat them for their own environment.

## Limits and next steps

- **Search cost.** Each keyframe is compared with every stored place, which grows linearly with the map. An inverted index, from each word to the places that contain it, keeps queries fast on large maps.
- **Verification.** A high score is a candidate, not a proof. Production loop closure confirms it with temporal consistency over several frames and a geometric check, such as RANSAC on the matched features.
- **Normalized scores.** Raw scores depend on the scene. Dividing by the score between consecutive frames makes one threshold work across environments.

## Applications

Loop closure and relocalization for robots that revisit the same spaces, such as warehouses, farms, inspection routes and buildings. Training the vocabulary on the deployment site, as here, often matters more than the algorithm.
