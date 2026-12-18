"use client";
import { useState, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Play,
  X,
  ArrowUpRight,
  ChevronDown,
  BookOpen,
  ScanLine,
} from "lucide-react";
import Scene from "./Scene";
const slides = [
  [
    "LONGSHANG  ·  HUNAN, CHINA",
    "用科技读懂田野",
    "把课堂带到田间",
    "从农业物联网到田野研学，连接土地与人的每一次探索。",
  ],
  [
    "FIELD EDUCATION",
    "跟着农时",
    "走进田野课堂",
    "走进姜畲的农田与韶山的村落，让每次观察都有收获。",
  ],
  [
    "FIELD TECHNOLOGY",
    "两次巡田之间",
    "田里发生了什么？",
    "从土壤探头到气象盒，追踪九项环境指标的变化。",
  ],
];
export function Hero() {
  const [i, select] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null),
    film = useRef<HTMLVideoElement>(null);
  const [label, line1, line2, detail] = slides[i];
  return (
    <section className="hero">
      <Scene mode={i} />
      <div className="heroText" key={i} aria-live="polite">
        <div className="eyebrow">{label}</div>
        <h1>
          {line1}
          <br />
          <em>{line2}</em>
        </h1>
        <p>{detail}</p>
        <div className="actions">
          <a
            className="pill bright"
            href={i === 2 ? "/technology/" : "/learning/"}
          >
            {i === 2 ? <ScanLine size={19} /> : <BookOpen size={19} />}
            {i === 2 ? "探索农业科技" : "走进活动研学"}{" "}
            <ArrowUpRight size={18} />
          </a>
          <a className="pill" href={i === 2 ? "/learning/" : "/technology/"}>
            {i === 2 ? <BookOpen size={19} /> : <ScanLine size={19} />}
            {i === 2 ? "走进活动研学" : "探索农业科技"}{" "}
            <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
      <div className="heroFoot">
        <div className="controls">
          <button aria-label="上一幕" onClick={() => select((i + 2) % 3)}>
            <ArrowLeft />
          </button>
          <button aria-label="下一幕" onClick={() => select((i + 1) % 3)}>
            <ArrowRight />
          </button>
          <b>0{i + 1}</b>
          <span>
            <i style={{ width: ((i + 1) / 3) * 100 + "%" }} />
          </span>
          03
        </div>
        <a className="scroll" href="#explore">
          向下探索 <ChevronDown size={16} />
        </a>
        <button
          className="film"
          onClick={() => {
            dialog.current?.showModal();
            film.current?.play().catch(() => {});
          }}
        >
          <span>
            <Play fill="currentColor" size={16} />
          </span>
          品牌短片 <small>00:30</small>
        </button>
      </div>
      <dialog
        ref={dialog}
        onClose={() => film.current?.pause()}
        aria-label="品牌短片 两次巡田之间"
      >
        <button aria-label="关闭短片" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <video ref={film} controls preload="none" playsInline src="/film.mp4" />
        <p>
          《两次巡田之间》　采集终端将田间信号转为曲线，断线时留下缺口。画面与读数为技术示意。
        </p>
      </dialog>
    </section>
  );
}
