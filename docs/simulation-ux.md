# Simulation page: guided model experiment

## Purpose

The standalone `/lab` route answers one question: **how might a chosen tissue pattern change the travel of a simulated electrical wave?** The public starting view is a short experiment, not a clinical dashboard. The heart image is a projection of calculations on a simplified tissue grid. It is not a recorded ECG, patient-specific digital twin, measured arrhythmia, or validated risk prediction.

The medical framing is consistent with the [American Heart Association's conduction explanation](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia/conduction-disorders). Published [guidelines for mechanistic cardiovascular models](https://pmc.ncbi.nlm.nih.gov/articles/PMC11442102/) emphasize stating model context, assumptions, uncertainty and validation. This app's own model is still at an educational, hypothesis-generating stage.

## Visitor path

1. **Choose tissue.** Start with the authored even-tissue reference. The other three choices describe a narrow slow path, broad scar, or patchy recovery in plain language. They are distinct authored examples, not a matched patient comparison.
2. **Send an early beat.** One primary action runs the existing S1–S2 model protocol. Pause and Reset are nearby. The 3D surface defaults to orbit/inspection rather than placing a lesion on an accidental click.
3. **Read the result.** A short result translates the model's detection state, reports the last arrival among reached cells, and shows the fraction of conducting cells reached. If reach is incomplete, it warns that a shorter time may reflect lost reach rather than faster travel. It explicitly says the observation is not individual risk or a clinical outcome.
4. **Go deeper when needed.** “Show research controls” reveals layers, pacing settings, modeled signals, full metrics, sensitivity runs, intervention hypotheses, exports, methods and SDK tools. The package's compact or host-provided patient/config use starts in detailed mode to preserve its existing integration behavior.

The page header links to the real MUSIC within-person case studies for visitors who want observed outcomes. These are separate people; the simulation is not applied to a MUSIC subject.

## Remaining verification

- Observe a desktop and narrow-screen browser session for comprehension, overflow, focus order, colors in Paper and Night, reduced motion and screen-reader announcements.
- Test the full quick path with a new visitor: choose each pattern, send an early beat, explain what the calculated time means, and identify why it is not a patient prediction.
- Before presenting a paired quantitative tissue-effect claim, implement a controlled same-geometry comparison with reachable-cell accounting and independent numerical validation. The current authored presets are illustrative and should not be treated as a causal experiment against one another.
