import type { Shot } from "./plan";

export function ease(value: number) {
  const u = Math.max(0, Math.min(1, value));
  return u * u * (3 - 2 * u);
}

// A pure camera path lets scrubbing and offline rendering resolve the same pose.
export function cameraPath(shot: Shot, progress: number) {
  const p = ease(progress),
    t = 2 * p - 1;
  const { move, focus } = shot;
  const shift =
    focus === "shift"
      ? ease((progress - 0.18) / 0.62)
      : Number(focus === "detail");
  const wide = focus === "wide";
  const distance = wide ? 8.5 : 6.7;
  const dolly =
    move === "push" ? 1.12 - 0.26 * p : move === "pull" ? 0.86 + 0.26 * p : 1;
  const azimuth =
    move === "orbit" ? 0.7 * t : move === "pan" ? 0.22 * t : -0.14;
  const angle =
    move === "crane"
      ? 0.05 + 0.83 * p
      : 0.36 + (move === "orbit" ? 0.13 * t : 0);
  const planet = shot.model === "lunar" || shot.model === "solar";
  // Look over the near body so it cannot hide the tracked satellite.
  const elevation =
    planet && !wide ? angle + shift * (1.19 - angle) * 0.87 : angle;
  return {
    distance: distance * dolly,
    azimuth,
    elevation,
    shift,
    wide,
    truck: move === "pan" ? 0.56 * t : 0,
    zoom: shot.zoom / 100,
  };
}
