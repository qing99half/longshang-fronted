"use client";
import { useRef } from "react";
import { CirclePlay, X } from "lucide-react";
import Scene from "./Scene";

export function Hero() {
  return (
    <section className="hero home">
      <Scene mode={0} />
      <div className="heroText">
        <h1>垄上田园</h1>
        <p>智慧农业与农文旅研学</p>
        <div className="links">
          <a href="/technology/">农业科技</a>
          <a href="/learning/">活动研学</a>
        </div>
      </div>
    </section>
  );
}
export function Film() {
  const dialog = useRef<HTMLDialogElement>(null),
    film = useRef<HTMLVideoElement>(null);
  return (
    <>
      <button
        className="film"
        onClick={() => {
          dialog.current?.showModal();
          film.current?.play().catch(() => {});
        }}
      >
        观看品牌短片 <CirclePlay size={19} />
      </button>
      <dialog
        ref={dialog}
        onClose={() => film.current?.pause()}
        aria-label="两次巡田之间"
      >
        <button aria-label="关闭短片" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <video ref={film} controls preload="none" playsInline src="/film.mp4" />
        <p>《两次巡田之间》　终端采样与数据缺测演示</p>
      </dialog>
    </>
  );
}
