"use client";
import { useRef, useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Move3d } from "lucide-react";
export default function Scene({
  mode,
  season = 1,
  amount = 0.76,
  focus = -1,
}: {
  mode: number;
  season?: number;
  amount?: number;
  focus?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const options = useRef({ amount, pause: false, reset: 0, focus });
  const [paused, setPaused] = useState(false),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    options.current.amount = amount;
    options.current.focus = focus;
  }, [amount, focus]);
  useEffect(() => {
    let cleanup: (() => void) | undefined,
      disposed = false;
    const current = canvas.current!;
    function lost() {
      cleanup?.();
      cleanup = undefined;
      setFailed(true);
    }
    current.addEventListener("webglcontextlost", lost);
    import("./renderer")
      .then(({ mount }) => {
        if (!disposed) {
          cleanup = mount(current, mode, season, options.current);
          setFailed(false);
        }
      })
      .catch(() => !disposed && lost());
    return () => {
      disposed = true;
      cleanup?.();
      current.removeEventListener("webglcontextlost", lost);
    };
  }, [mode, season]);
  return (
    <>
      <canvas
        ref={canvas}
        className="scene"
        aria-label={
          [
            "可拖动的三维植物和悬浮土层",
            "可旋转的季节农场模型",
            "可旋转的采集终端结构示意",
          ][mode]
        }
      />
      <div className="drag">
        {failed ? (
          <span>当前设备无法显示三维场景，可继续浏览下方内容</span>
        ) : (
          <>
            <Move3d size={17} />
            拖动旋转
            <button
              title="重置视角"
              aria-label="重置视角"
              onClick={() => options.current.reset++}
            >
              <RotateCcw size={14} />
            </button>
            <button
              title={paused ? "播放动效" : "暂停动效"}
              aria-label={paused ? "播放动效" : "暂停动效"}
              onClick={() => {
                options.current.pause = !paused;
                setPaused(!paused);
              }}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </>
        )}
      </div>
    </>
  );
}
