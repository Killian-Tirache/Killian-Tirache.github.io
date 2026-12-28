export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const doux = (t: number) => t * t * (3 - 2 * t);
export const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Suite pseudo-aléatoire : le décor est le même à chaque visite. */
export const suite = (graine: number) => {
  let s = graine;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
