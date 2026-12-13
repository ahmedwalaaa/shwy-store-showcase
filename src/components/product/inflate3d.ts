/**
 * Real 3D for the product viewer, without 3D model files.
 *
 * The front and back art (the generated placeholder illustration, or your real
 * photos) are drawn to two canvases. Their combined outline is "inflated" into a
 * smooth puffy shape — thickest in the middle, pinched at the seams, like a stuffed
 * garment — and the front and back art are wrapped onto the two sides. Real
 * lighting then shades it as it turns, so there are no visible layers.
 *
 * Best results with real photos: transparent-background PNG/WebP cut-outs. A photo
 * with a solid background simply inflates as a rounded rectangle.
 *
 * three.js is loaded lazily (dynamic import) so it only downloads when a product
 * page is opened.
 */

export const TEX_W = 768;
export const TEX_H = 960;

/** Grid cell size in texture pixels (smaller = smoother, heavier). */
const CELL = 6;
const DEG = Math.PI / 180;

export interface Viewer {
  /** Draw one frame at the given rotation (degrees). */
  render: (rotYDeg: number, rotXDeg: number) => void;
  /** Re-measure the host element (call when it changes size). */
  resize: () => void;
  dispose: () => void;
}

function newCanvas() {
  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  return c;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src.slice(0, 60)}`));
    img.src = src;
  });
}

/** Draws an inline <svg> element onto a texture canvas. */
export async function rasterizeSvg(svg: SVGSVGElement): Promise<HTMLCanvasElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(TEX_W));
  clone.setAttribute("height", String(TEX_H));
  // An SVG drawn as an image can't see the page's CSS variables, so fall back to the plain font stack.
  const markup = new XMLSerializer().serializeToString(clone).replace(/var\(--font-[a-z-]+\),\s*/g, "");
  const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`);
  const canvas = newCanvas();
  canvas.getContext("2d")!.drawImage(img, 0, 0, TEX_W, TEX_H);
  return canvas;
}

/** Draws a product photo onto a texture canvas, fitted inside it. */
export async function rasterizePhoto(src: string): Promise<HTMLCanvasElement> {
  const img = await loadImage(src);
  const canvas = newCanvas();
  const k = Math.min(TEX_W / img.naturalWidth, TEX_H / img.naturalHeight) * 0.96;
  const w = img.naturalWidth * k;
  const h = img.naturalHeight * k;
  canvas.getContext("2d")!.drawImage(img, (TEX_W - w) / 2, (TEX_H - h) / 2, w, h);
  return canvas;
}

/** Distance from every inside pixel to the nearest outside pixel (3-4 chamfer), in pixels. */
function distanceField(inside: Uint8Array, W: number, H: number) {
  const INF = 1e9;
  const d = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!inside[i]) d[i] = 0;
      else d[i] = x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 3 : INF;
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let v = d[i];
      if (v === 0) continue;
      if (x > 0) v = Math.min(v, d[i - 1] + 3);
      if (y > 0) {
        v = Math.min(v, d[i - W] + 3);
        if (x > 0) v = Math.min(v, d[i - W - 1] + 4);
        if (x < W - 1) v = Math.min(v, d[i - W + 1] + 4);
      }
      d[i] = v;
    }
  }
  for (let y = H - 1; y >= 0; y--) {
    for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x;
      let v = d[i];
      if (v === 0) continue;
      if (x < W - 1) v = Math.min(v, d[i + 1] + 3);
      if (y < H - 1) {
        v = Math.min(v, d[i + W] + 3);
        if (x < W - 1) v = Math.min(v, d[i + W + 1] + 4);
        if (x > 0) v = Math.min(v, d[i + W - 1] + 4);
      }
      d[i] = v;
    }
  }
  for (let i = 0; i < d.length; i++) d[i] /= 3;
  return d;
}

/** Two 3×3 box-blur passes: removes the faint octagonal facets of the chamfer distance. */
function smooth(values: Float32Array<ArrayBuffer>, nx: number, ny: number) {
  const gw = nx + 1;
  const gh = ny + 1;
  let src = values;
  let dst = new Float32Array(values.length);
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < gh; j++) {
      for (let i = 0; i < gw; i++) {
        let sum = 0;
        let n = 0;
        for (let dj = -1; dj <= 1; dj++) {
          for (let di = -1; di <= 1; di++) {
            const ii = i + di;
            const jj = j + dj;
            if (ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue;
            sum += src[jj * gw + ii];
            n++;
          }
        }
        dst[j * gw + i] = sum / n;
      }
    }
    [src, dst] = [dst, src];
  }
  return src;
}

export async function createViewer(
  host: HTMLElement,
  front: HTMLCanvasElement,
  back: HTMLCanvasElement,
  opts: { onContextLost?: () => void } = {},
): Promise<Viewer> {
  const THREE = await import("three");
  const W = TEX_W;
  const H = TEX_H;

  /* 1 ─ silhouette: the front outline joined with the (mirrored) back outline */
  const fa = front.getContext("2d")!.getImageData(0, 0, W, H).data;
  const ba = back.getContext("2d")!.getImageData(0, 0, W, H).data;
  const inside = new Uint8Array(W * H);
  let minX = W;
  let maxX = 0;
  let minY = H;
  let maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (fa[(y * W + x) * 4 + 3] > 127 || ba[(y * W + (W - 1 - x)) * 4 + 3] > 127) {
        inside[y * W + x] = 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) throw new Error("Empty product image");
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;

  /* 2 ─ inflate: height = a rounded profile of the distance from the nearest edge */
  const dist = distanceField(inside, W, H);
  const half = bw * 0.11; // half the thickness, in texture pixels
  const radius = bw * 0.12; // how far in from the edge the surface takes to reach full height
  const seam = 1.5; // front and back never touch, so they can't flicker against each other
  const nx = Math.round(W / CELL);
  const ny = Math.round(H / CELL);
  const gw = nx + 1;
  const gh = ny + 1;

  const raw = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const px = Math.min(W - 1, i * CELL);
      const py = Math.min(H - 1, j * CELL);
      const d = Math.max(0, dist[py * W + px] - 0.5);
      const t = Math.min(1, d / radius);
      raw[j * gw + i] = half * Math.pow(t * t * (3 - 2 * t), 0.7);
    }
  }
  const heights = smooth(raw, nx, ny);

  /* 3 ─ the mesh: every grid cell that touches the silhouette */
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const unit = Math.min(2.0 / bh, 1.6 / bw); // texture pixels → world units

  const cells: number[] = [];
  for (let cj = 0; cj < ny; cj++) {
    for (let ci = 0; ci < nx; ci++) {
      let hit = false;
      for (let y = cj * CELL; y < Math.min(H, (cj + 1) * CELL) && !hit; y++) {
        for (let x = ci * CELL; x < Math.min(W, (ci + 1) * CELL); x++) {
          if (inside[y * W + x]) {
            hit = true;
            break;
          }
        }
      }
      if (hit) cells.push(ci, cj);
    }
  }

  const nv = gw * gh;
  const frontPos = new Float32Array(nv * 3);
  const backPos = new Float32Array(nv * 3);
  const frontUv = new Float32Array(nv * 2);
  const backUv = new Float32Array(nv * 2);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      const px = i * CELL;
      const py = j * CELL;
      const x = (px - cx) * unit;
      const y = -(py - cy) * unit;
      const z = (heights[k] + seam) * unit;
      frontPos.set([x, y, z], k * 3);
      backPos.set([x, y, -z], k * 3);
      const u = px / W;
      const v = 1 - py / H;
      frontUv.set([u, v], k * 2);
      backUv.set([1 - u, v], k * 2); // seen from behind, the back art reads left-to-right
    }
  }
  const frontIdx = new Uint32Array((cells.length / 2) * 6);
  const backIdx = new Uint32Array((cells.length / 2) * 6);
  for (let n = 0; n < cells.length; n += 2) {
    const a = cells[n + 1] * gw + cells[n]; // top-left
    const b = a + 1; // top-right
    const c = a + gw; // bottom-left
    const d = c + 1; // bottom-right
    const o = (n / 2) * 6;
    frontIdx.set([a, c, b, b, c, d], o);
    backIdx.set([a, b, c, b, d, c], o);
  }

  /* 4 ─ scene */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none";
  host.appendChild(canvas);
  const onLost = (e: Event) => {
    e.preventDefault();
    opts.onContextLost?.();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 0.8, 0.1, 50);
  camera.position.set(0, 0, 4.85);

  // Soft ambient fill plus a key light on each side, so the form shades as it turns.
  scene.add(new THREE.AmbientLight(0xffffff, 1.05));
  const keyFront = new THREE.DirectionalLight(0xffffff, 2.1);
  keyFront.position.set(-3, 3.5, 4);
  const keyBack = new THREE.DirectionalLight(0xffffff, 2.1);
  keyBack.position.set(3, 3.5, -4);
  scene.add(keyFront, keyBack);

  const aniso = renderer.capabilities.getMaxAnisotropy();
  const makeMesh = (canvasTex: HTMLCanvasElement, pos: Float32Array, uv: Float32Array, idx: Uint32Array) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeVertexNormals();
    const map = new THREE.CanvasTexture(canvasTex);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = aniso;
    const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.9, metalness: 0, alphaTest: 0.5, alphaToCoverage: true });
    return new THREE.Mesh(geo, mat);
  };
  const frontMesh = makeMesh(front, frontPos, frontUv, frontIdx);
  const backMesh = makeMesh(back, backPos, backUv, backIdx);
  const pivot = new THREE.Group();
  pivot.add(frontMesh, backMesh);
  scene.add(pivot);

  let lastY = 0;
  let lastX = 0;
  const render = (rotYDeg: number, rotXDeg: number) => {
    lastY = rotYDeg;
    lastX = rotXDeg;
    pivot.rotation.set(rotXDeg * DEG, rotYDeg * DEG, 0, "YXZ");
    renderer.render(scene, camera);
  };
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render(lastY, lastX);
  };
  resize();

  return {
    render,
    resize,
    dispose() {
      canvas.removeEventListener("webglcontextlost", onLost);
      for (const mesh of [frontMesh, backMesh]) {
        mesh.geometry.dispose();
        const mat = mesh.material as import("three").MeshStandardMaterial;
        mat.map?.dispose();
        mat.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
