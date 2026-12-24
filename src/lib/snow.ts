// Steady light snow on a canvas: three depths, evenly spread, all falling the same way.
// `wind` is how fast the train is going, so the flakes lean as it moves.
export interface Snow { step: (time: number, dt: number, wind: number) => void; measure: () => void }

const DEPTHS = [
  { r: 1.3, fall: 34, share: 0.5 },
  { r: 2.2, fall: 52, share: 0.33 },
  { r: 3.4, fall: 76, share: 0.17 },
];

export function makeSnow(canvas: HTMLCanvasElement): Snow {
  const pen = canvas.getContext('2d')!;
  let w = 0, h = 0;
  let flakes: { x: number; y: number; r: number; fall: number; phase: number }[] = [];
  const measure = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    const total = Math.min(260, 60 + (w * h) / 6500);
    flakes = DEPTHS.flatMap(({ r, fall, share }) => {
      // One flake somewhere inside each square of a grid, so there are no empty or crowded patches.
      const side = Math.sqrt((w * h) / (total * share));
      const cols = Math.ceil(w / side), rows = Math.ceil(h / side);
      return Array.from({ length: w && h ? cols * rows : 0 }, (_, i) => ({
        x: ((i % cols) + Math.random()) * side,
        y: (Math.floor(i / cols) + Math.random()) * side,
        r: r * (0.85 + Math.random() * 0.3), fall, phase: Math.random() * 6.3,
      }));
    });
  };
  const step = (time: number, dt: number, wind: number) => {
    pen.clearRect(0, 0, w, h);
    pen.fillStyle = '#fff';
    pen.beginPath();
    for (const f of flakes) {
      f.y = (f.y + f.fall * dt) % (h + 10);
      f.x += (Math.sin(time / 1700 + f.phase) * 5 - 9 - wind * f.r * 0.5) * dt;
      f.x = (f.x + w + 10) % (w + 10);
      const [x, y] = [f.x - 5, f.y - 5];
      pen.moveTo(x + f.r, y);
      pen.arc(x, y, f.r, 0, 6.3);
    }
    pen.fill();
  };
  measure();
  return { step, measure };
}
