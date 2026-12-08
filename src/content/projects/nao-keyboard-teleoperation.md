---
title: "Keyboard teleoperation for the NAO humanoid"
summary: "A C++ ROS package that drives a NAO v5 humanoid's walking base and head from the keyboard, with a dedicated stop key and the robot announcing when it is ready."
area: "Humanoid robotics"
stack: ["C++", "ROS Kinetic", "naoqi_driver"]
repo: "https://github.com/NekSfyris/Nao-Keyboard-Teleoperation"
order: 10
cover: "/media/nao-keyboard-teleoperation/card-poster.webp"
coverAlt: "NAO humanoid walking across a robot football pitch"
coverKind: "video"
coverVideo: "/media/nao-keyboard-teleoperation/card.mp4"
published: 2026-11-29
---

Every robot needs a reliable manual mode for testing, demos and recovery. This package gives the SoftBank NAO v5 humanoid one, using the keyboard and ROS.

<figure class="media-wide">
  <video autoplay muted loop playsinline preload="none" poster="/media/nao-keyboard-teleoperation/walk-poster.webp" width="1080" height="674"><source src="/media/nao-keyboard-teleoperation/walk.mp4" type="video/mp4"></video>
  <figcaption>NAO walking on the lab’s robot football pitch.</figcaption>
</figure>

## System design

- **Base motion.** Forward, sideways and turning velocity commands published to `/cmd_vel`, with adjustable linear and angular scales.
- **Head motion.** Head yaw and pitch sent as joint-angle commands through `naoqi_driver`, in small steps for precise aiming.
- **A speech channel** for making the robot talk from the same tool.
- **Standard ROS packaging**, so it runs next to the robot’s driver with one launch file.

## Applications

Human-robot interaction research, demos and quick hardware checks. The same pattern of one safe, simple manual interface over the robot’s own drivers is worth having on any platform before autonomy is switched on.
