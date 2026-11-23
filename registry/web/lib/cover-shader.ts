import {
  defaultObjectSizing,
  getShaderColorFromString,
  meshGradientFragmentShader,
  ShaderFitOptions,
  ShaderMount,
  type ShaderMountUniforms,
} from '@paper-design/shaders';

import type { CoverShader } from '@/registry/web/lib/cover-art';

/** The still each cover gets, in device pixels. Covers are gradients, so this stays sharp enough. */
export const STILL_SIZE = 512;

/** How fast a live cover drifts, as a share of the shader's default speed. */
const LIVE_SPEED = 0.25;

export function coverUniforms(shader: CoverShader): ShaderMountUniforms {
  return {
    u_colors: shader.colors.map(getShaderColorFromString),
    u_colorsCount: shader.colors.length,
    u_distortion: shader.distortion,
    u_swirl: shader.swirl,
    u_grainMixer: 0,
    u_grainOverlay: 0,
    u_fit: ShaderFitOptions.cover,
    u_rotation: shader.rotation,
    u_scale: defaultObjectSizing.scale,
    u_offsetX: defaultObjectSizing.offsetX,
    u_offsetY: defaultObjectSizing.offsetY,
    u_originX: defaultObjectSizing.originX,
    u_originY: defaultObjectSizing.originY,
    u_worldWidth: defaultObjectSizing.worldWidth,
    u_worldHeight: defaultObjectSizing.worldHeight,
  };
}

/**
 * Browsers keep only about 16 WebGL contexts alive at once, and a book can have dozens of covers.
 * So every cover's still comes from one shared, hidden shader, copied onto the cover's own canvas.
 * Only a cover someone is pointing at or focused on runs its own shader, to move.
 */
let painter: Promise<ShaderMount | null> | null = null;

function startPainter(shader: CoverShader): Promise<ShaderMount | null> {
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  Object.assign(host.style, {
    position: 'fixed',
    insetBlockStart: '0',
    insetInlineStart: '0',
    width: `${STILL_SIZE / 2}px`,
    height: `${STILL_SIZE / 2}px`,
    opacity: '0',
    pointerEvents: 'none',
    zIndex: '-1',
    contain: 'strict',
  });
  document.body.append(host);

  let mount: ShaderMount;
  try {
    // Paper looks up uniforms only from the set it starts with, so it needs a full set here.
    mount = new ShaderMount(host, meshGradientFragmentShader, coverUniforms(shader), {
      preserveDrawingBuffer: true,
    });
  } catch {
    host.remove();
    return Promise.resolve(null);
  }

  // The canvas starts at the default 300 × 150 and takes its size from a resize observer, a frame
  // or two after it mounts.
  return new Promise(resolve => {
    let frames = 0;
    const wait = () => {
      const { width, height } = mount.canvasElement;
      if (width === height && width >= STILL_SIZE / 2) resolve(mount);
      else if (++frames > 30) resolve(null);
      else requestAnimationFrame(wait);
    };
    requestAnimationFrame(wait);
  });
}

function supported(): boolean {
  return typeof window !== 'undefined' && 'WebGL2RenderingContext' in window;
}

/** Paints a cover's still onto `target`. Resolves false where WebGL2 isn't available. */
export async function paintCoverStill(
  target: HTMLCanvasElement,
  shader: CoverShader
): Promise<boolean> {
  if (!supported()) return false;
  painter ??= startPainter(shader);
  const mount = await painter;
  const context = target.getContext('2d');
  if (!mount || !context) return false;
  mount.setUniforms(coverUniforms(shader));
  mount.setFrame(shader.frame);
  context.drawImage(mount.canvasElement, 0, 0, target.width, target.height);
  return true;
}

const fill = { position: 'absolute', inset: '0', width: '100%', height: '100%' } as const;

export interface LiveCover {
  /** The layer the shader draws into, to fade out before `dispose`. */
  element: HTMLElement;
  dispose: () => void;
}

/**
 * Runs a cover's shader in a new layer inside `container`, starting from its still, so the switch
 * can't be seen. Each run gets its own layer, so one can fade out while the next starts.
 */
export function runCoverShader(container: HTMLElement, shader: CoverShader): LiveCover | null {
  if (!supported()) return null;
  const element = document.createElement('span');
  Object.assign(element.style, fill, { display: 'block', isolation: 'isolate' });
  container.append(element);
  try {
    const mount = new ShaderMount(
      element,
      meshGradientFragmentShader,
      coverUniforms(shader),
      undefined,
      LIVE_SPEED,
      shader.frame
    );
    // Paper styles its canvas from an injected style tag, which a strict CSP can block.
    Object.assign(mount.canvasElement.style, fill, { display: 'block' });
    return {
      element,
      dispose: () => {
        mount.dispose();
        element.remove();
      },
    };
  } catch {
    element.remove();
    return null;
  }
}
