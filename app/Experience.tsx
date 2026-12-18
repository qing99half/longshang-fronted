"use client";
import { useState, useEffect, useRef } from "react";
import Scene from "./Scene";
import {
  ArrowUpRight,
  Printer,
  Presentation,
  ArrowLeft,
  ArrowRight,
  X,
} from "lucide-react";
const tours = [
  [
    [
      "出发 · 湖南湘潭",
      "从湘潭出发，走进韶山的村落和姜畲的农田。团队在两地开展了红色文旅与农事研学活动。",
    ],
    [
      "春播 · 认领一垄田",
      "认识作物的种子，画出播种位置。下一次回到同一垄田，寻找刚出土的新芽。",
    ],
    [
      "夏管 · 田间观察",
      "比较向阳和背阴处的叶片与土壤。用探头记录两个测点的含水率。",
    ],
    ["秋收 · 动手实践", "跟随农户辨认成熟的作物，分组体验采收、称量和分拣。"],
    [
      "冬藏 · 整理手账",
      "把观察卡按时间排序，用一张图讲清楚作物从种子到收获的变化。",
    ],
    [
      "返校 · 分享与复盘",
      "每组展示一个有证据支持的发现，再留下一个想回到田间验证的问题。",
    ],
  ],
  [
    [
      "巡田 · 观察间隔",
      "在两次现场巡查之间，采集终端定时记录空气与土壤的变化。",
    ],
    [
      "接入 · 双路采集",
      "一侧是采集五项指标的气象盒，另一侧是采集四项指标的土壤探头。",
    ],
    [
      "装配 · 三层结构",
      "旋转模型，查看上盖、主板与底壳的相对位置。三维结构为原理示意。",
    ],
    [
      "读取 · 主控板",
      "主控板定时读取两组数据，核对单位与有效性，保留采样时间。",
    ],
    [
      "通信 · 数据上报",
      "蜂窝通信模块通过 4G 网络传输采样结果，设备状态与环境读数分别上报。",
    ],
    [
      "复查 · 回到现场",
      "曲线出现缺口时，先检查采样时间、设备与探头，再结合田间实测结果安排下一步。",
    ],
  ],
];
const term = ["春播", "夏管", "秋收", "冬藏"];
const tasks = [
  "辨认种子，标记播种位置，画出萌芽的样子。",
  "观察叶片和垄沟，比较向阳与背阴处的土壤。",
  "辨认成熟的果实，记录采收、称量与分拣过程。",
  "整理农具和全年观察卡，讨论来年种植安排。",
];
export function Experience({
  tech,
  title,
  tag,
  desc,
}: {
  tech: boolean;
  title: string;
  tag: string;
  desc: string;
}) {
  const [time, setTime] = useState(0),
    [amount, open] = useState(0.47),
    [offline, change] = useState(false),
    [recovered, recover] = useState(false);
  const [rain, setRain] = useState(false);
  const [step, setStep] = useState(-1);
  const opener = useRef<HTMLButtonElement>(null),
    closer = useRef<HTMLButtonElement>(null);
  const tour = tours[Number(tech)],
    presenting = step >= 0;
  useEffect(() => {
    if (!presenting) return;
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStep(-1);
      if (e.key === "ArrowRight") setStep((n) => Math.min(5, n + 1));
      if (e.key === "ArrowLeft") setStep((n) => Math.max(0, n - 1));
    };
    closer.current?.focus();
    window.addEventListener("keydown", handle);
    return () => {
      window.removeEventListener("keydown", handle);
      opener.current?.focus();
    };
  }, [presenting]);
  return (
    <>
      <section
        className={
          "hero study " +
          (tech ? "hardware" : "learning") +
          (presenting ? " presenting" : "")
        }
      >
        <div className="product">
          <Scene
            mode={tech ? 2 : 1}
            focus={step}
            amount={presenting ? [0, 0.28, 0.88, 0.66, 0.42, 0][step] : amount}
            season={presenting ? [0, 0, 1, 2, 3, 1][step] : time}
          />
        </div>
        {presenting ? (
          <>
            <button
              ref={closer}
              className="closeTour"
              onClick={() => setStep(-1)}
            >
              <X size={18} /> 退出讲解
            </button>
            <div className="heroText" aria-live="polite">
              <div className="eyebrow">
                {title}　{step + 1} / 6
              </div>
              <h1>{tour[step][0]}</h1>
              <p>{tour[step][1]}</p>
              <div className="actions">
                <button
                  className="pill"
                  disabled={!step}
                  onClick={() => setStep(step - 1)}
                >
                  <ArrowLeft size={18} />
                  上一页
                </button>
                <button
                  className="pill bright"
                  onClick={() => setStep(step === 5 ? -1 : step + 1)}
                >
                  {step === 5 ? "完成讲解" : "下一页"}
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="heroText">
              <h1>{title}</h1>
              <p>{desc}</p>
              {tech ? (
                <div className="tabs">
                  {["整机", "半展开", "全展开"].map((label, i) => (
                    <button
                      key={label}
                      aria-pressed={amount === [0, 0.47, 1][i]}
                      onClick={() => open([0, 0.47, 1][i])}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="tabs">
                  {term.map((t, i) => (
                    <button
                      key={t}
                      aria-pressed={time === i}
                      onClick={() => setTime(i)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
              <a className="textLink" href="#work">
                {tech ? "查看异常处理演示" : "查看课程安排"}{" "}
              </a>
            </div>
            <button
              ref={opener}
              className="tourTrigger"
              onClick={() => setStep(0)}
            >
              <Presentation size={18} />
              演示模式
            </button>
          </>
        )}
      </section>
      <section className="wrap lab" id="work">
        <div className="eyebrow">
          {tech ? "土壤含水率 · 模拟数据" : "研学行程示例"}
        </div>
        {tech ? (
          <>
            <h2>传感器异常与数据处理</h2>
            <p aria-live="polite">
              {offline
                ? "08:10　探头断线，上次有效采样为 08:00。"
                : recovered
                  ? "08:20　恢复连接，新增有效读数。08:10 的缺口保留。"
                  : "08:10　探头在线，查看一次土壤含水率变化。"}
            </p>
            <svg
              className="chart"
              viewBox="0 0 560 140"
              role="img"
              aria-label="土壤体积含水率变化示例，缺测时不连线"
            >
              <path
                d="M36 40H525M36 80H525M36 120H525"
                stroke="#547363"
                strokeDasharray="4 5"
              />
              <path
                d={
                  "M36 109L132 84L240 90" +
                  (!offline && !recovered ? "L360 60" : "")
                }
                stroke="#146345"
                fill="none"
                strokeWidth="3"
              />
              {[
                [36, 109],
                [132, 84],
                [240, 90],
                ...(!offline && !recovered ? [[360, 60]] : []),
                ...(recovered ? [[480, 42]] : []),
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="5" fill="#146345" />
              ))}
            </svg>
            <p>
              08:00　23.8 %VWC　 /　08:10　
              {offline || recovered ? "缺测" : "24.0 %VWC"}
              {recovered ? "　 /　08:20　24.1 %VWC" : ""}
            </p>
            <button
              className="pill bright"
              onClick={() => {
                recover(offline);
                change(!offline && !recovered);
              }}
            >
              {offline ? "恢复连接" : recovered ? "重新演示" : "模拟断线"}
            </button>
          </>
        ) : (
          <>
            <h2>{term[time]} · 半日观察行程</h2>
            <div className="tabs">
              {term.map((t, i) => (
                <button
                  key={t}
                  aria-pressed={time === i}
                  onClick={() => setTime(i)}
                >
                  {t}
                </button>
              ))}
            </div>
            <p>09:00　分组，领取观察卡，了解当季农事。</p>
            <p aria-live="polite">
              09:30　
              {rain
                ? "雨天备选，利用已有记录讨论农事。如场地不适合则改期。"
                : tasks[time]}
            </p>
            <p>10:30　整理记录，每组讲述一个发现。</p>
            <label className="rain">
              <input
                type="checkbox"
                checked={rain}
                onChange={(e) => setRain(e.target.checked)}
              />{" "}
              查看雨天备选
            </label>
            <div className="plan">
              <label>
                参与团体
                <select defaultValue="高校班级">
                  <option>高校班级</option>
                  <option>亲子家庭</option>
                  <option>社区团体</option>
                </select>
              </label>
              <label>
                预计人数
                <input type="number" min="1" defaultValue={20} />
              </label>
              <label>
                意向日期
                <input type="date" />
              </label>
            </div>
            <p>行程草案，需另行确认农时、场地与接待安排。</p>
            <button className="pill bright" onClick={() => window.print()}>
              <Printer size={18} /> 打印行程草案
            </button>
          </>
        )}
      </section>
    </>
  );
}
export function Contact() {
  const [topic, select] = useState("活动研学"),
    [status, update] = useState("");
  useEffect(() => {
    if (location.search.includes("technology")) select("农业科技");
  }, []);
  return (
    <form
      method="post"
      action="/api/contact"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        update("提交中");
        try {
          const r = await fetch(form.action, {
            method: "POST",
            body: new URLSearchParams(
              new FormData(form) as unknown as Record<string, string>,
            ),
          });
          if (r.status === 201 && (await r.json()).saved) {
            form.reset();
            update("已收到你的合作需求。");
          } else
            update(
              r.status === 429
                ? "请求较多，请稍后重试。"
                : "提交未成功，请检查内容或稍后再试。",
            );
        } catch {
          update("网络异常，未能确认提交结果。");
        }
      }}
    >
      <label>
        合作方向
        <select
          name="topic"
          value={topic}
          onChange={(e) => select(e.target.value)}
        >
          <option>活动研学</option>
          <option>农业科技</option>
          <option>基地共建</option>
        </select>
      </label>
      <label>
        联系方式
        <input
          name="contact"
          placeholder="手机号或电子邮箱"
          required
          minLength={6}
          maxLength={120}
        />
      </label>
      <label>
        需求说明
        <textarea
          name="message"
          maxLength={1200}
          required
          minLength={3}
          placeholder={
            topic === "活动研学"
              ? "例如团体类型、预计人数与意向月份"
              : "例如场地与监测需求"
          }
        />
      </label>
      <p>信息仅用于本次合作对接。请勿提交学生名单、证件等个人资料。</p>
      <button
        type="submit"
        className="pill bright"
        disabled={status === "提交中"}
      >
        提交需求 <ArrowUpRight size={18} />
      </button>{" "}
      <output aria-live="polite">{status}</output>
    </form>
  );
}
