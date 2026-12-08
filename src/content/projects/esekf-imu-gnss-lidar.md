---
title: "IMU, GNSS and lidar fusion with an error-state Kalman filter"
summary: "An error-state Kalman filter that fuses IMU, GNSS and lidar into a vehicle pose, and keeps working through a bad calibration and a full loss of GNSS and lidar."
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

## System design

The estimator is an error-state extended Kalman filter (ES-EKF). It runs at the IMU rate, predicts with the inertial data and corrects with GNSS and lidar positions whenever they arrive.

### State and error state

The filter carries two states. The nominal state holds position, velocity and orientation, with orientation as a unit quaternion.

$$
\mathbf{x} = \begin{bmatrix} \mathbf{p} \\ \mathbf{v} \\ \mathbf{q} \end{bmatrix} \in \mathbb{R}^{10},
\qquad
\delta\mathbf{x} = \begin{bmatrix} \delta\mathbf{p} \\ \delta\mathbf{v} \\ \delta\boldsymbol{\phi} \end{bmatrix} \in \mathbb{R}^{9}
$$

The Kalman filter itself only ever estimates the small error $\delta\mathbf{x}$. This is the key architectural decision. A quaternion has four numbers for three degrees of freedom and must stay at unit length, which a plain EKF update would break. The orientation error $\delta\boldsymbol{\phi}$ is a minimal three-parameter rotation, it always stays close to zero, and so the linearization is accurate and free of singularities.

### Prediction from the IMU

Each IMU sample of specific force $\mathbf{f}$ and angular rate $\boldsymbol{\omega}$ propagates the nominal state over the step $\Delta t$. $\mathbf{C}_{ns}$ is the rotation from the sensor to the navigation frame and $\mathbf{g}$ is gravity.

$$
\begin{aligned}
\mathbf{p}_k &= \mathbf{p}_{k-1} + \Delta t\,\mathbf{v}_{k-1} + \tfrac{\Delta t^2}{2}\left(\mathbf{C}_{ns}\mathbf{f}_{k-1} + \mathbf{g}\right) \\
\mathbf{v}_k &= \mathbf{v}_{k-1} + \Delta t\left(\mathbf{C}_{ns}\mathbf{f}_{k-1} + \mathbf{g}\right) \\
\mathbf{q}_k &= \mathbf{q}_{k-1} \otimes \mathbf{q}\!\left(\boldsymbol{\omega}_{k-1}\Delta t\right)
\end{aligned}
$$

The rotation increment is composed on the right because the gyroscope measures in the body frame. The error covariance is propagated with the linearized error dynamics.

$$
\mathbf{P}_k = \mathbf{F}_{k-1}\mathbf{P}_{k-1}\mathbf{F}_{k-1}^{\top} + \mathbf{L}\,\mathbf{Q}_{k-1}\mathbf{L}^{\top},
\qquad
\mathbf{F}_{k-1} = \begin{bmatrix} \mathbf{I} & \Delta t\,\mathbf{I} & \mathbf{0} \\ \mathbf{0} & \mathbf{I} & -\mathbf{C}_{ns}[\mathbf{f}_{k-1}]_\times\Delta t \\ \mathbf{0} & \mathbf{0} & \mathbf{I} \end{bmatrix}
$$

$$
\mathbf{L} = \begin{bmatrix} \mathbf{0}_{3\times6} \\ \mathbf{I}_{6} \end{bmatrix},
\qquad
\mathbf{Q}_{k-1} = \Delta t^2 \begin{bmatrix} \sigma_f^2\,\mathbf{I}_3 & \mathbf{0} \\ \mathbf{0} & \sigma_\omega^2\,\mathbf{I}_3 \end{bmatrix}
$$

The term $-\mathbf{C}_{ns}[\mathbf{f}]_\times$ is where orientation error leaks into velocity. A small tilt makes the filter project gravity and acceleration onto the wrong axes, and that is exactly the coupling that lets GNSS and lidar position fixes correct orientation, even though neither sensor measures it.

### Correction from GNSS and lidar

Lidar positions first go through the lidar-to-IMU extrinsic calibration, $\mathbf{y}_{li} = \mathbf{C}_{li}\,\mathbf{p}_{l} + \mathbf{t}_{li}$. Both sensors then share one measurement model, which observes position only.

$$
\mathbf{y}_k = \mathbf{p}_k + \boldsymbol{\nu}_k,
\qquad
\mathbf{H} = \begin{bmatrix} \mathbf{I}_3 & \mathbf{0} & \mathbf{0} \end{bmatrix},
\qquad
\boldsymbol{\nu}_k \sim \mathcal{N}\!\left(\mathbf{0},\ \sigma_{s}^2\mathbf{I}_3\right)
$$

$$
\mathbf{K}_k = \check{\mathbf{P}}_k\mathbf{H}^{\top}\left(\mathbf{H}\check{\mathbf{P}}_k\mathbf{H}^{\top} + \mathbf{R}_s\right)^{-1},
\qquad
\delta\hat{\mathbf{x}}_k = \mathbf{K}_k\left(\mathbf{y}_k - \check{\mathbf{p}}_k\right),
\qquad
\hat{\mathbf{P}}_k = \left(\mathbf{I} - \mathbf{K}_k\mathbf{H}\right)\check{\mathbf{P}}_k
$$

The estimated error is then injected into the nominal state and reset to zero. Position and velocity are added directly, and the orientation error is composed as a small rotation, $\hat{\mathbf{q}}_k = \check{\mathbf{q}}_k \otimes \mathbf{q}(\delta\hat{\boldsymbol{\phi}}_k)$, so the quaternion stays a valid unit rotation.

Each sensor gets its own variance $\sigma_s^2$ in $\mathbf{R}_s$, and that is the main tuning lever. The filter was tested in three scenarios.

1. **A fair test.** All sensors healthy and correctly calibrated.
2. **Miscalibration.** The lidar-to-IMU rotation is wrong. Raising the lidar variance from 1 to 100 makes the filter trust the corrupted lidar less, and lowering the gyroscope noise from 0.25 to 0.001 makes it trust the orientation it propagates more.
3. **Sensor dropout.** GNSS and lidar disappear together. With no updates, $\mathbf{P}$ grows at every step through $\mathbf{L}\mathbf{Q}\mathbf{L}^{\top}$, and velocity error integrates into position, so the bounds widen faster than linearly. This is the honest behaviour a planner needs to see.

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

## Limits and next steps

- **IMU biases.** Accelerometer and gyroscope biases are not in the state. A production filter adds them, giving a 15-state error vector, since uncorrected bias is the main driver of drift during an outage.
- **Outlier gating.** A Mahalanobis distance test on each innovation, $\mathbf{r}^{\top}\mathbf{S}^{-1}\mathbf{r} < \chi^2_{3,\alpha}$, would reject a bad lidar fix automatically instead of relying on a hand-tuned variance.
- **Numerical safety.** The Joseph form of the covariance update, $(\mathbf{I}-\mathbf{K}\mathbf{H})\check{\mathbf{P}}(\mathbf{I}-\mathbf{K}\mathbf{H})^{\top} + \mathbf{K}\mathbf{R}\mathbf{K}^{\top}$, keeps $\mathbf{P}$ symmetric and positive definite over long runs.

## Applications

Drones flying under bridges or near buildings, ground robots moving between open field and sheds, and vehicles in tunnels all face the same problem. A fusion stack that fails gracefully, and reports its own uncertainty correctly, is what lets the planner above it make safe decisions.
