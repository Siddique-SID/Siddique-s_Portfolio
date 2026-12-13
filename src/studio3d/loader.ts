import type { mountStudio3D } from "./scene";
import type { WorldStationMeta } from "./models";

export interface Studio3DBundle {
  mount: typeof mountStudio3D;
  stations: WorldStationMeta[];
}

declare global {
  interface Window {
    SID_STUDIO_LOADER?: {
      load: () => Promise<Studio3DBundle>;
      preload: () => void;
    };
  }
}

let cachedPromise: Promise<Studio3DBundle> | null = null;

export function loadStudio3D(): Promise<Studio3DBundle> {
  if (!cachedPromise) {
    cachedPromise = import("./scene").then(mod => ({
      mount: mod.mountStudio3D,
      stations: window.SID_STUDIO_3D ? window.SID_STUDIO_3D.stations : []
    }));
  }
  return cachedPromise;
}

window.SID_STUDIO_LOADER = {
  load: loadStudio3D,
  preload: () => {
    void loadStudio3D();
  }
};
