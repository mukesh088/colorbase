import { getLuminance, hexToHsl, hexToRgb, mixColors } from "@/lib/colors/convert";

/**
 * Original illustrations drawn from a palette's own colors. They are plain SVG
 * strings so the same drawing works on cards, in downloads and in share images.
 * Canvas: 1200×1500, with the subject inside the middle so any crop works.
 */
export const SCENE_IDS = [
  "arches", "bedroom", "blossom", "books", "botanical", "clouds", "cup", "deco", "dunes",
  "fields", "florals", "forest", "living", "night", "pots", "snow", "still", "sunset", "waves",
] as const;
export type SceneId = (typeof SCENE_IDS)[number];

export const SCENE_WIDTH = 1200;
export const SCENE_HEIGHT = 1500;

type Ctx = {
  /** 0 = lightest, 1 = darkest. */
  at: (t: number) => string;
  /** Most saturated colors first. */
  vivid: string[];
  rnd: (min: number, max: number) => number;
  id: string;
};

const W = SCENE_WIDTH;
const H = SCENE_HEIGHT;
const n = (v: number) => Math.round(v * 10) / 10;
const rect = (x: number, y: number, w: number, h: number, fill: string, extra = "") =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const circle = (x: number, y: number, r: number, fill: string, extra = "") =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
const path = (d: string, fill: string, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d: string, stroke: string, width: number, extra = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
const times = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const sky = (id: string, stops: string[]) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops
    .map((c, i) => `<stop offset="${n(i / Math.max(1, stops.length - 1))}" stop-color="${c}"/>`)
    .join("")}</linearGradient></defs>${rect(0, 0, W, H, `url(#${id})`)}`;

const isPink = (hex: string) => { const { h, s } = hexToHsl(hex); return (h >= 320 || h < 16) && s > 12; };

/** A rolling horizon filled down to the bottom edge. */
function hill(y: number, amp: number, phase: number, fill: string, extra = "") {
  const pts = Array.from({ length: 7 }, (_, i) => [i * 200, y + Math.sin(i * 1.15 + phase) * amp]);
  let d = `M0 ${n(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, yy] = pts[i];
    d += ` C${px + 100} ${n(py)} ${x - 100} ${n(yy)} ${x} ${n(yy)}`;
  }
  return path(`${d} V${H} H0 Z`, fill, extra);
}

function leaf(x: number, y: number, len: number, angle: number, fill: string) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)})">${path(
    `M0 0 C${n(len * 0.25)} ${n(-len * 0.32)} ${n(len * 0.75)} ${n(-len * 0.28)} ${n(len)} 0 C${n(len * 0.75)} ${n(len * 0.28)} ${n(len * 0.25)} ${n(len * 0.32)} 0 0Z`,
    fill
  )}</g>`;
}

function sprig(x: number, y: number, len: number, angle: number, stem: string, fill: string, pairs = 6) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)})">${line(`M0 0 H${len}`, stem, 6)}${times(pairs, (i) => {
    const at = (len * (i + 1)) / (pairs + 0.5);
    const size = len * 0.3 * (1 - i / (pairs * 1.8));
    return leaf(at, 0, size, -48, fill) + leaf(at, 0, size, 48, fill);
  })}${leaf(len, 0, len * 0.18, 0, fill)}</g>`;
}

function flower(x: number, y: number, r: number, outer: string, inner: string, core: string, turn = 0) {
  const ring = (count: number, radius: number, size: number, fill: string, shift: number, opacity: number) =>
    times(count, (i) => {
      const a = ((i / count) * 360 + shift) * (Math.PI / 180);
      return circle(x + Math.cos(a) * radius, y + Math.sin(a) * radius, size, fill, `opacity="${opacity}"`);
    });
  return (
    ring(8, r * 0.58, r * 0.42, outer, turn, 1) +
    ring(7, r * 0.36, r * 0.34, inner, turn + 20, 0.9) +
    ring(5, r * 0.17, r * 0.22, outer, turn + 40, 0.95) +
    circle(x, y, r * 0.13, core)
  );
}

function pine(x: number, base: number, h: number, fill: string, cap?: string) {
  const tier = (t: number, w: number, dy: number) => {
    const top = base - h + h * t;
    return (
      path(`M${n(x)} ${n(top)} L${n(x + w)} ${n(top + dy)} Q${n(x)} ${n(top + dy * 0.9)} ${n(x - w)} ${n(top + dy)}Z`, fill) +
      (cap ? path(`M${n(x)} ${n(top)} L${n(x + w * 0.5)} ${n(top + dy * 0.5)} Q${n(x)} ${n(top + dy * 0.36)} ${n(x - w * 0.5)} ${n(top + dy * 0.5)}Z`, cap) : "")
    );
  };
  return rect(x - h * 0.025, base - h * 0.12, h * 0.05, h * 0.14, fill) + tier(0.42, h * 0.27, h * 0.48) + tier(0.2, h * 0.21, h * 0.42) + tier(0, h * 0.15, h * 0.34);
}

function mountain(points: [number, number][], fill: string, cap?: string) {
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  const peaks = cap
    ? points
        .slice(1, -1)
        .filter((p, i) => p[1] < points[i][1] && p[1] < points[i + 2][1])
        .map(([x, y]) => path(`M${x} ${y} L${x + 74} ${y + 96} L${x + 34} ${y + 76} L${x + 8} ${y + 118} L${x - 26} ${y + 78} L${x - 70} ${y + 98}Z`, cap))
        .join("")
    : "";
  return path(`${d} V${H} H${points[0][0]}Z`, fill) + peaks;
}

const vase = (x: number, base: number, w: number, h: number, fill: string) =>
  path(
    `M${x - w * 0.2} ${base - h} H${x + w * 0.2} C${x + w * 0.16} ${base - h * 0.8} ${x + w * 0.5} ${base - h * 0.7} ${x + w * 0.5} ${base - h * 0.38} C${x + w * 0.5} ${base - h * 0.12} ${x + w * 0.3} ${base} ${x + w * 0.24} ${base} H${x - w * 0.24} C${x - w * 0.3} ${base} ${x - w * 0.5} ${base - h * 0.12} ${x - w * 0.5} ${base - h * 0.38} C${x - w * 0.5} ${base - h * 0.7} ${x - w * 0.16} ${base - h * 0.8} ${x - w * 0.2} ${base - h}Z`,
    fill
  );

const SCENES: Record<SceneId, (c: Ctx) => string> = {
  dunes: ({ at, vivid, id }) =>
    sky(`${id}s`, [at(0.2), at(0), at(0.35)]) +
    circle(790, 470, 130, vivid[0], 'opacity=".9"') +
    mountain([[0, 760], [180, 690], [420, 700], [520, 740], [820, 690], [1040, 700], [1200, 750]], at(0.6), undefined).replace("<path", '<path opacity=".45"') +
    hill(820, 50, 0.4, at(0.35)) + hill(930, 80, 2.1, at(0.5)) +
    path("M0 1130 C260 960 470 930 640 1010 C520 1080 420 1240 380 1500 H0Z", at(0.78)) +
    path("M640 1010 C840 1040 1040 1140 1200 1090 V1500 H380 C420 1240 520 1080 640 1010Z", at(0.62)) +
    path("M0 1390 C300 1300 700 1420 1200 1320 V1500 H0Z", at(1), 'opacity=".9"'),

  pots: ({ at, vivid }) =>
    rect(0, 0, W, H, at(0.12)) +
    path("M250 1130 V560 A350 350 0 0 1 950 560 V1130Z", at(0)) +
    path("M250 1130 V560 A350 350 0 0 1 950 560 V1130 H900 V560 A300 300 0 0 0 300 560 V1130Z", at(0.3)) +
    circle(730, 480, 90, vivid[0], 'opacity=".85"') +
    rect(0, 1130, W, 370, at(0.55)) + rect(0, 1130, W, 18, at(0.85), 'opacity=".5"') +
    sprig(420, 800, 330, -106, at(1), vivid[2] ?? at(0.6)) + sprig(420, 800, 300, -68, at(1), vivid[2] ?? at(0.6)) + sprig(410, 800, 260, -140, at(1), vivid[2] ?? at(0.6), 5) +
    vase(420, 1220, 330, 440, vivid[1] ?? at(0.7)) + rect(290, 1010, 260, 16, at(0), 'opacity=".55"') +
    vase(740, 1250, 250, 300, at(0.9)) + vase(930, 1290, 170, 200, vivid[0]) + vase(610, 1310, 130, 140, at(0.35)),

  arches: ({ at, vivid, id }) => {
    const arch = (x: number, w: number, top: number, fill: string) =>
      path(`M${x} 1250 V${top + w * 0.62} C${x} ${top + w * 0.3} ${x + w * 0.3} ${top + w * 0.28} ${x + w / 2} ${top} C${x + w * 0.7} ${top + w * 0.28} ${x + w} ${top + w * 0.3} ${x + w} ${top + w * 0.62} V1250Z`, fill);
    return (
      sky(`${id}s`, [at(0.3), at(0)]) + rect(60, 190, 1080, 1060, at(0.45)) + rect(60, 190, 1080, 46, at(0.75)) + rect(60, 250, 1080, 14, vivid[0]) +
      times(18, (i) => circle(90 + i * 60, 300, 15, i % 2 ? vivid[0] : at(0))) +
      [100, 445, 790].map((x, i) => arch(x, 310, 420, at(0)) + arch(x + 26, 258, 470, i === 1 ? at(1) : at(0.28))).join("") +
      times(9, (i) => circle(478 + i * 30.5, 700 + Math.sin((i / 8) * Math.PI) * 110, 21, i % 2 ? vivid[0] : vivid[1])) +
      rect(0, 1250, W, 250, at(0.75)) + times(7, (i) => path(`M${i * 200 - 100} 1500 L${i * 200} 1375 L${i * 200 + 100} 1500Z`, i % 2 ? at(0.3) : vivid[0], 'opacity=".75"')) + rect(0, 1250, W, 26, at(0))
    );
  },

  forest: ({ at, vivid, rnd, id }) =>
    sky(`${id}s`, [at(0.15), at(0), at(0.25)]) + circle(800, 390, 95, vivid[0], 'opacity=".75"') +
    hill(700, 60, 0.6, at(0.3)) + times(15, (i) => pine(i * 88 - 10, 840 + rnd(-20, 25), rnd(210, 330), at(0.5))) +
    rect(0, 830, W, 160, at(0.5)) + times(11, (i) => pine(i * 122 - 20, 1070 + rnd(-20, 30), rnd(340, 500), at(0.75))) + rect(0, 1060, W, 220, at(0.75)) +
    path("M520 1500 C560 1330 720 1280 620 1140 C700 1290 700 1350 800 1500Z", at(0.05), 'opacity=".9"') +
    pine(90, 1440, 780, at(1)) + pine(1110, 1450, 860, at(1)) + pine(310, 1500, 430, at(1)) + pine(930, 1500, 380, at(1)),

  snow: ({ at, vivid, rnd, id }) => {
    const byBlend = mixColors(at(1), at(0.38), 0.45);
    return sky(`${id}s`, [at(0.55), at(0.28), at(0.1)]) + circle(330, 330, 80, at(0)) +
    mountain([[0, 760], [220, 500], [370, 640], [610, 330], [820, 620], [980, 480], [1200, 760]], at(0.55), at(0)) +
    mountain([[0, 900], [180, 730], [420, 880], [700, 690], [940, 900], [1200, 740]], at(0.38), at(0)) +
    hill(930, 40, 1.2, at(0.14)) + times(12, (i) => pine(i * 112 - 10, 1050 + rnd(-30, 20), rnd(170, 280), byBlend, at(0))) +
    hill(1070, 45, 2.7, at(0.05)) + pine(170, 1330, 520, at(1), at(0)) + pine(1010, 1360, 600, at(1), at(0)) + pine(820, 1300, 300, byBlend, at(0)) +
    hill(1310, 35, 0.2, at(0)) + path("M500 1240 h170 v-90 h-170z", vivid[0]) + path("M470 1160 L585 1060 L700 1160Z", at(0), `stroke="${at(0.28)}" stroke-width="6"`) + rect(560, 1180, 46, 60, at(0.1)) +
    times(46, () => circle(rnd(0, W), rnd(0, 1200), rnd(3, 8), at(0), 'opacity=".9"'));
  },

  bedroom: ({ at, vivid }) =>
    rect(0, 0, W, 1090, at(0.3)) + rect(0, 1090, W, 410, at(0.55)) + rect(0, 1078, W, 16, at(0)) +
    rect(420, 250, 360, 270, at(0), 'rx="8"') + hillFrame(at) +
    rect(210, 650, 780, 380, at(0.8), 'rx="36"') + times(5, (i) => rect(300 + i * 150, 650, 5, 380, at(1), 'opacity=".3"')) +
    rect(180, 900, 840, 330, at(0), 'rx="30"') + rect(265, 790, 310, 170, at(0.08), 'rx="54"') + rect(625, 790, 310, 170, at(0.08), 'rx="54"') + rect(430, 850, 340, 130, vivid[0], 'rx="46"') +
    path("M180 1010 H1020 V1230 Q1020 1260 990 1260 H210 Q180 1260 180 1230Z", at(0.45)) + path("M180 1090 C420 1050 700 1150 1020 1080 V1215 C720 1260 440 1170 180 1230Z", at(0.68)) +
    rect(215, 1255, 26, 70, at(1)) + rect(960, 1255, 26, 70, at(1)) + rect(40, 960, 120, 260, at(0.9), 'rx="8"') + rect(1040, 960, 120, 260, at(0.9), 'rx="8"') +
    path("M55 830 H145 L125 750 H75Z", at(0)) + rect(94, 830, 12, 130, at(1)) + vase(1100, 960, 70, 100, at(0.1)) + sprig(1100, 870, 170, -100, at(1), at(0.85), 5) + `<ellipse cx="600" cy="1400" rx="520" ry="66" fill="${at(0.15)}"/>`,

  living: ({ at, vivid }) =>
    rect(0, 0, W, 1080, at(0.08)) + rect(0, 1080, W, 420, at(0.4)) + rect(0, 1066, W, 18, at(0)) +
    path("M130 1066 V420 A150 150 0 0 1 430 420 V1066Z", at(0.28)) +
    rect(560, 300, 230, 300, at(0.95), 'rx="4"') + rect(574, 314, 202, 272, at(0)) + circle(675, 420, 58, vivid[0]) + path("M574 586 V500 Q675 430 776 510 V586Z", at(0.6)) +
    rect(830, 350, 180, 220, at(0.95), 'rx="4"') + rect(842, 362, 156, 196, at(0.2)) + path("M842 558 V470 L998 400 V558Z", at(0.75)) +
    `<ellipse cx="620" cy="1310" rx="560" ry="105" fill="${at(0.22)}"/>` +
    rect(270, 800, 700, 230, at(0.7), 'rx="50"') + rect(210, 890, 130, 270, at(0.7), 'rx="46"') + rect(900, 890, 130, 270, at(0.7), 'rx="46"') + rect(310, 970, 620, 170, at(0.7), 'rx="26"') + rect(616, 985, 6, 130, at(1), 'opacity=".3"') +
    rect(350, 850, 150, 150, vivid[0], 'rx="26" transform="rotate(-8 425 925)"') + rect(745, 850, 150, 150, at(0.05), 'rx="26" transform="rotate(7 820 925)"') + rect(280, 1150, 20, 60, at(1)) + rect(940, 1150, 20, 60, at(1)) +
    `<ellipse cx="620" cy="1255" rx="230" ry="42" fill="${at(0.9)}"/>` + rect(470, 1265, 16, 130, at(1)) + rect(755, 1265, 16, 130, at(1)) + vase(620, 1250, 90, 110, at(0)) + sprig(620, 1145, 150, -95, at(1), vivid[1] ?? at(0.6), 5) +
    rect(1098, 620, 10, 560, at(1)) + path("M1020 640 H1186 L1150 500 H1056Z", at(0.02), `stroke="${at(0.4)}" stroke-width="4"`) + `<ellipse cx="1103" cy="1184" rx="56" ry="12" fill="${at(1)}"/>`,

  still: ({ at, vivid }) =>
    rect(0, 0, W, 1080, at(0.12)) + path("M600 0 L1200 0 V760 L820 1080 H300Z", at(0), 'opacity=".55"') + rect(0, 1080, W, 420, at(0.32)) +
    circle(760, 520, 230, at(0.35)) + path("M220 1080 V620 A170 170 0 0 1 560 620 V1080Z", at(0.55)) + path("M290 1080 V640 A100 100 0 0 1 490 640 V1080Z", at(0.2)) +
    rect(620, 960, 420, 130, at(0.02), 'rx="10"') + rect(180, 1090, 560, 130, at(0.72), 'rx="10"') +
    vase(810, 962, 220, 290, vivid[0]) + sprig(810, 690, 330, -80, at(1), at(0.75)) + sprig(800, 690, 280, -120, at(1), at(0.6)) +
    vase(390, 1092, 210, 190, at(0.95)) + circle(590, 1030, 62, vivid[1] ?? at(0.6)) + circle(958, 910, 50, at(0.6)) + `<ellipse cx="860" cy="1290" rx="210" ry="40" fill="${at(0.6)}"/><ellipse cx="860" cy="1276" rx="180" ry="28" fill="${at(0)}"/>`,

  cup: ({ at, vivid }) =>
    rect(0, 0, W, H, at(0.12)) + rect(0, 0, W, 420, at(0.75)) + times(6, (i) => rect(i * 210, 0, 6, 420, at(1), 'opacity=".35"')) + rect(0, 410, W, 26, at(1)) +
    circle(600, 860, 420, vivid[1] ?? at(0.5), 'opacity=".22"') + circle(600, 860, 350, at(0), `stroke="${at(0.4)}" stroke-width="10"`) + circle(600, 860, 250, at(0.02), `stroke="${at(0.25)}" stroke-width="12"`) +
    path("M838 800 C980 760 1010 930 850 930", "none", `stroke="${at(0.02)}" stroke-width="44"`) + circle(600, 860, 222, at(0.85)) + circle(600, 860, 200, vivid[0]) +
    path("M600 1000 C470 900 480 780 545 770 C580 765 600 800 600 815 C600 800 620 765 655 770 C720 780 730 900 600 1000Z", at(0)) + path("M600 930 C540 880 545 830 572 826 C590 824 600 842 600 850 C600 842 610 824 628 826 C655 830 660 880 600 930Z", vivid[0]) +
    [[180, 1240, 20], [270, 1330, -30], [960, 1290, 50], [1060, 1200, 10], [880, 1390, -20], [140, 560, 40], [1080, 540, -30]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="48" ry="33" fill="${at(1)}"/>${line(`M${x - 42} ${y} Q${x} ${y - 16} ${x + 42} ${y}`, at(0.55), 5)}</g>`).join(""),

  books: ({ at, vivid, rnd }) => {
    const shelf = (y: number, from: number, to: number) => {
      let x = from;
      let out = "";
      let i = 0;
      const tones = [at(0.75), vivid[0], at(0.9), at(0.55), vivid[1], at(0.25)];
      while (x < to - 30) {
        const w = Math.min(rnd(30, 62), to - x);
        const h = rnd(190, 268);
        const fill = tones[(i++ * 5 + Math.floor(rnd(0, 3))) % tones.length];
        out += rect(x, y - h, w - 3, h, fill, 'rx="3"') + rect(x, y - h + 34, w - 3, 6, at(0.2), 'opacity=".7"') + rect(x, y - 50, w - 3, 5, at(0.2), 'opacity=".5"');
        x += w;
      }
      return out;
    };
    return (
      rect(0, 0, W, H, at(1)) + rect(50, 40, 1100, 1240, at(0.8), 'opacity=".55"') +
      shelf(330, 80, 1120) + shelf(650, 80, 700) + shelf(970, 420, 1120) +
      [330, 650, 970].map((y) => rect(50, y, 1100, 24, at(0.7))).join("") +
      circle(960, 520, 230, at(0), 'opacity=".13"') + path("M850 520 H1070 L1030 420 H890Z", at(0)) + rect(952, 520, 16, 110, vivid[0]) + `<ellipse cx="960" cy="640" rx="66" ry="14" fill="${vivid[0]}"/>` +
      vase(230, 970, 140, 200, at(0.25)) + sprig(230, 780, 130, -80, at(0.4), at(0.6), 5) +
      rect(0, 1280, W, 220, at(0.65)) + rect(0, 1280, W, 14, at(0.35), 'opacity=".5"') +
      path("M600 1300 C500 1220 360 1220 250 1262 V1410 C360 1370 500 1370 600 1440 C700 1370 840 1370 950 1410 V1262 C840 1220 700 1220 600 1300Z", at(0)) + line("M600 1300 V1440", at(0.6), 5) +
      times(4, (i) => line(`M310 ${1282 + i * 26} Q430 ${1258 + i * 26} 550 ${1306 + i * 26}`, at(0.7), 4, 'opacity=".5"') + line(`M650 ${1306 + i * 26} Q770 ${1258 + i * 26} 890 ${1282 + i * 26}`, at(0.7), 4, 'opacity=".5"'))
    );
  },

  clouds: ({ at, vivid, rnd, id }) => {
    const cloud = (x: number, y: number, s: number, fill: string) =>
      `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><circle cx="0" cy="0" r="90"/><circle cx="110" cy="-50" r="120"/><circle cx="240" cy="-10" r="100"/><rect x="-90" y="0" width="430" height="90" rx="45"/></g>`;
    const star = (x: number, y: number, r: number, fill: string) =>
      path(`M${n(x)} ${n(y - r)} Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)} Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)} Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)} Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)}Z`, fill);
    return (
      sky(`${id}s`, [at(0.6), at(0.4), at(0.15)]) +
      [0, 1, 2, 3].map((i) => line(`M${190 + i * 62} 1150 V850 A${410 - i * 62} ${410 - i * 62} 0 0 1 ${1010 - i * 62} 850 V1150`, [vivid[0], at(0.2), at(0.45), at(0)][i], 62)).join("") +
      cloud(130, 330, 0.9, at(0)) + cloud(800, 250, 0.65, at(0)) + cloud(40, 1130, 1.35, at(0)) + cloud(690, 1160, 1.3, at(0)) + rect(0, 1230, W, 270, at(0)) +
      times(16, () => star(rnd(60, 1140), rnd(80, 760), rnd(12, 34), at(0.05))) +
      path("M600 790 C500 710 510 620 555 612 C582 608 600 634 600 646 C600 634 618 608 645 612 C690 620 700 710 600 790Z", vivid[0])
    );
  },

  sunset: ({ at, vivid, id }) =>
    sky(`${id}s`, [at(0.75), at(0.6), at(0.45), at(0.2), at(0)]) + circle(600, 830, 190, at(0)) + circle(600, 830, 270, at(0), 'opacity=".25"') +
    times(5, (i) => rect(120 + i * 170, 330 + ((i * 97) % 230), 330 - i * 26, 22, i % 2 ? at(0) : vivid[0], 'rx="11" opacity=".55"')) +
    mountain([[0, 850], [160, 770], [330, 850], [520, 900], [1200, 900]], at(0.8)) + mountain([[700, 900], [900, 800], [1060, 850], [1200, 760], [1201, 900]], at(0.9)) +
    rect(0, 890, W, 610, at(0.62)) + times(13, (i) => rect(600 - (210 - i * 9) + ((i * 53) % 60) - 30, 920 + i * 38, 400 - i * 16, 13, at(0.03), 'rx="6" opacity=".8"')) +
    times(10, (i) => rect((i * 331) % 1000, 960 + i * 50, 170, 7, at(1), 'rx="3" opacity=".25"')) +
    path("M250 1110 H430 L395 1155 H285Z", at(1)) + path("M335 1100 V920 L430 1085Z", at(0.05)) + path("M325 1100 V955 L262 1085Z", vivid[1] ?? at(0.4)),

  waves: ({ at, vivid, id }) => {
    const wave = (y: number, amp: number, shift: number, fill: string) =>
      path(`M-100 ${y} ${times(5, (i) => `C${-100 + i * 300 + 90 + shift} ${y - amp} ${-100 + i * 300 + 190 + shift} ${y - amp} ${200 + i * 300} ${y} `)} V${H} H-100Z`, fill);
    return (
      sky(`${id}s`, [at(0.3), at(0)]) + circle(860, 330, 100, at(0), 'opacity=".95"') +
      line("M250 330 Q290 295 330 330 Q370 295 410 330", at(1), 9) + line("M430 420 Q460 394 490 420 Q520 394 550 420", at(1), 7) +
      rect(0, 600, W, 900, at(0.6)) + path("M0 610 L170 520 L330 560 L470 612Z", at(0.8)) +
      wave(740, 46, 0, at(0.75)) + wave(860, 60, 40, at(1)) + wave(985, 60, -30, at(0.7)) + wave(1100, 64, 30, at(0.4)) + wave(1190, 54, -20, at(0)) + wave(1226, 54, -20, vivid.find((c) => { const { h } = hexToHsl(c); return h > 10 && h < 60; }) ?? at(0.15)) +
      [[260, 1390], [720, 1430], [980, 1370]].map(([x, y], i) => path(`M${x} ${y} C${x - 62} ${y - 20} ${x - 58} ${y - 84} ${x} ${y - 92} C${x + 58} ${y - 84} ${x + 62} ${y - 20} ${x} ${y}Z`, i === 1 ? at(0.4) : at(0)) + [-24, 0, 24].map((o) => line(`M${x} ${y - 6} L${x + o} ${y - 76}`, at(0.6), 4, 'opacity=".6"')).join("")).join("")
    );
  },

  fields: ({ at, vivid, rnd, id }) =>
    sky(`${id}s`, [at(0.35), at(0), at(0.2)]) + circle(600, 560, 100, at(0.2)) + hill(660, 40, 1, at(0.45)) + hill(720, 26, 3, at(0.65)) +
    rect(0, 760, W, 740, at(0.28)) +
    times(9, (i) => { const x = (i - 4) * 330; const near = 600 + x; const far = 600 + (i - 4) * 46; return path(`M${far - 14} 760 H${far + 14} L${near + 100} 1500 H${near - 100}Z`, i % 2 ? at(0.65) : vivid[0]); }) +
    times(150, () => { const t = rnd(0, 1); const y = 780 + t * t * 700; const lane = Math.floor(rnd(0, 9)) - 4; const x = 600 + lane * (46 + (284 * (y - 760)) / 740) + rnd(-1, 1) * (12 + ((y - 760) / 740) * 80); const s = 5 + ((y - 760) / 740) * 17; return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(s * 0.55)}" ry="${n(s * 1.5)}" fill="${rnd(0, 1) > 0.5 ? at(0.1) : at(1)}" opacity=".6"/>`; }) +
    rect(860, 610, 150, 110, at(0.05)) + path("M840 612 L935 545 L1030 612Z", at(0.8)) + rect(920, 660, 30, 60, at(1)) + path("M770 720 C735 620 745 520 780 440 C815 520 825 620 790 720Z", at(1)),

  florals: ({ at, vivid }) => {
    const pinks = vivid.filter(isPink);
    const a = pinks[0] ?? vivid[0], b = pinks[1] ?? vivid.find((c) => c !== a) ?? at(0.6), pale = at(0.28), dark = at(1);
    const green = vivid.concat(at(0.6)).find((c) => { const { h, s } = hexToHsl(c); return h > 70 && h < 170 && s > 5; }) ?? at(0.7);
    return (
      rect(0, 0, W, H, at(0)) + circle(600, 750, 560, pale, 'opacity=".45"') +
      [[-150, 320, 560], [-100, 640, 400], [-50, 860, 480], [-20, 900, 700], [30, 900, 960], [80, 640, 1080], [130, 380, 1010], [180, 300, 800], [215, 300, 640]].map(([r, x, y]) => sprig(x, y, 320, r, dark, green, 6)).join("") +
      flower(600, 760, 290, a, pale, dark, 10) + flower(330, 570, 190, pale, at(0.1), b, 30) + flower(880, 580, 215, b, a, at(0), 5) + flower(320, 960, 210, b, pale, dark, 50) + flower(870, 980, 200, pale, a, dark, 15) + flower(610, 420, 140, a, b, at(0), 0) + flower(600, 1130, 150, a, pale, at(0), 22) +
      [[180, 760], [1040, 790], [470, 380], [760, 370], [460, 1170], [760, 1190]].map(([x, y], i) => circle(x, y, 26, i % 2 ? b : dark) + circle(x + 34, y + 26, 17, a)).join("")
    );
  },

  botanical: ({ at, vivid }) =>
    rect(0, 0, W, H, at(0)) + rect(150, 190, 900, 1120, at(0.12), 'rx="450"') + rect(190, 230, 820, 1040, at(0), 'rx="410"') +
    sprig(600, 1290, 820, -90, at(1), at(0.75), 9) + sprig(560, 1290, 640, -122, at(0.8), at(0.5), 8) + sprig(640, 1290, 640, -58, at(0.8), at(0.5), 8) + sprig(540, 1290, 460, -152, at(1), at(0.85), 7) + sprig(660, 1290, 460, -28, at(1), at(0.85), 7) +
    flower(600, 1190, 160, at(0.12), at(0), vivid[0], 12) + flower(400, 1230, 115, at(0), at(0.25), vivid[0], 40) + flower(800, 1230, 115, at(0), at(0.25), vivid[0], 0) +
    line("M480 1330 C540 1290 660 1290 720 1330 C690 1390 640 1400 600 1340 C560 1400 510 1390 480 1330", at(0.45), 16),

  blossom: ({ at, vivid, rnd, id }) => {
    const petal = (x: number, y: number, r: number, fill: string, turn: number) =>
      times(5, (i) => { const a = ((i * 72 + turn) * Math.PI) / 180; return circle(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, fill); }) + circle(x, y, r * 0.24, at(1));
    const spots: [number, number][] = [[250, 420], [390, 520], [330, 330], [520, 560], [650, 480], [610, 640], [760, 610], [880, 520], [930, 690], [1010, 430], [820, 350], [700, 330], [450, 800], [560, 920], [360, 900], [690, 1000], [820, 940], [240, 640]];
    return (
      sky(`${id}s`, [at(0.4), at(0.15), at(0)]) + circle(760, 480, 330, at(0), 'opacity=".55"') +
      line("M-40 760 C240 640 420 640 640 560 C820 500 960 520 1240 380", at(1), 34) + line("M560 590 C620 500 720 420 760 300", at(1), 18) + line("M360 652 C430 760 520 860 720 1020", at(1), 20) + line("M250 680 C260 560 290 440 330 320", at(1), 14) + line("M850 520 C900 580 930 640 940 720", at(1), 12) + line("M520 850 C460 860 400 880 350 910", at(1), 10) +
      spots.map(([x, y], i) => petal(x, y, rnd(58, 92), i % 3 === 0 ? at(0.08) : i % 3 === 1 ? at(0.35) : vivid.filter(isPink)[0] ?? at(0.35), rnd(0, 72))).join("") +
      times(18, () => { const x = rnd(60, 1140), y = rnd(950, 1470); return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="22" ry="13" fill="${rnd(0, 1) > 0.5 ? at(0.35) : vivid[0]}" opacity=".85" transform="rotate(${n(rnd(0, 180))} ${n(x)} ${n(y)})"/>`; })
    );
  },

  deco: ({ at, vivid }) => {
    const metal = vivid.concat(at(0.5)).find((c) => { const { h, l } = hexToHsl(c); return h > 18 && h < 58 && l > 40 && l < 78; }) ?? at(0.4);
    const deep = getLuminance(hexToRgb(at(0.85))) < 0.12 && getLuminance(hexToRgb(at(0.7))) < 0.15;
    const [ground, panel, ink] = deep ? [at(1), at(0.8), at(0)] : [at(0), at(0.25), at(1)];
    const fan = (x: number, y: number, r: number) => times(4, (i) => path(`M${x - r + i * r * 0.24} ${y} A${r - i * r * 0.24} ${r - i * r * 0.24} 0 0 1 ${x + r - i * r * 0.24} ${y}Z`, i % 2 ? ground : panel, `stroke="${metal}" stroke-width="5"`));
    return (
      rect(0, 0, W, H, ground) + times(9, (row) => times(8, (i) => fan(i * 200 - (row % 2 ? 100 : 0), row * 100 + 100, 100))) + rect(0, 900, W, 600, panel) + rect(0, 896, W, 8, metal) +
      times(25, (i) => { const a = ((i * 7.5 + 180) * Math.PI) / 180; return line(`M600 900 L${n(600 + Math.cos(a) * 430)} ${n(900 + Math.sin(a) * 430)}`, metal, 5); }) + path("M340 900 A260 260 0 0 1 860 900Z", ground, `stroke="${metal}" stroke-width="10"`) + path("M430 900 A170 170 0 0 1 770 900Z", metal) + path("M500 900 A100 100 0 0 1 700 900Z", ink) +
      [430, 770].map((x) => path(`M${x - 62} 1010 H${x + 62} C${x + 58} 1190 ${x + 22} 1215 ${x + 8} 1222 V1370 H${x + 58} V1386 H${x - 58} V1370 H${x - 8} V1222 C${x - 22} 1215 ${x - 58} 1190 ${x - 62} 1010Z`, ink, 'opacity=".9"') + path(`M${x - 54} 1070 H${x + 54} C${x + 46} 1180 ${x + 18} 1200 ${x} 1206 C${x - 18} 1200 ${x - 46} 1180 ${x - 54} 1070Z`, metal) + [0, 1, 2].map((i) => circle(x - 18 + i * 18, 1150 - i * 28, 6, at(0))).join("")).join("") +
      [1010, 190].map((x) => path(`M${x} 1090 L${x + 70} 1200 L${x} 1310 L${x - 70} 1200Z`, vivid[0] === metal ? ground : vivid[0], `stroke="${metal}" stroke-width="6"`)).join("")
    );
  },

  night: ({ at, vivid, rnd, id }) =>
    sky(`${id}s`, [at(1), at(0.75), at(0.55)]) + times(70, () => circle(rnd(0, W), rnd(0, 900), rnd(2, 5), at(0), `opacity="${n(rnd(0.4, 1))}"`)) +
    circle(790, 400, 150, at(0)) + circle(840, 366, 138, at(0.95)) +
    times(12, (i) => rect(i * 104 - 10, 860 - ((i * 137) % 260), 92, 700, at(0.7), 'opacity=".9"')) + times(9, (i) => rect(i * 140 - 30, 1000 - ((i * 191) % 230), 122, 700, i % 3 === 1 ? vivid[0] : at(1))) +
    times(80, () => rect(Math.floor(rnd(0, 57)) * 21, 900 + Math.floor(rnd(0, 9)) * 30, 9, 14, at(0.15), `opacity="${n(rnd(0.35, 0.95))}"`)) +
    rect(0, 1190, W, 310, at(0.85)) + times(16, (i) => rect((i * 283) % 1080, 1215 + i * 17, rnd(70, 220), 6, at(i % 2 ? 0.15 : 0.5), 'rx="3" opacity=".4"')),
};

function hillFrame(at: Ctx["at"]) {
  return rect(440, 270, 320, 230, at(0.12)) + path("M440 500 V420 Q520 350 600 410 T760 380 V500Z", at(0.7)) + circle(680, 335, 26, at(0.45));
}

function seeded(seed: string) {
  let state = [...seed].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return (min: number, max: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return min + (state / 4294967296) * (max - min);
  };
}

/** Inner SVG markup for a scene, without the outer <svg> element. */
export function sceneMarkup(scene: SceneId, hexes: string[], seed: string) {
  const byLight = [...hexes].sort((a, b) => getLuminance(hexToRgb(b)) - getLuminance(hexToRgb(a)));
  const chroma = (hex: string) => { const { s, l } = hexToHsl(hex); return s * (1 - Math.abs(l / 50 - 1)); };
  const vivid = [...hexes].sort((a, b) => chroma(b) - chroma(a));
  const at = (t: number) => byLight[Math.round(t * (byLight.length - 1))];
  return SCENES[scene]({ at, vivid, rnd: seeded(seed), id: `sc-${seed}` });
}

export function sceneSvg(scene: SceneId, hexes: string[], seed: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice">${sceneMarkup(scene, hexes, seed)}</svg>`;
}
