import { host, pages } from "./data";
export const dynamic = "force-static";
export default function sitemap() {
  return ["", ...Object.keys(pages)].map((s) => ({
    url: host + "/" + (s ? s + "/" : ""),
  }));
}
