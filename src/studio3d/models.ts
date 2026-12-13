import * as THREE from "three";
import { StudioMaterialLibrary } from "./materials";
import { StationKey } from "./textures";

export type ArtifactId = "overview" | StationKey;
export type RoleLensFilter = "all" | "swe" | "aiml" | "product";

export interface WorldStationMeta {
  id: StationKey;
  projectId: string;
  companyKey: string;
  companyName: string;
  assignedRole: string;
  ownershipLabel: string;
  roleTags: Array<Exclude<RoleLensFilter, "all">>;
  title: string;
  tagline: string;
  metric: string;
  stack: string;
  actionLabel: string;
  layers: [string, string, string];
  x: number;
  z: number;
}

export const WORLD_STATIONS: WorldStationMeta[] = [
  {
    id: "gps-rover",
    projectId: "sams-kitchen",
    companyKey: "sams-kitchen",
    companyName: "Sam's Kitchen · LMS",
    assignedRole: "Software Developer",
    ownershipLabel: "LMS Intern · Production Build",
    roleTags: ["swe", "product"],
    title: "GPS Dispatch & SQL RLS Stack",
    tagline: "Persistent browser geolocation sharing, Supabase realtime channels, and SQL row-level security policies",
    metric: "3-View Admin · Live Driver Map · RLS Locked",
    stack: "React · TypeScript · Supabase · PostgreSQL",
    actionLabel: "Dispatch GPS Sync",
    layers: ["PostgreSQL + SQL RLS Gate", "Supabase Realtime Relay", "Driver GPS & Admin Console"],
    x: -4.6,
    z: 2.55
  },
  {
    id: "ml-core",
    projectId: "cardiovascular-ml",
    companyKey: "liverpool",
    companyName: "University of Liverpool",
    assignedRole: "MSc AI / ML Researcher",
    ownershipLabel: "Solo MSc Dissertation · Liverpool",
    roleTags: ["aiml"],
    title: "Cardiovascular 70k ML Matrix",
    tagline: "7 supervised models benchmarked on 70,000 records with 5-fold stratified CV and BMI ablation testing",
    metric: "RF 73.89% Acc / 0.8062 AUC · KNN 0.7197 F1",
    stack: "Python · scikit-learn · Pandas · NumPy",
    actionLabel: "Sweep 5-Fold CV",
    layers: ["70k Cleaned Feature Matrix", "7-Model Stratified Benchmark", "ROC-AUC Validation Plane"],
    x: 0.0,
    z: -2.45
  },
  {
    id: "vision-qa",
    projectId: "product-image-finder",
    companyKey: "opencv",
    companyName: "Python · OpenCV QA",
    assignedRole: "AI & Computer Vision Engineer",
    ownershipLabel: "Solo Build · Catalogue Automation",
    roleTags: ["aiml", "swe"],
    title: "Image Vision QA Pipeline",
    tagline: "Deterministic resolution, Laplacian sharpness & relevance scoring with resumable JSONL manual-review routing",
    metric: "Zero-Hallucination Manual Review Gate",
    stack: "Python · OpenCV · Pillow · OpenAI API",
    actionLabel: "Inspect SKU Batch",
    layers: ["CSV/JSONL Checkpoint Rail", "OpenCV Blur & Size Gate", "Verified vs Review Router"],
    x: 0.0,
    z: 2.55
  },
  {
    id: "pay-slay",
    projectId: "pay-and-slay-ai",
    companyKey: "pay-slay",
    companyName: "Pay & Slay AI",
    assignedRole: "Co-founder & Product Lead",
    ownershipLabel: "Co-founder · 2-Person Product Build",
    roleTags: ["product", "swe", "aiml"],
    title: "Pay-Per-Use AI Margin Router",
    tagline: "Co-founder build structuring pay-as-you-go AI image/video pricing from GPU inference costs & target margins",
    metric: "Pay-Per-Use Unit Economics Model",
    stack: "Product · Unit Pricing · AI Gen · Payments",
    actionLabel: "Pulse Margin Ledger",
    layers: ["GPU Inference Cost Ledger", "Margin & Credit Meter", "AI Image & Video Console"],
    x: -4.6,
    z: -2.45
  },
  {
    id: "al-rahma",
    projectId: "al-rahma-mosque",
    companyKey: "al-rahma",
    companyName: "Al-Rahma Mosque · LMS",
    assignedRole: "iOS & Web Developer",
    ownershipLabel: "LMS Intern · Production App & SEO",
    roleTags: ["swe", "product"],
    title: "iOS TestFlight & Gift Aid Stack",
    tagline: "Prayer timetable notifications, Xcode/TestFlight iOS releases, booking status, and Gift Aid donation controls",
    metric: "Xcode / TestFlight · Gift Aid Checkout",
    stack: "React · TypeScript · Xcode · TestFlight · SEO",
    actionLabel: "Ping TestFlight Build",
    layers: ["Gift Aid & Admin Backend", "Prayer Notification Engine", "iOS App Retina Display"],
    x: 4.6,
    z: 2.55
  },
  {
    id: "openmp-sim",
    projectId: "openmp-disease-sim",
    companyKey: "liverpool",
    companyName: "University of Liverpool",
    assignedRole: "Parallel Systems Engineer",
    ownershipLabel: "Solo MSc Implementation · Multi-Core",
    roleTags: ["aiml", "swe"],
    title: "C / OpenMP 8-Thread Grid",
    tagline: "Serial vs shared-memory multi-core disease-spread grid simulation benchmarked across 1–8 parallel threads",
    metric: "8-Thread Shared-Memory Speedup",
    stack: "C · OpenMP · MPI · Apache Spark · Power BI",
    actionLabel: "Run 8-Thread Wave",
    layers: ["Shared-Memory Grid Bus", "8 Parallel Compute Blades", "Synchronization Clock Bridge"],
    x: 4.6,
    z: -2.45
  }
];

export interface ExplodePart {
  obj: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeVec: THREE.Vector3;
}

export interface StudioAssembly {
  id: StationKey;
  title: string;
  subtitle: string;
  projectId: string;
  group: THREE.Group;
  getFocusTarget: (out: THREE.Vector3) => THREE.Vector3;
  focusCameraOffset: THREE.Vector3;
  explodeParts: ExplodePart[];
  setRoleMatch: (matched: boolean, immediate?: boolean) => void;
  triggerAction: () => void;
  update: (elapsed: number, dt: number) => void;
  disposeGeometries: () => void;
}

export interface TopologyDeckBuild {
  group: THREE.Group;
  gridMesh: THREE.Mesh;
  setActiveStation: (id: ArtifactId) => void;
  setActiveRole: (role: RoleLensFilter) => void;
  setBusFlow: (enabled: boolean) => void;
  pulseBus: () => void;
  update: (elapsed: number, dt: number) => void;
  disposeGeometries: () => void;
}

function createRoleElevator(group: THREE.Group) {
  let targetY = 0;
  let currentY = 0;
  return {
    setMatched: (matched: boolean, immediate = false) => {
      targetY = matched ? 0.08 : -0.24;
      if (immediate) {
        currentY = targetY;
        group.position.y = currentY;
      }
    },
    step: (dt: number) => {
      if (Math.abs(targetY - currentY) > 0.001) {
        currentY = THREE.MathUtils.damp(currentY, targetY, 8.5, Math.max(dt, 0.016));
        group.position.y = currentY;
      }
    }
  };
}

function tagInteractive(root: THREE.Object3D, id: StationKey): void {
  root.traverse(obj => {
    obj.layers.enable(1);
    obj.userData.artifactId = id;
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      const mat = m.material;
      const isTransparent = !Array.isArray(mat) && Boolean(mat.transparent);
      m.castShadow = !isTransparent;
      m.receiveShadow = true;
    }
  });
}

function createBayFoundation(
  id: StationKey,
  mats: StudioMaterialLibrary,
  geos: THREE.BufferGeometry[],
  accentMat: THREE.MeshStandardMaterial
): THREE.Group {
  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const bay = new THREE.Group();

  // Contact shadow flush just above deck
  const shGeo = trackG(new THREE.PlaneGeometry(3.8, 3.6));
  shGeo.rotateX(-Math.PI / 2);
  const sh = new THREE.Mesh(shGeo, mats.contactShadowMat);
  sh.position.y = 0.008;
  sh.receiveShadow = false;
  sh.castShadow = false;
  bay.add(sh);

  // Outer machined slate pad
  const padGeo = trackG(new THREE.BoxGeometry(3.35, 0.1, 3.15));
  const pad = new THREE.Mesh(padGeo, mats.moduleBaseMat);
  pad.position.y = 0.05;
  bay.add(pad);

  // Subtle top ceramic/stone cap
  const capGeo = trackG(new THREE.BoxGeometry(3.15, 0.04, 2.95));
  const cap = new THREE.Mesh(capGeo, mats.moduleCapMat);
  cap.position.y = 0.12;
  bay.add(cap);

  // Thin crisp accent rail on front edge
  const railGeo = trackG(new THREE.BoxGeometry(3.15, 0.045, 0.08));
  const rail = new THREE.Mesh(railGeo, accentMat);
  rail.position.set(0, 0.125, 1.44);
  bay.add(rail);

  // Angled flush architectural nameplate in front of bay
  const plaqueFrame = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.4, 0.06, 0.82)), mats.darkSteelMat);
  plaqueFrame.position.set(0, 0.22, 1.88);
  plaqueFrame.rotation.x = 0.56;
  bay.add(plaqueFrame);

  const plaqueFaceGeo = trackG(new THREE.PlaneGeometry(2.26, 0.75));
  plaqueFaceGeo.rotateX(-Math.PI / 2);
  const plaqueFace = new THREE.Mesh(plaqueFaceGeo, mats.plaqueMats[id]);
  plaqueFace.position.set(0, 0.032, 0);
  plaqueFrame.add(plaqueFace);

  return bay;
}

// ============================================================================
// BASE TOPOLOGY DECK + ORTHOGONAL DATA BUS + ANIMATED PACKETS
// ============================================================================
export function buildTopologyDeck(mats: StudioMaterialLibrary): TopologyDeckBuild {
  const geos: THREE.BufferGeometry[] = [];
  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  const group = new THREE.Group();

  // Main stepped Swiss architectural plinth
  const plinthOuter = new THREE.Mesh(trackG(new THREE.BoxGeometry(16.6, 0.44, 11.4)), mats.deckPlinthMat);
  plinthOuter.position.y = -0.24;
  plinthOuter.receiveShadow = true;
  plinthOuter.matrixAutoUpdate = false;
  plinthOuter.updateMatrix();
  group.add(plinthOuter);

  const gridGeo = trackG(new THREE.BoxGeometry(15.9, 0.04, 10.7));
  const gridMesh = new THREE.Mesh(gridGeo, mats.deckGridMat);
  gridMesh.position.y = -0.02;
  gridMesh.receiveShadow = true;
  gridMesh.matrixAutoUpdate = false;
  gridMesh.updateMatrix();
  group.add(gridMesh);

  // Crisp perimeter border frame
  const trimGeo = trackG(new THREE.BoxGeometry(16.1, 0.03, 10.9));
  const trimEdges = trackG(new THREE.EdgesGeometry(trimGeo));
  const trimLines = new THREE.LineSegments(trimEdges, mats.wireEdgeMat);
  trimLines.position.y = 0.004;
  group.add(trimLines);

  // Portfolio Masthead Plate anchored on the front plinth bevel (ties deck to SIDDIQUE header)
  const mastFrame = new THREE.Mesh(trackG(new THREE.BoxGeometry(6.8, 0.12, 0.92)), mats.darkSteelMat);
  mastFrame.position.set(0, -0.06, 5.68);
  mastFrame.rotation.x = 0.48;
  group.add(mastFrame);
  const mastFaceGeo = trackG(new THREE.PlaneGeometry(6.55, 0.82));
  mastFaceGeo.rotateX(-Math.PI / 2);
  const mastFace = new THREE.Mesh(mastFaceGeo, mats.mastheadMat);
  mastFace.position.y = 0.065;
  mastFrame.add(mastFace);

  // Orthogonal architectural system bus conduits connecting all 6 modules
  const busSpine = new THREE.Mesh(trackG(new THREE.BoxGeometry(9.4, 0.036, 0.14)), mats.busLineMat);
  busSpine.position.set(0, 0.018, 0.05);
  busSpine.receiveShadow = true;
  group.add(busSpine);

  [-4.6, 0.0, 4.6].forEach(bx => {
    const branch = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.14, 0.036, 5.1)), mats.busLineMat);
    branch.position.set(bx, 0.018, 0.05);
    branch.receiveShadow = true;
    group.add(branch);
  });

  // Animated Data-Flow Signal Packets gliding along real architectural links
  interface BusPacket {
    mesh: THREE.Mesh;
    route: Array<[number, number]>;
    speed: number;
    t: number;
    roles: Array<Exclude<RoleLensFilter, "all">>;
    roleMatch: boolean;
  }

  const pktGeo = trackG(new THREE.BoxGeometry(0.18, 0.08, 0.18));
  const routes: Array<{
    pts: Array<[number, number]>;
    mat: THREE.MeshBasicMaterial;
    roles: Array<Exclude<RoleLensFilter, "all">>;
  }> = [
    { pts: [[-4.6, 2.55], [-4.6, 0.05], [0, 0.05], [0, -2.45]], mat: mats.packetCobaltMat, roles: ["swe", "aiml", "product"] },
    { pts: [[0, 2.55], [0, -2.45]], mat: mats.packetAmberMat, roles: ["aiml"] },
    { pts: [[4.6, 2.55], [4.6, 0.05], [0, 0.05], [-4.6, 0.05], [-4.6, -2.45]], mat: mats.packetTealMat, roles: ["swe", "product"] },
    { pts: [[-4.6, -2.45], [-4.6, 0.05], [4.6, 0.05], [4.6, -2.45]], mat: mats.packetCobaltMat, roles: ["product", "swe", "aiml"] },
    { pts: [[4.6, -2.45], [4.6, 2.55]], mat: mats.packetTealMat, roles: ["swe", "aiml"] },
    { pts: [[-4.6, 0.05], [4.6, 0.05]], mat: mats.packetAmberMat, roles: ["swe", "product"] }
  ];

  const packets: BusPacket[] = routes.map((r, idx) => {
    const mesh = new THREE.Mesh(pktGeo, r.mat);
    mesh.position.set(r.pts[0][0], 0.065, r.pts[0][1]);
    group.add(mesh);
    return {
      mesh,
      route: r.pts,
      speed: 0.24 + (idx % 3) * 0.05,
      t: idx / routes.length,
      roles: r.roles,
      roleMatch: true
    };
  });

  // Active Station Highlight Ring on Floor
  const hlGeo = trackG(new THREE.RingGeometry(1.75, 1.88, 4));
  hlGeo.rotateX(-Math.PI / 2);
  hlGeo.rotateY(Math.PI / 4);
  const hlRing = new THREE.Mesh(hlGeo, mats.packetTealMat);
  hlRing.position.y = 0.012;
  hlRing.visible = false;
  group.add(hlRing);

  let busFlowOn = true;
  let busPulseBoost = 0;

  return {
    group,
    gridMesh,
    setActiveStation: (id: ArtifactId) => {
      if (id === "overview") {
        hlRing.visible = false;
        return;
      }
      const st = WORLD_STATIONS.find(s => s.id === id);
      if (st) {
        hlRing.position.set(st.x, 0.012, st.z);
        hlRing.visible = true;
      }
    },
    setActiveRole: (role: RoleLensFilter) => {
      packets.forEach(p => {
        p.roleMatch = role === "all" || p.roles.includes(role);
        p.mesh.visible = busFlowOn && p.roleMatch;
      });
    },
    setBusFlow: (enabled: boolean) => {
      busFlowOn = enabled;
      packets.forEach(p => {
        p.mesh.visible = enabled && p.roleMatch;
      });
    },
    pulseBus: () => {
      busPulseBoost = 1.0;
    },
    update: (_elapsed, dt) => {
      if (dt <= 0) return;
      if (busPulseBoost > 0) {
        busPulseBoost = Math.max(0, busPulseBoost - dt * 1.4);
      }
      if (!busFlowOn) return;
      const spdMul = 1 + busPulseBoost * 1.8;
      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        pk.t = (pk.t + dt * pk.speed * spdMul) % 1;
        const segs = pk.route.length - 1;
        const scaled = pk.t * segs;
        const segIdx = Math.min(segs - 1, Math.floor(scaled));
        const localT = scaled - segIdx;
        const a = pk.route[segIdx];
        const b = pk.route[segIdx + 1];
        pk.mesh.position.set(
          a[0] + (b[0] - a[0]) * localT,
          0.065 + busPulseBoost * 0.04,
          a[1] + (b[1] - a[1]) * localT
        );
      }
    },
    disposeGeometries: () => geos.forEach(g => g.dispose())
  };
}

// ============================================================================
// 01. SAM'S KITCHEN — GPS DISPATCH & SQL RLS STACK
// ============================================================================
export function buildSamsKitchenStack(mats: StudioMaterialLibrary): StudioAssembly {
  const meta = WORLD_STATIONS[0];
  const geos: THREE.BufferGeometry[] = [];
  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const group = new THREE.Group();
  group.position.set(meta.x, 0, meta.z);
  const explodeParts: ExplodePart[] = [];
  const regExplode = (obj: THREE.Object3D, dy: number) => {
    explodeParts.push({ obj, basePos: obj.position.clone(), explodeVec: new THREE.Vector3(0, dy, 0) });
  };

  group.add(createBayFoundation("gps-rover", mats, geos, mats.cobaltMat));

  // Layer 1: PostgreSQL + Row-Level Security Gate
  const rlsLayer = new THREE.Group();
  rlsLayer.position.y = 0.26;
  const dbSlab = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.15, 0.22, 1.7)), mats.darkSteelMat);
  rlsLayer.add(dbSlab);
  [-0.65, 0, 0.65].forEach(xOff => {
    const bar = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.48, 0.06, 1.76)), mats.tealMat);
    bar.position.set(xOff, 0.04, 0);
    rlsLayer.add(bar);
  });
  group.add(rlsLayer);
  regExplode(rlsLayer, 0.05);

  // Layer 2: Supabase Realtime WebSocket Bridge
  const rtLayer = new THREE.Group();
  rtLayer.position.y = 0.64;
  const rtDeck = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.9, 0.14, 1.45)), mats.titaniumMat);
  rtLayer.add(rtDeck);
  const syncRing = new THREE.Mesh(trackG(new THREE.TorusGeometry(0.46, 0.045, 10, 28)), mats.cobaltMat);
  syncRing.rotation.x = Math.PI / 2;
  syncRing.position.y = 0.12;
  rtLayer.add(syncRing);
  const gpsPinCone = new THREE.Mesh(trackG(new THREE.ConeGeometry(0.16, 0.34, 12)), mats.emeraldMat);
  gpsPinCone.rotation.x = Math.PI;
  gpsPinCone.position.y = 0.34;
  rtLayer.add(gpsPinCone);
  group.add(rtLayer);
  regExplode(rtLayer, 0.96);

  // Layer 3: Angled Dispatch Live Map Console
  const screenLayer = new THREE.Group();
  screenLayer.position.set(0, 1.38, -0.22);
  screenLayer.rotation.x = -0.24;
  const bezel = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.15, 1.24, 0.1)), mats.darkSteelMat);
  screenLayer.add(bezel);
  const face = new THREE.Mesh(trackG(new THREE.PlaneGeometry(1.98, 1.1)), mats.screenMats["gps-rover"]);
  face.position.z = 0.054;
  screenLayer.add(face);
  group.add(screenLayer);
  regExplode(screenLayer, 1.95);

  tagInteractive(group, "gps-rover");

  let pulseTimer = 0;
  const roleElev = createRoleElevator(group);
  return {
    id: "gps-rover",
    title: meta.title,
    subtitle: meta.tagline,
    projectId: meta.projectId,
    group,
    getFocusTarget: out => out.set(meta.x, 1.05, meta.z),
    focusCameraOffset: new THREE.Vector3(1.2, 2.5, 4.9),
    explodeParts,
    setRoleMatch: roleElev.setMatched,
    triggerAction: () => {
      pulseTimer = 1.0;
    },
    update: (elapsed, dt) => {
      roleElev.step(dt);
      if (pulseTimer > 0) pulseTimer = Math.max(0, pulseTimer - dt * 1.1);
      const speed = 1.1 + pulseTimer * 4.2;
      syncRing.rotation.z = elapsed * speed;
      gpsPinCone.position.y = 0.34 + Math.sin(elapsed * 2.8) * 0.04 + pulseTimer * 0.14;
      gpsPinCone.rotation.y = elapsed * 1.6;
    },
    disposeGeometries: () => geos.forEach(g => g.dispose())
  };
}

// ============================================================================
// 02. CARDIOVASCULAR 70K ML BENCHMARK MATRIX (UNIV. OF LIVERPOOL)
// ============================================================================
export function buildMlMatrixStack(mats: StudioMaterialLibrary): StudioAssembly {
  const meta = WORLD_STATIONS[1];
  const geos: THREE.BufferGeometry[] = [];
  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const group = new THREE.Group();
  group.position.set(meta.x, 0, meta.z);
  const explodeParts: ExplodePart[] = [];
  const regExplode = (obj: THREE.Object3D, dy: number) => {
    explodeParts.push({ obj, basePos: obj.position.clone(), explodeVec: new THREE.Vector3(0, dy, 0) });
  };

  group.add(createBayFoundation("ml-core", mats, geos, mats.tealMat));

  // Layer 1: 70,000-Record Feature Matrix Base
  const dataLayer = new THREE.Group();
  dataLayer.position.y = 0.24;
  const dataPlate = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.55, 0.18, 1.85)), mats.darkSteelMat);
  dataLayer.add(dataPlate);
  group.add(dataLayer);
  regExplode(dataLayer, 0.05);

  // Layer 2: 7 Real Supervised Model Performance Bars
  const barsLayer = new THREE.Group();
  barsLayer.position.y = 0.34;
  // Relative ROC-AUC / F1 heights matching the 7 verified models
  const modelSpecs = [
    { h: 1.56, mat: mats.emeraldMat },  // Random Forest Tuned (0.8062 AUC, 73.89% Acc)
    { h: 1.38, mat: mats.cobaltMat },   // AdaBoost
    { h: 1.34, mat: mats.cobaltMat },   // Logistic Regression
    { h: 1.30, mat: mats.titaniumMat }, // Linear SVM
    { h: 1.44, mat: mats.tealMat },     // KNN (0.7197 F1, 0.6885 Recall)
    { h: 1.05, mat: mats.titaniumMat }, // Gaussian NB
    { h: 0.92, mat: mats.amberMat }     // Decision Tree (overfitting diagnostic)
  ];
  const barMeshes: THREE.Mesh[] = [];
  modelSpecs.forEach((m, i) => {
    const colGeo = trackG(new THREE.BoxGeometry(0.24, m.h, 0.36));
    colGeo.translate(0, m.h / 2, 0);
    const bar = new THREE.Mesh(colGeo, m.mat);
    bar.position.set(-1.02 + i * 0.34, 0, 0.22);
    barsLayer.add(bar);
    barMeshes.push(bar);
  });

  // Back display screen inside the ML matrix
  const mlScreenBack = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.35, 1.34, 0.09)), mats.darkSteelMat);
  mlScreenBack.position.set(0, 1.25, -0.58);
  barsLayer.add(mlScreenBack);
  const mlScreenFace = new THREE.Mesh(trackG(new THREE.PlaneGeometry(2.2, 1.22)), mats.screenMats["ml-core"]);
  mlScreenFace.position.set(0, 1.25, -0.53);
  barsLayer.add(mlScreenFace);

  group.add(barsLayer);
  regExplode(barsLayer, 0.96);

  // Layer 3: Translucent 5-Fold Cross-Validation Sweep Plane
  const cvPlaneGroup = new THREE.Group();
  cvPlaneGroup.position.set(0, 1.2, 0.22);
  const cvGlass = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.55, 0.04, 0.64)), mats.glassMat);
  cvPlaneGroup.add(cvGlass);
  const cvFrame = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.6, 0.05, 0.05)), mats.emeraldMat);
  cvFrame.position.z = 0.33;
  cvPlaneGroup.add(cvFrame);
  group.add(cvPlaneGroup);
  regExplode(cvPlaneGroup, 1.95);

  tagInteractive(group, "ml-core");

  let cvSweepTimer = 0;
  const roleElev = createRoleElevator(group);
  return {
    id: "ml-core",
    title: meta.title,
    subtitle: meta.tagline,
    projectId: meta.projectId,
    group,
    getFocusTarget: out => out.set(meta.x, 1.2, meta.z),
    focusCameraOffset: new THREE.Vector3(-1.2, 3.35, 4.35),
    explodeParts,
    setRoleMatch: roleElev.setMatched,
    triggerAction: () => {
      cvSweepTimer = 1.0;
    },
    update: (elapsed, dt) => {
      roleElev.step(dt);
      if (cvSweepTimer > 0) cvSweepTimer = Math.max(0, cvSweepTimer - dt * 0.85);
      const wave = cvSweepTimer > 0 ? Math.sin(cvSweepTimer * Math.PI * 3) * 0.45 : Math.sin(elapsed * 1.4) * 0.16;
      cvPlaneGroup.position.y = 1.18 + wave;
      barMeshes.forEach((bm, idx) => {
        const s = 1 + Math.sin(elapsed * 2.2 - idx * 0.55) * 0.025 + cvSweepTimer * 0.08;
        bm.scale.y = s;
      });
    },
    disposeGeometries: () => geos.forEach(g => g.dispose())
  };
}

// ============================================================================
// 03. PRODUCT IMAGE VISION QA PIPELINE (PYTHON · OPENCV)
// ============================================================================
export function buildVisionQaStack(mats: StudioMaterialLibrary): StudioAssembly {
  const meta = WORLD_STATIONS[2];
  const geos: THREE.BufferGeometry[] = [];
  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const group = new THREE.Group();
  group.position.set(meta.x, 0, meta.z);
  const explodeParts: ExplodePart[] = [];
  const regExplode = (obj: THREE.Object3D, dy: number) => {
    explodeParts.push({ obj, basePos: obj.position.clone(), explodeVec: new THREE.Vector3(0, dy, 0) });
  };

  group.add(createBayFoundation("vision-qa", mats, geos, mats.amberMat));

  // Layer 1: Resumable JSONL Rail Deck
  const railLayer = new THREE.Group();
  railLayer.position.y = 0.25;
  const railBed = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.55, 0.18, 1.1)), mats.darkSteelMat);
  railLayer.add(railBed);
  const guideL = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.5, 0.06, 0.06)), mats.titaniumMat);
  guideL.position.set(0, 0.11, -0.42);
  const guideR = guideL.clone();
  guideR.position.z = 0.42;
  railLayer.add(guideL, guideR);
  group.add(railLayer);
  regExplode(railLayer, 0.05);

  // Layer 2: Optical Blur & Sharpness Gate Arch + Animated SKU Image Slabs
  const gateLayer = new THREE.Group();
  gateLayer.position.y = 0.42;
  const colGeo = trackG(new THREE.BoxGeometry(0.16, 1.05, 0.16));
  const pillarL = new THREE.Mesh(colGeo, mats.amberMat);
  pillarL.position.set(0, 0.52, -0.5);
  const pillarR = new THREE.Mesh(colGeo, mats.amberMat);
  pillarR.position.set(0, 0.52, 0.5);
  const lintel = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.28, 0.16, 1.24)), mats.darkSteelMat);
  lintel.position.set(0, 1.08, 0);
  const scanBeam = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.05, 0.88, 0.88)), mats.glassMat);
  scanBeam.position.set(0, 0.52, 0);
  gateLayer.add(pillarL, pillarR, lintel, scanBeam);

  // 3 Animated SKU inspection cards passing through the OpenCV gate
  const cardGeo = trackG(new THREE.BoxGeometry(0.42, 0.06, 0.56));
  const skuCards = [0, 1, 2].map(idx => {
    const c = new THREE.Mesh(cardGeo, idx === 1 ? mats.amberMat : mats.emeraldMat);
    c.position.set(-0.9 + idx * 0.9, 0.08, 0);
    gateLayer.add(c);
    return { mesh: c, phase: idx / 3 };
  });

  group.add(gateLayer);
  regExplode(gateLayer, 0.96);

  // Layer 3: Top OpenCV QA Metrics Screen
  const topScreen = new THREE.Group();
  topScreen.position.set(0, 1.72, -0.35);
  topScreen.rotation.x = -0.18;
  const bez = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.1, 1.15, 0.09)), mats.darkSteelMat);
  const scr = new THREE.Mesh(trackG(new THREE.PlaneGeometry(1.94, 1.02)), mats.screenMats["vision-qa"]);
  scr.position.z = 0.05;
  topScreen.add(bez, scr);
  group.add(topScreen);
  regExplode(topScreen, 1.95);

  tagInteractive(group, "vision-qa");

  let batchBurst = 0;
  const roleElev = createRoleElevator(group);
  return {
    id: "vision-qa",
    title: meta.title,
    subtitle: meta.tagline,
    projectId: meta.projectId,
    group,
    getFocusTarget: out => out.set(meta.x, 1.1, meta.z),
    focusCameraOffset: new THREE.Vector3(0.4, 2.4, 4.9),
    explodeParts,
    setRoleMatch: roleElev.setMatched,
    triggerAction: () => {
      batchBurst = 1.0;
    },
    update: (_elapsed, dt) => {
      roleElev.step(dt);
      if (batchBurst > 0) batchBurst = Math.max(0, batchBurst - dt * 1.1);
      const spd = 0.28 + batchBurst * 0.75;
      skuCards.forEach((item, idx) => {
        item.phase = (item.phase + dt * spd) % 1;
        const x = -1.05 + item.phase * 2.1;
        // Deterministic manual-review split on the 2nd card after passing x = 0 gate
        const splitZ = idx === 1 && item.phase > 0.52 ? (item.phase - 0.52) * 0.7 : 0;
        item.mesh.position.set(x, 0.08, splitZ);
      });
    },
    disposeGeometries: () => geos.forEach(g => g.dispose())
  };
}

// ============================================================================
// 04. PAY & SLAY AI — PAY-PER-USE UNIT-COST ROUTER
// ============================================================================
export function buildPaySlayStack(mats: StudioMaterialLibrary): StudioAssembly {
  const meta = WORLD_STATIONS[3];
  const geos: THREE.BufferGeometry[] = [];
  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const group = new THREE.Group();
  group.position.set(meta.x, 0, meta.z);
  const explodeParts: ExplodePart[] = [];
  const regExplode = (obj: THREE.Object3D, dy: number) => {
    explodeParts.push({ obj, basePos: obj.position.clone(), explodeVec: new THREE.Vector3(0, dy, 0) });
  };

  group.add(createBayFoundation("pay-slay", mats, geos, mats.coralMat));

  // Layer 1: GPU Cost Ledger Plinth
  const costLayer = new THREE.Group();
  costLayer.position.y = 0.24;
  costLayer.add(new THREE.Mesh(trackG(new THREE.BoxGeometry(2.1, 0.18, 1.6)), mats.darkSteelMat));
  group.add(costLayer);
  regExplode(costLayer, 0.05);

  // Layer 2: Margin Pricing & Metered Credit Torus Assembly
  const marginLayer = new THREE.Group();
  marginLayer.position.y = 0.65;
  const copperCore = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.46, 0.54, 0.42, 24)), mats.copperMat);
  marginLayer.add(copperCore);
  const routerRing = new THREE.Mesh(trackG(new THREE.TorusGeometry(0.76, 0.06, 12, 32)), mats.coralMat);
  routerRing.rotation.x = Math.PI / 2;
  routerRing.position.y = 0.08;
  marginLayer.add(routerRing);
  group.add(marginLayer);
  regExplode(marginLayer, 0.96);

  // Layer 3: AI Media Unit-Economics Screen
  const topLayer = new THREE.Group();
  topLayer.position.set(0, 1.48, -0.22);
  topLayer.rotation.x = -0.22;
  const bez = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.15, 1.24, 0.1)), mats.darkSteelMat);
  const scr = new THREE.Mesh(trackG(new THREE.PlaneGeometry(1.98, 1.1)), mats.screenMats["pay-slay"]);
  scr.position.z = 0.055;
  topLayer.add(bez, scr);
  group.add(topLayer);
  regExplode(topLayer, 1.95);

  tagInteractive(group, "pay-slay");

  let burst = 0;
  const roleElev = createRoleElevator(group);
  return {
    id: "pay-slay",
    title: meta.title,
    subtitle: meta.tagline,
    projectId: meta.projectId,
    group,
    getFocusTarget: out => out.set(meta.x, 1.1, meta.z),
    focusCameraOffset: new THREE.Vector3(-0.9, 3.15, 4.35),
    explodeParts,
    setRoleMatch: roleElev.setMatched,
    triggerAction: () => {
      burst = 1.0;
    },
    update: (elapsed, dt) => {
      roleElev.step(dt);
      if (burst > 0) burst = Math.max(0, burst - dt * 1.2);
      routerRing.rotation.z = elapsed * (0.9 + burst * 4.0);
      routerRing.rotation.y = Math.sin(elapsed * 1.4) * 0.12;
      copperCore.rotation.y = -elapsed * 0.6;
    },
    disposeGeometries: () => geos.forEach(g => g.dispose())
  };
}

// ============================================================================
// 05. AL-RAHMA MOSQUE — IOS TESTFLIGHT & GIFT AID STACK
// ============================================================================
export function buildAlRahmaStack(mats: StudioMaterialLibrary): StudioAssembly {
  const meta = WORLD_STATIONS[4];
  const geos: THREE.BufferGeometry[] = [];
  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const group = new THREE.Group();
  group.position.set(meta.x, 0, meta.z);
  const explodeParts: ExplodePart[] = [];
  const regExplode = (obj: THREE.Object3D, dy: number) => {
    explodeParts.push({ obj, basePos: obj.position.clone(), explodeVec: new THREE.Vector3(0, dy, 0) });
  };

  group.add(createBayFoundation("al-rahma", mats, geos, mats.emeraldMat));

  // Layer 1: Gift Aid & Admin Controls Base
  const backendLayer = new THREE.Group();
  backendLayer.position.y = 0.25;
  const giftAidPad = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.15, 0.18, 1.65)), mats.darkSteelMat);
  backendLayer.add(giftAidPad);
  const stripeCard = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.75, 0.22, 0.5)), mats.cobaltMat);
  stripeCard.position.set(0.62, 0.16, 0.25);
  backendLayer.add(stripeCard);
  group.add(backendLayer);
  regExplode(backendLayer, 0.05);

  // Layer 2: Xcode / TestFlight Notification Engine Core
  const engineLayer = new THREE.Group();
  engineLayer.position.set(-0.35, 0.64, 0.15);
  const engineSlab = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.05, 0.28, 0.85)), mats.titaniumMat);
  engineLayer.add(engineSlab);
  const pingOrb = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.16, 16, 12)), mats.emeraldMat);
  pingOrb.position.set(0, 0.26, 0);
  engineLayer.add(pingOrb);
  group.add(engineLayer);
  regExplode(engineLayer, 0.96);

  // Layer 3: Upright iOS Device Assembly with Retina Prayer Screen
  const iosLayer = new THREE.Group();
  iosLayer.position.set(-0.35, 1.48, -0.2);
  iosLayer.rotation.x = -0.14;
  const phoneChassis = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.02, 1.72, 0.1)), mats.darkSteelMat);
  const phoneTrim = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.06, 1.76, 0.06)), mats.titaniumMat);
  const phoneScreen = new THREE.Mesh(trackG(new THREE.PlaneGeometry(0.92, 1.58)), mats.screenMats["al-rahma"]);
  phoneScreen.position.z = 0.056;
  iosLayer.add(phoneTrim, phoneChassis, phoneScreen);
  group.add(iosLayer);
  regExplode(iosLayer, 1.95);

  tagInteractive(group, "al-rahma");

  let pingPulse = 0;
  const roleElev = createRoleElevator(group);
  return {
    id: "al-rahma",
    title: meta.title,
    subtitle: meta.tagline,
    projectId: meta.projectId,
    group,
    getFocusTarget: out => out.set(meta.x, 1.15, meta.z),
    focusCameraOffset: new THREE.Vector3(-1.2, 2.4, 4.9),
    explodeParts,
    setRoleMatch: roleElev.setMatched,
    triggerAction: () => {
      pingPulse = 1.0;
    },
    update: (elapsed, dt) => {
      roleElev.step(dt);
      if (pingPulse > 0) pingPulse = Math.max(0, pingPulse - dt * 1.1);
      const s = 1 + Math.sin(elapsed * 3.0) * 0.08 + pingPulse * 0.35;
      pingOrb.scale.set(s, s, s);
      pingOrb.position.y = 0.28 + Math.sin(elapsed * 2.2) * 0.04;
    },
    disposeGeometries: () => geos.forEach(g => g.dispose())
  };
}

// ============================================================================
// 06. C / OPENMP 8-THREAD PARALLEL COMPUTE GRID (UNIV. OF LIVERPOOL)
// ============================================================================
export function buildOpenMpStack(mats: StudioMaterialLibrary): StudioAssembly {
  const meta = WORLD_STATIONS[5];
  const geos: THREE.BufferGeometry[] = [];
  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const group = new THREE.Group();
  group.position.set(meta.x, 0, meta.z);
  const explodeParts: ExplodePart[] = [];
  const regExplode = (obj: THREE.Object3D, dy: number) => {
    explodeParts.push({ obj, basePos: obj.position.clone(), explodeVec: new THREE.Vector3(0, dy, 0) });
  };

  group.add(createBayFoundation("openmp-sim", mats, geos, mats.cobaltMat));

  // Layer 1: Shared-Memory Grid Bus
  const busLayer = new THREE.Group();
  busLayer.position.y = 0.24;
  busLayer.add(new THREE.Mesh(trackG(new THREE.BoxGeometry(2.35, 0.16, 1.7)), mats.darkSteelMat));
  group.add(busLayer);
  regExplode(busLayer, 0.05);

  // Layer 2: 8 Independent OpenMP Compute Blades (2 rows x 4 cores)
  const coresLayer = new THREE.Group();
  coresLayer.position.y = 0.34;
  const bladeGeo = trackG(new THREE.BoxGeometry(0.32, 0.72, 0.44));
  const ledGeo = trackG(new THREE.BoxGeometry(0.28, 0.08, 0.46));
  const coreNodes: Array<{ blade: THREE.Mesh; led: THREE.Mesh; idx: number }> = [];

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const idx = row * 4 + col;
      const bx = -0.78 + col * 0.52;
      const bz = -0.32 + row * 0.64;
      const blade = new THREE.Mesh(bladeGeo, mats.titaniumMat);
      blade.position.set(bx, 0.36, bz);
      const led = new THREE.Mesh(ledGeo, idx % 2 === 0 ? mats.cobaltMat : mats.emeraldMat);
      led.position.set(bx, 0.68, bz);
      coresLayer.add(blade, led);
      coreNodes.push({ blade, led, idx });
    }
  }
  group.add(coresLayer);
  regExplode(coresLayer, 0.96);

  // Layer 3: Synchronization Clock Bridge + Benchmark Display
  const bridgeLayer = new THREE.Group();
  bridgeLayer.position.set(0, 1.56, -0.35);
  bridgeLayer.rotation.x = -0.2;
  const bez = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.15, 1.18, 0.09)), mats.darkSteelMat);
  const scr = new THREE.Mesh(trackG(new THREE.PlaneGeometry(1.98, 1.04)), mats.screenMats["openmp-sim"]);
  scr.position.z = 0.05;
  bridgeLayer.add(bez, scr);
  group.add(bridgeLayer);
  regExplode(bridgeLayer, 1.95);

  tagInteractive(group, "openmp-sim");

  let threadWave = 0;
  const roleElev = createRoleElevator(group);
  return {
    id: "openmp-sim",
    title: meta.title,
    subtitle: meta.tagline,
    projectId: meta.projectId,
    group,
    getFocusTarget: out => out.set(meta.x, 1.1, meta.z),
    focusCameraOffset: new THREE.Vector3(0.9, 3.15, 4.35),
    explodeParts,
    setRoleMatch: roleElev.setMatched,
    triggerAction: () => {
      threadWave = 1.0;
    },
    update: (elapsed, dt) => {
      roleElev.step(dt);
      if (threadWave > 0) threadWave = Math.max(0, threadWave - dt * 0.85);
      const freq = 3.2 + threadWave * 8.0;
      coreNodes.forEach(({ blade, led, idx }) => {
        const lift = Math.max(0, Math.sin(elapsed * freq - idx * 0.6)) * (0.08 + threadWave * 0.22);
        blade.position.y = 0.36 + lift;
        led.position.y = 0.68 + lift;
      });
    },
    disposeGeometries: () => geos.forEach(g => g.dispose())
  };
}
