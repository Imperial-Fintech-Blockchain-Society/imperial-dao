"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { links } from "@/lib/content";
export function Mark() {
  return (
    <svg
      width="29"
      height="32"
      viewBox="0 0 29 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14.5 1 28 8.5v15L14.5 31 1 23.5v-15L14.5 1Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="m1 8.5 13.5 8L28 8.5M14.5 16.5V31M7.5 5 21 12.5v15M21.5 5 8 12.5v15"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="ImperialDAO home">
          <Mark />
          <span>
            Imperial<span className="brand-light">DAO</span>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {["About", "Research", "Events", "Software"].map((item) => (
            <Link
              key={item}
              href={`/${item.toLowerCase()}`}
              aria-current={
                pathname === `/${item.toLowerCase()}` ? "page" : undefined
              }
            >
              {item}
            </Link>
          ))}
        </nav>
        <a className="header-join" href={links.membership}>
          Become a member <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <button
          className="menu-button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav
          id="mobile-nav"
          className="mobile-nav container"
          aria-label="Mobile navigation"
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
        >
          {["Home", "About", "Research", "Events", "Software"].map((item) => (
            <Link
              key={item}
              href={item === "Home" ? "/" : `/${item.toLowerCase()}`}
              aria-current={
                pathname === (item === "Home" ? "/" : `/${item.toLowerCase()}`)
                  ? "page"
                  : undefined
              }
            >
              {item}
              <ArrowUpRight size={18} />
            </Link>
          ))}
          <a href={links.membership}>
            Become a member
            <ArrowUpRight size={18} />
          </a>
        </nav>
      )}
    </header>
  );
}
