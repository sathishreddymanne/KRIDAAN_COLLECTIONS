// SVG art generators for DEMO product imagery (Phase 1 only).
// These create original, illustrated "fabric photography" placeholders so the
// site never depends on external image hosts. Replace with real photos later.

// ---------- colour helpers ----------
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  if (amt >= 0) {
    r += (255 - r) * amt;
    g += (255 - g) * amt;
    b += (255 - b) * amt;
  } else {
    r *= 1 + amt;
    g *= 1 + amt;
    b *= 1 + amt;
  }
  return `#${((1 << 24) | (clamp(r) << 16) | (clamp(g) << 8) | clamp(b)).toString(16).slice(1)}`;
}

const GOLD = "#D4AF5A";

// ---------- shared defs ----------
function flower(cx, cy, r, c, c2, petals = 5) {
  let s = "";
  for (let k = 0; k < petals; k++) {
    const a = (Math.PI * 2 * k) / petals;
    s += `<circle cx="${(cx + Math.cos(a) * r * 0.9).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 0.9).toFixed(1)}" r="${(r * 0.55).toFixed(1)}" fill="${c}"/>`;
  }
  return s + `<circle cx="${cx}" cy="${cy}" r="${(r * 0.42).toFixed(1)}" fill="${c2}"/>`;
}
const PAISLEY = "M0,-20 C15,-20 22,-5 15,9 C9,20 -7,22 -13,13 C-19,4 -13,-7 -2,-7 C4,-7 6,-13 0,-20 Z";
function paisley(x, y, s, rot, c, c2) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="${PAISLEY}" fill="${c}"/><path d="${PAISLEY}" transform="scale(0.55) translate(0,4)" fill="none" stroke="${c2}" stroke-width="2.4"/><circle cx="1" cy="6" r="2.6" fill="${c2}"/></g>`;
}

/** body motif pattern */
export function motifPattern(id, motif, c, c2, scale = 1, rotate = 0) {
  const t = `patternTransform="scale(${scale}) rotate(${rotate})"`;
  const open = (w, h) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${t}>`;
  switch (motif) {
    case "butta":
      return open(70, 70) + flower(17, 17, 6.5, c, c2) + flower(52, 52, 6.5, c, c2) + "</pattern>";
    case "paisley":
      return open(96, 96) + paisley(24, 26, 0.9, -20, c, c2) + paisley(72, 74, 0.9, 160, c, c2) + "</pattern>";
    case "checks":
      return (
        open(64, 64) +
        `<rect width="64" height="14" fill="${c}" opacity="0.55"/><rect width="14" height="64" fill="${c}" opacity="0.55"/>` +
        `<rect y="30" width="64" height="2" fill="${c2}" opacity="0.8"/><rect x="30" width="2" height="64" fill="${c2}" opacity="0.8"/></pattern>`
      );
    case "stripes":
      return open(40, 40) + `<rect width="7" height="40" fill="${c}" opacity="0.75"/><rect x="21" width="2" height="40" fill="${c2}"/></pattern>`;
    case "ikat":
      return (
        open(84, 84) +
        `<polygon points="42,8 76,42 42,76 8,42" fill="none" stroke="${c}" stroke-width="9" stroke-dasharray="11 5"/>` +
        `<polygon points="42,28 56,42 42,56 28,42" fill="${c2}"/><rect x="0" y="0" width="6" height="6" fill="${c}"/></pattern>`
      );
    case "floral": {
      let petals = "";
      for (let k = 0; k < 8; k++)
        petals += `<ellipse cx="70" cy="52" rx="8" ry="20" fill="${c}" transform="rotate(${k * 45} 70 70)" opacity="0.92"/>`;
      return (
        open(140, 140) +
        petals +
        `<circle cx="70" cy="70" r="9" fill="${c2}"/>` +
        `<ellipse cx="112" cy="118" rx="7" ry="16" fill="${c2}" transform="rotate(40 112 118)" opacity="0.85"/>` +
        `<ellipse cx="24" cy="118" rx="7" ry="16" fill="${c2}" transform="rotate(-40 24 118)" opacity="0.85"/>` +
        flower(18, 20, 6, c, c2) +
        "</pattern>"
      );
    }
    case "dots":
      return open(36, 36) + `<circle cx="9" cy="9" r="3.4" fill="${c}"/><circle cx="27" cy="27" r="3.4" fill="${c2}"/></pattern>`;
    case "leheriya":
      return (
        `<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="scale(${scale}) rotate(35)">` +
        `<path d="M0,15 Q15,5 30,15 T60,15" fill="none" stroke="${c}" stroke-width="8"/>` +
        `<path d="M0,45 Q15,35 30,45 T60,45" fill="none" stroke="${c2}" stroke-width="5"/></pattern>`
      );
    case "bandhani": {
      const cl = (x, y) =>
        [
          [-4, 0],
          [4, 0],
          [0, -4],
          [0, 4],
        ]
          .map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="2.2" fill="${c}"/>`)
          .join("") + `<circle cx="${x}" cy="${y}" r="1.6" fill="${c2}"/>`;
      return open(48, 48) + cl(12, 12) + cl(36, 36) + "</pattern>";
    }
    case "sequins":
      return (
        open(46, 46) +
        `<circle cx="10" cy="12" r="3.2" fill="url(#sq)"/><circle cx="33" cy="30" r="3.2" fill="url(#sq)"/><circle cx="24" cy="5" r="1.6" fill="${c}"/><circle cx="6" cy="38" r="1.6" fill="${c}"/></pattern>`
      );
    case "chikan": {
      let p = "";
      for (let k = 0; k < 6; k++)
        p += `<ellipse cx="40" cy="30" rx="3" ry="8" fill="none" stroke="${c}" stroke-width="1.6" transform="rotate(${k * 60} 40 40)"/>`;
      return open(80, 80) + p + `<circle cx="40" cy="40" r="2.5" fill="${c}"/><circle cx="4" cy="4" r="2" fill="${c2}"/><circle cx="76" cy="76" r="2" fill="${c2}"/></pattern>`;
    }
    case "kani":
      return open(110, 110) + paisley(30, 34, 1.15, -30, c, c2) + flower(82, 84, 9, c2, c, 6) + paisley(85, 25, 0.5, 30, c2, c) + "</pattern>";
    case "plain":
    default:
      return open(10, 10) + "</pattern>";
  }
}

/** pattern used inside border bands (h = band inner height) */
function borderMotif(id, style, h, zari, base) {
  const w = Math.max(24, Math.round(h * 0.9));
  const open = (ww) => `<pattern id="${id}" width="${ww}" height="${h}" patternUnits="userSpaceOnUse">`;
  switch (style) {
    case "temple":
      return (
        open(w) +
        `<polygon points="0,${h} ${w / 2},${h * 0.12} ${w},${h}" fill="${zari}"/>` +
        `<polygon points="${w * 0.25},${h} ${w / 2},${h * 0.5} ${w * 0.75},${h}" fill="${base}"/></pattern>`
      );
    case "mango":
      return open(w) + paisley(w / 2, h / 2, h / 46, -30, zari, base) + "</pattern>";
    case "zigzag":
      return (
        open(w) +
        `<polyline points="0,${h * 0.75} ${w / 2},${h * 0.25} ${w},${h * 0.75}" fill="none" stroke="${zari}" stroke-width="${Math.max(2, h * 0.1)}"/>` +
        `<circle cx="${w / 2}" cy="${h * 0.72}" r="${h * 0.08}" fill="${zari}"/></pattern>`
      );
    case "rudraksha":
      return (
        open(w) +
        `<circle cx="${w / 2}" cy="${h / 2}" r="${h * 0.26}" fill="none" stroke="${zari}" stroke-width="${Math.max(2, h * 0.08)}"/>` +
        `<circle cx="${w / 2}" cy="${h / 2}" r="${h * 0.09}" fill="${zari}"/></pattern>`
      );
    case "vine":
      return (
        open(w * 2) +
        `<path d="M0,${h / 2} Q${w / 2},${h * 0.1} ${w},${h / 2} T${w * 2},${h / 2}" fill="none" stroke="${zari}" stroke-width="${Math.max(2, h * 0.06)}"/>` +
        `<ellipse cx="${w / 2}" cy="${h * 0.62}" rx="${h * 0.08}" ry="${h * 0.2}" fill="${zari}" transform="rotate(35 ${w / 2} ${h * 0.62})"/>` +
        `<ellipse cx="${w * 1.5}" cy="${h * 0.38}" rx="${h * 0.08}" ry="${h * 0.2}" fill="${zari}" transform="rotate(-35 ${w * 1.5} ${h * 0.38})"/></pattern>`
      );
    case "checks":
      return (
        open(w) +
        `<rect x="0" y="0" width="${w / 2}" height="${h / 2}" fill="${zari}" opacity="0.85"/><rect x="${w / 2}" y="${h / 2}" width="${w / 2}" height="${h / 2}" fill="${zari}" opacity="0.85"/></pattern>`
      );
    case "plain":
    default:
      return open(w) + `<rect y="${h * 0.3}" width="${w}" height="${h * 0.4}" fill="${zari}" opacity="0.9"/></pattern>`;
  }
}

let uid = 0;
/** a horizontal woven border band drawn at local (0,0) – (w,h). */
function borderBand(w, h, style, base, zari) {
  const id = `bm${uid++}`;
  const line = Math.max(2, h * 0.035);
  const pad = h * 0.16;
  const inner = h - pad * 2;
  return {
    defs: borderMotif(id, style, inner, zari, base),
    body:
      `<rect width="${w}" height="${h}" fill="${base}"/>` +
      `<rect y="${line}" width="${w}" height="${line}" fill="${zari}"/>` +
      `<rect y="${h - line * 2}" width="${w}" height="${line}" fill="${zari}"/>` +
      `<rect y="${pad - line * 1.2}" width="${w}" height="${line * 0.6}" fill="${zari}" opacity="0.8"/>` +
      `<rect y="${h - pad + line * 0.6}" width="${w}" height="${line * 0.6}" fill="${zari}" opacity="0.8"/>` +
      `<g transform="translate(0,${pad})"><rect width="${w}" height="${inner}" fill="url(#${id})"/></g>`,
  };
}

function commonDefs(p) {
  const sheen = p.fabric === "silk" || p.fabric === "designer" ? 0.26 : p.fabric === "handloom" ? 0.12 : 0.07;
  const tex = p.fabric === "cotton" || p.fabric === "handloom" ? 0.14 : 0.07;
  return `
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset="0.32" stop-color="#fff" stop-opacity="${sheen}"/>
    <stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
    <stop offset="0.78" stop-color="#fff" stop-opacity="${sheen * 0.5}"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.12"/>
  </linearGradient>
  <linearGradient id="pleat" x1="0" y1="0" x2="1" y2="0">
    ${[0, 0.09, 0.18, 0.27, 0.36, 0.45, 0.54, 0.63, 0.72, 0.81, 0.9, 1]
      .map((o, i) => `<stop offset="${o}" stop-color="${i % 2 ? "#fff" : "#000"}" stop-opacity="${i % 2 ? sheen * 0.7 : 0.22}"/>`)
      .join("")}
  </linearGradient>
  <radialGradient id="sq"><stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="${p.zari ?? GOLD}"/><stop offset="1" stop-color="${shade(p.zari ?? GOLD, -0.4)}"/></radialGradient>
  <radialGradient id="glow" cx="0.5" cy="0.25" r="0.75"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.28"/></radialGradient>
  <filter id="tex" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${(p.seed ?? 3) % 97}" result="n"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="table" tableValues="0 ${tex}"/></feComponentTransfer>
  </filter>
  <filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter>
  <filter id="blurS" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>`;
}

function backdrop(W, H, p) {
  const b1 = p.bg ?? "#F4ECDF";
  const b2 = shade(b1, -0.12);
  return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect width="${W}" height="${H}" filter="url(#tex)" opacity="0.6"/>`;
}

/** Crimson velvet with soft diagonal folds (matches the KRIDAAN logo background). */
function velvetBackdrop(W, H) {
  const folds = [
    [0.1, "#a3182c", 0.55], [0.3, "#3a0610", 0.6], [0.5, "#96172b", 0.45], [0.7, "#2e050c", 0.55], [0.92, "#8a1426", 0.4],
  ]
    .map(
      ([x, c, o]) =>
        `<ellipse cx="${W * x}" cy="${H * 0.5}" rx="${W * 0.09}" ry="${H * 0.95}" fill="${c}" opacity="${o}" transform="rotate(28 ${W * x} ${H * 0.5})"/>`,
    )
    .join("");
  return `<defs><linearGradient id="vb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d1020"/><stop offset="0.6" stop-color="#5c0a18"/><stop offset="1" stop-color="#3d0611"/></linearGradient>
  <filter id="vblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${Math.round(W / 22)}"/></filter></defs>
  <rect width="${W}" height="${H}" fill="url(#vb)"/><g filter="url(#vblur)">${folds}</g>
  <rect width="${W}" height="${H}" filter="url(#tex)" opacity="0.5"/>`;
}

function accent(type, W, H, p) {
  if (type === "bangles") {
    const cs = [p.zari ?? GOLD, p.border, p.zari ?? GOLD, shade(p.body, -0.2)];
    return cs
      .map(
        (c, i) =>
          `<ellipse cx="${W * 0.82 + i * 14}" cy="${H * 0.9 - i * 6}" rx="70" ry="32" fill="none" stroke="${c}" stroke-width="${i % 2 ? 6 : 9}" opacity="0.95"/>`,
      )
      .join("");
  }
  if (type === "marigold") {
    let s = "";
    const pts = [
      [0.1, 0.12],
      [0.16, 0.08],
      [0.07, 0.2],
      [0.88, 0.9],
      [0.93, 0.84],
    ];
    for (const [x, y] of pts) {
      s += `<circle cx="${W * x}" cy="${H * y}" r="26" fill="#F2911B"/><circle cx="${W * x}" cy="${H * y}" r="17" fill="#F7B52C"/><circle cx="${W * x}" cy="${H * y}" r="6" fill="#C8580F"/>`;
    }
    s += `<ellipse cx="${W * 0.2}" cy="${H * 0.14}" rx="12" ry="30" fill="#3E7B3A" transform="rotate(50 ${W * 0.2} ${H * 0.14})"/>`;
    return s;
  }
  if (type === "jasmine") {
    let s = "";
    for (let i = 0; i < 9; i++) {
      const x = W * (0.06 + i * 0.035);
      const y = H * (0.9 - Math.sin(i / 2) * 0.03);
      s += flower(x, y, 9, "#FFFDF6", "#E9D9A6");
    }
    return s;
  }
  return "";
}

// ---------- compositions ----------
const svgOpen = (W, H) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;

function palluStripes(id, zari, base, rotate = 0) {
  return `<pattern id="${id}" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(${rotate})"><rect width="56" height="56" fill="${base}"/><rect y="0" width="56" height="16" fill="${zari}" opacity="0.92"/><rect y="26" width="56" height="3" fill="${zari}" opacity="0.8"/><rect y="36" width="56" height="3" fill="${zari}" opacity="0.6"/></pattern>`;
}

/** Folded saree flat-lay */
export function foldedSaree(p, W = 1000, H = 1250) {
  uid = 0;
  const zari = p.zari ?? GOLD;
  const x = W * 0.19,
    y = H * 0.16,
    w = W * 0.62,
    h = H * 0.69;
  const band = borderBand(w, h * 0.16, p.borderStyle, p.border, zari);
  const pBand = borderBand(w, h * 0.06, p.borderStyle === "temple" ? "rudraksha" : p.borderStyle, p.border, zari);
  const palluH = h * 0.27;
  const layers = [3, 2, 1]
    .map(
      (i) =>
        `<rect x="${x + i * 5}" y="${y + i * 10}" width="${w}" height="${h}" rx="6" fill="${shade(p.body, -0.12 * i)}"/>` +
        `<rect x="${x + i * 5}" y="${y + h + i * 10 - 10}" width="${w}" height="10" rx="3" fill="${shade(p.border, -0.1 * i)}"/>`,
    )
    .join("");
  return (
    svgOpen(W, H) +
    `<defs>${commonDefs(p)}${motifPattern("m", p.motif, p.motifColor ?? zari, p.motifColor2 ?? p.border, p.motifScale ?? 1)}${palluStripes("ps", zari, p.pallu ?? p.border)}${motifPattern("pm", p.motif === "plain" ? "butta" : p.motif, zari, p.pallu ?? p.border, (p.motifScale ?? 1) * 1.6)}${band.defs}${pBand.defs}<clipPath id="fold"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/></clipPath></defs>` +
    backdrop(W, H, p) +
    `<g transform="rotate(${p.tilt ?? -3} ${W / 2} ${H / 2})">` +
    `<rect x="${x + 20}" y="${y + 40}" width="${w}" height="${h}" rx="10" fill="#2a1410" opacity="0.38" filter="url(#blur)"/>` +
    layers +
    `<g clip-path="url(#fold)">` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.body}"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#m)"/>` +
    // pallu fold on top
    `<rect x="${x}" y="${y}" width="${w}" height="${palluH}" fill="url(#ps)"/>` +
    `<rect x="${x}" y="${y + palluH * 0.42}" width="${w}" height="${palluH * 0.4}" fill="url(#pm)" opacity="0.9"/>` +
    `<g transform="translate(${x},${y + palluH})">${pBand.body}</g>` +
    `<rect x="${x}" y="${y + palluH + h * 0.06}" width="${w}" height="46" fill="#000" opacity="0.12" filter="url(#blurS)"/>` +
    // fold crease
    `<rect x="${x}" y="${y + h * 0.58}" width="${w}" height="3" fill="#000" opacity="0.13"/>` +
    `<rect x="${x}" y="${y + h * 0.58 + 3}" width="${w}" height="2" fill="#fff" opacity="0.14"/>` +
    // bottom border
    `<g transform="translate(${x},${y + h - h * 0.16})">${band.body}</g>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sheen)"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#tex)"/>` +
    `</g>` +
    `<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="6" fill="none" stroke="#fff" stroke-opacity="0.22" stroke-width="2"/>` +
    `</g>` +
    accent(p.accent, W, H, p) +
    `</svg>`
  );
}

/** Flowing drape with pallu (also used for banners). */
export function drapedSaree(p, W = 1000, H = 1250, opts = {}) {
  uid = 0;
  const zari = p.zari ?? GOLD;
  const sx = (v) => (v / 1000) * W;
  const sy = (v) => (v / 1250) * H;
  const edge = `M ${sx(330)},${sy(-30)} C ${sx(260)},${sy(300)} ${sx(430)},${sy(520)} ${sx(310)},${sy(790)} C ${sx(230)},${sy(970)} ${sx(290)},${sy(1150)} ${sx(250)},${sy(1290)}`;
  const body = `${edge} L ${sx(1040)},${sy(1290)} L ${sx(1040)},${sy(-30)} Z`;
  const pEdge = `M ${sx(-30)},${sy(150)} C ${sx(210)},${sy(190)} ${sx(390)},${sy(430)} ${sx(520)},${sy(700)} C ${sx(600)},${sy(860)} ${sx(570)},${sy(1050)} ${sx(650)},${sy(1290)}`;
  const pallu = `${pEdge} L ${sx(390)},${sy(1290)} C ${sx(330)},${sy(1060)} ${sx(330)},${sy(870)} ${sx(240)},${sy(730)} C ${sx(150)},${sy(570)} ${sx(60)},${sy(440)} ${sx(-30)},${sy(420)} Z`;
  const bw = Math.min(W, H) * 0.11;
  const stroke = (d, w, c, extra = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
  const bandStrokes = (d) =>
    stroke(d, bw, zari) +
    stroke(d, bw * 0.9, p.border) +
    stroke(d, bw * 0.62, zari, `stroke-dasharray="${bw * 0.12} ${bw * 0.22}"`) +
    stroke(d, bw * 0.44, p.border) +
    stroke(d, bw * 0.3, zari, `stroke-dasharray="${bw * 0.3} ${bw * 0.12}"`) +
    stroke(d, bw * 0.12, p.border);
  const bgArt = opts.bgMotif
    ? `<rect width="${W}" height="${H}" fill="url(#bgm)" opacity="${opts.bgMotifOpacity ?? 0.14}"/>`
    : "";
  return (
    svgOpen(W, H) +
    `<defs>${commonDefs(p)}${motifPattern("m", p.motif, p.motifColor ?? zari, p.motifColor2 ?? p.border, (p.motifScale ?? 1) * (W / 1000))}${palluStripes("ps", zari, p.pallu ?? p.border, 58)}${opts.bgMotif ? motifPattern("bgm", opts.bgMotif, opts.bgMotifColor ?? zari, opts.bgMotifColor ?? zari, W / 1000) : ""}<clipPath id="bodyC"><path d="${body}"/></clipPath><clipPath id="palluC"><path d="${pallu}"/></clipPath></defs>` +
    (opts.velvet ? velvetBackdrop(W, H) : backdrop(W, H, p)) +
    bgArt +
    `<g transform="${opts.transform ?? ""}">` +
    `<path d="${body}" transform="translate(18,26)" fill="#1d0b08" opacity="0.4" filter="url(#blur)"/>` +
    `<g clip-path="url(#bodyC)"><rect width="${W}" height="${H}" fill="${p.body}"/><rect width="${W}" height="${H}" fill="url(#m)"/><rect width="${W}" height="${H}" fill="url(#pleat)"/><rect width="${W}" height="${H}" fill="url(#sheen)"/><rect width="${W}" height="${H}" filter="url(#tex)"/></g>` +
    bandStrokes(edge) +
    (opts.noPallu
      ? ""
      : `<path d="${pallu}" transform="translate(16,24)" fill="#1d0b08" opacity="0.35" filter="url(#blur)"/>` +
        `<g clip-path="url(#palluC)"><rect width="${W}" height="${H}" fill="url(#ps)"/><rect width="${W}" height="${H}" fill="url(#pleat)" transform="rotate(-25 ${W / 2} ${H / 2})"/><rect width="${W}" height="${H}" fill="url(#sheen)"/><rect width="${W}" height="${H}" filter="url(#tex)"/></g>` +
        bandStrokes(pEdge)) +
    `</g>` +
    (opts.noAccent ? "" : accent(p.accent, W, H, p)) +
    `</svg>`
  );
}

/** Close-up of body weave and border. */
export function fabricDetail(p, W = 1000, H = 1250) {
  uid = 0;
  const zari = p.zari ?? GOLD;
  const bandH = H * 0.36;
  const band = borderBand(W * 1.2, bandH, p.borderStyle ?? "temple", p.border, zari);
  const motif = p.motif === "plain" ? "butta" : p.motif;
  return (
    svgOpen(W, H) +
    `<defs>${commonDefs(p)}${motifPattern("m", motif, p.motifColor ?? zari, p.motifColor2 ?? p.border, (p.motifScale ?? 1) * 2.4)}${band.defs}</defs>` +
    `<g transform="rotate(-6 ${W / 2} ${H / 2}) translate(-80,-40)">` +
    `<rect width="${W * 1.3}" height="${H * 1.2}" fill="${p.body}"/>` +
    `<rect width="${W * 1.3}" height="${H * 1.2}" fill="url(#m)" opacity="${p.motif === "plain" ? 0.25 : 1}"/>` +
    `<g transform="translate(0,${H * 0.72})">${band.body}</g>` +
    `</g>` +
    `<rect width="${W}" height="${H}" fill="url(#pleat)" opacity="0.5"/>` +
    `<rect width="${W}" height="${H}" fill="url(#sheen)"/>` +
    `<rect width="${W}" height="${H}" filter="url(#tex)"/>` +
    `<rect width="${W}" height="${H}" fill="url(#vignette)"/>` +
    `</svg>`
  );
}

const HANGER = (cx, y, half) =>
  `<path d="M ${cx - half},${y + 22} Q ${cx},${y - 40} ${cx + half},${y + 22}" fill="none" stroke="#8A5A2B" stroke-width="14" stroke-linecap="round"/>` +
  `<path d="M ${cx},${y - 12} L ${cx},${y - 48} C ${cx},${y - 74} ${cx + 22},${y - 80} ${cx + 22},${y - 98} C ${cx + 22},${y - 122} ${cx - 10},${y - 128} ${cx - 18},${y - 106}" fill="none" stroke="#B89448" stroke-width="7" stroke-linecap="round"/>`;

const GARMENTS = {
  kurti: {
    path: "M440,250 Q500,350 560,250 L650,268 L770,540 L708,566 L640,400 L720,1110 Q500,1140 280,1110 L360,400 L292,566 L230,540 L350,268 Z",
    neck: "M440,250 Q500,350 560,250",
    cuffs: ["770,540 708,566 694,533 756,507", "230,540 292,566 306,533 244,507"],
    hemY: 990,
    hanger: [500, 250, 170],
  },
  anarkali: {
    path: "M445,250 Q500,340 555,250 L640,268 L760,600 L705,622 L628,410 L610,560 L800,1130 Q500,1180 200,1130 L390,560 L372,410 L295,622 L240,600 L360,268 Z",
    neck: "M445,250 Q500,340 555,250",
    cuffs: ["760,600 705,622 692,588 746,566", "240,600 295,622 308,588 254,566"],
    hemY: 1000,
    waist: [390, 610, 560],
    hanger: [500, 250, 160],
  },
  lehenga: {
    path: "M390,520 L610,520 L820,1140 Q500,1190 180,1140 Z",
    top: "M420,270 Q500,330 580,270 L650,290 L700,400 L655,420 L625,360 L615,480 L385,480 L375,360 L345,420 L300,400 L350,290 Z",
    neck: "M420,270 Q500,330 580,270",
    cuffs: ["700,400 655,420 645,395 690,377", "300,400 345,420 355,395 310,377"],
    hemY: 990,
    waist: [390, 610, 525],
    hanger: [500, 270, 165],
  },
  frock: {
    path: "M405,555 L595,555 L770,1010 Q500,1060 230,1010 Z",
    top: "M440,330 Q500,385 560,330 L600,345 L592,565 L408,565 L400,345 Z",
    neck: "M440,330 Q500,385 560,330",
    puff: true,
    hemY: 900,
    waist: [408, 592, 560],
    hanger: [500, 335, 130],
  },
  kidskurta: {
    path: "M455,300 L545,300 L620,320 L700,560 L650,578 L600,430 L610,840 L390,840 L400,430 L350,578 L300,560 L380,320 Z",
    neck: "M455,300 L545,300",
    cuffs: ["700,560 650,578 640,548 690,530", "300,560 350,578 360,548 310,530"],
    hemY: 780,
    pyjama: "M410,830 L590,830 L600,1150 L515,1150 L500,920 L485,1150 L400,1150 Z",
    placket: true,
    hanger: [500, 300, 140],
  },
};

/** Garment (kurti / lehenga / kids wear) on a hanger */
export function garment(p, W = 1000, H = 1250) {
  uid = 0;
  const g = GARMENTS[p.kind];
  const zari = p.zari ?? GOLD;
  const band = borderBand(1000, 1250 - g.hemY, p.borderStyle ?? "temple", p.border, zari);
  const scale = p.scale ?? 1;
  const tf = `translate(${500 - 500 * scale},${625 - 625 * scale + 20}) scale(${scale})`;
  const parts = [g.path, g.top].filter(Boolean);
  const fillPart = (d, id) =>
    `<clipPath id="${id}"><path d="${d}"/></clipPath>` +
    `<g clip-path="url(#${id})"><rect width="1000" height="1250" fill="${p.body}"/><rect width="1000" height="1250" fill="url(#m)"/>` +
    (d === g.path ? `<g transform="translate(0,${g.hemY})">${band.body}</g>` : "") +
    `<rect width="1000" height="1250" fill="url(#pleat)" opacity="${p.kind === "lehenga" || p.kind === "frock" || p.kind === "anarkali" ? 0.9 : 0.35}"/>` +
    `<rect width="1000" height="1250" fill="url(#sheen)"/><rect width="1000" height="1250" filter="url(#tex)"/></g>`;
  let s =
    svgOpen(W, H) +
    `<defs>${commonDefs(p)}${motifPattern("m", p.motif, p.motifColor ?? zari, p.motifColor2 ?? p.border, p.motifScale ?? 0.9)}${band.defs}</defs>` +
    backdrop(W, H, p) +
    `<g transform="scale(${W / 1000},${H / 1250})"><g transform="${tf}">`;
  s += HANGER(g.hanger[0], g.hanger[1], g.hanger[2]);
  if (g.pyjama) {
    s += `<path d="${g.pyjama}" transform="translate(14,22)" fill="#1d0b08" opacity="0.3" filter="url(#blurS)"/>`;
    s += `<path d="${g.pyjama}" fill="${p.bottom ?? "#F3EEE2"}"/><path d="${g.pyjama}" fill="url(#pleat)" opacity="0.25"/><path d="${g.pyjama}" filter="url(#tex)"/>`;
  }
  for (const d of parts) s += `<path d="${d}" transform="translate(16,26)" fill="#1d0b08" opacity="0.35" filter="url(#blur)"/>`;
  if (g.puff) {
    for (const cx of [392, 608])
      s += `<circle cx="${cx}" cy="372" r="52" fill="${p.body}"/><circle cx="${cx}" cy="372" r="52" fill="url(#m)"/><circle cx="${cx}" cy="372" r="52" fill="url(#sheen)"/><path d="M ${cx - 40},405 Q ${cx},430 ${cx + 40},405" fill="none" stroke="${zari}" stroke-width="6"/>`;
  }
  parts.forEach((d, i) => (s += fillPart(d, `gc${i}`)));
  // embellishment
  s += `<path d="${g.neck}" fill="none" stroke="${zari}" stroke-width="7"/>`;
  s += `<path d="${g.neck}" transform="translate(0,20)" fill="none" stroke="${zari}" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 16"/>`;
  for (const c of g.cuffs ?? []) s += `<polygon points="${c}" fill="${p.border}"/><polygon points="${c}" fill="none" stroke="${zari}" stroke-width="4"/>`;
  if (g.waist) {
    const [a, b, y] = g.waist;
    s += `<rect x="${a}" y="${y - 12}" width="${b - a}" height="24" fill="${p.border}"/><rect x="${a}" y="${y - 8}" width="${b - a}" height="3" fill="${zari}"/><rect x="${a}" y="${y + 5}" width="${b - a}" height="3" fill="${zari}"/>`;
  }
  if (g.puff) {
    s += `<polygon points="500,560 440,530 440,600" fill="${p.border}"/><polygon points="500,560 560,530 560,600" fill="${p.border}"/><circle cx="500" cy="562" r="16" fill="${shade(p.border, -0.15)}"/>`;
  }
  if (g.placket) {
    s += `<rect x="496" y="305" width="8" height="190" fill="${zari}" opacity="0.9"/>`;
    for (let i = 0; i < 5; i++) s += `<circle cx="500" cy="${330 + i * 36}" r="7" fill="${p.border}" stroke="${zari}" stroke-width="2"/>`;
    s += `<rect x="455" y="282" width="90" height="22" rx="4" fill="${p.border}"/><rect x="455" y="291" width="90" height="3" fill="${zari}"/>`;
  }
  s += `</g></g>` + accent(p.accent, W, H, p) + `</svg>`;
  return s;
}

/** Unstitched dress material set: top, bottom & dupatta */
export function dressMaterial(p, W = 1000, H = 1250) {
  uid = 0;
  const zari = p.zari ?? GOLD;
  const piece = (x, y, w, h, rot, fill, motifId, bandStyle, extra = "") => {
    const band = borderBand(w, h * 0.13, bandStyle, p.border, zari);
    const cid = `c${uid++}`;
    return {
      defs: band.defs + `<clipPath id="${cid}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/></clipPath>`,
      body:
        `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">` +
        `<rect x="${x + 16}" y="${y + 28}" width="${w}" height="${h}" rx="8" fill="#1d0b08" opacity="0.33" filter="url(#blur)"/>` +
        `<g clip-path="url(#${cid})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>` +
        (motifId ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${motifId})"/>` : "") +
        (bandStyle ? `<g transform="translate(${x},${y + h - h * 0.13})">${band.body}</g>` : "") +
        extra +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sheen)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#tex)"/></g></g>`,
    };
  };
  const dup = piece(120, 170, 470, 780, -11, p.dupatta ?? p.body, "dm", p.borderStyle ?? "vine");
  const bot = piece(420, 300, 420, 660, 9, p.bottom ?? "#F3EEE2", null, null);
  const top = piece(250, 380, 520, 720, -2, p.body, "m", p.borderStyle ?? "temple");
  let tassels = "";
  for (let i = 0; i < 12; i++) {
    const tx = 130 + i * 38;
    tassels += `<line x1="${tx}" y1="950" x2="${tx - 4}" y2="985" stroke="${zari}" stroke-width="4" transform="rotate(-11 355 560)"/>`;
  }
  return (
    svgOpen(W, H) +
    `<defs>${commonDefs(p)}${motifPattern("m", p.motif, p.motifColor ?? zari, p.motifColor2 ?? p.border, p.motifScale ?? 1)}${motifPattern("dm", p.dupattaMotif ?? "dots", p.motifColor ?? zari, p.motifColor2 ?? p.border, 1.2)}${dup.defs}${bot.defs}${top.defs}</defs>` +
    `<g transform="scale(${W / 1000},${H / 1250})">` +
    backdrop(1000, 1250, p) +
    dup.body +
    tassels +
    bot.body +
    top.body +
    `</g>` +
    accent(p.accent, W, H, p) +
    `</svg>`
  );
}

/** Stack of folded sarees – used for banners / about imagery */
export function sareeStack(list, W, H, bg, opts = {}) {
  uid = 0;
  const n = list.length;
  const bw = W * (opts.width ?? 0.55);
  const bh = (H * (opts.height ?? 0.7)) / n;
  const x0 = W * (opts.x ?? 0.4);
  const y0 = H * (opts.y ?? 0.16);
  let defs = commonDefs({ fabric: "silk", seed: 11 });
  let body = "";
  list.forEach((p, i) => {
    const zari = p.zari ?? GOLD;
    const band = borderBand(bw, bh * 0.42, p.borderStyle ?? "temple", p.border, zari);
    const mid = `sm${i}`;
    const cid = `sc${i}`;
    const x = x0 + Math.sin(i * 1.7) * W * 0.018;
    const y = y0 + i * bh;
    defs += band.defs + motifPattern(mid, p.motif, p.motifColor ?? zari, p.border, 0.8) + `<clipPath id="${cid}"><rect x="${x}" y="${y}" width="${bw}" height="${bh - 4}" rx="6"/></clipPath>`;
    body +=
      `<rect x="${x + 10}" y="${y + 14}" width="${bw}" height="${bh}" rx="8" fill="#1d0b08" opacity="0.32" filter="url(#blurS)"/>` +
      `<g clip-path="url(#${cid})"><rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${p.body}"/><rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="url(#${mid})"/>` +
      `<g transform="translate(${x},${y + bh - bh * 0.42 - 4})">${band.body}</g>` +
      `<rect x="${x}" y="${y}" width="${bw}" height="${bh * 0.18}" fill="#fff" opacity="0.12"/>` +
      `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="url(#sheen)"/><rect x="${x}" y="${y}" width="${bw}" height="${bh}" filter="url(#tex)"/></g>`;
  });
  const bgm = opts.bgMotif
    ? motifPattern("bgm", opts.bgMotif, opts.bgMotifColor ?? GOLD, opts.bgMotifColor ?? GOLD, W / 1000)
    : "";
  return (
    svgOpen(W, H) +
    `<defs>${defs}${bgm}</defs>` +
    backdrop(W, H, { bg }) +
    (opts.bgMotif ? `<rect width="${W}" height="${H}" fill="url(#bgm)" opacity="${opts.bgMotifOpacity ?? 0.12}"/>` : "") +
    body +
    `</svg>`
  );
}
