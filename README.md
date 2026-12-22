# L.Tech OpenSky

**A local-first AI assistant for Windows 10 and Windows 11.**

L.Tech OpenSky is being developed as a desktop assistant that helps people control their Windows computer using natural-language and voice commands. The project is based on the Jiwa Electron foundation and is being adapted for L.Tech Software Solutions.

## Project status

This repository is an active development prototype. It is not yet a production-ready installer.

### Current foundation

- Electron desktop application foundation.
- Local Ollama model discovery and local endpoint validation.
- Windows application discovery and desktop-control modules.
- Screen-aware interaction and input safety checks.
- Approval and workflow modules inherited from the upstream foundation.
- Windows NSIS and portable ZIP packaging targets.

### Product goals

- Support Windows 10 and Windows 11.
- Work across installed desktop applications, not only web browsers.
- Support Microsoft Office, Outlook, Teams, Zoom, browsers and other installed apps where automation interfaces are available.
- Discover installed applications dynamically.
- Use app-specific automation where possible and UI automation when necessary.
- Require explicit user approval for sensitive actions such as sending, deleting, purchasing, paying or sharing information.
- Keep local AI processing available through Ollama.

## Development requirements

- Node.js 22.13 or later
- npm
- Windows 10/11 for desktop integration and installer testing
- Ollama for local model workflows

## Development

```powershell
npm ci
npm test
npm start
```

Build a Windows installer:

```powershell
npx electron-builder --win --publish never
```

Run the project checks before packaging. Windows UI automation and installer behavior must be tested on a real Windows 10/11 machine; repository transfer alone does not establish that the product works on those systems.

## Safety

Do not enable unattended sensitive actions. Any operation that sends a message, deletes data, makes a payment or purchase, or exposes private information must be gated by a clear user confirmation. Keep the emergency stop available during desktop automation.

## Upstream foundation and license

The Electron foundation originated from [Jiwa](https://github.com/AryaBandhu/jiwa), released under the MIT License. See [LICENSE](LICENSE) for the applicable license text. L.Tech OpenSky is an independent adaptation in progress; upstream branding, release endpoints and assets must not be treated as final OpenSky branding.
