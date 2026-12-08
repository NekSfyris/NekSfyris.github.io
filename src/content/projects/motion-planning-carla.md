---
title: "Behaviour and motion planning for a self-driving car in CARLA"
summary: "A full planning stack in CARLA that follows lanes, stops at stop signs, follows a lead car and avoids parked vehicles, from spiral paths to Stanley control."
area: "Motion planning"
stack: ["Python", "CARLA", "SciPy optimization", "PID / Stanley control"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/Motion_Planning_CARLA"
order: 1
cover: "/media/motion-planning-carla/run-poster.webp"
coverAlt: "Simulated car driving in CARLA with live speed, throttle, brake and steering plots"
coverKind: "video"
coverVideo: "/media/motion-planning-carla/card.mp4"
published: 2026-11-29
---

Perception and localization tell a vehicle what is around it. Planning decides what to do about it. This project runs the whole decision chain in closed loop in the CARLA simulator.

## System design

The stack runs in closed loop at every simulation step. A behaviour planner decides what to do, a local planner proposes paths, a collision checker filters them, a velocity planner assigns speeds and a controller drives the car.

### Behaviour planner

A finite state machine with three states handles the stop sign. The car follows its lane until a stop line enters the lookahead window, decelerates to a stop, waits 10 cycles below $0.02\ \mathrm{m/s}$ and then pulls away. The lookahead grows with speed, so the car sees further ahead when it needs more distance to react.

$$
L = 8\ \mathrm{m} + (2\ \mathrm{s})\,v
$$

A lead vehicle within $20\ \mathrm{m}$ switches the speed profile to following.

### Paths as cubic spirals

Each candidate path is a cubic spiral, a curve whose curvature is a cubic polynomial of arc length $s$.

$$
\kappa(s) = a + b\,s + c\,s^2 + d\,s^3,
\qquad
\theta(s) = \int_0^{s}\kappa(\sigma)\,d\sigma
$$

$$
x(s) = \int_0^{s}\cos\theta(\sigma)\,d\sigma,
\qquad
y(s) = \int_0^{s}\sin\theta(\sigma)\,d\sigma
$$

The spiral is parameterized by its curvatures $p_0 \ldots p_3$ at $s = 0,\ s_f/3,\ 2s_f/3,\ s_f$, plus its length $s_f$. This makes the curvature limit a simple bound. The end curvatures are fixed at zero, and the optimizer chooses the rest.

$$
\min_{p_1,\,p_2,\,s_f}\ \ \underbrace{\int_0^{s_f}\kappa(s)^2\,ds}_{\text{bending energy}} + 25\left(\Delta x_f^2 + \Delta y_f^2\right) + 30\,\Delta\theta_f^2
\qquad
\text{s.t.}\ \ \lvert p_1 \rvert,\ \lvert p_2 \rvert \le 0.5,\ \ s_f \ge s_{f,0}
$$

The position integrals have no closed form, so they are evaluated with Simpson's rule. The end pose is a soft constraint with heavy weights, gradients are supplied analytically, and L-BFGS-B handles the bounds. Seven goals offset by $1.5\ \mathrm{m}$ across the lane give seven candidate paths at every step.

### Collision checking and path selection

The car's footprint is covered by three circles of radius $1.5\ \mathrm{m}$, placed $-1$, $1$ and $3\ \mathrm{m}$ along its heading. A path collides if any obstacle point falls inside any circle at any point along it.

$$
\mathbf{c}_j = \mathbf{p} + o_j\begin{bmatrix}\cos\theta \\ \sin\theta\end{bmatrix},
\qquad
\text{collision if}\ \ \lVert \mathbf{o} - \mathbf{c}_j \rVert < r_j
$$

Among the collision-free paths, the planner picks the one that stays closest to the centreline goal while keeping away from the paths that collide.

$$
J_i = \lVert \mathbf{p}_{i,\text{end}} - \mathbf{g} \rVert + \sum_{j\,\in\,\text{colliding}} \frac{1}{\lVert \mathbf{p}_{i,\text{end}} - \mathbf{p}_{j,\text{end}} \rVert}
$$

### Velocity profiles

Speeds along the chosen path follow constant-acceleration kinematics, with $a_{\max} = 1.5\ \mathrm{m/s^2}$.

$$
d = \frac{v_f^2 - v_i^2}{2a},
\qquad
v_f = \sqrt{v_i^2 + 2a\,d}
$$

The stop profile slows the car to $2\ \mathrm{m/s}$ and then brakes to a halt $3.5\ \mathrm{m}$ before the stop line. The follow profile keeps a one-second time gap to the lead vehicle.

### Control

Throttle comes from a PID loop on the speed error $e_v$, with gains $0.5$, $0.3$ and $0.13$ and a clamped integral to prevent wind-up. Steering uses a Stanley law, which combines the heading error $\psi_e$ with the cross-track error $e$.

$$
u = k_p e_v + k_i \int e_v\,dt + k_d\,\dot{e}_v,
\qquad
\delta = \psi_e + \arctan\!\left(\frac{k\,e}{v + k_s}\right),
\qquad
k = 8
$$

The steering command is limited to $\pm 1.22\ \mathrm{rad}$.

## Results

<figure class="media-wide">
  <video autoplay muted loop playsinline preload="none" poster="/media/motion-planning-carla/run-poster.webp" width="1280" height="554"><source src="/media/motion-planning-carla/run.mp4" type="video/mp4"></video>
  <figcaption>The car approaches the stop sign, stops, waits and pulls away. The live plots show speed, throttle, brake and steering (played at 2x speed).</figcaption>
</figure>

<figure class="media-pair">
  <video autoplay muted loop playsinline preload="none" poster="/media/motion-planning-carla/lead-poster.webp" width="600" height="260"><source src="/media/motion-planning-carla/lead.mp4" type="video/mp4"></video>
  <img src="/media/motion-planning-carla/trajectory.webp" alt="Top-down vehicle trajectory with start, lead car and stop sign marked" width="800" height="800" loading="lazy">
  <figcaption>Following the lead vehicle (left), and the full route with the start, the lead car and the stop sign (right).</figcaption>
</figure>

## Limits and next steps

- **Low-speed steering.** With the softening constant $k_s = 0$, the cross-track term saturates as the car comes to a stop. A small positive $k_s$ keeps it well behaved.
- **Static obstacles only.** Collision checking treats parked cars as fixed. Moving traffic needs prediction and a check in space and time.
- **Fixed lattice.** Seven lateral offsets cover lane keeping and small swerves. Lane changes and tight manoeuvres need a denser lattice or an optimization-based planner.

## Applications

The same layering of behaviour, local path and speed carries over to delivery robots, agricultural vehicles working along rows, and autonomous yard tractors.
