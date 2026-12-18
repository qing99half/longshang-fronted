import "./site.css";
import { host, live, nav } from "./data";
import { Brand, Header } from "./header";
import { Company } from "./Company";
export const metadata = {
  metadataBase: new URL(host),
  title: {
    default: "垄上田园 · 湘潭活动研学与智慧农业",
    template: "%s | 垄上田园",
  },
  description:
    "源起湘潭大学的垄上田园团队，在韶山、姜畲开展农文旅与劳动研学，研发田间采集终端和农场监测工具。",
  robots: { index: live, follow: true },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <link
          rel="preload"
          href="/longshang-serif.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a className="skip" href="#main">
          跳到正文
        </a>
        <Header />
        <main id="main">{children}</main>
        <footer>
          <Brand />
          <div>
            {nav.slice(1).map(([url, name]) => (
              <a key={url} href={url}>
                {name}
              </a>
            ))}
            <a href="/contact/">联系合作</a>
          </div>
          <small>© 2026 垄上田园团队　湖南 · 湘潭</small>
          <Company />
        </footer>
      </body>
    </html>
  );
}
