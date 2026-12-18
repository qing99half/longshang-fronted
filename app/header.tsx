"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { nav, isTech } from "./data";
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="垄上田园首页">
      <svg viewBox="0 0 58 52" fill="none" width="51">
        <g fill="currentColor">
          <path d="M29 27C29 13 38 5 54 4c-4 14-14 21-25 23M25 24C13 24 6 18 3 8c15 0 21 7 22 16" />
        </g>
        <g stroke="currentColor" strokeWidth="4.4" strokeLinecap="round">
          <path d="M4 34q23-14 45 5M12 41q14-9 29 4M23 47q5-3 10 0M37 28l16 4" />
        </g>
      </svg>
      <span>
        垄上田园<small>LONGSHANG</small>
      </span>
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
      <Brand />
      <nav className={open ? "show" : ""}>
        {nav.map(([url, label]) => (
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
        联系合作 <ArrowUpRight size={16} />
      </a>
      <button
        className="mobile"
        aria-expanded={open}
        aria-label="导航菜单"
        onClick={() => toggle(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
