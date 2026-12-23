/** Two synthetic ECG channels used by the BD-CMR monitoring demonstration. */
export interface MicroEcgSample {
  readonly nativeMv: number;
  readonly shieldedMv: number;
}

/** Pure waveform calculation. `phase` is the fractional cardiac cycle in [0, 1). */
export function computeMicroEcgSample(phase: number): MicroEcgSample {
  if (!Number.isFinite(phase)) throw new RangeError('phase must be finite')
  phase = ((phase % 1) + 1) % 1

  let nativeMv = 0.05 * Math.sin(phase * Math.PI * 2)
  if (phase > 0.08 && phase < 0.16) {
    nativeMv += 0.12 * Math.sin(((phase - 0.08) / 0.08) * Math.PI)
  }
  if (phase > 0.3 && phase < 0.44) {
    const qrsT = (phase - 0.3) / 0.14
    nativeMv += Math.sin(qrsT * Math.PI * 4) * 0.4 - 0.2
  }
  if (phase > 0.44 && phase < 0.6) nativeMv += 0.22

  let shieldedMv = 0.02 * Math.sin(phase * Math.PI * 2)
  if (phase > 0.1 && phase < 0.18) {
    shieldedMv += 0.16 * Math.sin(((phase - 0.1) / 0.08) * Math.PI)
  }
  if (phase > 0.28 && phase < 0.34) {
    const qrsT = (phase - 0.28) / 0.06
    if (qrsT < 0.2) shieldedMv -= 0.15
    else if (qrsT < 0.6) shieldedMv += 1.45
    else shieldedMv -= 0.35
  }
  if (phase > 0.48 && phase < 0.62) {
    shieldedMv += 0.32 * Math.sin(((phase - 0.48) / 0.14) * Math.PI)
  }

  return { nativeMv, shieldedMv }
}
