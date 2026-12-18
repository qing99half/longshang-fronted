"use client";
import { useEffect, useRef, useState } from "react";

export default function Scene({
  mode,
  season = 1,
  amount,
  focus = -1,
}: {
  mode: number;
  season?: number;
  amount?: number;
  focus?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const options = useRef({ season, amount, focus });
  const [failed, fail] = useState(false);
  useEffect(() => {
    options.current = { season, amount, focus };
  }, [season, amount, focus]);
  useEffect(() => {
    const el = canvas.current!;
    let release: (() => void) | undefined,
      disposed = false;
    function lost() {
      release?.();
      release = undefined;
      fail(true);
    }
    el.addEventListener("webglcontextlost", lost);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        import("./renderer")
          .then(({ mount }) => {
            if (!disposed) release = mount(el, mode, options);
          })
          .catch(() => !disposed && lost());
      },
      { rootMargin: "180px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      disposed = true;
      release?.();
      el.removeEventListener("webglcontextlost", lost);
    };
  }, [mode]);
  return (
    <>
      <canvas
        ref={canvas}
        className={"scene " + (mode === 2 ? "device" : "crop")}
        aria-label={mode === 2 ? "采集终端装配结构示意" : "稻穗随风摆动的田野"}
      />
      {failed && <span className="unavailable">当前设备不支持三维展示</span>}
    </>
  );
}
