# Jiwa to L.Tech OpenSky migration

This is an adaptation of selected Jiwa functionality into L.Tech OpenSky. It is intentionally kept on the separate `jiwa-migration/phase-1-safety` branch until the work is reviewed and merged. The original `jiwa-foundation` branch is not changed by this migration.

## Integrated

### Safety and action policy
- Request-scope parsing and policy decisions for consequential actions.
- Secret and credential-pattern handoff instead of automated typing.
- Multi-risk action classification while retaining OpenSky's existing single-risk API.
- Windows focused-password-field probe using UI Automation's `IsPassword` property.
- Saved workflows are treated as having no fresh user request and retain approval requirements.
- System-level Lock, Sleep, Log out, Restart, Shut down and Force Quit actions are detected in known system UI contexts or by native action selectors. They are blocked unless the current request explicitly names the action and still require a separate manual approval, including in hands-free mode.
- Every deletion requires a fresh approval, including ordinary moves to Trash or Recycle Bin.

### Verified Gmail voice-send flow
- Local UI Automation inspection of sender, recipients, subject, body fingerprint and the exact Send control.
- Separate, time-bounded voice confirmation.
- Draft and target revalidation immediately before the click.
- One-time draft claim to prevent automatic duplicate sends.
- Manual approval fallback when the draft cannot be fully verified.

### Provider support
- AI/ML API client, model catalogue, key slot, environment-variable support and credential validation.

### DeepSeek task planning
- Multi-step task planning and sequential desktop dispatch through OpenSky's existing action runner.
- Fresh-screen checks between steps, bounded retries and stopping on uncertain results.
- Foreground-only dispatch in this initial adaptation. Jiwa's optional background actions and inspection tools were not copied because OpenSky does not expose matching interfaces.

### FreeFall safety reference
- The upstream MIT-licensed safety package is preserved under `docs/reference/freefall/` for comparison only.
- The reference is not imported by the Electron runtime. Required behaviors are implemented in OpenSky's existing JavaScript policy, guard, local-service and stop-control layers.

## Deferred for a separate integration

- Streaming local speech and its Vosk native libraries/language models: these assets are not currently part of OpenSky's packaged runtime.
- The optional ML shadow/intelligence subsystem is present for development evaluation only. It is not loaded by normal startup or included in release packaging, cannot call desktop actions or approvals, and must remain advisory-only until Windows 10/11 resource and model-quality testing is complete.
- ML model/data assets and Python training environment are intentionally downloaded into the ignored local `vendor/opensky-ml` directory; they are not committed or bundled.
- Early partial-transcript navigation: needs a dedicated integration with OpenSky's live voice lifecycle and cancellation rules.
- Optional offline confirmation helper: the current Windows application already uses its packaged loopback Whisper server for local voice confirmation. The additional Whisper CLI helper and its separate model/native runtime would duplicate this path and remain deferred unless a tested Windows installation requires it.
- FreeFall's broad permission-prompt tables mainly target macOS and Linux desktop portals. They are not copied as if they apply to Windows. Windows elevated/UAC windows remain protected by the OS and OpenSky's standard-app-only automation boundary; test this behavior on target Windows devices.

## Validation checkpoint

A Windows CI run on 2026-12-31 passed the repository test suite and Windows unpacked-package validation after the system-action regression tests were added. The NSIS installer and ZIP packaging, packaged-artifact verification and artifact upload were still running at the time of this documentation update.

CI establishes that the repository tests and packaging steps work on the hosted Windows runner. It does not replace installation and hands-on testing on the target Windows 10/11 devices.
