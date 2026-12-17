import { useEffect, useRef } from 'react';
import type { Vector } from '../embeddings';

interface StripProps {
  id: string;
  label: string;
  vector: Vector;
  scale: number;
}

function VectorStrip({ id, label, vector, scale }: StripProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const width = Math.min(128, vector.values.length);
  const height = Math.ceil(vector.values.length / width);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    vector.values.forEach((value, i) => {
      ctx.fillStyle = value < 0 ? '#2176e2' : '#f45921';
      ctx.globalAlpha = Math.abs(value) / scale;
      ctx.fillRect(i % width, Math.floor(i / width), 1, 1);
    });
  }, [vector, scale, width, height]);
  return (
    <>
      <div>{label}</div>
      <canvas
        id={id}
        ref={ref}
        width={width}
        height={height}
        aria-label={label + ' vector'}
      />
    </>
  );
}

export function VectorMaps({
  target,
  latest,
}: {
  target: Vector;
  latest: Vector;
}) {
  let scale = 0;
  for (const vector of [target, latest]) {
    for (const v of vector.values) scale = Math.max(scale, Math.abs(v));
  }

  return (
    <div id="maps">
      <VectorStrip
        id="secret"
        label="Secret word"
        vector={target}
        scale={scale}
      />
      <VectorStrip
        id="latest"
        label="Latest guess"
        vector={latest}
        scale={scale}
      />
      <p>
        Blue shows negative values. Orange shows positive values. Both strips
        use the same scale.
      </p>
    </div>
  );
}
