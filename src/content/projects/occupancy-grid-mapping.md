---
title: "Occupancy grid mapping from 2D lidar"
summary: "A probabilistic map of free and occupied space from 2D lidar, built scan by scan with an inverse sensor model and log-odds Bayesian updates for each cell."
area: "Mapping"
stack: ["Python", "NumPy", "Inverse sensor model", "Log-odds"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/occupancy_grid_mapping_2DLidar"
order: 6
cover: "/media/occupancy-grid-mapping/occupancy-grid-belief-map-poster.webp"
coverAlt: "Occupancy grid belief map converging toward the true map"
coverKind: "video"
coverVideo: "/media/occupancy-grid-mapping/card.mp4"
published: 2026-11-29
---

Before a robot can plan, it needs to know which space is free. An occupancy grid splits the world into cells and keeps, for each one, a belief that it is occupied.

## System design

The map is a grid of cells, each holding the probability that it is occupied. The vehicle's pose is known, so the problem is pure mapping.

### Log-odds updates

Each cell is treated as an independent binary Bayes filter in a static world. Written in log-odds, the update becomes a single addition per cell.

$$
\ell_t(m_i) = \ell_{t-1}(m_i) + \log\frac{p(m_i \mid z_t,\ x_t)}{1 - p(m_i \mid z_t,\ x_t)} - \ell_0,
\qquad
\ell_0 = \log\frac{0.5}{0.5} = 0
$$

The probability is recovered only when it is needed.

$$
p(m_i) = \frac{e^{\ell(m_i)}}{1 + e^{\ell(m_i)}}
$$

This form is the reason the method scales. There are no products of small probabilities to underflow, and no normalization step.

### Inverse sensor model

Each scan has 16 beams across $\pm 0.4\ \mathrm{rad}$, with a maximum range of 30 cells. For a cell at range $r$ and relative bearing $\phi$, the model uses the beam $k$ closest in bearing, with measured range $z_k$.

$$
p(m_i \mid z_t,\ x_t) =
\begin{cases}
0.5 & \text{if } r > \min\!\left(r_{\max},\ z_k + \tfrac{\alpha}{2}\right) \text{ or } \lvert \phi - \phi_k \rvert > \tfrac{\beta}{2} \\[1ex]
0.7 & \text{if } z_k < r_{\max} \text{ and } \lvert r - z_k \rvert < \tfrac{\alpha}{2} \\[1ex]
0.3 & \text{if } r < z_k
\end{cases}
$$

Here $\alpha = 1$ cell is the assumed obstacle thickness and $\beta = 0.05\ \mathrm{rad}$ is the beam width. A beam that reaches maximum range marks nothing as occupied, because it hit nothing.

### How fast the map converges

Every scan that sees a cell as occupied adds $\log(0.7/0.3) \approx 0.85$ to its log-odds. After $n$ agreeing scans the cell's probability is the following.

$$
p_n = \frac{0.7^n}{0.7^n + 0.3^n}
$$

Three agreeing scans already give $p \approx 0.93$. The choice of $0.7$ and $0.3$ sets this trade-off between a map that settles quickly and one that resists a single bad return.

## Results

<figure class="media-trio">
  <video autoplay muted loop playsinline preload="none" poster="/media/occupancy-grid-mapping/ground-truth-poster.webp" width="432" height="288"><source src="/media/occupancy-grid-mapping/ground-truth.mp4" type="video/mp4"></video>
  <video autoplay muted loop playsinline preload="none" poster="/media/occupancy-grid-mapping/measured-belief-map-poster.webp" width="432" height="288"><source src="/media/occupancy-grid-mapping/measured-belief-map.mp4" type="video/mp4"></video>
  <video autoplay muted loop playsinline preload="none" poster="/media/occupancy-grid-mapping/occupancy-grid-belief-map-poster.webp" width="432" height="288"><source src="/media/occupancy-grid-mapping/occupancy-grid-belief-map.mp4" type="video/mp4"></video>
  <figcaption>Ground truth, the beliefs from a single scan, and the accumulated occupancy grid converging toward the true map.</figcaption>
</figure>

## Limits and next steps

- **Ray casting.** Each scan currently visits every cell of the grid. Tracing each beam with Bresenham's algorithm touches only the cells the beam crosses, which is what makes large maps real-time.
- **Clamping.** Bounding the log-odds, for example to $[-4,\ 4]$, keeps the map able to react when something moves.
- **Known pose.** Here the pose is given. On a robot it comes from a localization filter, or the mapping becomes SLAM.

## Applications

Costmaps for navigation stacks such as ROS 2 Nav2, obstacle maps for agricultural and warehouse robots, and the local maps a drone uses for avoidance.
