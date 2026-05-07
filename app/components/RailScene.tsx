"use client";

import { useEffect, useRef } from "react";

type Phase = "idle" | "approach" | "depart";

type Props = {
  /** When the question changes (or on mount), pass a fresh key to reset the scene. */
  questionId: number;
  /** Selected choice — null while waiting. */
  selected: "a" | "b" | null;
};

/**
 * Trolley animation: cart approaches the switch, stops, then on `selected`
 * moves through the chosen fork (A tilts up -8deg, B continues straight).
 */
export function RailScene({ questionId, selected }: Props) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const trolleyRef = useRef<HTMLDivElement>(null);
  const wheelLRef = useRef<HTMLDivElement>(null);
  const wheelRRef = useRef<HTMLDivElement>(null);
  const railARef = useRef<HTMLDivElement>(null);
  const railBRef = useRef<HTMLDivElement>(null);
  const labelARef = useRef<HTMLSpanElement>(null);
  const labelBRef = useRef<HTMLSpanElement>(null);
  const stripeRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const sleepersRef = useRef<HTMLDivElement>(null);

  const phaseRef = useRef<Phase>("idle");
  const xRef = useRef(-68);
  const speedRef = useRef(0);
  const rotRef = useRef(0);
  const tiltRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  // Reset + approach animation when question changes
  useEffect(() => {
    cancel();
    resetTrolley();
    buildSleepers();
    runApproach();
    return cancel;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionId]);

  // Depart animation when a choice is made
  useEffect(() => {
    if (!selected) return;
    cancel();
    runDepart(selected);
    return cancel;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  function cancel() {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }

  function resetTrolley() {
    xRef.current = -68;
    speedRef.current = 0;
    rotRef.current = 0;
    tiltRef.current = 0;
    const el = trolleyRef.current;
    if (el) {
      el.style.left = `${xRef.current}px`;
      el.style.top = "";
      el.style.transform = "";
    }
    if (wheelLRef.current) wheelLRef.current.style.transform = "";
    if (wheelRRef.current) wheelRRef.current.style.transform = "";

    railARef.current?.classList.remove("active", "inactive");
    railBRef.current?.classList.remove("active", "inactive");
    labelARef.current?.classList.remove("show");
    labelBRef.current?.classList.remove("show");
    stripeRef.current?.classList.remove("b");
    windowRef.current?.classList.remove("b");
  }

  function buildSleepers() {
    const c = sleepersRef.current;
    if (!c) return;
    const sceneWidth = sceneRef.current?.offsetWidth ?? 620;
    const sleeperEnd = Math.max(280, sceneWidth * 0.55);
    c.innerHTML = "";
    for (let x = 30; x < sleeperEnd; x += 22) {
      const s = document.createElement("div");
      s.className = "sleeper";
      s.style.left = `${x}px`;
      c.appendChild(s);
    }
  }

  function runApproach() {
    phaseRef.current = "approach";
    speedRef.current = 3.2;
    const sceneWidth = sceneRef.current?.offsetWidth ?? 620;
    const stopX = sceneWidth * 0.42;

    const tick = () => {
      if (phaseRef.current !== "approach") return;
      xRef.current += speedRef.current;
      rotRef.current += speedRef.current * 4;

      const el = trolleyRef.current;
      if (el) el.style.left = `${xRef.current}px`;
      if (wheelLRef.current) wheelLRef.current.style.transform = `rotate(${rotRef.current}deg)`;
      if (wheelRRef.current) wheelRRef.current.style.transform = `rotate(${rotRef.current}deg)`;

      if (xRef.current >= stopX) {
        speedRef.current = 0;
        phaseRef.current = "idle";
        labelARef.current?.classList.add("show");
        labelBRef.current?.classList.add("show");
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  function runDepart(v: "a" | "b") {
    phaseRef.current = "depart";
    speedRef.current = 2.4;
    const sceneWidth = sceneRef.current?.offsetWidth ?? 620;
    const endX = sceneWidth + 80;
    const forkX = sceneWidth * 0.47;

    if (v === "a") {
      railARef.current?.classList.add("active");
      railARef.current?.classList.remove("inactive");
      railBRef.current?.classList.add("inactive");
      railBRef.current?.classList.remove("active");
    } else {
      railARef.current?.classList.add("inactive");
      railARef.current?.classList.remove("active");
      railBRef.current?.classList.add("active");
      railBRef.current?.classList.remove("inactive");
    }

    if (v === "b") {
      stripeRef.current?.classList.add("b");
      windowRef.current?.classList.add("b");
    }

    const tick = () => {
      if (phaseRef.current !== "depart") return;
      xRef.current += speedRef.current;
      rotRef.current += speedRef.current * 4;

      const el = trolleyRef.current;
      if (el) el.style.left = `${xRef.current}px`;
      if (wheelLRef.current) wheelLRef.current.style.transform = `rotate(${rotRef.current}deg)`;
      if (wheelRRef.current) wheelRRef.current.style.transform = `rotate(${rotRef.current}deg)`;

      if (v === "a" && xRef.current > forkX && el) {
        tiltRef.current = Math.max(tiltRef.current - 0.6, -8);
        const dy = (xRef.current - forkX) * Math.tan((-tiltRef.current * Math.PI) / 180);
        el.style.top = `${-dy}px`;
        el.style.transform = `rotate(${tiltRef.current}deg)`;
      }

      if (xRef.current >= endX) {
        phaseRef.current = "idle";
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  return (
    <div className="rail-scene" ref={sceneRef}>
      <div className="ground" />
      <div className="rail-straight">
        <div className="rail-bar" />
        <div className="rail-bar" />
      </div>
      <div className="sleepers" ref={sleepersRef} />
      <div className="rail-fork-a" ref={railARef}>
        <div className="fork-rail-bar" />
        <div className="fork-rail-bar" />
        <span className="rail-label rail-label-a" ref={labelARef}>
          A
        </span>
      </div>
      <div className="rail-fork-b" ref={railBRef}>
        <div className="fork-rail-bar" />
        <div className="fork-rail-bar" />
        <span className="rail-label rail-label-b" ref={labelBRef}>
          B
        </span>
      </div>
      <div className="switch-marker" />
      <div className="trolley" ref={trolleyRef}>
        <div className="trolley-body">
          <div className="trolley-stripe" ref={stripeRef} />
          <div className="trolley-window" ref={windowRef} />
        </div>
        <div className="trolley-wheel left" ref={wheelLRef} />
        <div className="trolley-wheel right" ref={wheelRRef} />
      </div>
    </div>
  );
}
