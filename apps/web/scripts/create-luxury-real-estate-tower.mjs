import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

globalThis.FileReader ??= class FileReader {
  result = null;
  onloadend = null;

  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }

  async readAsDataURL(blob) {
    const buffer = Buffer.from(await blob.arrayBuffer());
    this.result = `data:${blob.type || "application/octet-stream"};base64,${buffer.toString("base64")}`;
    this.onloadend?.();
  }
};

const outputPath = path.resolve("public/models/luxury-glass-tower.glb");

const materials = {
  glassDeep: new THREE.MeshPhysicalMaterial({
    name: "dark-blue-low-iron-curtain-wall-glass",
    color: "#27343a",
    roughness: 0.06,
    metalness: 0.24,
    transmission: 0.14,
    thickness: 0.55,
    transparent: true,
    opacity: 0.78,
    clearcoat: 1,
    clearcoatRoughness: 0.04
  }),
  glassPanel: new THREE.MeshPhysicalMaterial({
    name: "reflective-champagne-glass-panels",
    color: "#7e969e",
    roughness: 0.045,
    metalness: 0.2,
    transmission: 0.28,
    thickness: 0.34,
    transparent: true,
    opacity: 0.74,
    clearcoat: 1,
    clearcoatRoughness: 0.03
  }),
  glassWarm: new THREE.MeshStandardMaterial({
    name: "warm-occupied-window-glow",
    color: "#fff1bf",
    emissive: "#d6aa55",
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.08
  }),
  mullionGold: new THREE.MeshStandardMaterial({
    name: "brushed-champagne-metal-mullions",
    color: "#c8a059",
    roughness: 0.18,
    metalness: 0.86
  }),
  mullionShadow: new THREE.MeshStandardMaterial({
    name: "anodized-shadow-metal-frame",
    color: "#222528",
    roughness: 0.28,
    metalness: 0.72
  }),
  stone: new THREE.MeshStandardMaterial({
    name: "warm-ivory-limestone-podium",
    color: "#e8dfcf",
    roughness: 0.46,
    metalness: 0.04
  }),
  marbleDark: new THREE.MeshStandardMaterial({
    name: "polished-dark-stone-plinth",
    color: "#211c18",
    roughness: 0.26,
    metalness: 0.18
  }),
  water: new THREE.MeshPhysicalMaterial({
    name: "calm-reflecting-waterfront",
    color: "#9db8bc",
    roughness: 0.02,
    metalness: 0.02,
    transmission: 0.22,
    transparent: true,
    opacity: 0.62
  }),
  landscape: new THREE.MeshStandardMaterial({
    name: "formal-landscape-planters",
    color: "#37533b",
    roughness: 0.58,
    metalness: 0
  }),
  paving: new THREE.MeshStandardMaterial({
    name: "champagne-architectural-paving",
    color: "#d8caa9",
    roughness: 0.38,
    metalness: 0.08
  })
};

const geometries = new Map(Object.keys(materials).map((key) => [key, []]));

function pushGeometry(materialKey, geometry) {
  const normalized = geometry.index ? geometry.toNonIndexed() : geometry;
  for (const attribute of Object.keys(normalized.attributes)) {
    if (!["position", "normal", "uv"].includes(attribute)) {
      normalized.deleteAttribute(attribute);
    }
  }
  geometries.get(materialKey).push(normalized);
}

function transformGeometry(geometry, position, rotation = [0, 0, 0]) {
  const matrix = new THREE.Matrix4();
  matrix.compose(
    new THREE.Vector3(...position),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
    new THREE.Vector3(1, 1, 1)
  );
  geometry.applyMatrix4(matrix);
  return geometry;
}

function addBox(materialKey, position, size, rotation) {
  pushGeometry(materialKey, transformGeometry(new THREE.BoxGeometry(...size), position, rotation));
}

function addRoundedBox(materialKey, position, size, radius = 0.035, segments = 5) {
  pushGeometry(materialKey, transformGeometry(new RoundedBoxGeometry(size[0], size[1], size[2], segments, radius), position));
}

function addCylinder(materialKey, position, radiusTop, radiusBottom, height, radialSegments = 18, rotation) {
  pushGeometry(
    materialKey,
    transformGeometry(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments, 1), position, rotation)
  );
}

function addFacade({ width, depth, height, y, columns, floors, zOffset = 0, sideColumns = 5 }) {
  const floorSpacing = height / floors;
  const windowHeight = floorSpacing * 0.48;
  const windowWidth = (width - 0.48) / columns * 0.62;
  const firstY = y - height / 2 + floorSpacing * 0.62;

  for (let floor = 0; floor < floors; floor += 1) {
    const paneY = firstY + floor * floorSpacing;
    for (let column = 0; column < columns; column += 1) {
      const x = -width / 2 + 0.24 + (column + 0.5) * ((width - 0.48) / columns);
      const materialKey = (floor * 3 + column * 5) % 17 === 0 ? "glassWarm" : "glassPanel";
      addBox(materialKey, [x, paneY, depth / 2 + 0.017 + zOffset], [windowWidth, windowHeight, 0.022]);
      addBox(materialKey, [x, paneY, -depth / 2 - 0.017 + zOffset], [windowWidth, windowHeight, 0.022]);
    }
  }

  for (let floor = 0; floor <= floors; floor += 1) {
    const lineY = y - height / 2 + floor * floorSpacing;
    addBox("mullionShadow", [0, lineY, depth / 2 + 0.032 + zOffset], [width + 0.04, 0.014, 0.026]);
    addBox("mullionShadow", [0, lineY, -depth / 2 - 0.032 + zOffset], [width + 0.04, 0.014, 0.026]);
  }

  for (let column = 0; column <= columns; column += 1) {
    const x = -width / 2 + 0.16 + column * ((width - 0.32) / columns);
    addBox(column === 0 || column === columns ? "mullionGold" : "mullionShadow", [x, y, depth / 2 + 0.038 + zOffset], [0.018, height + 0.02, 0.034]);
    addBox(column === 0 || column === columns ? "mullionGold" : "mullionShadow", [x, y, -depth / 2 - 0.038 + zOffset], [0.018, height + 0.02, 0.034]);
  }

  const sideWindowWidth = (depth - 0.34) / sideColumns * 0.62;
  for (let floor = 0; floor < floors; floor += 1) {
    const paneY = firstY + floor * floorSpacing;
    for (let column = 0; column < sideColumns; column += 1) {
      const z = -depth / 2 + 0.17 + (column + 0.5) * ((depth - 0.34) / sideColumns) + zOffset;
      const materialKey = (floor * 7 + column * 3) % 19 === 0 ? "glassWarm" : "glassPanel";
      addBox(materialKey, [width / 2 + 0.018, paneY, z], [0.022, windowHeight, sideWindowWidth]);
      addBox(materialKey, [-width / 2 - 0.018, paneY, z], [0.022, windowHeight, sideWindowWidth]);
    }
  }

  for (let column = 0; column <= sideColumns; column += 1) {
    const z = -depth / 2 + 0.12 + column * ((depth - 0.24) / sideColumns) + zOffset;
    addBox("mullionShadow", [width / 2 + 0.036, y, z], [0.03, height + 0.02, 0.016]);
    addBox("mullionShadow", [-width / 2 - 0.036, y, z], [0.03, height + 0.02, 0.016]);
  }
}

function addTower() {
  addRoundedBox("glassDeep", [0, 5.55, 0], [2.42, 9.6, 1.32], 0.055, 6);
  addRoundedBox("glassDeep", [0.34, 8.75, -0.05], [1.86, 3.55, 1.08], 0.05, 6);
  addRoundedBox("glassDeep", [-0.32, 3.85, 0.08], [1.96, 4.2, 1.12], 0.05, 6);

  addFacade({ width: 2.42, depth: 1.32, height: 9.18, y: 5.55, columns: 10, floors: 48 });
  addFacade({ width: 1.86, depth: 1.08, height: 3.28, y: 8.75, columns: 8, floors: 17, zOffset: -0.05, sideColumns: 4 });
  addFacade({ width: 1.96, depth: 1.12, height: 3.98, y: 3.85, columns: 8, floors: 20, zOffset: 0.08, sideColumns: 4 });

  [-1.26, 1.26].forEach((x) => {
    addBox("mullionGold", [x, 5.55, 0.7], [0.045, 9.72, 0.075]);
    addBox("mullionGold", [x, 5.55, -0.7], [0.045, 9.72, 0.075]);
  });

  [2.38, 4.82, 7.18, 9.45].forEach((level, index) => {
    addRoundedBox(index % 2 === 0 ? "mullionGold" : "stone", [0, level, 0], [2.68 - index * 0.12, 0.055, 1.52 - index * 0.08], 0.018, 4);
  });

  addRoundedBox("mullionGold", [0, 10.44, 0], [2.28, 0.28, 1.22], 0.035, 5);
  addRoundedBox("glassDeep", [0, 10.76, 0], [1.52, 0.24, 0.84], 0.032, 5);
  addCylinder("mullionGold", [0, 11.22, 0], 0.025, 0.045, 0.68, 16);
  addCylinder("glassWarm", [0, 11.62, 0], 0.035, 0.035, 0.05, 16);
}

function addPodiumAndSite() {
  addRoundedBox("paving", [0, -0.06, 0.18], [5.8, 0.12, 4.05], 0.07, 8);
  addRoundedBox("water", [0.3, -0.015, 1.55], [5.24, 0.055, 0.82], 0.08, 8);
  addRoundedBox("stone", [0, 0.34, -0.1], [3.78, 0.68, 2.08], 0.065, 8);
  addRoundedBox("marbleDark", [0, 0.91, -0.14], [3.24, 0.48, 1.76], 0.045, 6);
  addRoundedBox("stone", [0, 1.26, -0.14], [2.78, 0.28, 1.52], 0.035, 5);

  for (let i = 0; i < 8; i += 1) {
    const x = -1.4 + i * 0.4;
    addBox(i % 3 === 0 ? "glassWarm" : "glassPanel", [x, 0.96, 0.76], [0.24, 0.52, 0.03]);
    addBox("mullionGold", [x + 0.16, 0.96, 0.795], [0.018, 0.62, 0.032]);
  }

  [-1.54, -0.52, 0.52, 1.54].forEach((x) => {
    addCylinder("mullionGold", [x, 0.72, 0.86], 0.035, 0.035, 1.02, 18);
  });

  addRoundedBox("mullionGold", [0, 1.26, 0.9], [2.9, 0.075, 0.32], 0.018, 4);
  addBox("marbleDark", [0, 0.14, 1.02], [2.18, 0.08, 0.54]);

  [-2.28, 2.28].forEach((x) => {
    addRoundedBox("landscape", [x, 0.11, -0.7], [0.54, 0.18, 1.18], 0.045, 6);
    addRoundedBox("stone", [x, 0.23, -0.7], [0.62, 0.1, 1.26], 0.045, 6);
  });

  [-1.8, -0.9, 0, 0.9, 1.8].forEach((x) => {
    addCylinder("mullionGold", [x, 0.07, 1.18], 0.015, 0.015, 0.46, 10, [Math.PI / 2, 0, 0]);
  });
}

const scene = new THREE.Scene();
scene.name = "Aurelia_Capital_Tower_Premium_Real_Estate_GLB";

addPodiumAndSite();
addTower();

for (const [key, list] of geometries.entries()) {
  if (!list.length) continue;
  const merged = mergeGeometries(list, false);
  merged.computeVertexNormals();
  const mesh = new THREE.Mesh(merged, materials[key]);
  mesh.name = `${key}_merged_architectural_detail`;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

scene.userData = {
  title: "Aurelia Capital Tower",
  description: "Local GLB model for the Ractysh real estate service hero with glass facade, podium, mullions and waterfront site details."
};

const exporter = new GLTFExporter();
fs.mkdirSync(path.dirname(outputPath), { recursive: true });

exporter.parse(
  scene,
  (result) => {
    fs.writeFileSync(outputPath, Buffer.from(result));
    const sizeKb = Math.round(fs.statSync(outputPath).size / 1024);
    console.log(`Wrote ${outputPath} (${sizeKb} KB)`);
  },
  (error) => {
    console.error(error);
    process.exitCode = 1;
  },
  { binary: true }
);
