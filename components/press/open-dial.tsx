"use client";

import { clockLabel, useKarachiMinutes } from "./use-karachi-time";

const point = (minutes: number, radius: number) => {
  const angle = (minutes / 1440) * Math.PI * 2 - Math.PI / 2;
  return [200 + Math.cos(angle) * radius, 200 + Math.sin(angle) * radius].map((value) => value.toFixed(2));
};

function arc(from: number, to: number) {
  const [x1, y1] = point(from, 168);
  const [x2, y2] = point(to, 168);
  return `M ${x1} ${y1} A 168 168 0 ${to - from > 720 ? 1 : 0} 1 ${x2} ${y2}`;
}

/** A 24-hour clock face. The yellow ring covers the hours the shop is open today. */
export function OpenDial({ periods, summary }: { periods: { from: number; to: number }[]; summary: string }) {
  const minutes = useKarachiMinutes();
  return (
    <figure className="open-dial">
      <svg viewBox="0 0 400 400" role="img" aria-label={`${summary}, shown on a 24-hour clock`}>
        <circle className="open-dial__track" cx="200" cy="200" r="168" />
        {periods.map(({ from, to }) =>
          to - from >= 1440 ? (
            <circle key={from} className="open-dial__open" cx="200" cy="200" r="168" />
          ) : (
            <path key={from} className="open-dial__open" d={arc(from, to)} />
          ),
        )}
        {Array.from({ length: 24 }, (_, hour) => {
          const major = hour % 6 === 0;
          const [x1, y1] = point(hour * 60, 140);
          const [x2, y2] = point(hour * 60, major ? 122 : 132);
          const [tx, ty] = point(hour * 60, 100);
          return (
            <g key={hour}>
              <line className="open-dial__tick" x1={x1} y1={y1} x2={x2} y2={y2} />
              {major && <text x={tx} y={ty}>{["12 am", "6 am", "12 pm", "6 pm"][hour / 6]}</text>}
            </g>
          );
        })}
        {minutes !== null && (
          <g className="open-dial__hand" style={{ transform: `rotate(${(minutes / 1440) * 360}deg)` }}>
            <line x1="200" y1="150" x2="200" y2="14" />
            <circle cx="200" cy="32" r="13" />
          </g>
        )}
        <text className="open-dial__now" x="200" y="204">{minutes === null ? "" : clockLabel(minutes)}</text>
        <text className="open-dial__city" x="200" y="232">{minutes === null ? "" : "in Karachi"}</text>
      </svg>
    </figure>
  );
}
