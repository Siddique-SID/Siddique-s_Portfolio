import * as THREE from "three";

export type StationKey =
  | "gps-rover"
  | "ml-core"
  | "vision-qa"
  | "pay-slay"
  | "al-rahma"
  | "openmp-sim";

export interface StationPlaqueSpec {
  id: StationKey;
  code: string;
  org: string;
  assignedRole: string;
  title: string;
  metric: string;
  accent: string;
}

export const STATION_SPECS: StationPlaqueSpec[] = [
  {
    id: "gps-rover",
    code: "01.",
    org: "SAM'S KITCHEN · LMS",
    assignedRole: "ROLE: SOFTWARE DEVELOPER",
    title: "GPS Dispatch & SQL RLS",
    metric: "React · Supabase Realtime",
    accent: "#0284c7"
  },
  {
    id: "ml-core",
    code: "02.",
    org: "UNIV. OF LIVERPOOL · MSc",
    assignedRole: "ROLE: AI & ML RESEARCHER",
    title: "70k ML Model Benchmark",
    metric: "RF 0.8062 AUC · KNN 0.7197 F1",
    accent: "#0d9488"
  },
  {
    id: "vision-qa",
    code: "03.",
    org: "CATALOGUE QA · PYTHON",
    assignedRole: "ROLE: AI & VISION ENGINEER",
    title: "Image Vision QA Gate",
    metric: "Blur & Relevance -> Review",
    accent: "#ea580c"
  },
  {
    id: "pay-slay",
    code: "04.",
    org: "PAY & SLAY AI",
    assignedRole: "ROLE: CO-FOUNDER & PRODUCT",
    title: "Pay-Per-Use AI Router",
    metric: "Unit Cost & Margin Model",
    accent: "#dc2626"
  },
  {
    id: "al-rahma",
    code: "05.",
    org: "AL-RAHMA · LMS",
    assignedRole: "ROLE: iOS & WEB DEVELOPER",
    title: "iOS & Gift Aid Stack",
    metric: "Xcode · TestFlight · Stripe",
    accent: "#10b981"
  },
  {
    id: "openmp-sim",
    code: "06.",
    org: "UNIV. OF LIVERPOOL · MSc",
    assignedRole: "ROLE: PARALLEL SYSTEMS ENG.",
    title: "C / OpenMP 8-Core Grid",
    metric: "Shared-Memory Speedup",
    accent: "#1e40af"
  }
];

export interface ArchitecturalTexturePack {
  deckGridTex: THREE.CanvasTexture;
  mastheadTex: THREE.CanvasTexture;
  contactShadowTex: THREE.CanvasTexture;
  plaqueTex: Record<StationKey, THREE.CanvasTexture>;
  screenTex: Record<StationKey, THREE.CanvasTexture>;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function drawScreenDispatch(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, 384, 224);
  ctx.fillStyle = "#0284c7";
  ctx.fillRect(0, 0, 384, 28);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px ui-monospace, Menlo, monospace";
  ctx.fillText("SAM'S KITCHEN · LIVE DISPATCH", 14, 19);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
  ctx.lineWidth = 1;
  for (let x = 32; x < 384; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 36); ctx.lineTo(x, 178); ctx.stroke();
  }
  for (let y = 56; y < 180; y += 32) {
    ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(372, y); ctx.stroke();
  }
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(46, 148);
  ctx.lineTo(136, 118);
  ctx.lineTo(222, 132);
  ctx.lineTo(324, 72);
  ctx.stroke();

  [[46, 148, "#10b981"], [222, 132, "#38bdf8"], [324, 72, "#ea580c"]].forEach(([x, y, col]) => {
    ctx.fillStyle = col as string;
    ctx.beginPath();
    ctx.arc(x as number, y as number, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 12px ui-monospace, Menlo, monospace";
  ctx.fillText("ROLE: SWE (LMS)  ·  SQL RLS + GEO SYNC", 14, 204);
}

function drawScreenMl(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, 384, 224);
  ctx.fillStyle = "#0d9488";
  ctx.fillRect(0, 0, 384, 28);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px ui-monospace, Menlo, monospace";
  ctx.fillText("70,000-RECORD BENCHMARK · 5-FOLD CV", 14, 19);

  const bars = [
    ["RF TUNED", 0.8062, "#10b981"],
    ["KNN", 0.779, "#38bdf8"],
    ["LOGREG", 0.791, "#60a5fa"],
    ["ADABOOST", 0.794, "#60a5fa"],
    ["LINEAR SVM", 0.788, "#94a3b8"],
    ["NAIVE BAYES", 0.742, "#94a3b8"],
    ["DEC. TREE", 0.711, "#ea580c"]
  ] as const;

  bars.forEach(([label, val, col], idx) => {
    const y = 44 + idx * 24;
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 11px ui-monospace, Menlo, monospace";
    ctx.fillText(label, 14, y + 12);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(118, y + 2, 190, 12);
    ctx.fillStyle = col;
    ctx.fillRect(118, y + 2, Math.round(190 * val), 12);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(val.toFixed(3), 318, y + 12);
  });
}

function drawScreenVision(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, 384, 224);
  ctx.fillStyle = "#ea580c";
  ctx.fillRect(0, 0, 384, 28);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px ui-monospace, Menlo, monospace";
  ctx.fillText("OPENCV + VISION QA · SKU PIPELINE", 14, 19);

  const gates = [
    ["1. RESOLUTION CHECK", ">= 512px", "#10b981"],
    ["2. LAPLACIAN SHARPNESS", "VAR > 140", "#10b981"],
    ["3. TEXT RELEVANCE GATE", "SCORE 0.91", "#38bdf8"],
    ["4. UNRESOLVED ROUTING", "MANUAL QUEUE", "#f59e0b"]
  ];
  gates.forEach(([name, stat, col], idx) => {
    const y = 50 + idx * 38;
    ctx.fillStyle = "#162032";
    ctx.fillRect(16, y, 352, 28);
    ctx.fillStyle = col;
    ctx.fillRect(16, y, 6, 28);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 12px ui-monospace, Menlo, monospace";
    ctx.fillText(name, 32, y + 18);
    ctx.fillStyle = col;
    ctx.fillText(stat, 256, y + 18);
  });
  ctx.fillStyle = "#94a3b8";
  ctx.font = "12px ui-monospace, Menlo, monospace";
  ctx.fillText("JSONL CHECKPOINT · MANUAL REVIEW GATE", 16, 212);
}

function drawScreenPaySlay(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, 384, 224);
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(0, 0, 384, 28);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px ui-monospace, Menlo, monospace";
  ctx.fillText("PAY & SLAY AI · UNIT ECONOMICS", 14, 19);

  ctx.fillStyle = "#162032";
  ctx.fillRect(16, 44, 166, 92);
  ctx.fillRect(202, 44, 166, 92);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 11px ui-monospace, Menlo, monospace";
  ctx.fillText("BILLING MODEL", 28, 66);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 18px ui-monospace, Menlo, monospace";
  ctx.fillText("PAY-PER-USE", 28, 96);
  ctx.fillStyle = "#10b981";
  ctx.font = "12px ui-monospace, Menlo, monospace";
  ctx.fillText("ZERO SUBSCRIPTION", 28, 120);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 11px ui-monospace, Menlo, monospace";
  ctx.fillText("COST -> MARGIN", 214, 66);
  ctx.fillStyle = "#fb923c";
  ctx.font = "bold 18px ui-monospace, Menlo, monospace";
  ctx.fillText("GPU + MARGIN", 214, 96);
  ctx.fillStyle = "#38bdf8";
  ctx.font = "12px ui-monospace, Menlo, monospace";
  ctx.fillText("IMAGE & VIDEO GEN", 214, 120);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 12px ui-monospace, Menlo, monospace";
  ctx.fillText("CO-FOUNDER BUILD  ·  CREATOR OUTREACH", 16, 178);
}

function drawScreenAlRahma(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, 224, 384);
  ctx.fillStyle = "#10b981";
  ctx.fillRect(0, 0, 224, 42);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 14px ui-monospace, Menlo, monospace";
  ctx.fillText("AL-RAHMA iOS", 16, 26);

  const times = [
    ["FAJR", "05:18"],
    ["DHUHR", "12:14"],
    ["ASR", "14:46"],
    ["MAGHRIB", "16:12"],
    ["ISHA", "17:45"]
  ];
  times.forEach(([name, t], i) => {
    const y = 62 + i * 44;
    ctx.fillStyle = i === 2 ? "#134e4a" : "#162032";
    ctx.fillRect(14, y, 196, 34);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 13px ui-monospace, Menlo, monospace";
    ctx.fillText(name, 26, y + 22);
    ctx.fillStyle = i === 2 ? "#34d399" : "#94a3b8";
    ctx.fillText(t, 150, y + 22);
  });

  ctx.fillStyle = "#1e293b";
  ctx.fillRect(14, 294, 196, 68);
  ctx.fillStyle = "#34d399";
  ctx.font = "bold 12px ui-monospace, Menlo, monospace";
  ctx.fillText("XCODE · TESTFLIGHT", 24, 318);
  ctx.fillStyle = "#e2e8f0";
  ctx.fillText("GIFT AID + ALERTS OK", 24, 342);
}

function drawScreenOpenMp(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, 384, 224);
  ctx.fillStyle = "#1e40af";
  ctx.fillRect(0, 0, 384, 28);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px ui-monospace, Menlo, monospace";
  ctx.fillText("C / OPENMP PARALLEL GRID · 8 THREADS", 14, 19);

  const threads = [1, 2, 4, 8];
  threads.forEach((th, i) => {
    const y = 48 + i * 38;
    const w = Math.round(210 / (i + 1) + 25);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 12px ui-monospace, Menlo, monospace";
    ctx.fillText(`${th} THREAD${th > 1 ? "S" : " "}`, 16, y + 16);
    ctx.fillStyle = th === 8 ? "#10b981" : "#3b82f6";
    ctx.fillRect(108, y + 4, w, 16);
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(th === 8 ? "SPEEDUP MAX" : "PAR. STEP", 118 + w, y + 16);
  });
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "12px ui-monospace, Menlo, monospace";
  ctx.fillText("SHARED-MEMORY GRID + APACHE SPARK", 16, 210);
}

export function createArchitecturalTextures(maxAnisotropy = 4): ArchitecturalTexturePack {
  const aniso = Math.min(4, Math.max(1, maxAnisotropy));

  // 1. Warm Sodium Stone Blueprint Grid matching Hero Canvas (+ crosshair ticks)
  const [gridC, gridCtx] = makeCanvas(256, 256);
  gridCtx.fillStyle = "#eee6d6";
  gridCtx.fillRect(0, 0, 256, 256);
  gridCtx.strokeStyle = "rgba(10, 10, 10, 0.085)";
  gridCtx.lineWidth = 1;
  for (let i = 0; i <= 256; i += 64) {
    gridCtx.beginPath(); gridCtx.moveTo(i, 0); gridCtx.lineTo(i, 256); gridCtx.stroke();
    gridCtx.beginPath(); gridCtx.moveTo(0, i); gridCtx.lineTo(256, i); gridCtx.stroke();
  }
  gridCtx.strokeStyle = "rgba(10, 10, 10, 0.24)";
  gridCtx.lineWidth = 1.5;
  [0, 128].forEach(cx => {
    [0, 128].forEach(cy => {
      gridCtx.beginPath();
      gridCtx.moveTo(cx - 5, cy); gridCtx.lineTo(cx + 5, cy);
      gridCtx.moveTo(cx, cy - 5); gridCtx.lineTo(cx, cy + 5);
      gridCtx.stroke();
    });
  });

  const deckGridTex = new THREE.CanvasTexture(gridC);
  deckGridTex.colorSpace = THREE.SRGBColorSpace;
  deckGridTex.wrapS = deckGridTex.wrapT = THREE.RepeatWrapping;
  deckGridTex.repeat.set(9, 7);
  deckGridTex.anisotropy = aniso;

  // 2. Signature Portfolio Front Masthead Plate (Swiss Warm-Stone Identity)
  const [mhC, mhCtx] = makeCanvas(768, 96);
  mhCtx.fillStyle = "#fffdf8";
  mhCtx.fillRect(0, 0, 768, 96);
  mhCtx.strokeStyle = "#0a0a0a";
  mhCtx.lineWidth = 6;
  mhCtx.strokeRect(3, 3, 762, 90);
  mhCtx.fillStyle = "#0a0a0a";
  mhCtx.fillRect(14, 18, 224, 60);
  mhCtx.fillStyle = "#fffdf8";
  mhCtx.font = "bold 26px ui-monospace, Menlo, monospace";
  mhCtx.fillText("SIDDIQUE SAYED", 24, 57);

  mhCtx.fillStyle = "#0a0a0a";
  mhCtx.font = "bold 20px system-ui, -apple-system, sans-serif";
  mhCtx.fillText("PORTFOLIO SYSTEMS TOPOLOGY", 258, 44);
  mhCtx.fillStyle = "#334155";
  mhCtx.font = "bold 15px ui-monospace, Menlo, monospace";
  mhCtx.fillText("SOFTWARE DEV  ·  AI / ML ENGINEER  ·  CO-FOUNDER", 258, 72);

  // Subtle signature color blocks matching portfolio tracks
  ["#1e40af", "#0d9488", "#ea580c", "#10b981"].forEach((hex, idx) => {
    mhCtx.fillStyle = hex;
    mhCtx.fillRect(730, 14 + idx * 18, 20, 14);
  });

  const mastheadTex = new THREE.CanvasTexture(mhC);
  mastheadTex.colorSpace = THREE.SRGBColorSpace;
  mastheadTex.anisotropy = aniso;

  // 3. Soft Grounding Contact Shadow
  const [shC, shCtx] = makeCanvas(128, 128);
  const grad = shCtx.createRadialGradient(64, 64, 12, 64, 64, 62);
  grad.addColorStop(0, "rgba(10, 10, 10, 0.28)");
  grad.addColorStop(0.65, "rgba(10, 10, 10, 0.08)");
  grad.addColorStop(1, "rgba(10, 10, 10, 0)");
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadowTex = new THREE.CanvasTexture(shC);
  contactShadowTex.colorSpace = THREE.SRGBColorSpace;

  // 4. High-Contrast Anodized Station Plaques with Explicit Assigned Roles
  const plaqueTex = {} as Record<StationKey, THREE.CanvasTexture>;
  STATION_SPECS.forEach(spec => {
    const [c, ctx] = makeCanvas(384, 128);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 384, 128);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, 381, 125);
    ctx.fillStyle = spec.accent;
    ctx.fillRect(3, 3, 14, 122);

    ctx.fillStyle = spec.accent;
    ctx.font = "bold 14px ui-monospace, Menlo, monospace";
    ctx.fillText(`${spec.code} ${spec.org}`, 26, 30);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 23px system-ui, -apple-system, sans-serif";
    ctx.fillText(spec.title, 26, 63);

    ctx.fillStyle = "#93c5fd";
    ctx.font = "bold 13px ui-monospace, Menlo, monospace";
    ctx.fillText(spec.assignedRole, 26, 89);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "13px ui-monospace, Menlo, monospace";
    ctx.fillText(spec.metric, 26, 111);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = aniso;
    plaqueTex[spec.id] = tex;
  });

  // 5. Crisp High-Contrast Console Screen Textures
  const makeScreen = (w: number, h: number, drawFn: (c: CanvasRenderingContext2D) => void) => {
    const [c, ctx] = makeCanvas(w, h);
    drawFn(ctx);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = aniso;
    return tex;
  };

  const screenTex: Record<StationKey, THREE.CanvasTexture> = {
    "gps-rover": makeScreen(384, 224, drawScreenDispatch),
    "ml-core": makeScreen(384, 224, drawScreenMl),
    "vision-qa": makeScreen(384, 224, drawScreenVision),
    "pay-slay": makeScreen(384, 224, drawScreenPaySlay),
    "al-rahma": makeScreen(224, 384, drawScreenAlRahma),
    "openmp-sim": makeScreen(384, 224, drawScreenOpenMp)
  };

  return {
    deckGridTex,
    mastheadTex,
    contactShadowTex,
    plaqueTex,
    screenTex,
    dispose: () => {
      deckGridTex.dispose();
      mastheadTex.dispose();
      contactShadowTex.dispose();
      Object.values(plaqueTex).forEach(t => t.dispose());
      Object.values(screenTex).forEach(t => t.dispose());
    }
  };
}
