---
title: "An autonomous weeding robot in Gazebo"
summary: "A Thorvald field robot that drives the crop rows, finds weeds by colour in each crop and sprays each one."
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

## What I built

A set of ROS nodes on top of the Thorvald simulation.

- **Localization.** AMCL on a map of the field, started from a published initial pose so the robot knows where it is from the first second.
- **Navigation.** A mover node sends row-by-row goals to move_base, with costmaps tuned for driving between crop rows. It publishes which row the robot is in.
- **Weed detection.** The camera image goes through HSV thresholding, blurring and contour filtering. Each crop (two lettuce varieties and onions) gets its own colour bounds, picked by the row the robot is in.
- **Targeting.** Each weed’s image position is projected into the map frame as a point cloud. Duplicates of weeds already sprayed are filtered out.
- **Spraying.** A ROS service moves the nozzle across to each target and marks the sprayed spot.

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

## Where this applies

Precision spraying, mechanical weeding and crop scouting. The same structure of localize, drive the rows, detect and act fits most row-crop and greenhouse robots. For a real deployment, the colour thresholds would be replaced by a learned detector trained on the client’s own crops.
