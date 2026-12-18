"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { nav, isTech } from "./data";
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="垄上田园首页">
      <svg width="32" viewBox="0 0 32 32" aria-hidden="true">
        <image href="/icon.svg" width="32" height="32" />
      </svg>
      <span>垄上田园</span>
    </a>
  );
}
export function Header() {
  const [open, toggle] = useState(false);
  const path = usePathname(),
    area = isTech(path.slice(1))
      ? "/technology/"
      : path.startsWith("/cases")
        ? "/#cases"
        : path.startsWith("/services")
          ? "/learning/"
          : "/" + path.split("/")[1] + (path === "/" ? "" : "/");
  return (
    <header>
      <div className="bar">
        <Brand />
        <nav className={open ? "show" : ""}>
          {nav.slice(1).map(([url, label]) => (
            <a
              key={url}
              href={url}
              aria-current={url === area ? "page" : undefined}
              onClick={() => toggle(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a href="/contact/" className="contact">
          联系合作
        </a>
        <button
          className="mobile"
          aria-expanded={open}
          aria-label="导航菜单"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
