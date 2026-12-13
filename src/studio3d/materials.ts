import * as THREE from "three";
import { ArchitecturalTexturePack, STATION_SPECS, StationKey } from "./textures";

export interface StudioMaterialLibrary {
  // Architectural Materials (shared untextured MeshStandardMaterial program)
  deckPlinthMat: THREE.MeshStandardMaterial;
  moduleBaseMat: THREE.MeshStandardMaterial;
  moduleCapMat: THREE.MeshStandardMaterial;
  darkSteelMat: THREE.MeshStandardMaterial;
  titaniumMat: THREE.MeshStandardMaterial;
  cobaltMat: THREE.MeshStandardMaterial;
  tealMat: THREE.MeshStandardMaterial;
  amberMat: THREE.MeshStandardMaterial;
  coralMat: THREE.MeshStandardMaterial;
  emeraldMat: THREE.MeshStandardMaterial;
  copperMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;

  // Textured Materials (shared textured MeshStandardMaterial program)
  deckGridMat: THREE.MeshStandardMaterial;
  mastheadMat: THREE.MeshStandardMaterial;
  plaqueMats: Record<StationKey, THREE.MeshStandardMaterial>;
  screenMats: Record<StationKey, THREE.MeshStandardMaterial>;

  // Unlit Status / Bus / Shadows
  busLineMat: THREE.MeshStandardMaterial;
  packetCobaltMat: THREE.MeshBasicMaterial;
  packetTealMat: THREE.MeshBasicMaterial;
  packetAmberMat: THREE.MeshBasicMaterial;
  contactShadowMat: THREE.MeshBasicMaterial;
  wireEdgeMat: THREE.LineBasicMaterial;

  dispose: () => void;
}

export function createStudioMaterials(tex: ArchitecturalTexturePack): StudioMaterialLibrary {
  const created: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    created.push(m);
    return m;
  };

  const deckPlinthMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd8ceb8,
      roughness: 0.78,
      metalness: 0.05
    })
  );

  const moduleBaseMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e2430,
      roughness: 0.42,
      metalness: 0.65
    })
  );

  const moduleCapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfaf6ec,
      roughness: 0.36,
      metalness: 0.12
    })
  );

  const darkSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x11151d,
      roughness: 0.32,
      metalness: 0.82
    })
  );

  const titaniumMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.24,
      metalness: 0.88
    })
  );

  const cobaltMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e40af,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.22,
      roughness: 0.25,
      metalness: 0.35
    })
  );

  const tealMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      emissive: 0x0f766e,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.32
    })
  );

  const amberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xea580c,
      emissive: 0xc2410c,
      emissiveIntensity: 0.26,
      roughness: 0.26,
      metalness: 0.28
    })
  );

  const coralMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.24,
      roughness: 0.28,
      metalness: 0.28
    })
  );

  const emeraldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.3
    })
  );

  const copperMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.22,
      metalness: 0.9
    })
  );

  const glassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.36,
      depthWrite: false
    })
  );

  const deckGridMat = track(
    new THREE.MeshStandardMaterial({
      map: tex.deckGridTex,
      emissive: 0x000000,
      emissiveMap: tex.deckGridTex,
      emissiveIntensity: 0,
      roughness: 0.82,
      metalness: 0.04
    })
  );

  const mastheadMat = track(
    new THREE.MeshStandardMaterial({
      map: tex.mastheadTex,
      emissive: 0xffffff,
      emissiveMap: tex.mastheadTex,
      emissiveIntensity: 0.1,
      roughness: 0.72,
      metalness: 0.05
    })
  );

  const plaqueMats = {} as Record<StationKey, THREE.MeshStandardMaterial>;
  const screenMats = {} as Record<StationKey, THREE.MeshStandardMaterial>;

  STATION_SPECS.forEach(spec => {
    plaqueMats[spec.id] = track(
      new THREE.MeshStandardMaterial({
        map: tex.plaqueTex[spec.id],
        emissive: 0xffffff,
        emissiveMap: tex.plaqueTex[spec.id],
        emissiveIntensity: 0.14,
        roughness: 0.72,
        metalness: 0.05
      })
    );
    screenMats[spec.id] = track(
      new THREE.MeshStandardMaterial({
        map: tex.screenTex[spec.id],
        emissive: 0xffffff,
        emissiveMap: tex.screenTex[spec.id],
        emissiveIntensity: 0.26,
        roughness: 0.22,
        metalness: 0.1
      })
    );
  });

  const busLineMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.4,
      metalness: 0.72
    })
  );

  const packetCobaltMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const packetTealMat = track(new THREE.MeshBasicMaterial({ color: 0x10b981 }));
  const packetAmberMat = track(new THREE.MeshBasicMaterial({ color: 0xf97316 }));

  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: tex.contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72
    })
  );

  const wireEdgeMat = track(
    new THREE.LineBasicMaterial({
      color: 0x0a0a0a,
      transparent: true,
      opacity: 0.22
    })
  );

  return {
    deckPlinthMat,
    moduleBaseMat,
    moduleCapMat,
    darkSteelMat,
    titaniumMat,
    cobaltMat,
    tealMat,
    amberMat,
    coralMat,
    emeraldMat,
    copperMat,
    glassMat,
    deckGridMat,
    mastheadMat,
    plaqueMats,
    screenMats,
    busLineMat,
    packetCobaltMat,
    packetTealMat,
    packetAmberMat,
    contactShadowMat,
    wireEdgeMat,
    dispose: () => created.forEach(m => m.dispose())
  };
}
