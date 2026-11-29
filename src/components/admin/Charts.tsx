'use client';
import { useState } from 'react';

/** Histogramme vertical à une seule série (pas de légende : le titre la nomme). Survol = info-bulle. */
export function ColumnChart({ data, label, format = (v) => String(v), xLabel }: { data: { x: string; v: number }[]; label: string; format?: (v: number) => string; xLabel?: (i: number) => string | null }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 200, P = { l: 36, r: 8, t: 12, b: 24 };
  const max = Math.max(...data.map((d) => d.v)) * 1.1;
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));
  const bw = (W - P.l - P.r) / data.length;
  const y = (v: number) => P.t + (H - P.t - P.b) * (1 - v / max);
  return (
    <figure className="chart" aria-label={label}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="chart__grid" />
            <text x={P.l - 6} y={y(t) + 4} className="chart__tick" textAnchor="end">{t}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = P.l + i * bw;
          const h = Math.max(0, y(0) - y(d.v));
          return (
            <g key={i} onMouseEnter={() => setHover(i)}>
              <rect x={x} y={P.t} width={bw} height={H - P.t - P.b} fill="transparent" />
              <path
                d={`M${x + 1},${y(0)} v${-(h - 3)} q0,-3 3,-3 h${bw - 8} q3,0 3,3 v${h - 3} z`}
                className={`chart__bar ${hover === i ? 'is-hover' : ''}`}
              />
              {xLabel?.(i) && <text x={x + bw / 2} y={H - 6} className="chart__tick" textAnchor="middle">{xLabel(i)}</text>}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className="chart__tip" style={{ left: `${((P.l + (hover + 0.5) * bw) / W) * 100}%` }}>
          <strong>{format(data[hover].v)}</strong> <span>{data[hover].x}</span>
        </div>
      )}
    </figure>
  );
}

/** Barres horizontales à une seule série, valeurs en clair (lisible sans couleur). */
export function BarList({ data, unit = '' }: { data: [string, number][]; unit?: string }) {
  const max = Math.max(...data.map((d) => d[1]));
  return (
    <ul className="barlist">
      {data.map(([k, v]) => (
        <li key={k} title={`${k} : ${v}${unit}`}>
          <span className="barlist__k">{k}</span>
          <span className="barlist__track"><span className="barlist__bar" style={{ width: `${(v / max) * 100}%` }} /></span>
          <span className="barlist__v num">{v}{unit}</span>
        </li>
      ))}
    </ul>
  );
}
