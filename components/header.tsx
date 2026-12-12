"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ArrowRight, ArrowUpRight } from "lucide-react";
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
  const button = useRef<HTMLButtonElement>(null);
  const brand = useRef<HTMLAnchorElement>(null);
  const mobileNav = useRef<HTMLElement>(null);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  // While the menu is open: lock page scroll, close on Escape (focus returns
  // to the toggle) and close if the viewport grows past the mobile layout.
  // Opening or closing changes the page height, so the hero pin re-measures
  // (hero-crest listens for "site:layout").
  useEffect(() => {
    const announce = () => window.dispatchEvent(new Event("site:layout"));
    if (!open) {
      announce();
      return;
    }
    const html = document.documentElement;
    html.classList.add("menu-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 761px)");
    const onWide = () => {
      if (!wide.matches) return;
      // Focus was inside the menu that is about to go away: keep it on the page.
      if (mobileNav.current?.contains(document.activeElement)) {
        brand.current?.focus();
      }
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    announce();
    return () => {
      html.classList.remove("menu-open");
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header className="site-header" data-scrolled={scrolled || undefined}>
      <div className="container header-inner">
        <Link ref={brand} href="/" className="brand" aria-label="ImperialDAO home">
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
        {/* On phones the label shortens to "Join" so the main action stays in
            the header instead of hiding in the menu. */}
        <a
          className="header-join"
          href={links.membership}
          aria-label="Become a member"
        >
          <span className="join-long">Become a member</span>
          <span className="join-short" aria-hidden="true">
            Join
          </span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <button
          ref={button}
          className="menu-button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      {/* Always rendered so aria-controls resolves; hidden while closed. */}
      <nav
        ref={mobileNav}
        id="mobile-nav"
        className="mobile-nav container"
        aria-label="Mobile navigation"
        hidden={!open}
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
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        ))}
        <a href={links.membership}>
          Become a member
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </nav>
    </header>
  );
}
