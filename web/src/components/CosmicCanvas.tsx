"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface CosmicCanvasProps {
  className?: string;
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.Points ||
      obj instanceof THREE.Line ||
      obj instanceof THREE.LineLoop ||
      obj instanceof THREE.LineSegments
    ) {
      obj.geometry?.dispose();
      const material = obj.material;
      if (Array.isArray(material)) {
        material.forEach((mat) => mat.dispose());
      } else if (material) {
        material.dispose();
      }
    }
  });
}

export function CosmicCanvas({ className = "" }: CosmicCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isReducedMotion = motionQuery.matches;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let rafId: number | null = null;
    let isMounted = true;

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0, 14);

    const cosmosGroup = new THREE.Group();
    cosmosGroup.position.set(2.2, 0.2, 0);
    scene.add(cosmosGroup);

    // Deterministic seeded PRNG so SSR/CSR visual layout stays crisp and reproducible
    let seed = 1082026;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    // Distant starfield
    const starCount = 460;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);

    const goldColor = new THREE.Color("#e8c987");
    const ivoryColor = new THREE.Color("#f7f4ef");
    const violetColor = new THREE.Color("#9a8cff");

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      starPositions[i3] = (nextRand() - 0.5) * 30;
      starPositions[i3 + 1] = (nextRand() - 0.5) * 20;
      starPositions[i3 + 2] = (nextRand() - 0.5) * 14 - 3;

      const pick = nextRand();
      const c = pick < 0.22 ? goldColor : pick < 0.35 ? violetColor : ivoryColor;
      starColors[i3] = c.r;
      starColors[i3 + 1] = c.g;
      starColors[i3 + 2] = c.b;
    }

    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3)
    );
    starGeometry.setAttribute("color", new THREE.BufferAttribute(starColors, 3));

    const starMaterial = new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });

    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // Subtle zodiac orbital rings (12 Rashi divisions + outer Nakshatra circle)
    const createOrbitalRing = (
      radius: number,
      segments: number,
      colorHex: string,
      opacity: number
    ) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        pts.push(
          new THREE.Vector3(Math.cos(theta) * radius, Math.sin(theta) * radius, 0)
        );
      }
      const geom = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity,
      });
      return new THREE.LineLoop(geom, mat);
    };

    const ringOuter = createOrbitalRing(5.4, 108, "#e8c987", 0.2);
    const ringMid = createOrbitalRing(3.9, 96, "#9a8cff", 0.16);
    const ringInner = createOrbitalRing(2.35, 72, "#c9a35c", 0.24);

    ringOuter.rotation.set(0.42, -0.22, 0.15);
    ringMid.rotation.set(-0.32, 0.28, 0.4);
    ringInner.rotation.set(0.18, 0.14, 0);

    // 12 zodiac spoke ticks on outer ring
    const tickPoints: THREE.Vector3[] = [];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      tickPoints.push(
        new THREE.Vector3(Math.cos(angle) * 5.15, Math.sin(angle) * 5.15, 0),
        new THREE.Vector3(Math.cos(angle) * 5.6, Math.sin(angle) * 5.6, 0)
      );
    }
    const tickGeom = new THREE.BufferGeometry().setFromPoints(tickPoints);
    const tickMat = new THREE.LineBasicMaterial({
      color: "#e8c987",
      transparent: true,
      opacity: 0.28,
    });
    const zodiacTicks = new THREE.LineSegments(tickGeom, tickMat);
    ringOuter.add(zodiacTicks);

    // Subtle planet nodes on orbital rings
    const nodeGeometry = new THREE.SphereGeometry(0.085, 12, 12);
    const nodeMatGold = new THREE.MeshBasicMaterial({ color: "#e8c987" });
    const nodeMatViolet = new THREE.MeshBasicMaterial({ color: "#9a8cff" });

    const nodeOuter = new THREE.Mesh(nodeGeometry, nodeMatGold);
    nodeOuter.position.set(5.4, 0, 0);
    ringOuter.add(nodeOuter);

    const nodeMid = new THREE.Mesh(nodeGeometry, nodeMatViolet);
    nodeMid.position.set(-2.75, 2.75, 0);
    ringMid.add(nodeMid);

    cosmosGroup.add(ringOuter, ringMid, ringInner);

    const renderFrame = () => {
      if (!renderer || !scene || !camera) return;
      renderer.render(scene, camera);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (isReducedMotion) return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = -(event.clientY / window.innerHeight) * 2 + 1;
      pointer.targetX = nx * 0.35;
      pointer.targetY = ny * 0.22;
    };

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(nextW, nextH);
      if (isReducedMotion) {
        renderFrame();
      }
    };

    const animate = () => {
      if (!isMounted || isReducedMotion) return;

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      if (camera) {
        camera.position.x = pointer.x;
        camera.position.y = pointer.y;
        camera.lookAt(0, 0, 0);
      }

      ringOuter.rotation.z += 0.00045;
      ringMid.rotation.z -= 0.00065;
      ringInner.rotation.z += 0.00085;
      stars.rotation.y += 0.00018;

      renderFrame();
      rafId = window.requestAnimationFrame(animate);
    };

    const startOrFreeze = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (isReducedMotion) {
        pointer.x = 0;
        pointer.y = 0;
        camera?.position.set(0, 0, 14);
        camera?.lookAt(0, 0, 0);
        renderFrame();
      } else {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      isReducedMotion = event.matches;
      startOrFreeze();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", handleResize);
    motionQuery.addEventListener("change", handleMotionChange);

    startOrFreeze();

    return () => {
      isMounted = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      motionQuery.removeEventListener("change", handleMotionChange);

      if (scene) {
        disposeObject3D(scene);
      }
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {webglUnavailable && (
        <div
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(circle at 75% 35%, rgba(201, 163, 92, 0.14) 0%, rgba(154, 140, 255, 0.08) 32%, rgba(6, 10, 38, 0) 68%)",
          }}
        />
      )}
    </div>
  );
}

export default CosmicCanvas;
