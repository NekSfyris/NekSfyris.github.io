---
title: "Wheel odometry and lidar landmarks fused with an EKF"
summary: "A mobile robot's 2D pose estimated with an extended Kalman filter, fusing wheel odometry with lidar range and bearing to known landmarks, tuned on ground truth."
area: "Localization"
stack: ["Python", "NumPy", "Extended Kalman filter"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/EKF_Lidar_Odometry"
order: 5
cover: "/media/ekf-lidar-odometry/estimated.webp"
coverAlt: "Estimated figure-eight trajectory and heading of a mobile robot"
published: 2026-11-29
---

This is the classic localization set-up for a wheeled robot in a mapped space. Wheel odometry gives smooth motion but drifts without limit. A 2D lidar sees landmarks whose positions are known. An extended Kalman filter combines the two.

## System design

The filter estimates the planar pose $\mathbf{x} = [x,\ y,\ \theta]^{\top}$ of the robot. Wheel odometry drives the prediction, and every lidar return from a known landmark corrects it.

### Motion model

The robot is modelled as a unicycle driven by its measured forward speed $v$ and turn rate $\omega$. Noise enters through those inputs, because the wheel encoders are what is noisy.

$$
\mathbf{x}_k = \mathbf{x}_{k-1} + \Delta t \begin{bmatrix} \cos\theta_{k-1} & 0 \\ \sin\theta_{k-1} & 0 \\ 0 & 1 \end{bmatrix} \left( \begin{bmatrix} v_{k-1} \\ \omega_{k-1} \end{bmatrix} + \mathbf{w}_{k-1} \right),
\qquad
\mathbf{w} \sim \mathcal{N}\!\left(\mathbf{0},\ \mathrm{diag}(\sigma_v^2,\ \sigma_\omega^2)\right)
$$

Linearizing around the current estimate gives the two Jacobians used to propagate the covariance.

$$
\mathbf{F}_{k-1} = \begin{bmatrix} 1 & 0 & -\Delta t\, v_{k-1}\sin\theta_{k-1} \\ 0 & 1 & \Delta t\, v_{k-1}\cos\theta_{k-1} \\ 0 & 0 & 1 \end{bmatrix},
\qquad
\mathbf{L}_{k-1} = \Delta t \begin{bmatrix} \cos\theta_{k-1} & 0 \\ \sin\theta_{k-1} & 0 \\ 0 & 1 \end{bmatrix}
$$

$$
\check{\mathbf{P}}_k = \mathbf{F}_{k-1}\hat{\mathbf{P}}_{k-1}\mathbf{F}_{k-1}^{\top} + \mathbf{L}_{k-1}\mathbf{Q}\,\mathbf{L}_{k-1}^{\top}
$$

The third column of $\mathbf{F}$ is the important one. A heading error $\delta\theta$ turns into a sideways position error of about $\Delta t\, v\, \delta\theta$ at every step, which is why odometry alone drifts faster at speed.

### Measurement model

The lidar sits a distance $d$ ahead of the robot's centre, and each return gives the range and bearing to a landmark at a known position $(x_l,\ y_l)$.

$$
d_x = x_l - x - d\cos\theta,
\qquad
d_y = y_l - y - d\sin\theta
$$

$$
\mathbf{y} = \begin{bmatrix} \sqrt{d_x^2 + d_y^2} \\ \operatorname{atan2}(d_y,\ d_x) - \theta \end{bmatrix} + \mathbf{n},
\qquad
\mathbf{n} \sim \mathcal{N}\!\left(\mathbf{0},\ \mathrm{diag}(\sigma_r^2,\ \sigma_b^2)\right)
$$

With $r^2 = d_x^2 + d_y^2$, the measurement Jacobian is the following.

$$
\mathbf{H} = \begin{bmatrix}
-\dfrac{d_x}{r} & -\dfrac{d_y}{r} & \dfrac{d\,(d_x\sin\theta - d_y\cos\theta)}{r} \\[2ex]
\dfrac{d_y}{r^2} & -\dfrac{d_x}{r^2} & -1 - \dfrac{d\,(d_x\cos\theta + d_y\sin\theta)}{r^2}
\end{bmatrix}
$$

Keeping the sensor offset $d$ in the model is a deliberate choice. Without it, the range row has no dependence on heading at all. With it, every range measurement also carries information about $\theta$.

### Update and tuning

Each landmark is processed as its own update. With independent measurement noise this gives the same answer as one stacked update, and it keeps every inversion at $2 \times 2$.

$$
\mathbf{K}_k = \check{\mathbf{P}}_k\mathbf{H}^{\top}\left(\mathbf{H}\check{\mathbf{P}}_k\mathbf{H}^{\top} + \mathbf{R}\right)^{-1},
\qquad
\hat{\mathbf{x}}_k = \check{\mathbf{x}}_k + \mathbf{K}_k\left(\mathbf{y}_k - h(\check{\mathbf{x}}_k)\right),
\qquad
\hat{\mathbf{P}}_k = \left(\mathbf{I} - \mathbf{K}_k\mathbf{H}\right)\check{\mathbf{P}}_k
$$

Headings and bearings are wrapped to $(-\pi,\ \pi]$ after every step. The noise was tuned against ground truth rather than taken as given. The input variances were raised to $0.01$, above the measured $0.004$ and $0.008$, so the filter does not over-trust the wheels. The range variance is $0.01\ \mathrm{m^2}$, and the bearing variance was set deliberately high at $10\ \mathrm{rad^2}$, so the correction leans on range.

## Results

<figure class="media-pair">
  <img src="/media/ekf-lidar-odometry/estimated.webp" alt="Estimated x-y trajectory and heading over time" width="515" height="707" loading="lazy">
  <img src="/media/ekf-lidar-odometry/groundtruth.webp" alt="Ground-truth x-y trajectory and heading over time" width="1239" height="451" loading="lazy">
  <figcaption>The estimated path (left) against ground truth (right): the figure-eight and the heading history match.</figcaption>
</figure>

## Limits and next steps

- **Bearing innovation.** Wrapping the difference $\mathbf{y}_k - h(\check{\mathbf{x}}_k)$ itself, not only each angle, would make a smaller bearing variance safe and let the filter use bearings fully.
- **Data association.** Landmark identities are given by the dataset. A deployed system has to associate returns with landmarks, usually with a Mahalanobis gate on each innovation.
- **Numerical safety.** The Joseph form of the covariance update keeps $\mathbf{P}$ symmetric and positive definite over long runs.

## Applications

Warehouse AMRs, lawn and agricultural robots on known plots, and any indoor platform with fiducials or mapped features. The same structure carries over to UWB beacons, AprilTags or reflectors.
