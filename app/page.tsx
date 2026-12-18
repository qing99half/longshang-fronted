import { Hero } from "./Hero";
import { ArrowUpRight, ArrowRight, Sprout, Cpu, MapPin } from "lucide-react";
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
      <section className="wrap" id="explore">
        <div className="eyebrow">01　/　EXPLORE</div>
        <h2>一片田野，两种探索</h2>
        <div className="duo">
          {["learning", "technology"].map((slug, index) => (
            <a key={slug} className="feature" href={"/" + slug + "/"}>
              {index ? <Cpu /> : <Sprout />}
              <small>{pages[slug].tag}</small>
              <h3>
                {pages[slug].title}
                <ArrowUpRight />
              </h3>
              <p>{pages[slug].desc}</p>
              <strong>
                {index ? "拆解田间采集终端" : "探索四季农场"}{" "}
                <ArrowRight size={18} />
              </strong>
            </a>
          ))}
        </div>
      </section>
      <section className="wrap cases" id="cases">
        <div className="eyebrow">02　/　FIELD NOTES</div>
        <h2>实践案例</h2>
        <p>
          2025 年，我们在韶山开展 3 场红色文旅活动，在姜畲开展 1
          场农文旅研学活动，合计服务百余人次。
        </p>
        {cases.map((slug, i) => (
          <a key={slug} href={"/" + slug + "/"}>
            <small>
              <MapPin size={16} /> 湖南 · {i ? "姜畲" : "韶山"}
            </small>
            <h3>{pages[slug].title}</h3>
            <ArrowUpRight />
          </a>
        ))}
      </section>
      <section className="wrap partner">
        <div className="eyebrow">03　/　OPEN CLASS</div>
        <h2>雨后，土壤里的水去哪了？</h2>
        <p>在一堂 90 分钟的科学课里，用探头和观察卡记录雨后的土地。</p>
        <a className="pill bright" href="/learning/field-class/">
          查看课程示例 <ArrowUpRight size={16} />
        </a>
      </section>
    </>
  );
}
