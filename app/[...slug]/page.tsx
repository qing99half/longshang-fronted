import { pages, metrics, news, host, isTech } from "../data";
import { Contact, Experience } from "../Experience";
import { Company } from "../Company";
import { ChevronRight } from "lucide-react";
type Params = { params: Promise<{ slug: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(pages).map((k) => ({ slug: k.split("/") }));
}
export async function generateMetadata({ params }: Params) {
  const k = (await params).slug.join("/"),
    page = pages[k];
  return {
    title: page.title,
    description: page.desc,
    alternates: { canonical: "/" + k + "/" },
    openGraph: {
      title: page.title + " · 垄上田园",
      description: page.desc,
      url: host + "/" + k + "/",
    },
  };
}
export default async function Detail({ params }: Params) {
  const k = (await params).slug.join("/"),
    data = pages[k],
    tech = isTech(k),
    experience = k === "technology" || k === "learning",
    parent = tech ? "technology" : "learning";
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { name: "垄上田园", item: host + "/" },
              { name: data.title, item: host + "/" + k + "/" },
            ].map((x, i) => ({ ...x, "@type": "ListItem", position: i + 1 })),
          }),
        }}
      />
      {experience ? (
        <Experience tech={tech} {...data} />
      ) : (
        <section className="wrap title">
          <div className="eyebrow">{data.tag}</div>
          <h1>{data.title}</h1>
          <p>{data.desc}</p>
          {k === "contact" && (
            <>
              <Company />
              <Contact />
            </>
          )}
        </section>
      )}
      <article className="wrap details">
        {k === "guides/nine-metrics" && (
          <table>
            <caption>气象盒与土壤探头实测项目</caption>
            <thead>
              <tr>
                <th>来源</th>
                <th>指标</th>
                <th>单位</th>
                <th>用途</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map(([a, b, c], i) => (
                <tr key={a}>
                  <td>{i < 5 ? "气象盒" : "土壤探头"}</td>
                  <td>{a}</td>
                  <td>{b}</td>
                  <td>{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {data.blocks.map(([heading, text]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
        {k === "cases/jiangshe" && (
          <a className="textLink" href={news}>
            外部报道 · 红网 2026.09.30 ↗
          </a>
        )}
        {k !== "contact" && (
          <div className="actions">
            <a
              className="pill dark"
              href={k === "about" ? "/contact/" : "/contact/?topic=" + parent}
            >
              {tech
                ? "预约技术演示"
                : k === "about"
                  ? "联系合作"
                  : "咨询团体研学"}
            </a>
            {!experience && k !== "about" && (
              <a className="pill" href={"/" + parent + "/"}>
                {tech ? "查看采集终端" : "查看研学行程"}
              </a>
            )}
          </div>
        )}
        <div className="more">
          <div className="eyebrow">相关内容</div>
          {data.links.map((slug) => (
            <a key={slug} href={"/" + slug + "/"}>
              {pages[slug].title}
              <ChevronRight size={20} />
            </a>
          ))}
        </div>
      </article>
    </>
  );
}
