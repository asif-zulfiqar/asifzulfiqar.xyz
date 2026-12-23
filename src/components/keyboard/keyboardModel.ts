import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  type Texture,
  type WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { KEYBOARD_WIDTH, keyRows, type KeyTone } from "@/content/keys";

/** Colours come from tokens.css, read by the caller with getComputedStyle. */
export type KeyboardColours = Readonly<
  Record<KeyTone | "case" | "well" | "ink" | "onDark", string>
>;

export type Key = {
  readonly label: string;
  readonly row: number;
  readonly group: Group;
  readonly cap: Mesh<RoundedBoxGeometry, MeshStandardMaterial>;
  readonly legend: Mesh<PlaneGeometry, MeshBasicMaterial>;
  readonly colour: Color;
  readonly reflect: number;
};

const LEGEND_PX = 300;
const LEGEND_FONT_PX = 68;
const KEY_HEIGHT = 0.52;

function drawLegend(
  text: string,
  width: number,
  colour: string,
  fontFamily: string,
): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * LEGEND_PX);
  canvas.height = LEGEND_PX;
  const context = canvas.getContext("2d");
  if (context !== null) {
    let size = LEGEND_FONT_PX;
    const setFont = () => {
      context.font = `600 ${size}px ${fontFamily}`;
    };
    setFont();
    while (context.measureText(text).width > canvas.width - 88 && size > 30) {
      size -= 1;
      setFont();
    }
    context.fillStyle = colour;
    context.textBaseline = "top";
    context.fillText(text, 46, 50);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A rounded box whose top is narrower than its base, like a real keycap. */
function keycapGeometry(width: number): RoundedBoxGeometry {
  const geometry = new RoundedBoxGeometry(
    width - 0.07,
    KEY_HEIGHT,
    0.97,
    5,
    0.1,
  );
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i += 1) {
    const t = (position.getY(i) + KEY_HEIGHT / 2) / KEY_HEIGHT;
    const x = position.getX(i);
    position.setX(i, x - Math.sign(x) * 0.085 * t);
    position.setZ(i, position.getZ(i) * (1 - 0.17 * t) - 0.02 * t);
  }
  return geometry;
}

function shadowTexture(ink: string): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d");
  if (context !== null) {
    const gradient = context.createRadialGradient(128, 128, 20, 128, 128, 128);
    gradient.addColorStop(0, ink);
    gradient.addColorStop(1, "transparent");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
  }
  return new CanvasTexture(canvas);
}

/** Case, key well, floor shadow and all keycaps. */
export function buildKeyboard(
  colours: KeyboardColours,
  fontFamily: string,
): { root: Group; keys: Key[] } {
  const root = new Group();

  const body = new Mesh(
    new RoundedBoxGeometry(7, 0.62, 4.66, 5, 0.24),
    new MeshStandardMaterial({
      color: new Color(colours.case),
      roughness: 0.34,
      metalness: 0.55,
      envMapIntensity: 0.55,
    }),
  );
  body.position.y = -0.42;
  body.castShadow = body.receiveShadow = true;

  const well = new Mesh(
    new RoundedBoxGeometry(6.66, 0.12, 4.32, 5, 0.05),
    new MeshStandardMaterial({
      color: new Color(colours.well),
      roughness: 0.8,
      envMapIntensity: 0.55,
    }),
  );
  well.position.y = -0.13;
  well.receiveShadow = true;

  const floor = new Mesh(
    new PlaneGeometry(12, 9),
    new MeshBasicMaterial({
      map: shadowTexture(colours.ink),
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.4;
  root.add(body, well, floor);

  const keys: Key[] = [];
  keyRows.forEach((row, rowIndex) => {
    let x = -KEYBOARD_WIDTH / 2;
    for (const { label, width, tone } of row) {
      const colour = new Color(colours[tone]);
      const hot = tone === "hot";
      const cap = new Mesh(
        keycapGeometry(width),
        new MeshStandardMaterial({
          color: colour,
          roughness: hot ? 0.62 : 0.5,
        }),
      );
      cap.castShadow = cap.receiveShadow = true;
      cap.userData = { label };

      const legendWidth = width - 0.22;
      const legend = new Mesh(
        new PlaneGeometry(legendWidth, 0.8),
        new MeshBasicMaterial({
          map: drawLegend(
            label,
            legendWidth,
            tone === "dark" ? colours.onDark : colours.ink,
            fontFamily,
          ),
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      );
      legend.rotation.x = -Math.PI / 2;
      legend.position.set(0, 0.263, -0.01);

      const group = new Group();
      group.add(cap, legend);
      group.position.set(x + width / 2, 0.2, -1.56 + rowIndex * 1.04);
      x += width;
      root.add(group);
      keys.push({
        label,
        row: rowIndex,
        group,
        cap,
        legend,
        colour: colour.clone(),
        reflect: hot ? 0.3 : 0.55,
      });
    }
  });
  return { root, keys };
}

/** Three soft studio panels in a grey room, baked to an environment map. */
export function studioEnvironment(renderer: WebGLRenderer): Texture {
  const room = new Scene();
  const walls = new Mesh(
    new BoxGeometry(20, 20, 20),
    new MeshBasicMaterial({ color: 0x8f9299, side: BackSide }),
  );
  room.add(walls);
  const panel = (
    size: readonly [number, number],
    at: readonly [number, number, number],
    strength: number,
  ) => {
    const mesh = new Mesh(
      new PlaneGeometry(...size),
      new MeshBasicMaterial({
        color: new Color(strength, strength, strength),
        side: DoubleSide,
      }),
    );
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel([10, 5], [0, 9, 2], 2.6);
  panel([3, 9], [-9, 3, 2], 3);
  panel([3, 9], [9, 1, 4], 1.6);

  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, 0.03);
  generator.dispose();
  disposeTree(room);
  return texture;
}

/** Frees every geometry, material and texture under a node. */
export function disposeTree(node: Group | Scene): void {
  node.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    (child.geometry as BoxGeometry).dispose();
    const material = child.material as MeshBasicMaterial | MeshStandardMaterial;
    material.map?.dispose();
    material.dispose();
  });
}
