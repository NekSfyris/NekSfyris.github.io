---
title: "An autonomous weeding robot in Gazebo"
summary: "A Thorvald field robot in ROS and Gazebo that drives crop rows with AMCL and DWA, finds weeds by colour in each crop, locates them on the map and sprays them."
area: "Agricultural robotics"
stack: ["ROS Melodic", "Python", "OpenCV", "AMCL", "move_base", "Gazebo"]
repo: "https://github.com/NekSfyris/weeding_bot"
order: 2
credits: "Runs on the Thorvald simulation and field world from the University of Lincoln's CMP9767M robotics module."
cover: "/media/weeding-bot/run-poster.webp"
coverAlt: "Thorvald robot in a simulated field spraying weeds between crop rows"
coverKind: "video"
coverVideo: "/media/weeding-bot/card.mp4"
published: 2026-11-29
---

Spraying only the weeds, not the whole field, cuts herbicide use and cost. That only works if a robot can drive the rows on its own, tell weeds from crops, and hit each weed accurately. This project does all three, in simulation, on the Thorvald agricultural robot.

## System design

A set of ROS nodes on top of the Thorvald simulation. The robot localizes in a mapped field, drives the crop rows one by one, finds weeds in its camera image and sprays them as the nozzle passes over.

### Localization and navigation

AMCL, a particle filter, tracks the robot's pose on a map of the field, starting from a published initial pose. Navigation goals for each row go to move_base, which plans globally with NavFn and drives locally with the Dynamic Window Approach (DWA). DWA samples velocity pairs the robot can reach within one control step, simulates each one for 1 second and scores it.

$$
J(v,\ \omega) = 32\,d_{\text{path}} + 20\,d_{\text{goal}} + 0.02\,c_{\text{obstacle}}
$$

The sample space is 20 linear by 40 angular velocities, limited to $v \le 0.2\ \mathrm{m/s}$ and $\lvert\omega\rvert \le 1.82\ \mathrm{rad/s}$. The large path weight keeps the robot on its row instead of cutting across the crop, and the goal tolerance is tight, $5\ \mathrm{cm}$ and $0.17\ \mathrm{rad}$, so it lines up with the next row. Obstacles are inflated around the robot's $1.34 \times 1.28\ \mathrm{m}$ footprint with an exponentially decaying cost.

$$
c(d) = 252\,e^{-2\,(d - r_{\text{in}})},
\qquad
d \le 1\ \mathrm{m}
$$

### Weed detection

The camera image is converted to HSV, blurred with a $17 \times 17$ Gaussian and thresholded. Each crop, two lettuce varieties and onions, gets its own colour bounds, chosen from the row the robot is in. Contours smaller than 350 pixels are discarded and overlapping boxes are merged.

### From pixel to map

The camera looks straight down from a known height, $Z = 0.493\ \mathrm{m}$ above the ground. Each weed's centre is rectified and back-projected through the pinhole model onto the ground plane.

$$
X = Z\,\frac{u - c_x}{f_x},
\qquad
Y = Z\,\frac{v - c_y}{f_y}
$$

The points are then transformed into the map frame with tf, so a weed keeps a fixed position as the robot moves.

### Spraying

The sprayer's pose in the map comes from tf at the image timestamp. A weed is sprayed when it is within $0.1\ \mathrm{m}$ of the nozzle along the direction of travel and within the nozzle's $0.5\ \mathrm{m}$ lateral reach. The nozzle then moves sideways by the offset $\Delta y$. Sprayed weeds are remembered, so a weed seen in several frames is sprayed once.

## Results

<figure class="media-wide">
  <video autoplay muted loop playsinline preload="none" poster="/media/weeding-bot/run-poster.webp" width="800" height="444"><source src="/media/weeding-bot/run.mp4" type="video/mp4"></video>
  <figcaption>The robot drives a row and sprays as it goes, with the camera’s detections shown on the left.</figcaption>
</figure>

<figure class="media-pair">
  <img src="/media/weeding-bot/detections-lettuce.webp" alt="Weeds boxed in the camera image between lettuce plants" width="641" height="414" loading="lazy">
  <img src="/media/weeding-bot/detections-onion.webp" alt="Weeds boxed in the camera image among onion plants" width="625" height="467" loading="lazy">
  <figcaption>Weed detections in a lettuce row (left) and an onion row (right).</figcaption>
</figure>

<figure class="media-wide">
  <img src="/media/weeding-bot/spraying.webp" alt="Thorvald robot leaving a trail of sprayed markers along a crop row" width="1422" height="517" loading="lazy">
  <figcaption>The trail of sprayed points behind the robot.</figcaption>
</figure>

## Limits and next steps

- **Detection.** Colour thresholds are tuned per crop and per light level. A small learned segmentation model generalizes across fields, weather and growth stages.
- **Flat ground.** Back-projection assumes the ground is a plane at a fixed height. Uneven fields need depth from the Kinect or a stereo camera.
- **Duplicates.** Weeds are matched by exact position. Merging detections within a small radius makes the spraying robust to detection noise.

## Applications

Precision spraying, mechanical weeding and crop scouting. The same structure of localize, drive the rows, detect and act fits most row-crop and greenhouse robots. For a real deployment, the colour thresholds would be replaced by a learned detector trained on the client’s own crops.
