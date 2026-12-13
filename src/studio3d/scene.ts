import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createArchitecturalTextures } from "./textures";
import { createStudioMaterials } from "./materials";
import {
  ArtifactId,
  RoleLensFilter,
  StudioAssembly,
  WORLD_STATIONS,
  WorldStationMeta,
  buildAlRahmaStack,
  buildMlMatrixStack,
  buildOpenMpStack,
  buildPaySlayStack,
  buildSamsKitchenStack,
  buildTopologyDeck,
  buildVisionQaStack
} from "./models";
import { StudioAudioEngine } from "./audio";

export type MoodId = "studio" | "daylight" | "night";
export type { RoleLensFilter };

export interface ArtifactTelemetry {
  id: ArtifactId;
  title: string;
  subtitle: string;
  projectId: string | null;
  station: WorldStationMeta | null;
}

export interface LiveStudioStats {
  focusId: ArtifactId;
  activeRole: RoleLensFilter;
  busFlow: boolean;
  tourMode: boolean;
  explodePct: number;
  activeStation: WorldStationMeta | null;
}

export interface Studio3DOptions {
  initialFocus?: ArtifactId;
  initialMood?: MoodId;
  initialRole?: RoleLensFilter;
  reducedMotion?: boolean;
  embeddedHero?: boolean;
  onArtifactSelect?: (info: ArtifactTelemetry) => void;
  onTelemetryUpdate?: (stats: LiveStudioStats) => void;
}

export interface Studio3DController {
  setFocus: (id: ArtifactId, silent?: boolean) => void;
  setRoleFilter: (role: RoleLensFilter, silent?: boolean) => void;
  setExplode: (ratio: number) => void;
  setMood: (mood: MoodId, silent?: boolean) => void;
  setAutoOrbit: (enabled: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setBusFlow: (enabled: boolean) => void;
  setTourMode: (enabled: boolean) => void;
  triggerAction: () => void;
  resetCamera: () => void;
  getTelemetry: () => ArtifactTelemetry;
  destroy: () => void;
}

// Pre-allocated scratch helpers (zero GC inside requestAnimationFrame)
const _v3CamTarget = new THREE.Vector3();
const _v3CamPos = new THREE.Vector3();
const _v3Diff = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _colTargetA = new THREE.Color();
const _colTargetB = new THREE.Color();
const _colTargetC = new THREE.Color();
const _colTargetD = new THREE.Color();

const OVERVIEW_META: ArtifactTelemetry = {
  id: "overview",
  title: "6-System Engineering Architecture",
  subtitle: "Click any module to inspect stack layers, verified metrics & live case study links",
  projectId: null,
  station: null
};

const OVERVIEW_TARGET_FULL = new THREE.Vector3(-1.25, -0.75, 1.55);
const OVERVIEW_POS_FULL = new THREE.Vector3(-0.35, 12.8, 20.4);
const OVERVIEW_TARGET_EMBED = new THREE.Vector3(0, 0.35, 0.45);
const OVERVIEW_POS_EMBED = new THREE.Vector3(0.0, 9.0, 13.4);
const TOUR_ORDER: ArtifactId[] = ["gps-rover", "ml-core", "vision-qa", "pay-slay", "al-rahma", "openmp-sim", "overview"];

interface MoodPalette {
  bgHex: number;
  plinthHex: number;
  deckTintHex: number;
  capHex: number;
  keyColor: number;
  keyIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  exposure: number;
  wireColor: number;
  wireOpacity: number;
}

const MOODS: Record<MoodId, MoodPalette> = {
  studio: {
    bgHex: 0xede5d5,
    plinthHex: 0xd8ceb8,
    deckTintHex: 0xffffff,
    capHex: 0xfaf6ec,
    keyColor: 0xfff8eb,
    keyIntensity: 2.15,
    hemiSky: 0xf8fafc,
    hemiGround: 0x9c8f78,
    hemiIntensity: 1.05,
    rimColor: 0x93c5fd,
    rimIntensity: 0.65,
    exposure: 1.04,
    wireColor: 0x0a0a0a,
    wireOpacity: 0.22
  },
  daylight: {
    bgHex: 0xf6f4ef,
    plinthHex: 0xe6e3dc,
    deckTintHex: 0xffffff,
    capHex: 0xffffff,
    keyColor: 0xffffff,
    keyIntensity: 2.35,
    hemiSky: 0xe0f2fe,
    hemiGround: 0xa8a29e,
    hemiIntensity: 1.15,
    rimColor: 0xbae6fd,
    rimIntensity: 0.55,
    exposure: 1.06,
    wireColor: 0x0a0a0a,
    wireOpacity: 0.26
  },
  night: {
    bgHex: 0x0d1320,
    plinthHex: 0x0f172a,
    deckTintHex: 0x1b2942,
    capHex: 0x1e293b,
    keyColor: 0xe0f2fe,
    keyIntensity: 1.75,
    hemiSky: 0x3b82f6,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.92,
    rimColor: 0x10b981,
    rimIntensity: 1.05,
    exposure: 1.12,
    wireColor: 0x38bdf8,
    wireOpacity: 0.45
  }
};

function detectSoftwareWebGLContext(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  try {
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function mountStudio3D(hostEl: HTMLElement, options?: Studio3DOptions): Studio3DController {
  const opts = options || {};
  const reducedMotion = Boolean(opts.reducedMotion);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
  });
  const isSoftwareGl = detectSoftwareWebGLContext(renderer.getContext());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = MOODS.studio.exposure;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const rect = hostEl.getBoundingClientRect();
  const initW = Math.max(320, Math.round(rect.width || hostEl.clientWidth || 960));
  const initH = Math.max(260, Math.round(rect.height || hostEl.clientHeight || 500));
  renderer.setSize(initW, initH);

  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.outline = "none";
  renderer.domElement.setAttribute(
    "aria-label",
    "Interactive 3D Portfolio Systems Architecture showcasing 6 shipped engineering systems"
  );
  hostEl.replaceChildren(renderer.domElement);

  const onContextLost = (e: Event) => {
    e.preventDefault();
  };
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);

  const scene = new THREE.Scene();
  const initialMoodId: MoodId = opts.initialMood && MOODS[opts.initialMood] ? opts.initialMood : "studio";
  const m0 = MOODS[initialMoodId];
  const bgColor = new THREE.Color(m0.bgHex);
  scene.background = bgColor;
  renderer.toneMappingExposure = m0.exposure;

  // Mandatory Studio PBR environment reflection across all devices
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

  const overviewTarget = opts.embeddedHero ? OVERVIEW_TARGET_EMBED : OVERVIEW_TARGET_FULL;
  const overviewCamPos = opts.embeddedHero ? OVERVIEW_POS_EMBED : OVERVIEW_POS_FULL;

  const BASE_FOV = 40;
  const camera = new THREE.PerspectiveCamera(BASE_FOV, initW / initH, 0.1, 140);
  camera.position.copy(overviewCamPos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.enableZoom = !opts.embeddedHero;
  controls.maxPolarAngle = Math.PI * 0.46;
  controls.minPolarAngle = 0.22;
  controls.minDistance = 4.2;
  controls.maxDistance = 26;
  controls.target.copy(overviewTarget);
  controls.autoRotate = !reducedMotion && !isSoftwareGl;
  controls.autoRotateSpeed = 0.35;
  controls.update();

  // Balanced 3-point studio light rig (<= 1 shadow caster)
  const hemiLight = new THREE.HemisphereLight(m0.hemiSky, m0.hemiGround, m0.hemiIntensity);
  hemiLight.position.set(0, 22, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(m0.keyColor, m0.keyIntensity);
  keyLight.position.set(9, 15, 11);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 42;
  const shadowHalf = 11.5;
  keyLight.shadow.camera.left = -shadowHalf;
  keyLight.shadow.camera.right = shadowHalf;
  keyLight.shadow.camera.top = shadowHalf;
  keyLight.shadow.camera.bottom = -shadowHalf;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(m0.rimColor, m0.rimIntensity);
  rimLight.position.set(-9, 8, -10);
  scene.add(rimLight);

  // Build crisp 5-program Architectural Systems Topology
  const texPack = createArchitecturalTextures(renderer.capabilities.getMaxAnisotropy());
  const mats = createStudioMaterials(texPack);
  mats.wireEdgeMat.color.setHex(m0.wireColor);
  mats.wireEdgeMat.opacity = m0.wireOpacity;
  mats.deckPlinthMat.color.setHex(m0.plinthHex);
  mats.deckGridMat.color.setHex(m0.deckTintHex);
  mats.moduleCapMat.color.setHex(m0.capHex);

  const deck = buildTopologyDeck(mats);
  scene.add(deck.group);

  const samsKitchen = buildSamsKitchenStack(mats);
  const mlCore = buildMlMatrixStack(mats);
  const visionQa = buildVisionQaStack(mats);
  const paySlay = buildPaySlayStack(mats);
  const alRahma = buildAlRahmaStack(mats);
  const openMp = buildOpenMpStack(mats);

  scene.add(samsKitchen.group, mlCore.group, visionQa.group, paySlay.group, alRahma.group, openMp.group);

  const assemblies: Record<Exclude<ArtifactId, "overview">, StudioAssembly> = {
    "gps-rover": samsKitchen,
    "ml-core": mlCore,
    "vision-qa": visionQa,
    "pay-slay": paySlay,
    "al-rahma": alRahma,
    "openmp-sim": openMp
  };
  const allAssemblyList: StudioAssembly[] = [samsKitchen, mlCore, visionQa, paySlay, alRahma, openMp];
  const interactiveGroups: THREE.Group[] = allAssemblyList.map(a => a.group);

  const audio = new StudioAudioEngine();

  let currentFocus: ArtifactId = "overview";
  let currentRole: RoleLensFilter =
    opts.initialRole && ["all", "swe", "aiml", "product"].includes(opts.initialRole) ? opts.initialRole : "all";
  let cameraFlightActive = false;
  const desiredTarget = overviewTarget.clone();
  const desiredCameraPos = overviewCamPos.clone();
  let targetExplode = 0;
  let currentExplode = 0;
  let autoOrbitUser = !reducedMotion;
  let currentMood: MoodId = initialMoodId;
  let targetMood: MoodPalette = m0;
  let moodTransitioning = false;
  let busFlowOn = true;
  let tourModeOn = false;
  let tourTimer = 0;
  let tourIdx = 0;
  let lastHudSync = 0;

  const raycaster = new THREE.Raycaster();
  const stopFlight = () => {
    cameraFlightActive = false;
  };
  controls.addEventListener("start", () => {
    stopFlight();
    tourModeOn = false;
  });

  const applyCameraGoal = (id: ArtifactId, immediate = false) => {
    currentFocus = id;
    deck.setActiveStation(id);
    if (id === "overview") {
      desiredTarget.copy(overviewTarget);
      desiredCameraPos.copy(overviewCamPos);
    } else {
      const asm = assemblies[id];
      asm.getFocusTarget(desiredTarget);
      desiredCameraPos.copy(desiredTarget).addScaledVector(asm.focusCameraOffset, opts.embeddedHero ? 1.28 : 1.0);
    }
    if (immediate || reducedMotion || isSoftwareGl) {
      controls.target.copy(desiredTarget);
      camera.position.copy(desiredCameraPos);
      controls.update();
      cameraFlightActive = false;
    } else {
      cameraFlightActive = true;
    }
  };

  const applyRoleFilter = (role: RoleLensFilter, immediate = false) => {
    currentRole = role;
    deck.setActiveRole(role);
    const snap = immediate || reducedMotion || isSoftwareGl;
    WORLD_STATIONS.forEach(st => {
      const matched = role === "all" || st.roleTags.includes(role);
      assemblies[st.id].setRoleMatch(matched, snap);
    });
  };

  const getTelemetry = (): ArtifactTelemetry => {
    if (currentFocus === "overview") return OVERVIEW_META;
    const asm = assemblies[currentFocus];
    const station = WORLD_STATIONS.find(s => s.id === currentFocus) || null;
    return {
      id: asm.id,
      title: asm.title,
      subtitle: asm.subtitle,
      projectId: asm.projectId,
      station
    };
  };

  const emitTelemetry = () => {
    if (typeof opts.onArtifactSelect === "function") {
      opts.onArtifactSelect(getTelemetry());
    }
  };

  const emitLiveStats = () => {
    if (typeof opts.onTelemetryUpdate === "function") {
      opts.onTelemetryUpdate({
        focusId: currentFocus,
        activeRole: currentRole,
        busFlow: busFlowOn,
        tourMode: tourModeOn,
        explodePct: Math.round(targetExplode * 100),
        activeStation: currentFocus === "overview" ? null : WORLD_STATIONS.find(s => s.id === currentFocus) || null
      });
    }
  };

  if (currentRole !== "all") {
    applyRoleFilter(currentRole, true);
  }
  if (opts.initialFocus && opts.initialFocus !== "overview" && assemblies[opts.initialFocus]) {
    applyCameraGoal(opts.initialFocus, true);
  }
  emitTelemetry();
  emitLiveStats();

  // Pointer picking restricted to Layer 1 interactive engineering stacks
  let downX = 0;
  let downY = 0;
  let lastHoverCheck = 0;

  const pickArtifactAt = (clientX: number, clientY: number): Exclude<ArtifactId, "overview"> | null => {
    const r = renderer.domElement.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    _rayMouse.x = ((clientX - r.left) / r.width) * 2 - 1;
    _rayMouse.y = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.layers.set(1);
    raycaster.setFromCamera(_rayMouse, camera);
    const hits = raycaster.intersectObjects(interactiveGroups, true);
    if (!hits.length) return null;
    const aid = hits[0].object.userData.artifactId as Exclude<ArtifactId, "overview"> | undefined;
    return aid && assemblies[aid] ? aid : null;
  };

  const onPointerDown = (e: PointerEvent) => {
    downX = e.clientX;
    downY = e.clientY;
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 55) return;
    lastHoverCheck = now;
    const aid = pickArtifactAt(e.clientX, e.clientY);
    renderer.domElement.style.cursor = aid ? "pointer" : "grab";
  };

  const onPointerUp = (e: PointerEvent) => {
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moved > 6) return;
    const aid = pickArtifactAt(e.clientX, e.clientY);
    if (aid) {
      tourModeOn = false;
      if (currentRole !== "all") {
        const st = WORLD_STATIONS.find(s => s.id === aid);
        if (st && !st.roleTags.includes(currentRole)) {
          applyRoleFilter("all");
        }
      }
      applyCameraGoal(aid, false);
      assemblies[aid].triggerAction();
      deck.pulseBus();
      audio.playDetent(640);
      emitTelemetry();
      emitLiveStats();
      if (isSoftwareGl && !disposed) renderer.render(scene, camera);
    }
  };

  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerup", onPointerUp);

  const onResize = () => {
    if (!hostEl.isConnected) return;
    const r = hostEl.getBoundingClientRect();
    const w = Math.max(240, Math.round(r.width));
    const h = Math.max(200, Math.round(r.height));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const ro = new ResizeObserver(onResize);
  ro.observe(hostEl);

  const timer = new THREE.Timer();
  timer.connect(document);
  let frameId = 0;
  let disposed = false;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = typeof gl.fenceSync === "function" ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (sync && st === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function applyExplodeOffsets(ratio: number) {
    allAssemblyList.forEach(asm => {
      asm.explodeParts.forEach(part => {
        part.obj.position.copy(part.basePos).addScaledVector(part.explodeVec, ratio);
      });
    });
  }

  function tick(timestamp?: number) {
    if (disposed) return;

    timer.update(timestamp);
    const dt = Math.min(0.05, timer.getDelta());
    const elapsed = timer.getElapsed();
    const motionDt = reducedMotion ? 0 : dt;

    if (tourModeOn && !reducedMotion) {
      tourTimer += dt;
      if (tourTimer >= 4.5) {
        tourTimer = 0;
        tourIdx = (tourIdx + 1) % TOUR_ORDER.length;
        const targetId = TOUR_ORDER[tourIdx];
        applyCameraGoal(targetId, false);
        if (targetId !== "overview") {
          assemblies[targetId].triggerAction();
          deck.pulseBus();
        }
        emitTelemetry();
        emitLiveStats();
      }
    }

    deck.update(elapsed, motionDt);
    samsKitchen.update(elapsed, motionDt);
    mlCore.update(elapsed, motionDt);
    visionQa.update(elapsed, motionDt);
    paySlay.update(elapsed, motionDt);
    alRahma.update(elapsed, motionDt);
    openMp.update(elapsed, motionDt);

    if (moodTransitioning && dt > 0) {
      const kMood = 14.0;
      const aMood = 1 - Math.exp(-kMood * dt);
      _colTargetA.setHex(targetMood.bgHex);
      bgColor.lerp(_colTargetA, aMood);

      _colTargetB.setHex(targetMood.keyColor);
      keyLight.color.lerp(_colTargetB, aMood);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, targetMood.keyIntensity, kMood, dt);

      _colTargetC.setHex(targetMood.hemiSky);
      hemiLight.color.lerp(_colTargetC, aMood);
      _colTargetD.setHex(targetMood.hemiGround);
      hemiLight.groundColor.lerp(_colTargetD, aMood);
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, targetMood.hemiIntensity, kMood, dt);

      _colTargetA.setHex(targetMood.rimColor);
      rimLight.color.lerp(_colTargetA, aMood);
      rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, targetMood.rimIntensity, kMood, dt);

      renderer.toneMappingExposure = THREE.MathUtils.damp(renderer.toneMappingExposure, targetMood.exposure, kMood, dt);
      _colTargetA.setHex(targetMood.bgHex);
      const bgDist = Math.abs(bgColor.r - _colTargetA.r) + Math.abs(bgColor.g - _colTargetA.g) + Math.abs(bgColor.b - _colTargetA.b);
      if (bgDist < 0.004 && Math.abs(keyLight.intensity - targetMood.keyIntensity) < 0.01) {
        bgColor.copy(_colTargetA);
        moodTransitioning = false;
      }
    }

    if (Math.abs(targetExplode - currentExplode) > 0.0005) {
      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 7.5, Math.max(dt, 0.016));
      applyExplodeOffsets(currentExplode);
    }

    if (cameraFlightActive) {
      const alpha = 1 - Math.exp(-5.8 * Math.max(dt, 0.016));
      _v3CamTarget.copy(controls.target).lerp(desiredTarget, alpha);
      _v3CamPos.copy(camera.position).lerp(desiredCameraPos, alpha);
      controls.target.copy(_v3CamTarget);
      camera.position.copy(_v3CamPos);
      _v3Diff.copy(camera.position).sub(desiredCameraPos);
      if (_v3Diff.lengthSq() < 0.0025 && controls.target.distanceToSquared(desiredTarget) < 0.001) {
        controls.target.copy(desiredTarget);
        camera.position.copy(desiredCameraPos);
        cameraFlightActive = false;
      }
    }

    controls.autoRotate = !cameraFlightActive && autoOrbitUser && !reducedMotion && !isSoftwareGl;
    controls.update();

    if (elapsed - lastHudSync > 0.25) {
      lastHudSync = elapsed;
      emitLiveStats();
    }

    renderer.render(scene, camera);

    if (isSoftwareGl) afterDraw(tick);
    else frameId = window.requestAnimationFrame(tick);
  }

  // Paint initial frame synchronously so host never shows a blank flash
  renderer.render(scene, camera);
  if (isSoftwareGl) afterDraw(tick);
  else frameId = window.requestAnimationFrame(tick);

  const repaintIfSoftware = () => {
    if (isSoftwareGl && !disposed) renderer.render(scene, camera);
  };

  return {
    setFocus: (id: ArtifactId, silent = false) => {
      tourModeOn = false;
      if (id !== "overview" && currentRole !== "all") {
        const st = WORLD_STATIONS.find(s => s.id === id);
        if (st && !st.roleTags.includes(currentRole)) {
          applyRoleFilter("all");
        }
      }
      applyCameraGoal(id, false);
      if (id !== "overview") {
        assemblies[id].triggerAction();
        deck.pulseBus();
      }
      if (!silent) audio.playDetent(id === "overview" ? 440 : 620);
      emitTelemetry();
      emitLiveStats();
      repaintIfSoftware();
    },
    setRoleFilter: (role: RoleLensFilter, silent = false) => {
      tourModeOn = false;
      applyRoleFilter(role);
      if (currentFocus !== "overview" && role !== "all") {
        const st = WORLD_STATIONS.find(s => s.id === currentFocus);
        if (st && !st.roleTags.includes(role)) {
          applyCameraGoal("overview", false);
          emitTelemetry();
        }
      }
      deck.pulseBus();
      if (!silent) audio.playChord(role === "all" ? [329.63, 440] : [392.0, 523.25], 0.04);
      emitLiveStats();
      repaintIfSoftware();
    },
    setExplode: (ratio: number) => {
      targetExplode = Math.max(0, Math.min(1, ratio));
      if (reducedMotion || isSoftwareGl) {
        currentExplode = targetExplode;
        applyExplodeOffsets(currentExplode);
      }
      emitLiveStats();
      repaintIfSoftware();
    },
    setMood: (mood: MoodId, silent = false) => {
      const m = MOODS[mood];
      if (!m || mood === currentMood) return;
      currentMood = mood;
      targetMood = m;
      mats.wireEdgeMat.color.setHex(m.wireColor);
      mats.wireEdgeMat.opacity = m.wireOpacity;
      mats.deckPlinthMat.color.setHex(m.plinthHex);
      mats.deckGridMat.color.setHex(m.deckTintHex);
      mats.moduleCapMat.color.setHex(m.capHex);
      moodTransitioning = !(reducedMotion || isSoftwareGl);
      if (reducedMotion || isSoftwareGl) {
        bgColor.setHex(m.bgHex);
        keyLight.color.setHex(m.keyColor);
        keyLight.intensity = m.keyIntensity;
        hemiLight.color.setHex(m.hemiSky);
        hemiLight.groundColor.setHex(m.hemiGround);
        hemiLight.intensity = m.hemiIntensity;
        rimLight.color.setHex(m.rimColor);
        rimLight.intensity = m.rimIntensity;
        renderer.toneMappingExposure = m.exposure;
      }
      if (!silent) audio.playChord(mood === "night" ? [220, 293.66, 349.23] : [293.66, 369.99, 440]);
      repaintIfSoftware();
    },
    setAutoOrbit: (enabled: boolean) => {
      autoOrbitUser = Boolean(enabled);
      audio.playDetent(enabled ? 580 : 410);
    },
    setSoundEnabled: (enabled: boolean) => {
      audio.setEnabled(Boolean(enabled));
    },
    setBusFlow: (enabled: boolean) => {
      busFlowOn = Boolean(enabled);
      deck.setBusFlow(busFlowOn);
      audio.playDetent(busFlowOn ? 640 : 420);
      emitLiveStats();
      repaintIfSoftware();
    },
    setTourMode: (enabled: boolean) => {
      tourModeOn = Boolean(enabled);
      if (tourModeOn) {
        tourTimer = 4.0;
        tourIdx = -1;
        audio.playChord([392.0, 493.88, 587.33], 0.05);
      } else {
        audio.playDetent(440);
      }
      emitLiveStats();
    },
    triggerAction: () => {
      deck.pulseBus();
      if (currentFocus === "overview") {
        allAssemblyList.forEach(a => a.triggerAction());
        audio.playPulseBurst();
      } else {
        assemblies[currentFocus].triggerAction();
        audio.playChord([329.63, 440, 523.25], 0.05);
      }
      emitLiveStats();
      repaintIfSoftware();
    },
    resetCamera: () => {
      tourModeOn = false;
      busFlowOn = true;
      deck.setBusFlow(true);
      applyRoleFilter("all");
      applyCameraGoal("overview", false);
      targetExplode = 0;
      if (reducedMotion || isSoftwareGl) {
        currentExplode = 0;
        applyExplodeOffsets(0);
      }
      audio.playDetent(480);
      emitTelemetry();
      emitLiveStats();
      repaintIfSoftware();
    },
    getTelemetry,
    destroy: () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener("start", stopFlight);
      controls.dispose();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      allAssemblyList.forEach(asm => asm.disposeGeometries());
      deck.disposeGeometries();
      mats.dispose();
      texPack.dispose();
      envRT.dispose();
      timer.dispose();
      audio.dispose();
      renderer.dispose();
    }
  };
}

declare global {
  interface Window {
    SID_STUDIO_3D?: {
      mount: typeof mountStudio3D;
      stations: WorldStationMeta[];
    };
  }
}

window.SID_STUDIO_3D = {
  mount: mountStudio3D,
  stations: WORLD_STATIONS
};
