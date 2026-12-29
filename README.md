# Xtreme Cyber Lab 2.0 — Extreme Student Edition

## Start
1. Download and extract this ZIP.
2. Open `index.html` in Chrome, Edge, Firefox or another modern browser.
3. No installation or account is needed for this front-end build.

## Included
- Kali-inspired dark cybersecurity dashboard.
- Responsive navigation and module pages, including visible navigation icons on narrow screens.
- Simulated Linux console with a fixed allowlist of harmless training commands.
- Fictional DNS resolver and networking concept visualizer.
- Safe text-rendering demonstration and general passphrase education.
- Four fictional CTF puzzles, local XP and session progress.
- Student learning roadmap.
- Keyboard focus indicators and reduced-motion support.
- Empty passphrase submissions no longer award XP; the dashboard metric is labelled to match its task counter.

## Important technical truth
This package is a static front-end training simulation. It is not Kali Linux and does not execute real Linux commands, scan networks, access external targets, or run real vulnerability testing. The terminal intentionally uses a small simulated file system and command allowlist. The interface does not create real student accounts or persist progress after reload.

To provide an actual Linux environment, the project would need a separately hosted, strongly isolated backend/container service with authentication, resource limits, logging and strict lab-only networking. Do not expose a general-purpose shell directly to the public internet. Any real assessment must be limited to systems you own or have explicit authorization to test.

## Publish
Upload the extracted folder contents to a static hosting service. Use `index.html` as the entry point.

## Verification notes
- JavaScript syntax checked with Node.js.
- HTML structure checked for duplicate IDs and missing JavaScript element references.
- Navigation targets, quiz containers, challenge forms and local asset references checked.
- This remains a static simulation; a complete cross-device browser QA run is not claimed.
