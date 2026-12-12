"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Camera, LocateFixed, RotateCcw, ScanLine } from "lucide-react";
const Ghost3D = lazy(() => import("./Ghost3D"));

type Phase = "intro" | "scan" | "view";
const angleDiff = (target: number, current: number) => ((target - current + 540) % 360) - 180;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export default function HauntedPlayground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const yawRef = useRef(0), anchorRef = useRef(0);
  const [phase, setPhase] = useState<Phase>("intro");
  const [scan, setScan] = useState(0), [yaw, setYaw] = useState(0);
  const [sensorReady, setSensorReady] = useState(false), [cameraReady, setCameraReady] = useState(false);
  const [message, setMessage] = useState("");
  const diff = angleDiff(0, yaw - anchorRef.current);
  const visible = Math.abs(diff) < 58;
  const left = clamp(50 + diff / 58 * 48, 2, 98);

  useEffect(() => {
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha == null) return;
      yawRef.current = e.alpha; setYaw(e.alpha); setSensorReady(true);
    };
    window.addEventListener("deviceorientation", onOrientation, true);
    return () => { window.removeEventListener("deviceorientation", onOrientation, true); streamRef.current?.getTracks().forEach((t) => t.stop()); };
  }, []);

  useEffect(() => {
    if (phase !== "scan") return;
    const id = window.setInterval(() => setScan((v) => Math.min(100, v + 4)), 85);
    return () => window.clearInterval(id);
  }, [phase]);

  async function begin() {
    setPhase("scan"); setMessage("");
    try {
      const O = DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<PermissionState> };
      if (O.requestPermission) await O.requestPermission();
    } catch { setMessage("방향 센서가 꺼져 있어 화면 드래그 모드로 실행됩니다."); }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setCameraReady(true);
    } catch { setMessage("카메라 권한을 허용하면 실제 장소 위에 귀신이 보입니다."); }
  }

  function placeGhost() { anchorRef.current = yawRef.current; setPhase("view"); }
  function drag(e: React.PointerEvent<HTMLElement>) {
    if (sensorReady || phase !== "view") return;
    const last = Number(e.currentTarget.dataset.lastX ?? e.clientX);
    yawRef.current -= (e.clientX - last) * .32; setYaw(yawRef.current); e.currentTarget.dataset.lastX = String(e.clientX);
  }

  return <main className={`game ar-only is-${phase}`} onPointerMove={drag} onPointerUp={(e) => delete e.currentTarget.dataset.lastX}>
    <video ref={videoRef} className="camera-feed" playsInline muted aria-hidden="true" />
    <div className="camera-vignette" aria-hidden="true" />

    {phase === "intro" && <section className="intro-card">
      <div className="title-mark">鬼</div><p className="eyebrow">LOCATION-LOCKED AR TEST</p>
      <h1>여기에<br/><span>무언가</span> 있다</h1>
      <p className="tagline">카메라를 돌려도 그 자리에.</p>
      <div className="rule-strip"><span><Camera size={17}/> 후면 카메라</span><span><LocateFixed size={17}/> 방향 고정</span></div>
      <button className="primary-button" onClick={begin}>장소 비추기</button>
      <small>평평하고 안전한 곳에서 제자리 회전만 하세요.</small>
    </section>}

    {phase === "scan" && <section className="scan-screen">
      <header className="ar-header"><span>공간 확인</span><strong>귀신이 머물 위치를 비추세요</strong><span>{scan}%</span></header>
      <div className="scan-reticle"><ScanLine/><i/></div><div className="floor-grid"/>
      <div className="scan-copy"><p>귀신이 떠 있을 방향을 정면으로 비추세요</p><div className="scan-bar"><i style={{width:`${scan}%`}}/></div><strong>{scan < 100 ? "방향을 기억하는 중" : "이 방향에 위치를 고정할 수 있습니다"}</strong>{message && <em>{message}</em>}{scan >= 100 && <button className="primary-button compact" onClick={placeGhost}>{cameraReady ? "이곳 공중에 귀신 놓기" : "체험 모드로 귀신 놓기"}</button>}</div>
    </section>}

    {phase === "view" && <section className="ghost-view">
      <header className="ar-header"><span><i className="live-dot"/> AR</span><strong>공간 고정됨</strong><span>{visible ? "감지" : "화면 밖"}</span></header>
      <Suspense fallback={<div className="ghost-loading">귀신이 이곳으로 오고 있습니다…</div>}><Ghost3D left={left} scale={1.05} visible={visible} frozen={false}/></Suspense>
      {!visible && <div className={`ghost-arrow ${diff < 0 ? "left" : "right"}`}><LocateFixed size={18}/>{diff < 0 ? "왼쪽" : "오른쪽"}을 비추세요</div>}
      <div className="anchor-status"><span><LocateFixed size={16}/> 위치가 이 방향에 고정되었습니다</span><small>{sensorReady ? "휴대폰을 돌렸다가 다시 이 장소를 비춰보세요" : "화면을 좌우로 드래그해 위치 고정을 체험하세요"}</small><button onClick={() => { setScan(0); setPhase("scan"); }}><RotateCcw size={15}/> 다른 위치에 놓기</button></div>
    </section>}
  </main>;
}
