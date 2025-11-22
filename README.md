# Smart Traffic Light System

A real-time traffic light simulation system with a Rust backend and a Next.js frontend. This project demonstrates a high-performance, asynchronous control system visualized through an interactive web interface.

## Features

*   **Real-time Simulation**: Rust-based backend handling traffic logic with millisecond precision.
*   **Interactive Visualization**: Next.js frontend using React Flow for a drag-and-drop interface.
*   **Dynamic Configuration**:
    *   **Edit Node**: Change names, timings, and types (Vehicle/Pedestrian) on the fly.
    *   **Grouping**: Synchronize lights by assigning them the same "Address".
    *   **Intersection Control**: Manage multiple independent intersections.
*   **Smart Traffic Logic**:
    *   **Synchronization**: Ensures conflicting flows (different addresses) are never Green simultaneously.
    *   **Safety**: Implements an "All-Red" clearance phase during transitions.
    *   **Pedestrian Safety**: Pedestrian lights skip the Yellow phase and turn Red immediately for safety.
*   **WebSocket Communication**: Instant two-way updates between the simulation and the UI.

## Prerequisites

*   **Rust**: [Install Rust](https://www.rust-lang.org/tools/install)
*   **Node.js**: [Install Node.js](https://nodejs.org/) (v18+ recommended)

## Getting Started

### 1. Start the Backend (Simulation Server)

The backend runs the simulation loop and the WebSocket server.

```bash
cd backend
cargo run
```

The server will start at `ws://localhost:8081/ws`.

### 2. Start the Frontend (Visualization)

The frontend connects to the backend and provides the user interface.

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage Guide

1.  **Visualizing**: You will see traffic light nodes on the canvas. You can drag them to arrange your intersection layout.
2.  **Configuring**: Click on any node to open the **Control Panel**.
    *   **Intersection ID**: Group lights into separate intersections (e.g., 1, 2).
    *   **Address**: Lights with the same Address (e.g., 1) turn Green together. Different Addresses (e.g., 1 vs 2) alternate.
    *   **Type**: Select **Vehicle** or **Pedestrian**.
    *   **Durations**: Set Red, Yellow, and Green times. The system uses the longest duration in a group.
3.  **Adding/Removing**: Use the buttons in the top-right corner to add new lights or remove selected ones.

## Technologies

*   **Backend**: Rust, Tokio (Async Runtime), Warp (WebSockets), Serde (JSON).
*   **Frontend**: Next.js, React, Tailwind CSS, React Flow.

## Vision & Startup Goal

Our goal is to transition this project from a simulation prototype into a real-world smart traffic management solution. We aim to grow this into a startup that revolutionizes urban traffic control through high-performance, asynchronous, and intelligent systems.

## License

**Strictly Proprietary & Confidential.**

No part of this project, including source code, documentation, and design, may be used, copied, modified, merged, published, distributed, sublicensed, or sold for any purpose (commercial, personal, educational, or otherwise) without the explicit prior written permission of the developer.

For permission requests, please contact the developer directly.
