"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAIN_NAV } from "./mainNav";
import { MyDayButton } from "./MyDay";
import styles from "./Nav.module.css";
import dk from "./NavDark.module.css";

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
  const headerRef = useRef<HTMLElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  // The Knowledge section is a night sky: there the bar is espresso and gold and
  // runs straight into the dark hero below. Every other page keeps the cream bar.
  const dark = pathname?.startsWith("/knowledge") ?? false;
  // Opening the phone menu unfolds the group you are in (e.g. Insider's Guide on a guide page).
  const openMenu = () => {
    if (!menuOpen) setMobileGroup(links?.find((l) => (l.children ?? []).some((c) => isActiveLink(c.href, pathname)))?.label ?? null);
    setMenuOpen(!menuOpen);
  };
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

  // Knowledge: the section tabs stick right under this bar, whatever its height.
  useEffect(() => {
    const el = headerRef.current;
    if (!dark || !el) return;
    const root = document.documentElement;
    const inner = el.firstElementChild as HTMLElement | null;
    if (!inner) return;
    // the bar row plus the header's own padding, not the phone menu that opens inside it
    const set = () => {
      const cs = getComputedStyle(el);
      root.style.setProperty("--kn-bar", `${Math.round(inner.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom))}px`);
    };
    const ro = new ResizeObserver(set);
    ro.observe(inner);
    set();
    return () => { ro.disconnect(); root.style.removeProperty("--kn-bar"); };
  }, [dark]);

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
      if (e.key === "Escape") { setMenuOpen(false); burgerRef.current?.focus(); return; }
      // Keep Tab inside the open menu (and its close button) on phones.
      if (e.key !== "Tab" || !headerRef.current) return;
      const items = Array.from(headerRef.current.querySelectorAll<HTMLElement>("[data-trap] a[href], [data-trap] button:not([disabled]), button[data-burger]"))
        .filter((el) => el.offsetParent !== null);
      if (items.length < 2) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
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
    <header ref={headerRef} className={`${styles.nav} ${solid ? styles.solid : ""} ${dark ? dk.dark : ""}`} data-tone={dark ? "dark" : undefined}>
      <div className={styles.inner}>
        <Link href={brandHref} className={styles.brand} data-nav="brand">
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
          <nav className={styles.links} data-nav="links">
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
                          data-active={active || undefined}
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
                          data-active={active || undefined}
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
                      data-nav="ddmenu"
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
                  data-active={active || undefined}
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
            data-nav="cta"
          >
            {ctaLabel}
          </Link>
          <MyDayButton className={`${styles.cart} ${dark ? dk.cart : ""}`} />
        </div>
        {hasLinks && (
          <button
            type="button"
            ref={burgerRef}
            className={styles.burger}
            data-burger=""
            data-nav="burger"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={openMenu}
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
          data-nav="mobile"
          data-trap=""
          // closed: out of the tab order and hidden from screen readers
          inert={!menuOpen}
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
                          data-active={isGroupActive(l, pathname) || undefined}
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
                        data-active={isActiveLink(c.href, pathname) || undefined}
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
                  data-active={active || undefined}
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
            data-nav="mobilecta"
            onClick={(e) => {
              setMenuOpen(false);
              toCtaStart(e);
            }}
          >
            {ctaLabel}
          </Link>
          {/* the visitor's day, under the call to action: opens the drawer */}
          <MyDayButton
            className={`${styles.mobileDay} ${dark ? dk.mobileDay : ""}`}
            labelled
            onOpen={() => setMenuOpen(false)}
          />
        </div>
      )}
    </header>
  );
}
