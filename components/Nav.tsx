"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAIN_NAV } from "./mainNav";
import { MyDayButton } from "./MyDay";
import styles from "./Nav.module.css";

// parentLink: the group's own label is a real link to its hub page (crawlable,
// one click), and the dropdown opens on hover or from the caret.
export type NavLink = {
  href: string;
  label: string;
  blurb?: string;
  children?: NavLink[];
  parentLink?: boolean;
};

function isActiveLink(href: string, pathname: string) {
  if (href.startsWith("#") || href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isGroupActive(link: NavLink, pathname: string) {
  if (isActiveLink(link.href, pathname)) return true;
  return (link.children ?? []).some((c) => isActiveLink(c.href, pathname));
}

export default function Nav({
  scrollAware = true,
  links = MAIN_NAV,
  ctaHref,
  ctaLabel,
  brandHref = "/",
}: {
  scrollAware?: boolean;
  links?: NavLink[];
  ctaHref: string;
  ctaLabel: string;
  brandHref?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  // mobile menu: groups (Property, Experiences) start folded
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const pathname = usePathname();
  const menuId = useId();
  // The call to action always lands on the start of its page. A link to the
  // page you are already on would not move, so there it scrolls back to the top.
  const toCtaStart = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (ctaHref === pathname) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMenuOpen(false);
    setOpenDropdown(null);
    setMobileGroup(null);
  }

  useEffect(() => {
    if (!scrollAware) return;
    function onScroll() {
      setScrolled(window.scrollY > 60);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollAware]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const solid = !scrollAware || scrolled || menuOpen;
  const hasLinks = Boolean(links && links.length > 0);

  return (
    <header className={`${styles.nav} ${solid ? styles.solid : ""}`}>
      <div className={styles.inner}>
        <Link href={brandHref} className={styles.brand}>
          <Image
            className={styles.brandMark}
            src="/images/logo-emblem.png"
            alt="Luxor Rising emblem"
            width={32}
            height={32}
          />
          Luxor<span> Rising</span>
        </Link>
        {hasLinks && (
          <nav className={styles.links}>
            {links!.map((l) => {
              const active = isGroupActive(l, pathname);
              if (l.children && l.children.length > 0) {
                return (
                  <div className={styles.dd} key={l.label}>
                    {l.parentLink ? (
                      <span className={styles.ddSplit}>
                        <Link
                          href={l.href}
                          className={`${styles.ddToggle} ${active ? styles.active : ""}`}
                          aria-current={
                            isActiveLink(l.href, pathname) ? "page" : undefined
                          }
                        >
                          {l.label}
                        </Link>
                        <button
                          type="button"
                          className={`${styles.ddToggle} ${styles.ddCaretBtn}`}
                          aria-haspopup="true"
                          aria-expanded={openDropdown === l.label}
                          aria-label={`More in ${l.label}`}
                          onClick={() =>
                            setOpenDropdown((v) =>
                              v === l.label ? null : l.label,
                            )
                          }
                          onBlur={(e) => {
                            if (
                              !e.currentTarget
                                .closest(`.${styles.dd}`)
                                ?.contains(e.relatedTarget as Node)
                            ) {
                              setOpenDropdown(null);
                            }
                          }}
                        >
                          <span className={styles.caret}>▾</span>
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={`${styles.ddToggle} ${active ? styles.active : ""}`}
                        aria-haspopup="true"
                        aria-expanded={openDropdown === l.label}
                        onClick={() =>
                          setOpenDropdown((v) =>
                            v === l.label ? null : l.label,
                          )
                        }
                        onBlur={(e) => {
                          if (
                            !e.currentTarget.parentElement?.contains(
                              e.relatedTarget as Node,
                            )
                          ) {
                            setOpenDropdown(null);
                          }
                        }}
                      >
                        {l.label} <span className={styles.caret}>▾</span>
                      </button>
                    )}
                    <div
                      className={`${styles.ddMenu} ${openDropdown === l.label ? styles.ddOpen : ""}`}
                    >
                      {l.children.map((c) => (
                        <Link
                          key={c.href}
                          href={c.href}
                          onClick={() => setOpenDropdown(null)}
                        >
                          {c.label}
                          {c.blurb && <small>{c.blurb}</small>}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={active ? styles.active : undefined}
                  aria-current={active ? "page" : undefined}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        )}
        {/* The call to action with the visitor's day attached on its right: one
            group, so the bar keeps its proportions. The basket square appears once
            something is picked and opens the drawer. */}
        <div className={styles.ctaGroup}>
          <Link
            href={ctaHref}
            onClick={toCtaStart}
            className={`${styles.cta} ${hasLinks ? styles.ctaCollapsible : ""}`}
          >
            {ctaLabel}
          </Link>
          <MyDayButton className={styles.cart} />
        </div>
        {hasLinks && (
          <button
            type="button"
            className={styles.burger}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span
              className={`${styles.burgerBar} ${menuOpen ? styles.burgerBarOpen : ""}`}
            />
          </button>
        )}
      </div>

      {hasLinks && (
        <div
          id={menuId}
          className={styles.mobileMenu}
          style={{ maxHeight: menuOpen ? "calc(100dvh - 4.5rem - var(--promo-offset, 0px))" : 0, opacity: menuOpen ? 1 : 0 }}
        >
          <nav className={styles.mobileLinks}>
            {links!.map((l) => {
              if (l.children && l.children.length > 0) {
                return (
                  <div key={l.label} className={styles.mobileGroup}>
                    <div className={styles.mobileGroupHead}>
                      {l.parentLink || l.href ? (
                        <Link
                          href={l.href}
                          className={`${styles.mobileGroupLink} ${isGroupActive(l, pathname) ? styles.active : ""}`}
                          onClick={() => setMenuOpen(false)}
                        >
                          {l.label}
                        </Link>
                      ) : (
                        <span className={styles.mobileGroupLink}>{l.label}</span>
                      )}
                      <button
                        type="button"
                        className={styles.mobileGroupToggle}
                        aria-expanded={mobileGroup === l.label}
                        aria-label={`${mobileGroup === l.label ? "Hide" : "Show"} ${l.label} links`}
                        onClick={() => setMobileGroup((g) => (g === l.label ? null : l.label))}
                      >
                        <span aria-hidden="true" />
                      </button>
                    </div>
                    {mobileGroup === l.label && l.children.map((c) => (
                      <Link
                        key={c.href}
                        href={c.href}
                        className={`${styles.mobileSub} ${isActiveLink(c.href, pathname) ? styles.active : ""}`}
                        onClick={() => setMenuOpen(false)}
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                );
              }
              const active = isActiveLink(l.href, pathname);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={active ? styles.active : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
          <Link
            href={ctaHref}
            className={`btn btn-primary ${styles.mobileCta}`}
            onClick={(e) => {
              setMenuOpen(false);
              toCtaStart(e);
            }}
          >
            {ctaLabel}
          </Link>
          {/* the visitor's day, under the call to action: opens the drawer */}
          <MyDayButton
            className={styles.mobileDay}
            labelled
            onOpen={() => setMenuOpen(false)}
          />
        </div>
      )}
    </header>
  );
}
