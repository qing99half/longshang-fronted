import { host, live } from "./data";
export const dynamic = "force-static";
export default function robots() {
  return live
    ? {
        rules: [
          { userAgent: "*", allow: "/", disallow: "/api/" },
          { userAgent: "OAI-SearchBot", allow: "/", disallow: "/api/" },
        ],
        sitemap: host + "/sitemap.xml",
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
