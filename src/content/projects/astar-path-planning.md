---
title: "Interactive A* path planning in C++"
summary: "A small C++ and SDL2 tool for drawing obstacles and watching A* search for the shortest path, step by step."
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

## What I built

- **A grid world** in C++ with SDL2 rendering. You place obstacles, a start and a goal.
- **A* search** with explicit open and closed lists. Ties in total cost are broken by the heuristic, so the search pushes toward the goal instead of fanning out.
- **Step-by-step playback**, so you can see each expansion while the planner runs.
- **A clean C++ structure** (Grid, Cell, A_star classes) built with CMake.

## Results

<figure class="media-square">
  <video autoplay muted loop playsinline preload="none" poster="/media/astar-path-planning/run-poster.webp" width="600" height="602"><source src="/media/astar-path-planning/run.mp4" type="video/mp4"></video>
  <figcaption>A* searching around the obstacles from start to goal.</figcaption>
</figure>

## Where this applies

Global planners for mobile robots, and a teaching and debugging aid. Seeing how a heuristic and its tie-breaking shape the search makes tuning a production planner much faster.
