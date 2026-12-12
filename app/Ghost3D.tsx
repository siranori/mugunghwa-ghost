"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type Ghost3DProps = { left: number; scale: number; visible: boolean; frozen: boolean };

export default function Ghost3D({ left, scale, visible, frozen }: Ghost3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ left, scale, visible, frozen });
  stateRef.current = { left, scale, visible, frozen };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 30);
    camera.position.set(0, .55, 5.4);
    scene.add(new THREE.HemisphereLight(0xbcc9b3, 0x1b0305, 1.8));
    const red = new THREE.PointLight(0xbd0d16, 13, 6); red.position.set(-1.6, .8, 2.2); scene.add(red);
    const rim = new THREE.DirectionalLight(0xe4eee0, 2.4); rim.position.set(2, 3, 3); scene.add(rim);

    const root = new THREE.Group();
    root.position.y = -.52;
    scene.add(root);
    const cloth = new THREE.MeshStandardMaterial({ color: 0xbab9aa, roughness: .95, metalness: 0, side: THREE.DoubleSide });
    const darkCloth = new THREE.MeshStandardMaterial({ color: 0x171313, roughness: 1, side: THREE.DoubleSide });
    const skin = new THREE.MeshStandardMaterial({ color: 0xd2cbbd, roughness: .8 });
    const blood = new THREE.MeshStandardMaterial({ color: 0x830d15, roughness: .65 });
    const black = new THREE.MeshStandardMaterial({ color: 0x040404, roughness: .55 });
    const eye = new THREE.MeshStandardMaterial({ color: 0xff1b22, emissive: 0xc00008, emissiveIntensity: 3 });

    const torso = new THREE.Mesh(new THREE.ConeGeometry(.72, 1.75, 14, 4, true), cloth);
    torso.position.y = .38; torso.rotation.y = .14; root.add(torso);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.55, 10, 2, true), darkCloth);
    inner.position.set(0, .43, -.03); root.add(inner);
    for (let i = 0; i < 7; i++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(.08 + (i % 2) * .035, 1.55 + (i % 3) * .16, .025), i % 3 === 0 ? blood : cloth);
      strip.position.set((i - 3) * .17, -.02 + (i % 2) * .08, .55); strip.rotation.z = (i - 3) * .035; root.add(strip);
    }

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(.11, .14, .42, 9), skin); neck.position.y = 1.35; root.add(neck);
    const headPivot = new THREE.Group(); headPivot.position.y = 1.62; headPivot.rotation.z = -.18; root.add(headPivot);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(.35, 18, 14), black); hair.scale.set(1, 1.18, .9); headPivot.add(hair);
    const face = new THREE.Mesh(new THREE.SphereGeometry(.285, 18, 14), skin); face.scale.set(.82, 1.08, .28); face.position.z = .265; headPivot.add(face);
    const eyeGeo = new THREE.SphereGeometry(.032, 8, 8);
    [-.085, .085].forEach((x) => { const e = new THREE.Mesh(eyeGeo, eye); e.position.set(x, .035, .34); headPivot.add(e); });
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(.12, .018, .018), black); mouth.position.set(0, -.11, .345); mouth.rotation.z = .12; headPivot.add(mouth);

    const shoulders: THREE.Group[] = [];
    const elbows: THREE.Group[] = [];
    [-1, 1].forEach((side) => {
      const shoulder = new THREE.Group(); shoulder.position.set(side * .51, 1.03, 0); root.add(shoulder); shoulders.push(shoulder);
      const sleeve = new THREE.Mesh(new THREE.ConeGeometry(.22, .78, 9, 1, true), cloth); sleeve.position.y = -.34; sleeve.rotation.z = side * .05; shoulder.add(sleeve);
      const elbow = new THREE.Group(); elbow.position.y = -.72; shoulder.add(elbow); elbows.push(elbow);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(.045, .075, .62, 8), skin); forearm.position.y = -.29; elbow.add(forearm);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(.085, 8, 8), skin); hand.scale.set(.65, 1.3, .45); hand.position.y = -.62; elbow.add(hand);
      for (let f = -2; f <= 2; f++) { const finger = new THREE.Mesh(new THREE.CylinderGeometry(.008, .014, .19 + Math.abs(f) * .015, 5), skin); finger.position.set(f * .025, -.77, 0); finger.rotation.z = f * .025; elbow.add(finger); }
      shoulder.rotation.z = side * .42;
    });
    const cord = new THREE.Mesh(new THREE.TorusGeometry(.24, .025, 7, 24), blood); cord.position.set(0, .95, .62); cord.rotation.x = Math.PI / 2; root.add(cord);

    const shadow = new THREE.Mesh(new THREE.CircleGeometry(.55, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .48 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.53; root.add(shadow);

    const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); };
    const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
    const clock = new THREE.Clock(); let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime(), s = stateRef.current;
      root.visible = s.visible;
      root.position.x += ((((s.left - 50) / 50) * 1.02) - root.position.x) * .15;
      const wantedScale = (.78 + s.scale * .42) * (s.frozen ? 1.06 : 1);
      root.scale.lerp(new THREE.Vector3(wantedScale, wantedScale, wantedScale), .08);
      root.position.y = -.52 + Math.sin(t * 1.7) * .045;
      root.rotation.y = Math.sin(t * .48) * .1;
      headPivot.rotation.z = -.18 + Math.sin(t * (s.frozen ? 7 : 1.25)) * (s.frozen ? .09 : .045);
      headPivot.rotation.y = Math.sin(t * (s.frozen ? 5 : .7)) * (s.frozen ? .34 : .1);
      shoulders[0].rotation.z = -.42 + Math.sin(t * 1.1) * .14;
      shoulders[1].rotation.z = .42 - Math.sin(t * 1.08 + .8) * .14;
      elbows[0].rotation.z = -.14 + Math.sin(t * 1.35) * .12;
      elbows[1].rotation.z = .14 - Math.sin(t * 1.2 + .4) * .12;
      red.intensity = s.frozen ? 22 + Math.sin(t * 11) * 5 : 11;
      renderer.render(scene, camera);
    };
    animate();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); renderer.dispose(); scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose()); } }); };
  }, []);

  return <canvas ref={canvasRef} className="ghost-canvas" aria-label="관절이 움직이는 3D 술래귀" />;
}
