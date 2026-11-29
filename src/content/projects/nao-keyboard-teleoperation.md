---
title: "Keyboard teleoperation for the NAO humanoid"
summary: "A C++ ROS package to drive a NAO v5 robot’s base and head from the keyboard."
area: "Humanoid robotics"
stack: ["C++", "ROS Kinetic", "naoqi_driver"]
context: "Personal project"
repo: "https://github.com/NekSfyris/Nao-Keyboard-Teleoperation"
order: 10
cover: ""
coverAlt: ""
published: 2026-11-29
---

Every robot needs a reliable manual mode for testing, demos and recovery. This package gives the SoftBank NAO v5 humanoid one, using the keyboard and ROS.

## What I built

- **Base motion.** Forward, sideways and turning velocity commands published to `/cmd_vel`, with adjustable linear and angular scales.
- **Head motion.** Head yaw and pitch sent as joint-angle commands through `naoqi_driver`, in small steps for precise aiming.
- **A speech channel** for making the robot talk from the same tool.
- **Standard ROS packaging**, so it runs next to the robot’s driver with one launch file.

## Where this applies

Human-robot interaction research, demos and quick hardware checks. The same pattern of one safe, simple manual interface over the robot’s own drivers is worth having on any platform before autonomy is switched on.
