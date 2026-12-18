import { company, email, phones } from "./Company";
import { Hero, Film } from "./Hero";
import Scene from "./Scene";
import { host, cases, pages } from "./data";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                name: "垄上田园",
                legalName: company,
                email,
                telephone: phones,
                url: host,
                "@id": host + "/#team",
                description: "源起湘潭大学的农业科技与活动研学团队",
              },
              {
                "@type": "WebSite",
                name: "垄上田园",
                url: host,
                publisher: { "@id": host + "/#team" },
              },
            ],
          }),
        }}
      />
      <Hero />

      <section className="showcase hardware">
        <div>
          <h2>田间数据采集终端</h2>
          <p>一台终端，记录九项气象与土壤指标。</p>
          <div className="links">
            <a href="/technology/">了解农业科技</a>
            <a href="/guides/nine-metrics/">查看监测指标</a>
          </div>
        </div>
        <div className="product">
          <Scene mode={2} />
        </div>
        <small>设备结构示意</small>
      </section>
      <section className="showcase learning">
        <Scene mode={1} />
        <div>
          <h2>活动研学</h2>
          <p>红色文旅、劳动教育与农事体验</p>
          <div className="links">
            <a href="/learning/">查看活动</a>
            <a href="/learning/field-class/">查看课程示例</a>
          </div>
        </div>
      </section>
      <section className="wrap results">
        <h2>项目实践</h2>
        <dl>
          {[
            ["4", "场", "2025 年文旅与研学活动"],
            ["100", "余人次", "2025 年活动参与人次"],
            ["9", "项", "环境监测指标"],
            ["2", "路", "气象盒与土壤探头接入"],
          ].map(([n, u, label]) => (
            <div key={n}>
              <dt>{label}</dt>
              <dd>
                {n}
                <span>{u}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="wrap cases" id="cases">
        <h2>实践案例</h2>
        <div className="caseList">
          {cases.map((slug, i) => (
            <article key={slug}>
              <small>湖南 · {i ? "湘潭" : "韶山"}</small>
              <h3>{i ? "我在姜畲有丘田" : "韶山红色文旅"}</h3>
              <p>
                {i
                  ? "2026 年 9 月，团队与姜农发公司签约，围绕研学实践、客源组织和农产品产销对接开展合作。"
                  : pages[slug].desc}
              </p>
              <div className="links">
                <a
                  aria-label={i ? "查看姜畲案例" : "查看韶山案例"}
                  href={"/" + slug + "/"}
                >
                  查看案例
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap partner">
        <h2>关于垄上田园</h2>
        <p>垄上田园源起于湘潭大学，开展农业物联网技术研发与农文旅研学服务。</p>
        <div className="links">
          <a href="/about/">了解团队</a>
          <a href="/contact/">联系合作</a>
          <Film />
        </div>
      </section>
    </>
  );
}
