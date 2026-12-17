export interface Vector {
  embeddingSpace: string;
  values: Float32Array;
}
export interface Engine {
  space: string;
  vector(word: string): Promise<Vector>;
  close?(): void;
}
export function cosine(a: Vector, b: Vector) {
  if (!a.embeddingSpace || a.embeddingSpace !== b.embeddingSpace)
    throw Error('Incompatible embedding spaces. Start a new round.');
  const x = a.values,
    y = b.values;
  if (!x.length || x.length !== y.length) throw Error('Invalid dimensions.');
  let dot = 0,
    xx = 0,
    yy = 0;
  for (let i = 0; i < x.length; i++) {
    dot += x[i] * y[i];
    xx += x[i] * x[i];
    yy += y[i] * y[i];
  }
  const score = dot / Math.sqrt(xx * yy);
  if (!Number.isFinite(score)) throw Error('Invalid vector.');
  return Math.max(-1, Math.min(1, score));
}
