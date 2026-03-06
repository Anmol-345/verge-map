# Product Requirements Document (PRD)

## Product Name

PNG Map with SVG Overlay Navigation App

---

## Vision

Create a lightweight React Native navigation app that uses a **static PNG map as a visual base** and an **SVG overlay for all logic and interaction**, enabling users to visually navigate from their current location to selected destinations inside a limited area (campus / fest / venue).

This approach prioritizes **simplicity, performance, and full design freedom** while avoiding third‑party map SDKs.

---

## Problem Statement

Users inside a campus or event venue struggle to:

* Understand their current position
* Find the nearest entry or logical checkpoint
* Navigate visually to a selected destination

Traditional maps are:

* Overkill for small areas
* Costly and restrictive
* Visually inconsistent with custom themes

---

## Target Users

* Event attendees
* Campus visitors
* First‑time users unfamiliar with the layout

---

## Core Design Decision (Critical)

* **PNG** → visual representation only
* **SVG overlay** → interaction, routing, animation

The PNG is treated as a *background image*, not a data source.

---

## Assumptions & Constraints

* Area size is small (≤ few hundred meters)
* GPS precision may fluctuate
* Exact real‑world accuracy is not required
* Visual guidance is sufficient

---

## Functional Requirements

### 1. Map Rendering

* Display a fixed PNG map covering the full screen
* Maintain aspect ratio across devices
* Disable map rotation

---

### 2. SVG Overlay Layer

* Render an SVG layer positioned absolutely over the PNG
* SVG coordinate system must match rendered PNG dimensions

SVG overlay is responsible for:

* User marker
* Checkpoints
* Routes
* Animations

---

### 3. Map Nodes (Logical Points)

Define a set of known points:

* Entry / Exit points
* Intersections
* Key locations (A, B, C…)

Each node includes:

```
{
  id: "A",
  name: "Main Gate",
  x: 240,
  y: 380,
  type: "checkpoint" | "destination"
}
```

---

### 4. User Location Handling

* Fetch GPS coordinates using device geolocation
* Convert latitude/longitude to approximate SVG coordinates
* Snap user location to nearest checkpoint

Fallback:

* If GPS fails, default user to nearest entry point

---

### 5. Nearest Checkpoint Detection

When a destination is selected:

1. Calculate distance from user position to all checkpoints
2. Select the closest checkpoint as the start node

Distance calculation:

* Euclidean distance in SVG coordinate space

---

### 6. Route Graph Definition

* Predefine walkable paths as a graph
* Nodes connect only to valid neighbors

Example:

```
A → B → D → C
```

---

### 7. Route Calculation

* Compute shortest path from start checkpoint to destination
* Use BFS or Dijkstra (unweighted graph is acceptable)

---

### 8. Route Visualization

* Draw a polyline or SVG path over the PNG
* Animate route drawing
* Optional glow or pulse effect

---

### 9. Destination Selection UI

* Floating buttons or list of destinations
* On selection:

  * Clear existing route
  * Recalculate closest checkpoint
  * Draw new route

---

### 10. Animations

* User marker pulse
* Smooth route reveal
* Subtle feedback on destination selection

---

## Non‑Goals (Out of Scope)

* Turn‑by‑turn navigation
* Voice instructions
* Large‑scale geographic maps
* Real‑time traffic

---

## UX Guidelines

* Map-first interface
* Minimal UI overlay
* No clutter on the map
* Clear contrast between map and route

---

## Tech Stack

* React Native
* `react-native-svg`
* Device Geolocation API
* Optional: Reanimated / Lottie

---

## Success Criteria

* User sees their approximate location
* User selects a destination easily
* App highlights nearest checkpoint
* Route is clearly visible and understandable
* App feels smooth and responsive

---

## Future Enhancements

* Zone-based snapping
* Multiple route options
* Accessibility indicators
* Offline caching
* Dynamic event-specific points

---

## Instructions for AI Code Generator (Gemini)

* Treat PNG as static background only
* Implement SVG overlay cleanly
* Use sample PNG dimensions and dummy nodes
* Separate concerns: rendering, routing, UI
* Prioritize clarity over optimization
