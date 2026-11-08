# DevPulse — Automated GitHub Pages Demo

> A zero-dependency web showcase deployed to **GitHub Pages** for **Ali Hasan ([@Ali-HF](https://github.com/Ali-HF))**.

[![Deploy to GitHub Pages](https://github.com/Ali-HF/github-pages-demo/actions/workflows/deploy.yml/badge.svg)](https://github.com/Ali-HF/github-pages-demo/actions/workflows/deploy.yml)
[![GitHub Pages](https://img.shields.io/badge/Demo-Live%20on%20GitHub%20Pages-success?style=flat-square&logo=github)](https://ali-hf.github.io/github-pages-demo/)

## Live Demo
Visit the live site: **[https://ali-hf.github.io/github-pages-demo/](https://ali-hf.github.io/github-pages-demo/)**

## Features
- **Canvas Particle Engine**: Real-time connected physics mesh with cursor interaction and kinetic bursts.
- **Glassmorphism UI**: Dark space styling, gradient orbs, and micro-animations.
- **Web Audio FX Synthesizer**: Interactive sound feedback built on the Web Audio API.
- **Diagnostics & Telemetry**: Ping latency tester, FPS monitor, and reactive theme switcher.
- **Zero-Dependency Stack**: Pure HTML5, CSS3, and ES6 JavaScript.

## Local Preview

```bash
git clone https://github.com/Ali-HF/github-pages-demo.git
cd github-pages-demo
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser (or open `index.html` directly).

## Deployment Flow
Automated continuous deployment to GitHub Pages via `.github/workflows/deploy.yml` on push to `main`.
