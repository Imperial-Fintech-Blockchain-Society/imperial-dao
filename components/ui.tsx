import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { links, type EventPhoto } from "@/lib/content";
import type { ReactNode } from "react";
export function Arrow({ down = false }: { down?: boolean }) {
  return down ? (
    <ArrowDown size={18} aria-hidden="true" />
  ) : (
    <ArrowUpRight size={18} aria-hidden="true" />
  );
}
export function Button({
  href,
  children,
  secondary = false,
  className = "",
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`button ${secondary ? "button-secondary" : ""} ${className}`}
    >
      {children}
      <Arrow />
    </Link>
  );
}
export function Label({
  children,
  light = false,
}: {
  children: ReactNode;
  light?: boolean;
}) {
  return (
    <p className={`eyebrow ${light ? "light" : ""}`}>
      <span />
      {children}
    </p>
  );
}
export function PageIntro({
  label,
  title,
  children,
}: {
  label: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="page-intro container">
      <Label>{label}</Label>
      <h1>{title}</h1>
      <div className="intro-description">{children}</div>
    </section>
  );
}
export function JoinSection({ photo }: { photo?: EventPhoto }) {
  return (
    <section className="join-section">
      <div
        className={photo ? "container join-inner has-photo" : "container join-inner"}
      >
        <div className="reveal">
          <h2>
            Curiosity is all
            <br />
            you need to start.
          </h2>
          <p>
            Find your people. Challenge an idea. Build something that matters.
          </p>
        </div>
        <div className="join-actions">
          <Button href={links.membership}>Become a member</Button>
          <a href={links.whatsapp} className="text-link">
            Join our WhatsApp community <Arrow />
          </a>
        </div>
        {photo && (
          <Image
            className="join-photo reveal"
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 1001px) 520px, (min-width: 761px) min(560px, calc(100vw - 72px)), calc(100vw - 40px)"
          />
        )}
      </div>
    </section>
  );
}
export function EmptyState({
  title,
  children,
  icon,
}: {
  title: string;
  children: ReactNode;
  icon: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{children}</p>
      <a className="text-link" href={links.whatsapp}>
        Stay in the loop <Arrow />
      </a>
    </div>
  );
}
