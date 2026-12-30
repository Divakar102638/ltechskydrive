# Jiwa to L.Tech OpenSky migration

This is an adaptation of selected Jiwa functionality into L.Tech OpenSky. It is intentionally kept on the separate `jiwa-migration/phase-1-safety` branch until the work is reviewed and merged. The original `jiwa-foundation` branch is not changed by this migration.

## Integrated

### Safety and action policy
- Request-scope parsing and policy decisions for consequential actions.
- Secret and credential-pattern handoff instead of automated typing.
- Multi-risk action classification while retaining OpenSky's existing single-risk API.
- Windows focused-password-field probe using UI Automation's `IsPassword` property.
- Saved workflows are treated as having no fresh user request and retain approval requirements.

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

## Deferred for a separate integration

- Streaming local speech and its Vosk native libraries/language models: these assets are not currently part of OpenSky's packaged runtime.
- ML shadow/intelligence subsystem: requires its own model files, native dependencies, resource and performance review.
- Early partial-transcript navigation: needs a dedicated integration with OpenSky's live voice lifecycle and cancellation rules.
- Optional offline confirmation helper: its standalone Whisper runtime and data assets need a separate packaging review.

## Validation checkpoint

The migration branch's latest completed Windows CI run reported 229 tests passed and 0 failed. Windows unpacked-package validation, NSIS installer and ZIP build, packaged-artifact verification and artifact upload also succeeded for that checkpoint.

These checks establish repository tests and packaging on the CI runner. They do not replace installation and hands-on testing on the target Windows 10/11 devices.
