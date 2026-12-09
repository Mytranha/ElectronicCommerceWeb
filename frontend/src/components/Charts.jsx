import { useState } from 'react';

const BAR = '#2E8B6A'; // validated: lightness band, chroma floor and 3:1 contrast on white

const niceMax = (v) => {
  if (v <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(v));
  const n = v / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
};

// Single-series column chart with hover tooltip and a table view for accessibility.
export function ColumnChart({ data, valueKey, labelKey, formatValue, formatTick, formatLabel, title }) {
  const [hover, setHover] = useState(null);
  const width = 640;
  const height = 220;
  const pad = { top: 12, right: 8, bottom: 28, left: 52 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = niceMax(Math.max(...data.map((d) => d[valueKey]), 0));
  const band = innerW / data.length;
  const barW = Math.min(24, band - 2);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const y = (v) => pad.top + innerH - (v / max) * innerH;
  const labelEvery = Math.ceil(data.length / 7);

  return (
    <figure className="space-y-2">
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={title}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} stroke="#E7E5E4" strokeWidth="1" />
              <text x={pad.left - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#78716C">
                {formatTick(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const v = d[valueKey];
            const h = Math.max(0, (v / max) * innerH);
            const x = pad.left + i * band + (band - barW) / 2;
            const r = Math.min(4, h);
            return (
              <g key={d[labelKey]} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <rect x={pad.left + i * band} y={pad.top} width={band} height={innerH} fill="transparent" />
                {h > 0 && (
                  <path
                    d={`M${x},${y(0)} V${y(v) + r} Q${x},${y(v)} ${x + r},${y(v)} H${x + barW - r} Q${x + barW},${y(v)} ${x + barW},${y(v) + r} V${y(0)} Z`}
                    fill={BAR}
                    opacity={hover === null || hover === i ? 1 : 0.45}
                  />
                )}
                {i % labelEvery === 0 && (
                  <text x={pad.left + i * band + band / 2} y={height - 8} textAnchor="middle" fontSize="11" fill="#78716C">
                    {formatLabel(d[labelKey])}
                  </text>
                )}
              </g>
            );
          })}
          <line x1={pad.left} x2={width - pad.right} y1={y(0)} y2={y(0)} stroke="#A8A29E" strokeWidth="1" />
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs text-white shadow"
            style={{ left: `${((pad.left + hover * band + band / 2) / width) * 100}%` }}
          >
            <p className="font-bold">{formatLabel(data[hover][labelKey], true)}</p>
            <p>{formatValue(data[hover])}</p>
          </div>
        )}
      </div>
      <details className="text-xs text-stone-600">
        <summary className="cursor-pointer font-semibold">Show data table</summary>
        <table className="mt-2 w-full">
          <tbody>
            {data.map((d) => (
              <tr key={d[labelKey]} className="border-b border-stone-100">
                <td className="py-1">{formatLabel(d[labelKey], true)}</td>
                <td className="py-1 text-right">{formatValue(d)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

// Single-series horizontal bars with the value at the bar tip.
export function BarList({ data, labelKey, valueKey, formatValue }) {
  const max = Math.max(...data.map((d) => d[valueKey]), 1);
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d[labelKey]} className="text-sm">
          <div className="mb-1 flex justify-between gap-2">
            <span className="truncate text-stone-700">{d[labelKey]}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 flex-1">
              <div className="h-full rounded-r-[4px]" style={{ width: `${(d[valueKey] / max) * 100}%`, minWidth: d[valueKey] ? 4 : 0, background: BAR }} title={formatValue(d[valueKey])} />
            </div>
            <span className="w-24 flex-none text-right text-xs font-semibold text-stone-800">{formatValue(d[valueKey])}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
