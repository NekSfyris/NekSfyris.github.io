---
title: "Drivable space, lanes and distance to cars from one camera"
summary: "Semantic segmentation and depth from one camera turned into a 3D ground plane with RANSAC, lane boundaries with Hough lines and the distance to cars ahead."
area: "Perception"
stack: ["Python", "OpenCV", "NumPy", "RANSAC"]
credits: "Built on the dataset and starter framework of the University of Toronto Self-Driving Cars Specialization."
repo: "https://github.com/NekSfyris/Road-and-Lane-Estimation"
order: 7
cover: "/media/road-lane-estimation/lanes-final.webp"
coverAlt: "Road scene with the estimated lane boundaries drawn in magenta"
published: 2026-11-29
---

A neural network’s segmentation tells you which pixels are road. A vehicle needs to know where the road is in metres. This project bridges the two.

## System design

The inputs are one camera image, its depth map, a semantic segmentation and a set of 2D object detections. The output is where the car can drive, where its lane is and how far away each obstacle is.

### Pixels to 3D

Every pixel $(u,\ v)$ with depth $z$ is lifted into the camera frame with the pinhole model, using the focal length $f$ and principal point $(c_u,\ c_v)$ from the calibration matrix.

$$
x = \frac{(u - c_u)\,z}{f},
\qquad
y = \frac{(v - c_v)\,z}{f}
$$

### Ground plane with RANSAC

The road is modelled as a plane $\mathbf{n}^{\top}\mathbf{p} + d = 0$ with a unit normal $\mathbf{n}$. For a set of points, the least-squares plane passes through their centroid $\bar{\mathbf{p}}$, and its normal is the left singular vector of the centred points with the smallest singular value.

$$
\mathbf{A} = \begin{bmatrix} \mathbf{p}_1 - \bar{\mathbf{p}} & \cdots & \mathbf{p}_N - \bar{\mathbf{p}} \end{bmatrix} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^{\top},
\qquad
\mathbf{n} = \mathbf{u}_3,
\qquad
d = -\mathbf{n}^{\top}\bar{\mathbf{p}}
$$

The segmentation is not perfect, so the fit runs inside RANSAC. Each iteration fits a plane to 6 random road points, a little above the minimum of 3 to average out depth noise, and counts the inliers within $1\ \mathrm{mm}$. The search stops at 1,000 iterations or once half the points agree, and the final plane is refit on the largest inlier set. The number of iterations needed to find an all-inlier sample with probability $p$, when a fraction $w$ of points are inliers, is the following.

$$
N = \frac{\log(1 - p)}{\log\!\left(1 - w^{6}\right)}
$$

Even if only half the road points were good, 99% confidence needs about 290 iterations, so 1,000 leaves a wide margin. Every pixel within $0.1\ \mathrm{m}$ of the final plane is marked drivable.

### Lane boundaries

Lane-marking pixels from the segmentation are passed through a horizontal Sobel filter, which keeps the near-vertical edges of the markings. A probabilistic Hough transform then votes for lines in polar form.

$$
\rho = u\cos\vartheta + v\sin\vartheta
$$

The resolution is 1 pixel and 1 degree. A line needs at least 100 votes and 100 pixels of length, with gaps of up to 10 pixels. Lines with a slope below 0.3 are dropped as horizontal clutter. The rest are clustered by slope, within 0.1, and by intercept, within 40 pixels. Each cluster is averaged and extended from the bottom of the image to the top of the road, and the two lines closest to the lane's midpoint are kept.

### Distance to obstacles

A detection is trusted only if more than 30% of the pixels in its box carry the matching class in the segmentation, which removes false positives cheaply. Its distance is the closest 3D point inside the box.

$$
d_{\text{obj}} = \min_{(u,v)\,\in\,\text{box}} \sqrt{x^2 + y^2 + z^2}
$$

## Results

<figure class="media-trio">
  <img src="/media/road-lane-estimation/drivable.webp" alt="Drivable road area estimated from segmentation" width="367" height="275" loading="lazy">
  <img src="/media/road-lane-estimation/lanes.webp" alt="Estimated lane boundaries over the road image" width="373" height="288" loading="lazy">
  <img src="/media/road-lane-estimation/distance.webp" alt="Detected cars with their estimated distance" width="364" height="281" loading="lazy">
  <figcaption>Drivable space, lane boundaries, and the distance to each car ahead.</figcaption>
</figure>

## Limits and next steps

- **Robust distance.** The minimum over a box is sensitive to a single bad depth pixel. A low percentile, or the minimum over pixels whose class matches the object, is more stable.
- **Flat-road assumption.** One plane fits a local stretch of road. Hills and cambered roads need piecewise planes or a curved surface model.
- **Single frame.** Tracking lanes and obstacles over time, for example with a Kalman filter per object, smooths the estimates and gives velocities.

## Applications

Camera-first perception for robots that drive on roads, paths or crop rows, wherever a full lidar is too costly and the camera has to provide geometry as well as labels.
