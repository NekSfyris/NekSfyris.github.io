---
title: "IMU, GNSS and lidar fusion with an error-state Kalman filter"
summary: "A vehicle pose estimator that keeps working through a bad calibration and a full loss of GNSS and lidar."
area: "Sensor fusion"
stack: ["Python", "NumPy", "Error-state EKF", "Quaternions"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/ESEKF_IMU_GNSS_Lidar"
order: 3
cover: "/media/esekf/phase3_1.webp"
coverAlt: "Estimated and ground-truth 3D trajectory of a vehicle during a sensor dropout"
published: 2026-11-29
---

Every autonomous vehicle has to answer one question many times a second: where am I, and how sure am I? This project answers it by fusing three sensors that fail in different ways. The IMU is fast but drifts. GNSS is absolute but slow and easily blocked. Lidar is precise but only as good as its calibration to the rest of the vehicle.

## What I built

A full 10-state error-state extended Kalman filter (ES-EKF) for position, velocity and orientation, with orientation held as a quaternion.

- **Prediction.** IMU specific force and angular rate propagate the state forward at the IMU rate, with process noise scaled by the time step.
- **Correction.** GNSS and lidar position fixes correct the state whenever they arrive. Each one goes through the same measurement update with its own noise variance.
- **Error state.** The filter estimates the small error between the propagated and true state, then injects it back. This keeps the orientation maths well behaved.

I tested it in three scenarios.

1. **A fair test.** All sensors healthy and correctly calibrated.
2. **Miscalibration.** The lidar-to-IMU transform is wrong. The fix was tuning the noise variances so the filter trusts the corrupted lidar less.
3. **Sensor dropout.** GNSS and lidar disappear together, so the filter has to survive on the IMU alone.

## Results

<figure class="media-pair">
  <img src="/media/esekf/phase1_1.webp" alt="Estimated trajectory tracking ground truth closely with all sensors healthy" width="640" height="480" loading="lazy">
  <img src="/media/esekf/phase1_2.webp" alt="Position and orientation error plots inside their three-sigma bounds" width="640" height="480" loading="lazy">
  <figcaption>Healthy sensors: the estimate (blue) follows ground truth, and the errors stay inside the filter’s own three-sigma bounds (red), so its confidence is honest.</figcaption>
</figure>

<figure class="media-pair">
  <img src="/media/esekf/phase3_1.webp" alt="Trajectory estimate drifting away from ground truth during the sensor dropout" width="640" height="480" loading="lazy">
  <img src="/media/esekf/phase3_2.webp" alt="Error plots with uncertainty bounds widening during the dropout" width="640" height="480" loading="lazy">
  <figcaption>Dropout: once GNSS and lidar vanish, the uncertainty bounds widen right away. The filter knows it is guessing, and it recovers when the fixes return.</figcaption>
</figure>

I re-ran the dropout case from the repository to get figures for this page. Before the outage, the 3D position error is 0.33 m RMS. GNSS is then lost for 7.0 s and lidar for 5.6 s. On the IMU alone, the error grows to 2.12 m by the end of the ground-truth record.

## Where this applies

Drones flying under bridges or near buildings, ground robots moving between open field and sheds, and vehicles in tunnels all face the same problem. A fusion stack that fails gracefully, and reports its own uncertainty correctly, is what lets the planner above it make safe decisions.
