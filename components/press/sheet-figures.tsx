import type { ReactNode } from "react";

/** Paper drawn at true relative size: one SVG unit is one millimetre. */
export type FigureId =
  | "printing" | "photocopying" | "color-printing" | "notes-printing"
  | "bulk-printing" | "photo-printing" | "office-printing" | "nadra-esahulat";

const C = "#12b2e8";
const M = "#e3127a";
const Y = "#ffd51e";
const K = "#0a1440";

const rules = (x: number, y: number, widths: number[], gap = 11, fill = K, height = 3.4) =>
  widths.map((width, index) => <rect key={index} x={x} y={y + index * gap} width={width} height={height} fill={fill} />);

const Page = ({ x = 0, y = 0, w = 210, h = 297, fill = "#fff" }: { x?: number; y?: number; w?: number; h?: number; fill?: string }) => (
  <rect className="paper" x={x} y={y} width={w} height={h} fill={fill} />
);

function Portrait({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="35" height="45" fill="#7cc9ef" />
      <path d="M3 45c1-12 8-15 14.5-15S31 33 32 45z" fill={K} />
      <rect x="14.2" y="24" width="6.6" height="9" fill="#c08a64" />
      <ellipse cx="17.5" cy="18.5" rx="7" ry="9" fill="#cf9a72" />
      <path d="M10 18c-1-9 4-12 7.5-12S26 9 25 18c-1-5-3-6-7.5-6S11 13 10 18z" fill="#1c1410" />
    </g>
  );
}

function Fingerprint() {
  const ridges = [8, 16, 24, 32, 40, 48];
  return (
    <g fill="none" stroke={K} strokeWidth="4" strokeLinecap="round">
      {ridges.map((r, index) => (
        <path key={r} d={`M ${74 - r} ${112 + r * 0.9 - (index % 2) * 9} V ${104} A ${r} ${r * 1.12} 0 0 1 ${74 + r} 104 V ${116 + r * 0.55 + (index % 3) * 7}`} strokeDasharray={index % 2 ? "70 7 200" : undefined} />
      ))}
      <path d="M74 104v30" />
    </g>
  );
}

const FIGURES: Record<FigureId, { box: [number, number]; art: ReactNode }> = {
  printing: {
    box: [210, 297],
    art: (<><Page /><rect x="22" y="28" width="104" height="13" fill={K} />{rules(22, 56, [160, 166, 152, 164, 98])}{rules(22, 126, [166, 158, 162, 150, 166, 120])}{rules(22, 208, [160, 166, 70])}<rect x="22" y="258" width="42" height="3.4" fill={K} /></>),
  },
  photocopying: {
    box: [246, 318],
    art: (<><g><Page x={36} y={0} fill="#e4e7ee" />{rules(58, 30, [100], 11, "#8d93a6", 11)}</g><g transform="translate(0 21)"><Page /><rect x="22" y="28" width="104" height="13" fill={K} /><circle cx="162" cy="62" r="25" fill="none" stroke={K} strokeWidth="4" /><path d="M150 62l9 9 16-18" fill="none" stroke={K} strokeWidth="5" />{rules(22, 56, [96, 102, 88])}{rules(22, 108, [166, 158, 162, 150, 166, 120, 160, 142])}{rules(22, 212, [160, 166, 70])}</g></>),
  },
  "color-printing": {
    box: [420, 297],
    art: (<><Page w={420} /><g style={{ mixBlendMode: "multiply" }}><circle cx="118" cy="118" r="66" fill={C} style={{ mixBlendMode: "multiply" }} /><circle cx="186" cy="118" r="66" fill={M} style={{ mixBlendMode: "multiply" }} /><circle cx="152" cy="176" r="66" fill={Y} style={{ mixBlendMode: "multiply" }} /></g>{[[C, 90], [M, 142], [Y, 112], [K, 176]].map(([ink, height], index) => (<rect key={index} x={272 + index * 31} y={242 - Number(height)} width="24" height={Number(height)} fill={String(ink)} />))}<rect x="272" y="250" width="117" height="3" fill={K} />{rules(272, 30, [96, 62], 12, K, 5)}</>),
  },
  "notes-printing": {
    box: [210, 297],
    art: (<><Page fill="#fffef6" />{Array.from({ length: 19 }, (_, index) => (<rect key={index} x="0" y={44 + index * 13} width="210" height="1" fill="#a9cfe4" />))}<rect x="36" width="1.3" height="297" fill={M} />{Array.from({ length: 11 }, (_, index) => (<g key={index}><circle cx="12" cy={22 + index * 25.5} r="4.5" fill="#dbe2ec" /><path d={`M12 ${22 + index * 25.5} C -6 ${18 + index * 25.5}, -6 ${12 + index * 25.5}, 10 ${14 + index * 25.5}`} fill="none" stroke={K} strokeWidth="2.6" /></g>))}<path d="M46 34c8-12 12 8 20-4s10 8 18-2 10 6 20-3 10 6 16 0" fill="none" stroke={K} strokeWidth="4" strokeLinecap="round" />{[68, 81, 94, 120, 133].map((y, index) => (<path key={y} d={`M46 ${y}q6-8 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0${index % 2 ? "" : " 12 0 12 0"}`} fill="none" stroke={K} strokeWidth="2.4" strokeLinecap="round" />))}<path d="M70 232h90M84 246V166" stroke={K} strokeWidth="2.6" /><path d="M84 226c24-2 34-50 72-54" fill="none" stroke={M} strokeWidth="4" strokeLinecap="round" /></>),
  },
  "bulk-printing": {
    box: [232, 300],
    art: (<>{Array.from({ length: 22 }, (_, index) => (<path key={index} d={`M${8 + (index % 3) * 1.5} ${150 + (21 - index) * 6} l 214 0 l 0 6 l -214 0 z`} fill={index % 6 === 0 ? "#b9c3d6" : "#fff"} stroke="#c3cbdb" strokeWidth=".8" />))}<path d="M8 150 L52 62 H196 L222 150Z" fill="#fff" stroke="#c3cbdb" /><path d="M66 82h70l3 9H62zM56 104h122l3 6H53zM50 118h136l3 6H47zM45 132h100l1 6H42z" fill={K} /><rect x="96" y="150" width="34" height="132" fill={Y} /><path d="M96 150l12-88h16l6 88z" fill="#ffe163" /></>),
  },
  "photo-printing": {
    box: [168, 118],
    art: (<><Page w={168} h={118} />{Array.from({ length: 8 }, (_, index) => <Portrait key={index} x={9 + (index % 4) * 38.4} y={10 + Math.floor(index / 4) * 52} />)}</>),
  },
  "office-printing": {
    box: [210, 297],
    art: (<><Page /><rect width="210" height="34" fill={K} /><path d="M20 10l12 14 12-14z" fill={C} /><rect x="120" y="12" width="70" height="4" fill="#fff" /><rect x="120" y="20" width="46" height="4" fill="#fff" />{rules(22, 58, [70, 56])}{Array.from({ length: 6 }, (_, row) => (<g key={row}><rect x="22" y={96 + row * 19} width="166" height="19" fill={row === 0 ? "#dfe9f4" : "none"} stroke={K} strokeWidth="1.4" /><rect x="30" y={104 + row * 19} width={[50, 74, 60, 82, 48, 66][row]} height="3.4" fill={K} /><rect x="152" y={104 + row * 19} width="26" height="3.4" fill={K} /></g>))}<rect x="118" y="224" width="70" height="16" fill={Y} /><path d="M24 262c10-18 14 12 24-4s10 10 26-6" fill="none" stroke={C} strokeWidth="4" strokeLinecap="round" /></>),
  },
  "nadra-esahulat": {
    box: [148, 210],
    art: (<><Page w={148} h={210} /><rect width="148" height="22" fill="#0b8f86" /><rect x="12" y="8.5" width="62" height="5" fill="#fff" /><Fingerprint /><rect x="12" y="182" width="86" height="4" fill={K} /><rect x="12" y="192" width="58" height="4" fill={K} /></>),
  },
};

export function SheetFigure({ id }: { id: FigureId }) {
  const { box, art } = FIGURES[id];
  return (
    <svg className="sheet-figure" viewBox={`0 0 ${box[0]} ${box[1]}`} style={{ "--w": box[0], "--h": box[1] } as React.CSSProperties} aria-hidden="true">
      {art}
    </svg>
  );
}
