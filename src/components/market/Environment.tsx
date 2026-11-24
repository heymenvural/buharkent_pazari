"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GROUND_HALF, HOUSE_INNER, HOUSE_X, SPACING, STALL_X, toWorld, type MarketPlan, type StreetPlan } from "./layout";
import { archTexture, cobbleTexture, facadeTexture, skyTexture, streetSignTexture } from "./textures";

const WALLS = [
  ["#f4ead8", "#4a6b6b"],
  ["#efd9b4", "#6e3b4e"],
  ["#f7f1e6", "#2f5a6b"],
  ["#e8c99a", "#4a5627"],
  ["#f1dfc8", "#8a4b2a"],
] as const;

const roofMat = new THREE.MeshStandardMaterial({ color: "#a8532f", roughness: 0.9 });
const trunkMat = new THREE.MeshStandardMaterial({ color: "#5a4632", roughness: 1 });
const leafMat = new THREE.MeshStandardMaterial({ color: "#7d8a5a", roughness: 1, flatShading: true });
const stoneMat = new THREE.MeshStandardMaterial({ color: "#d9c8a8", roughness: 0.95 });
const curbMat = new THREE.MeshStandardMaterial({ color: "#b8a98f", roughness: 1 });
const poleMat = new THREE.MeshStandardMaterial({ color: "#3a3028", roughness: 0.6, metalness: 0.3 });
const leafGeo = new THREE.IcosahedronGeometry(1, 0);
const bulbGeo = new THREE.SphereGeometry(0.045, 8, 6);
const bulbMat = new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffcf6b", emissiveIntensity: 2.2 });
const wireMat = new THREE.LineBasicMaterial({ color: "#3a3028" });

/** Bir sokağın bir yanında, [from, to] aralığında ev/bordür olmayacak boşluk (kavşak ağzı) */
type Gap = { side: -1 | 1; from: number; to: number };

function rand(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

const inGap = (gaps: Gap[], side: number, a: number, b: number) => gaps.some((g) => g.side === side && a < g.to && b > g.from);

/** [s0, s1] aralığını boşluklar dışında kalan parçalara böler */
function segments(s0: number, s1: number, gaps: Gap[], side: number): [number, number][] {
  const cuts = gaps.filter((g) => g.side === side).sort((a, b) => a.from - b.from);
  const out: [number, number][] = [];
  let cur = s0;
  for (const g of cuts) {
    if (g.from > cur) out.push([cur, Math.min(g.from, s1)]);
    cur = Math.max(cur, g.to);
  }
  if (cur < s1) out.push([cur, s1]);
  return out.filter(([a, b]) => b - a > 0.2);
}

/** Gökyüzü kamerayla birlikte gezer (pazar ne kadar büyürse büyüsün hep görünür) */
function Sky() {
  const tex = useMemo(() => skyTexture(), []);
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ camera }) => {
    ref.current?.position.set(camera.position.x, 0, camera.position.z);
  });
  return (
    <mesh ref={ref} renderOrder={-1}>
      <sphereGeometry args={[140, 24, 16]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
}

function Ground({ s0, s1 }: { s0: number; s1: number }) {
  const len = s1 - s0;
  const tex = useMemo(() => cobbleTexture(Math.max(1, Math.round(len / 2.7))), [len]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -(s0 + s1) / 2]} receiveShadow>
      <planeGeometry args={[GROUND_HALF * 2, len]} />
      <meshStandardMaterial map={tex} roughness={1} />
    </mesh>
  );
}

function Curbs({ s0, s1, gaps }: { s0: number; s1: number; gaps: Gap[] }) {
  return (
    <group>
      {([-1, 1] as const).flatMap((side) =>
        segments(s0, s1, gaps, side).map(([a, b]) => (
          <mesh key={`${side}-${a}`} position={[side * 7.6, 0.06, -(a + b) / 2]} material={curbMat} receiveShadow>
            <boxGeometry args={[0.3, 0.12, b - a]} />
          </mesh>
        ))
      )}
    </group>
  );
}

type HouseInst = { x: number; z: number; rot: number; w: number; h: number; side: number; style: number; rows: 2 | 3 };
type TreeInst = { x: number; z: number; seed: number };

const HOUSE_D = 7;
const HOUSE_W = 6;

/** Bir sokak parçasındaki evleri yerel koordinatta üretip dünyaya çevirir */
function houseRow(out: HouseInst[], origin: [number, number], theta: number, s0: number, s1: number, gaps: Gap[], seed: number) {
  const r = rand(seed * 7 + 3);
  for (const side of [-1, 1] as const) {
    let k = side === 1 ? seed + 2 : seed;
    for (const [a, b] of segments(s0, s1, gaps, side)) {
      let s = a;
      while (s < b - 0.5) {
        const w = Math.min(HOUSE_W, b - s);
        const rows: 2 | 3 = r() < 0.45 ? 3 : 2;
        const h = (rows === 3 ? 9.2 : 6.2) + r() * 0.8;
        const [x, z] = toWorld(origin, theta, side * HOUSE_X, -(s + w / 2));
        out.push({ x, z, rot: theta, w, h, side, style: k++ % WALLS.length, rows });
        s += w + 0.15;
      }
    }
  }
}

function lightCurves(out: [THREE.Vector3, THREE.Vector3, THREE.Vector3][], origin: [number, number], theta: number, ss: number[]) {
  const p = (lx: number, y: number, lz: number) => {
    const [x, z] = toWorld(origin, theta, lx, lz);
    return new THREE.Vector3(x, y, z);
  };
  for (const s of ss) out.push([p(-STALL_X - 1.2, 3.7, -s), p(0, 2.6, -s + 0.6), p(STALL_X + 1.2, 3.7, -s)]);
}

/** Pazarın tüm ev, ağaç ve ampullerini hesaplar (dünya koordinatında) */
function buildTown(plan: MarketPlan) {
  const houses: HouseInst[] = [];
  const trees: TreeInst[] = [];
  const curves: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [];
  const end = plan.avenueEnd;

  // Ana cadde
  const avGaps: Gap[] = plan.streets.map((st) => ({ side: st.side, from: st.junction - HOUSE_INNER, to: st.junction + HOUSE_INNER }));
  houseRow(houses, [0, 0], 0, -20, end, avGaps, 9);
  const avLights: number[] = [];
  for (let s = 2.7; s < end - 4; s += 10) if (!plan.junctions.some((j) => Math.abs(j.s - s) < 3)) avLights.push(s);
  lightCurves(curves, [0, 0], 0, avLights);
  let i = 0;
  for (let s = 6; s < end - 4; s += 9) {
    for (const side of [-1, 1] as const) if (!inGap(avGaps, side, s - 1, s + 1)) trees.push({ x: side * 7, z: -s + (i % 2 ? 0.6 : -0.6), seed: i * 2 + side });
    i++;
  }

  // Yan sokaklar
  plan.streets.forEach((st, n) => {
    houseRow(houses, st.origin, st.theta, HOUSE_INNER, st.length, [], 20 + n * 5);
    lightCurves(curves, st.origin, st.theta, st.rows.map((s) => s - SPACING / 2));
    st.rows.forEach((s, k) => {
      for (const side of [-1, 1] as const) {
        const [x, z] = toWorld(st.origin, st.theta, side * 7, -(s + SPACING / 2) + (side === 1 ? (k % 2 ? 0.8 : -0.8) : 0));
        trees.push({ x, z, seed: 100 + n * 20 + k * 2 + side });
      }
    });
  });
  return { houses, trees, curves };
}

const tmp = new THREE.Object3D();
function useInstances(ref: React.RefObject<THREE.InstancedMesh | null>, count: number, fill: (i: number, o: THREE.Object3D) => void) {
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    for (let i = 0; i < count; i++) {
      tmp.position.set(0, 0, 0);
      tmp.rotation.set(0, 0, 0);
      tmp.scale.set(1, 1, 1);
      fill(i, tmp);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    m.computeBoundingBox();
  }, [ref, count, fill]);
}

const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const trunkGeo = new THREE.CylinderGeometry(0.12, 0.2, 3, 7);
const ringGeo = new THREE.RingGeometry(0.55, 0.7, 16);

/** Aynı cephe tipindeki bütün evler tek çizim çağrısında */
function HouseBatch({ list, style, rows }: { list: HouseInst[]; style: number; rows: 2 | 3 }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(() => {
    const [wall, shutter] = WALLS[style];
    const t = facadeTexture(wall, shutter, style % 4).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, rows);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  }, [style, rows]);
  const fill = useMemo(
    () => (i: number, o: THREE.Object3D) => {
      const h = list[i];
      o.position.set(h.x, h.h / 2, h.z);
      o.rotation.y = h.rot;
      o.scale.set(HOUSE_D, h.h, h.w);
    },
    [list]
  );
  useInstances(ref, list.length, fill);
  return <instancedMesh ref={ref} args={[boxGeo, mat, list.length]} receiveShadow frustumCulled={false} />;
}

function Town({ plan, low }: { plan: MarketPlan; low: boolean }) {
  const { houses, trees, curves } = useMemo(() => buildTown(plan), [plan]);
  const batches = useMemo(() => {
    const m = new Map<string, { style: number; rows: 2 | 3; list: HouseInst[] }>();
    for (const h of houses) {
      const k = `${h.style}-${h.rows}`;
      if (!m.has(k)) m.set(k, { style: h.style, rows: h.rows, list: [] });
      m.get(k)!.list.push(h);
    }
    return [...m.values()];
  }, [houses]);

  // Çatılar
  const roofRef = useRef<THREE.InstancedMesh>(null);
  const roofFill = useMemo(
    () => (i: number, o: THREE.Object3D) => {
      const h = houses[i];
      const c = Math.cos(h.rot);
      const s = Math.sin(h.rot);
      const lx = -h.side * 0.35; // yerel x kayması
      o.position.set(h.x + lx * c, h.h + 0.12, h.z - lx * s);
      o.rotation.y = h.rot;
      o.scale.set(HOUSE_D + 0.9, 0.24, h.w + 0.3);
    },
    [houses]
  );
  useInstances(roofRef, houses.length, roofFill);

  // Ağaçlar: gövde, halka ve her ağaçta 5 yaprak kümesi
  const leaves = useMemo(
    () =>
      trees.flatMap((t) => {
        const r = rand(Math.abs(t.seed) + 5);
        return Array.from({ length: 5 }, () => ({ x: t.x + (r() - 0.5) * 1.1, y: 3 + r() * 0.8, z: t.z + (r() - 0.5) * 1.1, s: 0.45 + r() * 0.35 }));
      }),
    [trees]
  );
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const ringRef = useRef<THREE.InstancedMesh>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);
  useInstances(
    trunkRef,
    trees.length,
    useMemo(() => (i: number, o: THREE.Object3D) => {
      o.position.set(trees[i].x, 1.45, trees[i].z);
      o.rotation.z = 0.1;
    }, [trees])
  );
  useInstances(
    ringRef,
    trees.length,
    useMemo(() => (i: number, o: THREE.Object3D) => {
      o.position.set(trees[i].x, 0.05, trees[i].z);
      o.rotation.x = -Math.PI / 2;
    }, [trees])
  );
  useInstances(
    leafRef,
    leaves.length,
    useMemo(() => (i: number, o: THREE.Object3D) => {
      const l = leaves[i];
      o.position.set(l.x, l.y, l.z);
      o.scale.setScalar(l.s);
    }, [leaves])
  );

  // Ampul dizileri: tüm teller tek çizgi geometrisi, tüm ampuller tek çizim
  const perRow = 15;
  const { wireGeo, bulbs } = useMemo(() => {
    const pts: number[] = [];
    const b: THREE.Vector3[] = [];
    for (const [a, m, c] of curves) {
      const curve = new THREE.QuadraticBezierCurve3(a, m, c);
      const cp = curve.getPoints(16);
      for (let k = 0; k < cp.length - 1; k++) pts.push(cp[k].x, cp[k].y, cp[k].z, cp[k + 1].x, cp[k + 1].y, cp[k + 1].z);
      for (let k = 1; k < perRow; k++) b.push(curve.getPoint(k / perRow).add(new THREE.Vector3(0, -0.06, 0)));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return { wireGeo: g, bulbs: b };
  }, [curves]);
  const bulbRef = useRef<THREE.InstancedMesh>(null);
  useInstances(
    bulbRef,
    bulbs.length,
    useMemo(() => (i: number, o: THREE.Object3D) => {
      o.position.copy(bulbs[i]);
    }, [bulbs])
  );

  return (
    <group>
      {batches.map((b) => (
        <HouseBatch key={`${b.style}-${b.rows}`} list={b.list} style={b.style} rows={b.rows} />
      ))}
      <instancedMesh ref={roofRef} args={[boxGeo, roofMat, houses.length]} frustumCulled={false} />
      <instancedMesh ref={trunkRef} args={[trunkGeo, trunkMat, trees.length]} castShadow={!low} frustumCulled={false} />
      <instancedMesh ref={ringRef} args={[ringGeo, curbMat, trees.length]} frustumCulled={false} />
      <instancedMesh ref={leafRef} args={[leafGeo, leafMat, leaves.length]} castShadow={!low} frustumCulled={false} />
      <lineSegments geometry={wireGeo} material={wireMat} frustumCulled={false} />
      <instancedMesh ref={bulbRef} args={[bulbGeo, bulbMat, bulbs.length]} frustumCulled={false} />
    </group>
  );
}

function Arch({ s, text }: { s: number; text: string }) {
  const tex = useMemo(() => archTexture(text), [text]);
  return (
    <group position={[0, 0, -s]}>
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 5.2, 2.2, 0]} material={stoneMat} castShadow>
          <boxGeometry args={[0.55, 4.4, 0.55]} />
        </mesh>
      ))}
      <mesh position={[0, 4.6, 0]} material={stoneMat} castShadow>
        <boxGeometry args={[11.2, 0.9, 0.6]} />
      </mesh>
      <mesh position={[0, 4.6, 0.31]}>
        <planeGeometry args={[5.6, 0.82]} />
        <meshStandardMaterial map={tex} roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.6, -0.31]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[5.6, 0.82]} />
        <meshStandardMaterial map={tex} roughness={0.8} />
      </mesh>
    </group>
  );
}

function EndWall({ s }: { s: number }) {
  const tex = useMemo(() => {
    const t = facadeTexture("#efd9b4", "#4a5627", 7).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 2);
    t.needsUpdate = true;
    return t;
  }, []);
  return (
    <group position={[0, 0, -s]}>
      <mesh position={[0, 3.6, 0]} receiveShadow>
        <boxGeometry args={[30, 7.2, 1]} />
        <meshStandardMaterial map={tex} roughness={0.95} />
      </mesh>
      <mesh position={[0, 7.32, 0.3]} material={roofMat}>
        <boxGeometry args={[30.5, 0.24, 1.6]} />
      </mesh>
    </group>
  );
}

/** Kavşaktan önce, sokağın girdiği yanda yön tabelası */
function SignPost({ s, side, name }: { s: number; side: -1 | 1; name: string }) {
  const tex = useMemo(() => streetSignTexture(name, side), [name, side]);
  return (
    <group position={[side * 3.3, 0, -s]}>
      <mesh position={[0, 1.4, 0]} material={poleMat} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 2.8, 8]} />
      </mesh>
      <mesh position={[-side * 0.55, 2.55, 0.04]}>
        <planeGeometry args={[1.7, 0.42]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
      <mesh position={[-side * 0.55, 2.55, -0.04]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.7, 0.42]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
    </group>
  );
}

/** Yan sokak (kendi yerel koordinatında: kavşaktan -Z yönüne uzanır) */
export function SideStreet({ street }: { street: StreetPlan }) {
  const noGaps = useMemo<Gap[]>(() => [], []);
  return (
    <group position={[street.origin[0], 0, street.origin[1]]} rotation={[0, street.theta, 0]}>
      <Ground s0={GROUND_HALF} s1={street.length + 2} />
      <Curbs s0={7.6} s1={street.length} gaps={noGaps} />
      <Arch s={GROUND_HALF + 1} text={street.name} />
      <EndWall s={street.length} />
    </group>
  );
}

/** Girişten uzanan ana cadde: kavşak ağızlarında ev ve bordür yok, her kavşakta tabela var */
function Avenue({ plan }: { plan: MarketPlan }) {
  const end = plan.avenueEnd;
  const curbGaps = useMemo<Gap[]>(() => plan.streets.map((st) => ({ side: st.side, from: st.junction - 7.6, to: st.junction + 7.6 })), [plan.streets]);
  return (
    <group>
      <Ground s0={-22} s1={end + 2} />
      <Curbs s0={-22} s1={end} gaps={curbGaps} />
      <Arch s={-1.5} text="Buharkent Pazarı" />
      <EndWall s={end} />
      {plan.streets.map((st) => (
        <SignPost key={st.id} s={st.junction - HOUSE_INNER - 1} side={st.side} name={st.name} />
      ))}
    </group>
  );
}

export default function Environment({ plan, low }: { plan: MarketPlan; low: boolean }) {
  return (
    <group>
      <Sky />
      <Avenue plan={plan} />
      <Town plan={plan} low={low} />
    </group>
  );
}
