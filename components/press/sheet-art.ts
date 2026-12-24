export const INK = {
  cyan: "#12b2e8",
  magenta: "#e3127a",
  yellow: "#ffd51e",
  key: "#0a1440",
  paper: "#ffffff",
  teal: "#0b8f86",
} as const;

export type SheetKind = "copy" | "notes" | "colour" | "photos" | "plain";

export type SheetJob = { kind: SheetKind; name: string; time?: string };

export const SHEET_W = 744;
export const SHEET_H = 1052;

type Ctx = CanvasRenderingContext2D;

function siteFont() {
  if (typeof document === "undefined") return "sans-serif";
  const press = document.querySelector(".press");
  return press ? getComputedStyle(press).fontFamily : "sans-serif";
}

function type(ctx: Ctx, size: number, weight = 500, wide = false) {
  ctx.font = `${weight} ${size}px ${siteFont()}`;
  if ("fontStretch" in ctx) ctx.fontStretch = wide ? "expanded" : "normal";
}

function fitted(ctx: Ctx, text: string, x: number, y: number, max: number, size: number, weight = 800) {
  let current = size;
  type(ctx, current, weight, true);
  while (ctx.measureText(text).width > max && current > 26) {
    current -= 3;
    type(ctx, current, weight, true);
  }
  ctx.fillText(text, x, y);
}

/** Repeatable noise, so the same page always prints the same way. */
function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

function handwriting(ctx: Ctx, x: number, y: number, width: number, random: () => number) {
  ctx.beginPath();
  let cursor = x;
  while (cursor < x + width) {
    const word = 26 + random() * 62;
    ctx.moveTo(cursor, y);
    for (let step = 0; step < word; step += 9) {
      const height = 5 + random() * 13;
      ctx.quadraticCurveTo(cursor + step + 3, y - height, cursor + step + 6, y - 2);
      ctx.quadraticCurveTo(cursor + step + 8, y + 3, cursor + step + 9, y - 3);
    }
    cursor += word + 16;
  }
  ctx.stroke();
}

function footer(ctx: Ctx, job: SheetJob, colour: boolean) {
  ctx.fillStyle = colour ? INK.key : "#333";
  type(ctx, 21, 500);
  ctx.fillText(job.time ? `Printed ${job.time}, Akhtar Colony` : "Yaqoob Enterprises, Akhtar Colony", 64, SHEET_H - 52);
  const patches = colour ? [INK.cyan, INK.magenta, INK.yellow, INK.key] : ["#111", "#555", "#999", "#ccc"];
  patches.forEach((ink, index) => {
    ctx.fillStyle = ink;
    ctx.fillRect(SHEET_W - 64 - (4 - index) * 26, SHEET_H - 72, 26, 26);
  });
}

function overprint(ctx: Ctx, x: number, y: number, radius: number) {
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  [
    [INK.cyan, -0.5, -0.32],
    [INK.magenta, 0.5, -0.32],
    [INK.yellow, 0, 0.52],
  ].forEach(([ink, dx, dy]) => {
    ctx.fillStyle = ink as string;
    ctx.beginPath();
    ctx.arc(x + (dx as number) * radius, y + (dy as number) * radius, radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function colourSheet(ctx: Ctx, job: SheetJob) {
  overprint(ctx, SHEET_W / 2, 330, 190);
  ctx.fillStyle = INK.key;
  ctx.textAlign = "left";
  fitted(ctx, job.name || "Hello, Karachi", 64, 716, SHEET_W - 128, 100, 850);
  type(ctx, 34, 500);
  const lines = job.name
    ? ["This page was printed for you,", "in full colour, a second ago."]
    : ["Type your name, press Print,", "and this page is yours."];
  lines.forEach((line, index) => ctx.fillText(line, 64, 776 + index * 44));
  [0.45, 0.7, 0.55, 0.95, 0.8].forEach((height, index) => {
    ctx.fillStyle = [INK.cyan, INK.magenta, INK.yellow, INK.key, INK.teal][index];
    ctx.fillRect(64 + index * 44, 950 - height * 90, 34, height * 90);
  });
  footer(ctx, job, true);
}

function notesSheet(ctx: Ctx, job: SheetJob) {
  const random = seeded(77);
  ctx.strokeStyle = "#c4c9d2";
  ctx.lineWidth = 2;
  for (let y = 190; y < SHEET_H - 100; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SHEET_W, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "#8d93a0";
  ctx.beginPath();
  ctx.moveTo(118, 0);
  ctx.lineTo(118, SHEET_H);
  ctx.stroke();
  ctx.fillStyle = "#15171d";
  fitted(ctx, job.name ? `${job.name}'s notes` : "Class notes", 144, 132, SHEET_W - 200, 66);
  type(ctx, 30, 600);
  ctx.fillText("Chapter 4: mixing inks", 144, 226);
  ctx.strokeStyle = "#23262e";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let line = 0; line < 4; line += 1) handwriting(ctx, 144, 276 + line * 46, line === 3 ? 300 : 510, random);
  ctx.lineWidth = 4;
  [[330, 560], [450, 560], [390, 656]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 84, 0, Math.PI * 2);
    ctx.stroke();
  });
  type(ctx, 30, 700);
  ctx.fillStyle = "#15171d";
  ctx.fillText("C", 278, 548);
  ctx.fillText("M", 482, 548);
  ctx.fillText("Y", 380, 712);
  ctx.lineWidth = 3;
  for (let line = 0; line < 4; line += 1) handwriting(ctx, 144, 782 + line * 46, line === 3 ? 220 : 510, random);
  footer(ctx, job, false);
}

function copySheet(ctx: Ctx, job: SheetJob) {
  const name = job.name || "A. Student";
  ctx.fillStyle = "#17191f";
  type(ctx, 46, 800, true);
  ctx.fillText("Leave application", 72, 142);
  type(ctx, 30, 500);
  const body = [
    "To the Principal,",
    "",
    "Respectfully, I was up late",
    "finishing my assignment and",
    "getting it photocopied at 3 am.",
    "",
    "Kindly grant me one day of leave.",
    "I shall be very thankful to you.",
    "",
    "Yours obediently,",
  ];
  body.forEach((line, index) => ctx.fillText(line, 72, 232 + index * 50));
  fitted(ctx, name, 72, 806, SHEET_W - 144, 60);
  ctx.strokeStyle = "#17191f";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(72, 832);
  ctx.lineTo(430, 832);
  ctx.stroke();
  const random = seeded(31);
  ctx.fillStyle = "rgba(20,22,28,.16)";
  for (let dot = 0; dot < 520; dot += 1) ctx.fillRect(random() * SHEET_W, random() * SHEET_H, 2, 2);
  ctx.fillStyle = "rgba(20,22,28,.12)";
  ctx.fillRect(0, 0, 14, SHEET_H);
  footer(ctx, job, false);
}

function portrait(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = "#5fb7e6";
  ctx.fillRect(x, y, w, h);
  const cx = x + w / 2;
  ctx.fillStyle = INK.key;
  ctx.beginPath();
  ctx.ellipse(cx, y + h * 1.04, w * 0.46, h * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c98f68";
  ctx.fillRect(cx - w * 0.09, y + h * 0.52, w * 0.18, h * 0.2);
  ctx.beginPath();
  ctx.ellipse(cx, y + h * 0.42, w * 0.2, h * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1c1410";
  ctx.beginPath();
  ctx.ellipse(cx, y + h * 0.32, w * 0.215, h * 0.135, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - w * 0.215, y + h * 0.31, w * 0.05, h * 0.09);
  ctx.fillRect(cx + w * 0.165, y + h * 0.31, w * 0.05, h * 0.09);
  ctx.restore();
}

function photoSheet(ctx: Ctx, job: SheetJob) {
  const w = 142;
  const h = 183;
  for (let row = 0; row < 2; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      portrait(ctx, 64 + column * 158, 150 + row * 208, w, h);
    }
  }
  ctx.fillStyle = INK.key;
  fitted(ctx, job.name || "Passport photos", 64, 690, SHEET_W - 128, 78);
  type(ctx, 34, 500);
  ctx.fillText("Set of 8, blue or white background", 64, 746);
  footer(ctx, job, true);
}

export function paintSheet(canvas: HTMLCanvasElement, job: SheetJob) {
  canvas.width = SHEET_W;
  canvas.height = SHEET_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = job.kind === "copy" ? "#f7f7f5" : INK.paper;
  ctx.fillRect(0, 0, SHEET_W, SHEET_H);
  if (job.kind === "colour") colourSheet(ctx, job);
  else if (job.kind === "notes") notesSheet(ctx, job);
  else if (job.kind === "copy") copySheet(ctx, job);
  else if (job.kind === "photos") photoSheet(ctx, job);
}

/** The lit shop sign that hangs behind the printer. */
export function paintSign(canvas: HTMLCanvasElement, line: string) {
  canvas.width = 1024;
  canvas.height = 480;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = INK.yellow;
  ctx.fillRect(0, 0, 1024, 480);
  ctx.fillStyle = INK.key;
  ctx.textAlign = "center";
  type(ctx, 196, 850, true);
  ctx.fillText("PRINT", 512, 186, 900);
  type(ctx, 150, 850, true);
  ctx.fillText("& COPY", 512, 334, 900);
  ctx.fillStyle = INK.magenta;
  ctx.fillRect(0, 378, 1024, 102);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  type(ctx, 58, 800, true);
  ctx.fillText(line, 512, 450);
}

const MARK_Y = "M 0 0 L 66 78 L 66 145 L 155 34 L 193 34 L 214 0 L 136 0 L 94 45 L 56 0 Z";
const MARK_E = "M 234 51 L 162 51 L 86 145 L 231 145 L 211 112 L 149 112 L 149 88 L 211 87 Z";

export function paintMark(canvas: HTMLCanvasElement) {
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.translate(12, 6);
  ctx.scale(2.08, 2.08);
  ctx.fillStyle = INK.key;
  ctx.fill(new Path2D(MARK_Y));
  ctx.fillStyle = INK.teal;
  ctx.fill(new Path2D(MARK_E));
}

export function paintScreen(canvas: HTMLCanvasElement, text: string, progress: number) {
  canvas.width = 384;
  canvas.height = 144;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#06102e";
  ctx.fillRect(0, 0, 384, 144);
  ctx.fillStyle = "#8fe6ff";
  type(ctx, 46, 700);
  ctx.fillText(text, 24, 68);
  ctx.fillStyle = "#1c2f66";
  ctx.fillRect(24, 96, 336, 16);
  ctx.fillStyle = INK.cyan;
  ctx.fillRect(24, 96, 336 * progress, 16);
}
