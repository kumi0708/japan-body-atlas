/**
 * General-purpose exponential curve helpers used by the neutral silhouette.
 *
 * The model combines Gaussian bells and logistic gates to produce smooth,
 * deterministic transitions. These functions shape shoulders and clothing;
 * they are not used to infer or depict anatomical chest details.
 */
export const gaussian = (
  x: number,
  amplitude = 1,
  center = 0,
  sigma = 1,
) => amplitude * Math.exp(-((x - center) ** 2) / (2 * sigma ** 2));

export const logistic = (x: number, steepness = 1, center = 0) =>
  1 / (1 + Math.exp(-steepness * (x - center)));

export const normalizedLogistic = (t: number, steepness = 7) => {
  const start = logistic(0, steepness, 0.5);
  const end = logistic(1, steepness, 0.5);
  return (logistic(t, steepness, 0.5) - start) / (end - start);
};

/** Smooth shoulder descent from the neck (t=0) to the outer shoulder (t=1). */
export const shoulderDrop = (t: number, totalDrop: number) =>
  totalDrop * normalizedLogistic(t) + gaussian(t, 1.25, 0.58, 0.2);
