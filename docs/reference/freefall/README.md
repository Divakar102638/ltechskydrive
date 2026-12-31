# FreeFall safety reference

**Purpose:** reference-only source material for the L.Tech OpenSky safety review. These Python files are preserved for inspection and comparison. They are not imported by the Electron application and must not be treated as executable OpenSky modules.

- Upstream project: https://github.com/walidboulanouar/freefall
- Upstream source branch: `main`
- Upstream commit reviewed: `fa158a33c32015ba89e0bc81e23e38678ca09824`
- Retrieved: 2026-12-31
- License: MIT; see [LICENSE](./LICENSE).

## Preserved source

The `src/freefall/safety/` folder contains the upstream safety package files covering single-agent action locking, provider/data egress policy, action approval gate, emergency kill switch, OS permission prompts, system action checks, and terminal confirmation input.

## OpenSky comparison map

| FreeFall reference | OpenSky implementation / review target |
|---|---|
| `gate.py` | `app/controls/guard.js`, `app/controls/policy.js`, `app/controls/cost.js` |
| `killswitch.py` | `app/main.js` Escape double-press and Stop controls |
| `terminal.py` | `app/controls/policy.js` destructive-command classification and review |
| `egress.py` | `app/local-services.js`, `app/providers.js`; loopback-only local model configuration |
| `permission_prompts.py`, `system_items.py` | Review and approval behavior in `app/controls/guard.js` |
| `acting.py` | Electron single-instance handling and active-task lifecycle; compare before claiming equivalent cross-process action locking |

## Integration rule

Do not copy Python implementation details into the Electron runtime. Translate only required behavior into the existing JavaScript architecture, preserve OpenSky APIs and UI behavior, and add regression tests. Approval decisions remain in OpenSky's guard/policy path; a local model must never authorize its own consequential actions.
