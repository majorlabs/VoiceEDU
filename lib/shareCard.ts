export type Card = {
  /** What the notes are about. */
  title: string;
  marks: boolean[];
  topics: { name: string; right: number; total: number }[];
  /** Days in a row, counting today. */
  streak: number;
  /** The words on the card, in the language of the app. */
  words: { headline: string[]; streak: string; count: (right: number, total: number) => string };
};

export const SITE = "voiceedu.vercel.app";
const WIDTH = 1080;
const HEIGHT = 1350;
const EDGE = 84;
const [BONE, MUTED, PALE, SANDSTONE, GOLD] = ["#f4efe4", "#a89f90", "#ebddbd", "#d2b97f", "#a98b52"];

/** Draws the student's score as a picture they can post. It is made on their device and sent nowhere. */
export async function drawCard({ title, marks, topics, streak, words }: Card): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("No canvas");

  const root = getComputedStyle(document.documentElement);
  const body = (weight: number, size: number) =>
    `${weight} ${size}px ${root.getPropertyValue("--font-body")}, system-ui, sans-serif`;
  const display = (size: number) => `400 ${size}px ${root.getPropertyValue("--font-display")}, serif`;
  // Only the first name in each list is a web font. The backup may be missing on this device, which is fine.
  await Promise.allSettled(
    [display(80), body(500, 40), body(700, 40)].map((font) => document.fonts.load(font.split(",")[0])),
  );

  pen.fillStyle = "#080706";
  pen.fillRect(0, 0, WIDTH, HEIGHT);
  const light = pen.createRadialGradient(120, -80, 0, 120, -80, 1150);
  light.addColorStop(0, "#5d4728");
  light.addColorStop(1, "#5d472800");
  pen.fillStyle = light;
  pen.fillRect(0, 0, WIDTH, HEIGHT);
  drawDust(pen, marks);

  // The logo: five voice bars in the shape of a V.
  pen.fillStyle = SANDSTONE;
  [13, 24, 35, 24, 13].forEach((height, i) => fillRound(pen, EDGE + i * 15, 88, 10, height * 1.67, 5));
  write(pen, "VoiceEDU", EDGE + 92, 132, body(700, 46), BONE);
  if (streak > 0) {
    pen.font = body(600, 32);
    const width = pen.measureText(words.streak).width + 64;
    pen.strokeStyle = GOLD;
    pen.lineWidth = 2.5;
    pen.beginPath();
    pen.roundRect(WIDTH - EDGE - width, 82, width, 66, 33);
    pen.stroke();
    write(pen, words.streak, WIDTH - EDGE - width + 32, 126, body(600, 32), PALE);
  }

  // Both lines get the same size, small enough for the longer one.
  pen.font = display(88);
  const longest = Math.max(...words.headline.map((line) => pen.measureText(line).width));
  const size = Math.floor(88 * Math.min(1, (WIDTH - 2 * EDGE) / longest));
  words.headline.forEach((line, i) => write(pen, line, EDGE, 290 + i * 98, display(size), i ? SANDSTONE : BONE));
  write(pen, fit(pen, title, body(500, 40), WIDTH - 2 * EDGE), EDGE, 462, body(500, 40), MUTED);

  const right = String(marks.filter(Boolean).length);
  write(pen, right, EDGE - 8, 764, display(340), BONE);
  write(pen, `/${marks.length}`, EDGE - 8 + pen.measureText(right).width, 764, display(340), GOLD);

  const gap = 16;
  const bar = (WIDTH - 2 * EDGE - gap * (marks.length - 1)) / marks.length;
  marks.forEach((correct, i) => {
    const x = EDGE + i * (bar + gap);
    if (correct) {
      const metal = pen.createLinearGradient(x, 0, x + bar, 0);
      [PALE, SANDSTONE, GOLD].forEach((color, step) => metal.addColorStop(step / 2, color));
      pen.fillStyle = metal;
      return fillRound(pen, x, 836, bar, 28, 14);
    }
    pen.strokeStyle = MUTED;
    pen.lineWidth = 3;
    pen.beginPath();
    pen.roundRect(x + 1.5, 837.5, bar - 3, 25, 12.5);
    pen.stroke();
  });

  topics.slice(0, 3).forEach(({ name, right: known, total }, i) => {
    const y = 944 + i * 62;
    const count = words.count(known, total);
    pen.font = body(500, 36);
    const width = pen.measureText(count).width;
    write(pen, count, WIDTH - EDGE - width, y, body(500, 36), MUTED);
    write(pen, fit(pen, name, body(600, 36), WIDTH - 2 * EDGE - width - 40), EDGE, y, body(600, 36), BONE);
  });

  pen.fillStyle = BONE;
  pen.font = body(700, 38);
  const width = pen.measureText(SITE).width + 88;
  fillRound(pen, EDGE, 1196, width, 84, 42);
  write(pen, SITE, EDGE + 44, 1251, body(700, 38), "#14110d");

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/png"),
  );
}

function write(pen: CanvasRenderingContext2D, words: string, x: number, y: number, font: string, color: string) {
  pen.font = font;
  pen.fillStyle = color;
  pen.fillText(words, x, y);
}

function fillRound(pen: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, round: number) {
  pen.beginPath();
  pen.roundRect(x, y, width, height, round);
  pen.fill();
}

/** Shortens words that are too long for the line, without cutting a letter in half in any script. */
function fit(pen: CanvasRenderingContext2D, words: string, font: string, width: number): string {
  pen.font = font;
  if (pen.measureText(words).width <= width) return words;
  const letters = Array.from(new Intl.Segmenter().segment(words), ({ segment }) => segment);
  while (letters.length > 1 && pen.measureText(`${letters.join("").trimEnd()}…`).width > width) letters.pop();
  return `${letters.join("").trimEnd()}…`;
}

/** Layers of gold dust at the bottom, one for each right answer, as on the results screen. */
function drawDust(pen: CanvasRenderingContext2D, marks: boolean[]) {
  const layers = marks.filter(Boolean).length;
  for (let layer = 0; layer < layers; layer++) {
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * WIDTH;
      const wave = Math.sin(x / 150 + layer * 1.7) * 15 + Math.sin(x / 61 + layer) * 6;
      const spread = (Math.random() + Math.random() - 1) * 17;
      dot(pen, x, HEIGHT - 26 - layer * 44 + wave + spread, 0.25 + Math.random() * 0.6);
    }
  }
  for (let i = 0; i < 90; i++) dot(pen, Math.random() * WIDTH, Math.random() * HEIGHT, Math.random() * 0.45);
  pen.globalAlpha = 1;
}

function dot(pen: CanvasRenderingContext2D, x: number, y: number, strength: number) {
  const size = 1.4 + Math.random() * 2.2;
  pen.globalAlpha = strength;
  pen.fillStyle = [PALE, SANDSTONE, GOLD][Math.floor(Math.random() * 3)];
  pen.fillRect(x, y, size, size);
}
