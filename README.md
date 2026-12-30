# Thomas (Yu-Wei) Chang 張祐瑋

> **🌐 Personal Website: [https://thomas-zhang-you-wei.github.io/personal-website/](https://thomas-zhang-you-wei.github.io/personal-website/)**

[Live Site](https://thomas-zhang-you-wei.github.io/personal-website/) · [LinkedIn](https://www.linkedin.com/in/yuwei-thomas/) · [GitHub](https://github.com/Thomas-Zhang-You-Wei) · [Email](mailto:aaathomas920411@gmail.com)

[![Personal Website Preview](./public/og.jpg)](https://thomas-zhang-you-wei.github.io/personal-website/)

## About Me

I'm a Master's student in **Electrical Engineering (Master Program of Cybersecurity)** at **National Taiwan University (NTU)**, with a B.S. in **Bio-Industrial Mechatronics Engineering** from NTU. I work across wireless systems simulation, embedded Linux automation, applied AI, and bio-manufacturing.

- **Wireless & Systems Research (NTU TONIC Lab)** — Researching **UAV swarm inter-drone communication** and in-flight slot scheduling in **ns-3**; previously worked on **3GPP NTN LEO satellite RACH-less handover** on **OpenAirInterface (OAI) 5G**.
- **Industry (Space Ark Bio)** — Engineering & Business Development: deploying Raspberry Pi–based **Pioreactor** bioreactor systems, developing plug-in sensing/control modules, and leading cross-domain technical proposals across fermentation and space biomanufacturing.
- **Awards** — **RunSpace Innovation Challenge 2025 Dual 1st Place** (Implementation & Enterprise Innovation Divisions) + HEX20 Sponsor Award, Team Asta-sense.
- **Open Source** — Author of [claude-codex-journal](https://github.com/Thomas-Zhang-You-Wei/claude-codex-journal) (peer multi-agent collaboration skill for Claude Code & Codex CLI) and [3D-Clinostat](https://github.com/Thomas-Zhang-You-Wei/3D-Clinostat).
- **Technical Stack** — C++, Python, Linux, PyTorch, ns-3, OpenAirInterface, Raspberry Pi / Embedded Linux, IoT prototyping.

*台大電機所資訊安全碩士班在學，大學畢業於台大生物機電工程學系。研究聚焦無人機蜂群通訊（ns-3）與衛星換手（OAI 5G），同時於 Space Ark Bio 負責 Pioreactor 生物反應器系統配置、外掛模組開發與跨域合作開發；2025 RunSpace 太空創新應用競賽實作與企業創新組雙料第一名。*

## About This Site

This repository hosts the source code for my bilingual (**EN / 繁體中文**) interactive personal website:

- **Stack**: React 19, Vite, plain CSS, and a custom **native WebGL** particle engine (no third-party runtime animation libraries).
- **Interactive Demos**: Scroll-driven 3D particle morphing paired with hands-on 2D Canvas panels and walkthrough media for UAV swarm slot scheduling, multi-agent workflow collaboration, dual-axis clinostat microgravity simulation, and LEO satellite handover.

## Local Development

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run lint
npm run build
```

Pushes to `main` automatically build and deploy to GitHub Pages via `.github/workflows/deploy.yml`.
