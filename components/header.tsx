"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { links } from "@/lib/content";
export function Mark() {
  // Full shield at 46 px tall; the width follows the 1240:1672 aspect ratio.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/shield-navy.svg" alt="" width={34} height={46} />;
}
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header className="site-header" data-scrolled={scrolled || undefined}>
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="ImperialDAO home">
          <Mark />
          <span className="brand-word">ImperialDAO</span>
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
