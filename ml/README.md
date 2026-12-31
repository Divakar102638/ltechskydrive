# L.Tech OpenSky optional local ML shadow

This is a **development-only, advisory** intent and speech evaluation subsystem. It is not loaded by normal OpenSky startup or release packaging. The worker cannot call desktop tools, the Guard, approval UI or any input API. It observes optional transcript revisions and 16 kHz PCM frames, then returns prediction metadata only.

Predictions are not permission decisions. Model scores cannot authorize sending, deleting, uploading, paying or typing credentials. OpenSky's request policy and explicit approval path remain authoritative.

## Optional Windows development setup

Run from the repository root in PowerShell:

```powershell
npm.cmd run setup:ml
py -3.13 -m venv vendor/opensky-ml/venv
.\vendor\opensky-ml\venv\Scripts\python.exe -m pip install --only-binary=:all: -r ml/requirements.txt
.\vendor\opensky-ml\venv\Scripts\python.exe ml/train.py
npm.cmd run test:ml
```

The setup command installs isolated Node dependencies under `ml/node_modules` and downloads checksum-pinned model/data assets into the ignored `vendor/opensky-ml` directory. Training uses Python 3.13 and writes local prediction heads and metrics there. The main OpenSky app does not need the Python environment.

To start a separate source-build session with shadow metadata logging:

```powershell
npm.cmd run start:shadow
```

This sets `OPENSKY_ML_SHADOW=1` for that development process only. Normal `npm start`, Windows installers and ZIP releases do not start or bundle the ML worker or its model assets.

## Implementation and limitations

- The public Hinglish-TOP data loader preserves upstream data and license provenance. Generated examples are OpenSky templates and are not a substitute for independent natural-speech evaluation.
- The encoder is frozen and quantized; small linear heads predict intent, transcript state and slot labels.
- Silero VAD runs in a worker. The bounded audio ring drops stale blocks and resets state after gaps.
- The worker returns intent/state/routing labels, slot kinds, timing and audio-window counts. It does not send transcript text or entity values back to the main process and cannot trigger actions.
- Predictions are advisory only. They are not wired into action selection or policy.
- Model quality, memory use, CPU load and speech behavior still require independent Windows 10/11-device evaluation before any broader use.

The assets are checksum-pinned by `ml/fetch.js`. Do not replace a checksum or model file without reviewing the source and license first.
