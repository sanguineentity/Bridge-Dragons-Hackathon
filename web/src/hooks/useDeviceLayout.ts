import { useEffect, useState } from "react";

export interface DeviceLayoutState {
  isMobile: boolean;
  isCompactMobile: boolean;
  isCoarsePointer: boolean;
  isPortrait: boolean;
  viewportWidth: number;
  viewportHeight: number;
}

const DEFAULT_DESKTOP_LAYOUT: DeviceLayoutState = {
  isMobile: false,
  isCompactMobile: false,
  isCoarsePointer: false,
  isPortrait: false,
  viewportWidth: 1440,
  viewportHeight: 900,
};

const QUERY_MAX_900 = "(max-width: 900px)";
const QUERY_MAX_640 = "(max-width: 640px)";
const QUERY_COARSE_POINTER = "(pointer: coarse)";
const QUERY_PORTRAIT = "(orientation: portrait)";

function safeMatchMedia(query: string): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }
  return window.matchMedia(query);
}

function readDeviceLayoutState(): DeviceLayoutState {
  if (typeof window === "undefined") {
    return DEFAULT_DESKTOP_LAYOUT;
  }

  const width = Math.round(window.innerWidth);
  const height = Math.round(window.visualViewport?.height ?? window.innerHeight);

  const mq900 = safeMatchMedia(QUERY_MAX_900);
  const mq640 = safeMatchMedia(QUERY_MAX_640);
  const mqCoarse = safeMatchMedia(QUERY_COARSE_POINTER);
  const mqPortrait = safeMatchMedia(QUERY_PORTRAIT);

  const isCoarsePointer = mqCoarse?.matches ?? false;
  const isCompactMobile = (mq640?.matches ?? false) || width <= 640;
  const isMobile =
    (mq900?.matches ?? false) || width <= 900 || (isCoarsePointer && width <= 1024);
  const isPortrait = mqPortrait ? mqPortrait.matches : height >= width;

  return {
    isMobile,
    isCompactMobile,
    isCoarsePointer,
    isPortrait,
    viewportWidth: width,
    viewportHeight: height,
  };
}

function statesEqual(a: DeviceLayoutState, b: DeviceLayoutState): boolean {
  return (
    a.isMobile === b.isMobile &&
    a.isCompactMobile === b.isCompactMobile &&
    a.isCoarsePointer === b.isCoarsePointer &&
    a.isPortrait === b.isPortrait &&
    a.viewportWidth === b.viewportWidth &&
    a.viewportHeight === b.viewportHeight
  );
}

/**
 * Reactively detects mobile, compact-phone, coarse-pointer, orientation, and
 * visualViewport dimensions across desktop, tablet, and phone viewports.
 */
export function useDeviceLayout(): DeviceLayoutState {
  const [layout, setLayout] = useState<DeviceLayoutState>(() => readDeviceLayoutState());

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const sync = () => {
      const next = readDeviceLayoutState();
      setLayout((prev) => (statesEqual(prev, next) ? prev : next));
    };

    sync();

    const mediaLists = [
      safeMatchMedia(QUERY_MAX_900),
      safeMatchMedia(QUERY_MAX_640),
      safeMatchMedia(QUERY_COARSE_POINTER),
      safeMatchMedia(QUERY_PORTRAIT),
    ].filter((mql): mql is MediaQueryList => mql !== null);

    for (const mql of mediaLists) {
      if (typeof mql.addEventListener === "function") {
        mql.addEventListener("change", sync);
      } else if (typeof mql.addListener === "function") {
        mql.addListener(sync);
      }
    }

    window.addEventListener("resize", sync);
    window.addEventListener("orientationchange", sync);

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener("resize", sync);
    }

    return () => {
      for (const mql of mediaLists) {
        if (typeof mql.removeEventListener === "function") {
          mql.removeEventListener("change", sync);
        } else if (typeof mql.removeListener === "function") {
          mql.removeListener(sync);
        }
      }
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
      if (vv) {
        vv.removeEventListener("resize", sync);
      }
    };
  }, []);

  return layout;
}
