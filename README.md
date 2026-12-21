<div align="center">

<h1><img src="assets/icon.svg" width="46" align="middle" alt="" /> Jiwa</h1>

**Bolo. Jiwa kar dega.**

Control your Windows PC or Mac by voice in **Hindi, English or Hinglish**.

[![Jiwa v0.9.3 release notes](https://img.shields.io/badge/release-v0.9.3-5365bc?style=flat-square)](releases/v0.9.3.md)
[![Release downloads](https://img.shields.io/github/downloads/AryaBandhu/jiwa/total?style=flat-square&color=245bb7)](https://github.com/AryaBandhu/jiwa/releases)
[![GitHub stars](https://img.shields.io/github/stars/AryaBandhu/jiwa?style=flat-square&color=19786c)](https://github.com/AryaBandhu/jiwa/stargazers)
[![Windows and macOS](https://img.shields.io/badge/OS-Windows%20%2B%20macOS-0e7490?style=flat-square)](#download)
[![MIT license](https://img.shields.io/badge/license-MIT-475569?style=flat-square)](LICENSE)

<img src="media/jiwa-demo.gif" width="840" alt="Jiwa opens Chrome, scrolls, chooses the right Review button, types and saves a trip note, moves the window left, saves a screenshot and opens a tab." />

<sub>Jiwa v0.9.2 · Scripted commands, real desktop actions</sub>

</div>

## Download

[![Download Jiwa for Windows](https://img.shields.io/badge/Download-Windows-125bcb?style=for-the-badge)](https://github.com/AryaBandhu/jiwa/releases/latest/download/Jiwa-Windows-Setup.exe)
[![Download Jiwa for Mac](https://img.shields.io/badge/Download-Mac%20%C2%B7%20Apple%20silicon-282d40?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/AryaBandhu/jiwa/releases/latest/download/Jiwa-Mac-AppleSilicon.dmg)

[Windows portable ZIP](https://github.com/AryaBandhu/jiwa/releases/latest/download/Jiwa-Windows-Portable.zip) · [All releases](https://github.com/AryaBandhu/jiwa/releases) · [Installation & permissions](docs/guide.md#first-launch)

<sub>Latest published build · Windows 10/11 x64 (unsigned) · Apple silicon Mac (not notarized)</sub>

## What you can do in v0.9.3

- **Browse** — “Naye tab mein YouTube kholo.” → “Aadha page neeche scroll karo.”
- **Point and click** — “Review button par mouse le jao.” → “Right wala.” → “Ab ispe click karo.”
- **Take notes** — “Notepad kholo.” → “Type meeting at ten.”
- **Arrange windows** — “Chrome aur Notepad side by side laga do.”
- **Save a screenshot** — “Screenshot lo.” Find the PNG in `Pictures/Jiwa`.

**Ctrl + Space** toggles the floating bar. **Esc** stops the current task. [More commands](releases/v0.9.2.md)

## GitHub stars

<div align="center">
  <a href="https://github.com/AryaBandhu/jiwa/stargazers"><img src="media/jiwa-stars.svg" width="840" alt="Jiwa reached 307 GitHub stars between 17 and 20 December 2026" /></a>
</div>

## Set up Jiwa

| 1 · Connect a model | 2 · Enable voice on Windows |
| --- | --- |
| [![Connections with the Add API key button](media/connections.png)](media/connections.png) | [![Voice settings with the wake mode and Enable Hey Jiwa button](media/hey-jiwa.png)](media/hey-jiwa.png) |
| **Connections → Add API key** → **Choose model** | **Voice → Start AI voice after wake** → **Enable “Hey Jiwa”** |

Select your mic under **Voice → Audio input**. Click **Test microphone** and speak for six seconds. The test stays on your device.

On Mac, use the microphone or type on [Home](media/dashboard-dark.png). [More screenshots](docs/guide.md#screenshots)

## API keys

| Option | Access | Get started |
| --- | --- | --- |
| Local commands | `Free · No key` | Try “Open Chrome” or “Scroll down”. |
| Gemini | [Limited free tier](https://ai.google.dev/gemini-api/docs/pricing) | [Google AI Studio](https://aistudio.google.com/apikey) |
| OpenRouter | [Selected `:free` models](https://openrouter.ai/docs/guides/routing/model-variants/free) | [OpenRouter keys](https://openrouter.ai/keys) |
| OpenAI | [Paid API](https://openai.com/api/pricing/) | [OpenAI keys](https://platform.openai.com/api-keys) |

- Free quotas vary by model. Check pricing before starting live voice.
- For OpenRouter, choose a model with image and tool support.

## Privacy and safety

**Optional usage analytics** is off by default. On Windows and macOS, open **Activity → Share usage with Google Analytics** to opt in or out. Google receives a random browser identifier, device and network information, Jiwa version, approximate active time and counts of app launches, commands, voice starts, provider categories and updates. The separate analytics window never receives your commands, API keys, screenshots, recordings or model responses. Turning this off stops future events and clears local analytics storage. It does not erase events already received by Google. See [Google's privacy policy](https://policies.google.com/privacy).

- **Your API key stays on your computer.** It is encrypted with your operating system's secure storage and never leaves your machine except to talk to the AI provider you chose. It is never part of this repository.
- **Screen and voice** are sent only to your chosen AI provider, and only while a session is running. Close sensitive windows before you start.
- **"Hey Jiwa"** is recognized locally by Windows speech recognition. No audio leaves your computer until you wake Jiwa.
- **Hands-free acts without asking.** Automatic actions can misinterpret a request or click the wrong control, including Send, uploads and purchases. Jiwa acts only on what you ask, never on instructions shown on screen. Keep the screen in view, press **Esc** to stop, and use **Connections → Approvals** if you want Jiwa to ask first.
- Live AI providers charge for usage. Check your provider's pricing.

## Build from source

You need [Node.js 22.13+](https://nodejs.org/) and Git.

```bash
git clone https://github.com/AryaBandhu/jiwa.git
cd jiwa
npm ci
npm start                    # run Jiwa in development
npm test                     # run the tests
npx electron-builder --win   # build the Windows installer into dist/
```

See [Testing Jiwa](https://github.com/AryaBandhu/jiwa/blob/main/TESTING.md) for the test data and desktop checks. Build the Mac app on macOS with `npx electron-builder --mac`. Pushing a version tag such as `v0.9.3` starts the [Windows and Mac release workflow](https://github.com/AryaBandhu/jiwa/blob/main/.github/workflows/release.yml).

<div align="center">

[![Download latest release](https://img.shields.io/badge/Download%20Jiwa-Latest%20release-19786c?style=for-the-badge)](https://github.com/AryaBandhu/jiwa/releases/latest)

</div>

---

<div align="center">

### Made with ❤️ by **Aryabandhu** & **Yashu Developer**

Follow us on Instagram: [**@aru_code**](https://www.instagram.com/aru_code/) · [**@yashudeveloper**](https://www.instagram.com/yashudeveloper/)

<sub>Released under the [MIT License](https://github.com/AryaBandhu/jiwa/blob/main/LICENSE).</sub>

</div>
