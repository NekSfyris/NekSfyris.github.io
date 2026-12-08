---
title: "Interactive A* path planning in C++"
summary: "An interactive C++ and SDL2 tool for drawing obstacles and watching A* search an 8-connected grid for the shortest path, step by step, with an octile heuristic."
area: "Path planning"
stack: ["C++", "CMake", "SDL2"]
repo: "https://github.com/NekSfyris/astar_path_planning"
order: 9
cover: "/media/astar-path-planning/run-poster.webp"
coverAlt: "Grid with obstacles and an A* path being searched"
coverKind: "video"
coverVideo: "/media/astar-path-planning/card.mp4"
published: 2026-11-29
---

A* is the workhorse of grid planning, and the best way to understand its behaviour is to watch it. This is a small interactive tool for exactly that.

## System design

The planner searches an 8-connected occupancy grid. Each cell is a node, free cells connect to their eight neighbours, and the search expands one node per step so it can be watched live.

### Cost and heuristic

A* always expands the open node with the lowest estimated total cost $f$, the sum of the cost so far $g$ and a heuristic estimate $h$ of the cost to go.

$$
f(n) = g(n) + h(n),
\qquad
g(n') = g(n) + c(n,\ n'),
\qquad
h(n) = 10\max(\Delta_r,\ \Delta_c) + 4\min(\Delta_r,\ \Delta_c)
$$

Costs are kept as integers by scaling distances by 10, so a straight step costs 10 and a diagonal step costs 14, an integer approximation of $10\sqrt{2}$. Here $\Delta_r$ and $\Delta_c$ are the row and column distances to the goal.

The heuristic is the octile distance, the exact cost of the best 8-connected path on an empty grid with these step costs. Obstacles can only make the real path longer, so it never overestimates. That property, admissibility, guarantees the first path found to the goal is a shortest path. It is also consistent, so a node's cost is final once it is expanded. A plain Euclidean heuristic would be admissible too, but it underestimates more and expands more nodes.

### Tie-breaking

Many nodes on a grid share the same $f$. Ties are broken first by the smaller $h$, then by the smaller $g$.

$$
n^{*} = \arg\min_{n\,\in\,\text{open}} \big(f(n),\ h(n),\ g(n)\big) \quad \text{in lexicographic order}
$$

Preferring the smaller $h$ pushes the search towards the goal instead of fanning out across equally good nodes, which cuts the number of expansions sharply in open areas.

### Open and closed lists

Expanded nodes move to a closed list. If a cheaper route to a closed node is ever found, its parent and cost are updated and the change is passed on to its neighbours. With the consistent heuristic above this never triggers, but it keeps the planner optimal if the heuristic is swapped for one that is only admissible.

## Results

<figure class="media-square">
  <video autoplay muted loop playsinline preload="none" poster="/media/astar-path-planning/run-poster.webp" width="600" height="602"><source src="/media/astar-path-planning/run.mp4" type="video/mp4"></video>
  <figcaption>A* searching around the obstacles from start to goal.</figcaption>
</figure>

## Limits and next steps

- **Data structures.** The open list is scanned linearly, so each expansion costs $O(n)$. A binary heap brings this to $O(\log n)$, and a hash set makes the closed-list check $O(1)$.
- **Corner cutting.** A diagonal move is allowed between two blocked cells. A real robot needs this blocked, or the grid inflated by the robot's radius.
- **Smoothness.** Grid paths are made of 45-degree segments. Any-angle planners such as Theta*, or a smoothing pass, give paths a vehicle can follow.

## Applications

Global planners for mobile robots, and a teaching and debugging aid. Seeing how a heuristic and its tie-breaking shape the search makes tuning a production planner much faster.
