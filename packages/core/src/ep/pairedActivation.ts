/** Compare paired activation maps on identical, jointly reachable reference cells. */
export interface PairedActivationResult {
  readonly referenceCells: number;
  readonly jointlyReachedCells: number;
  readonly controlOnlyReachedCells: number;
  readonly interventionOnlyReachedCells: number;
  readonly neitherReachedCells: number;
  readonly maxActivationDeltaMs: number | null;
  readonly medianPointwiseDeltaMs: number | null;
  readonly earlierInInterventionCells: number;
}

export function comparePairedActivation(
  controlTissue: readonly string[],
  interventionTissue: readonly string[],
  controlLatMs: ArrayLike<number>,
  interventionLatMs: ArrayLike<number>,
  referenceTissue = 'HEALTHY',
): PairedActivationResult {
  const length = controlTissue.length;
  if (interventionTissue.length !== length || controlLatMs.length !== length || interventionLatMs.length !== length) {
    throw new Error('Paired activation arrays must have the same length');
  }
  let referenceCells = 0;
  let jointlyReachedCells = 0;
  let controlOnlyReachedCells = 0;
  let interventionOnlyReachedCells = 0;
  let neitherReachedCells = 0;
  let earlierInInterventionCells = 0;
  let controlMax = Number.NEGATIVE_INFINITY;
  let interventionMax = Number.NEGATIVE_INFINITY;
  const pointwiseDeltas: number[] = [];
  for (let i = 0; i < length; i += 1) {
    if (controlTissue[i] !== referenceTissue || interventionTissue[i] !== referenceTissue) continue;
    referenceCells += 1;
    const control = controlLatMs[i];
    const intervention = interventionLatMs[i];
    const controlReached = Number.isFinite(control) && control >= 0;
    const interventionReached = Number.isFinite(intervention) && intervention >= 0;
    if (controlReached && interventionReached) {
      jointlyReachedCells += 1;
      controlMax = Math.max(controlMax, control);
      interventionMax = Math.max(interventionMax, intervention);
      const delta = intervention - control;
      pointwiseDeltas.push(delta);
      if (delta < -0.05) earlierInInterventionCells += 1;
    } else if (controlReached) controlOnlyReachedCells += 1;
    else if (interventionReached) interventionOnlyReachedCells += 1;
    else neitherReachedCells += 1;
  }
  pointwiseDeltas.sort((a, b) => a - b);
  const midpoint = Math.floor(pointwiseDeltas.length / 2);
  const median = pointwiseDeltas.length % 2
    ? pointwiseDeltas[midpoint]
    : (pointwiseDeltas[midpoint - 1] + pointwiseDeltas[midpoint]) / 2;
  return {
    referenceCells, jointlyReachedCells, controlOnlyReachedCells,
    interventionOnlyReachedCells, neitherReachedCells,
    maxActivationDeltaMs: jointlyReachedCells ? Number((interventionMax - controlMax).toFixed(1)) : null,
    medianPointwiseDeltaMs: jointlyReachedCells ? Number(median.toFixed(1)) : null,
    earlierInInterventionCells,
  };
}
