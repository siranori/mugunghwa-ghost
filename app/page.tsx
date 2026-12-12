"use client";

import { useEffect } from "react";

export default function Home() {
  useEffect(() => { window.location.replace("/ar.html"); }, []);
  return <main style={{ minHeight: "100svh", display: "grid", placeItems: "center", background: "#030403", color: "#b9b4a7", fontSize: 12 }}>부적 속 귀신을 깨우는 중…</main>;
}
