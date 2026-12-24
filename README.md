# REPAIRTRACK Login Page

A responsive, frontend-only login page prototype for the Repair Tracking System. It uses plain HTML, CSS, and vanilla JavaScript. No dependencies, backend, authentication, or credential storage are included.

## Project structure

```text
.
├── index.html
├── .vscode/
│   └── launch.json
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
└── README.md
```

The repair icon and illustration are inline SVG markup in `index.html`, so the page does not need an external image asset.

## Open the page

In VS Code, choose **Open REPAIRTRACK login page** from **Run and Debug**, then press **F5**. This opens `index.html` directly in Chrome; no local server or package installation is needed.

You can also open `index.html` directly in a browser.

## Prototype interactions

- Play a brief cinematic hexagon entrance before revealing the login interface. The intro is skipped when reduced motion is requested.
- Toggle password visibility.
- Show an informational password-reset message.
- Validate that username and password are filled in.
- Show a brief loading state and explain that backend authentication is not connected.

The form does not authenticate users, save credentials, create sessions, or redirect to another page.

Set `INTRO_ANIMATION_ENABLED` near the top of `assets/js/script.js` to `false` to show the login immediately without running the intro.
