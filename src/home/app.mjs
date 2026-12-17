import React, { useEffect, useRef, useState } from "react";
import {
  pillars,
  metrics,
  team,
  partners,
  summitPhotos,
  faqItems,
  calendarUrl,
  grantsUrl,
  docsUrl,
  socialUrl,
  telegramUrl,
  formatMetric,
} from "./content.mjs";

const e = React.createElement;
const Shader = React.lazy(() => import("./shader.mjs"));
const Posts = React.lazy(() => import("./posts.mjs"));

// A missing widget or unavailable WebGL context must never unmount the page.
class OptionalWidget extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : e(React.Suspense, { fallback: null }, this.props.children);
  }
}

function HeroNav({ interactive }) {
  const menuRef = useRef(null);
  const toggleRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const closeOnDesktop = () => {
      if (window.innerWidth > 1040) setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, [menuOpen]);
  useEffect(() => {
    if (menuOpen) menuRef.current?.querySelector("a")?.focus({ preventScroll: true });
  }, [menuOpen]);
  const closeMenu = () => setMenuOpen(false);
  return e(
    "nav",
    { className: "hero-nav campaign-nav", "aria-label": "Primary" },
    e(
      "a",
      { className: "brand", href: "#", "aria-label": "Superteam Germany home" },
      e("img", { src: "https://de.superteam.fun/images/stLogoWithIcon.svg", alt: "" }),
    ),
    e(
      "div",
      { className: "navlinks" },
      e(
        "div",
        {
          className: "mobile-navigation" + (menuOpen ? " is-open" : ""),
          id: "mobile-navigation",
          ref: menuRef,
        },
        ...[
          ["#what-we-do", "What We Do"],
          ["#events", "Events"],
          ["#team", "Team"],
          ["#faq", "FAQ"],
        ].map(([href, label], index) =>
          e(
            "a",
            { key: href, href, className: "desktop-nav-link", onClick: closeMenu },
            label,
            e("span", { "aria-hidden": "true", "data-index": String(index + 1).padStart(2, "0") }),
          ),
        ),
        e(
          "a",
          {
            className: "desktop-nav-link community-link mobile-join",
            href: telegramUrl,
            target: "_blank",
            rel: "noreferrer",
            onClick: closeMenu,
          },
          "Join Us ↗",
        ),
      ),
      e(
        "a",
        { className: "primary-cta", href: "/buildstation" },
        "Global Hackathon",
        e("span", { "aria-hidden": "true" }, "→"),
      ),
      interactive
        ? e(
            "button",
            {
              className: "mobile-menu-toggle",
              ref: toggleRef,
              type: "button",
              "aria-expanded": menuOpen,
              "aria-controls": "mobile-navigation",
              "aria-label": menuOpen ? "Close navigation" : "Open navigation",
              onClick: () => setMenuOpen((open) => !open),
            },
            e("span", { className: "mobile-menu-icon", "aria-hidden": "true" }),
          )
        : e(
            "a",
            { className: "mobile-menu-toggle", href: "#footer", "aria-label": "Skip to navigation" },
            e("span", { className: "mobile-menu-icon", "aria-hidden": "true" }),
          ),
    ),
  );
}

function useSectionReveals() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const selectors = [
      ".impact-stat",
      ".section-label",
      ".what-we-do-intro",
      ".pillars",
      ".events-copy",
      ".luma-shell",
      ".summit-header",
      ".summit-gallery",
      ".team-header",
      ".team-card",
      ".partners-header",
      ".partners-marquee",
      ".love-header",
      ".faq-aside",
      ".faq-list",
      ".newsletter-inner",
      ".site-footer-main",
    ];
    // Avoid hiding content that was already painted while scripts were loading.
    const items = [...document.querySelectorAll(selectors.join(","))].filter(
      (item) => item.getBoundingClientRect().top >= window.innerHeight,
    );
    items.forEach((item, index) => {
      item.classList.add("reveal-item");
      item.style.setProperty("--reveal-delay", (index % 4) * 70 + "ms");
    });
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }),
      { threshold: 0.12, rootMargin: "0px 0px -8%" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
}
const heroImg = (cls, src, srcSet, sizes, alt, fetchPriority = "auto") =>
  e(
    "figure",
    { className: `tile ${cls}` },
    e("img", {
      src,
      srcSet,
      sizes,
      alt,
      width: 3,
      height: 2,
      loading: "eager",
      decoding: "async",
      fetchpriority: fetchPriority,
    }),
  );
function CountUp({ value, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const [current, setCurrent] = useState(null);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) return;
    let frame;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        const started = performance.now();
        const tick = (now) => {
          const progress = Math.min(Math.max(0, now - started) / 1200, 1);
          setCurrent(progress < 1 ? Math.round(value * (1 - Math.pow(1 - progress, 3))) : null);
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.35 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [value]);
  // Only the final value is text. CSS paints the transient digits.
  return e(
    "span",
    { ref },
    e("span", {
      "aria-hidden": "true",
      className: "impact-animation",
      "data-count": current === null ? undefined : formatMetric({ value: current, prefix, suffix }),
    }),
    e("span", { className: "impact-total" }, formatMetric({ value, prefix, suffix })),
  );
}
function ImpactStrip() {
  return e(
    "section",
    { className: "impact-strip", "aria-label": "Superteam Germany impact" },
    e(
      "div",
      { className: "impact-inner" },
      ...metrics.map((metric) =>
        e(
          "article",
          { className: "impact-stat", key: metric.title },
          e("p", { className: "impact-value" }, e(CountUp, metric)),
          e("p", { className: "impact-label" }, metric.title),
          e("p", { className: "impact-copy" }, metric.copy),
        ),
      ),
    ),
  );
}
function WhatWeDo({ interactive }) {
  const [active, setActive] = useState(0);
  return e(
    "section",
    { className: "what-we-do", id: "what-we-do" },
    e(
      "div",
      { className: "section-inner" },
      e("h2", { className: "section-label" }, "What We Do"),
      e(
        "p",
        { className: "what-we-do-intro" },
        "Hands-on support to help builders and founders launch, grow and succeed across the Solana ecosystem.",
      ),
      e(
        "div",
        { className: interactive ? "pillars" : "pillars static-pillars" },
        ...pillars.map(({ title, image, description }, index) => {
          const expanded = !interactive || active === index;
          const controls = interactive
            ? {
                type: "button",
                "aria-label": title,
                "aria-expanded": expanded,
                onMouseEnter: () => setActive(index),
                onFocus: () => setActive(index),
                onClick: () => setActive(index),
              }
            : {};
          return e(
            interactive ? "button" : "article",
            { key: title, className: expanded ? "pillar active" : "pillar", ...controls },
            e("div", { className: "pillar-bg", style: { backgroundImage: "url(" + image + ")" } }),
            e(
              "div",
              { className: "collapsed-label", "aria-hidden": true },
              e("span", { className: "number" }, String(index + 1).padStart(2, "0")),
              e("span", { className: "vertical", "data-label": title }),
            ),
            e("div", { className: "expanded-content" }, e("h3", null, title), e("p", null, description)),
          );
        }),
      ),
    ),
  );
}

function Events() {
  return e(
    "section",
    { className: "events-section", id: "events" },
    e(
      "div",
      { className: "events-inner" },
      e(
        "div",
        { className: "events-layout" },
        e(
          "div",
          { className: "events-copy" },
          e("h2", null, "Join us for our upcoming events."),
          e(
            "p",
            { className: "events-intro" },
            "Join builders, founders and operators at Superteam Germany gatherings across the country.",
          ),
          e(
            "a",
            { className: "luma-link", href: calendarUrl, target: "_blank", rel: "noreferrer" },
            "View all on Luma ↗",
          ),
        ),
        e(
          "div",
          null,
          e(
            "div",
            { className: "luma-shell" },
            e("iframe", {
              src: "https://luma.com/embed/calendar/cal-rMdmYCRWtrzLUwa/events",
              width: "600",
              height: "450",
              frameBorder: "0",
              allowFullScreen: true,
              "aria-hidden": "false",
              tabIndex: "0",
              title: "Upcoming Superteam Germany events",
              loading: "lazy",
            }),
          ),
        ),
      ),
    ),
  );
}

function XMark() {
  return e(
    "svg",
    { viewBox: "0 0 24 24", "aria-hidden": "true" },
    e("path", {
      d: "M13.71 10.62 20.41 3h-1.59l-5.82 6.62L8.35 3H3l7.03 10.01L3 21h1.59l6.15-6.99L15.65 21H21l-7.29-10.38Zm-2.18 2.47-.71-.99-5.67-7.93h2.44l4.57 6.39.71.99 5.95 8.32h-2.44l-4.85-6.78Z",
    }),
  );
}
function LinkedInMark() {
  return e(
    "svg",
    { viewBox: "0 0 24 24", "aria-hidden": "true" },
    e("path", {
      d: "M5.34 3.5A2.34 2.34 0 1 1 5.34 8a2.34 2.34 0 0 1 0-4.5ZM3.32 9.66h4.04V21H3.32V9.66Zm6.58 0h3.87v1.55h.05c.54-1.02 1.86-2.09 3.83-2.09 4.1 0 4.86 2.7 4.86 6.21V21h-4.04v-5.02c0-1.2-.02-2.74-1.67-2.74-1.67 0-1.93 1.31-1.93 2.65V21H9.9V9.66Z",
    }),
  );
}

function SummitPhotoRow({ photos, reverse = false }) {
  const sequence = reverse ? [...photos].reverse() : photos;
  const renderCycle = (duplicate) =>
    e(
      "div",
      {
        className: "summit-photo-cycle",
        "aria-hidden": duplicate ? "true" : undefined,
        key: duplicate ? "duplicate" : "primary",
      },
      ...sequence.map((photo, index) =>
        e(
          "figure",
          { className: "summit-photo", key: `${duplicate ? "duplicate" : "primary"}-${photo.src}` },
          e("img", {
            src: photo.src,
            alt: duplicate ? "" : photo.alt,
            loading: index < 3 && !duplicate ? "eager" : "lazy",
            decoding: "async",
          }),
        ),
      ),
    );
  return e(
    "div",
    { className: "summit-photo-marquee" },
    e("div", { className: "summit-photo-track" }, renderCycle(false), renderCycle(true)),
  );
}

function SummitRecap() {
  return e(
    "section",
    { className: "summit-section", id: "summit" },
    e(
      "div",
      { className: "summit-inner" },
      e(
        "div",
        { className: "summit-header" },
        e(
          "div",
          null,
          e("h2", { className: "summit-heading" }, "Solana Summit Germany"),
          e(
            "p",
            { className: "summit-intro" },
            "Germany’s flagship Solana gathering—bringing builders, founders and institutions together in Berlin.",
          ),
        ),
        e(
          "a",
          {
            className: "summit-link",
            href: "https://de.superteam.fun/solana-summit-germany",
            target: "_blank",
            rel: "noreferrer",
          },
          "Explore the Summit ↗",
        ),
      ),
    ),
    e(
      "div",
      { className: "summit-gallery", role: "region", "aria-label": "Solana Summit Germany photo highlights" },
      e(SummitPhotoRow, { photos: summitPhotos }),
    ),
    e(
      "a",
      {
        className: "summit-lambo",
        href: "https://de.superteam.fun/solana-summit-germany",
        target: "_blank",
        rel: "noreferrer",
        "aria-label": "Explore Solana Summit Germany",
      },
      e("img", {
        src: "/images/new-site/summit-gold-aventador-pixel.png",
        alt: "",
        loading: "lazy",
        decoding: "async",
      }),
    ),
  );
}

function Team() {
  return e(
    "section",
    { className: "team-section", id: "team" },
    e(
      "div",
      { className: "team-inner" },
      e(
        "div",
        { className: "team-header" },
        e(
          "div",
          null,
          e("h2", { className: "team-heading" }, "Team"),
          e("p", { className: "team-intro" }, "The team growing Solana across Germany."),
        ),
      ),
      e(
        "div",
        { className: "team-track" },
        ...team.map((member) =>
          e(
            "article",
            { className: "team-card", key: member.name },
            e(
              "div",
              { className: "team-portrait" },
              e("img", {
                src: member.image,
                alt: `Portrait of ${member.name}`,
                style: { objectPosition: member.position },
              }),
              e(
                "div",
                { className: "team-card-copy" },
                e("h3", null, member.name),
                e("p", { className: "team-role" }, member.role),
                e(
                  "div",
                  { className: "team-social-links" },
                  member.xUrl
                    ? e(
                        "a",
                        {
                          className: "team-social-link",
                          href: member.xUrl,
                          target: "_blank",
                          rel: "noreferrer",
                          "aria-label": `${member.name} on X`,
                        },
                        e(XMark),
                      )
                    : e(
                        "span",
                        {
                          className: "team-social-link is-placeholder",
                          "aria-label": `${member.name} X profile to be added`,
                          title: "X profile to be added",
                        },
                        e(XMark),
                      ),
                  member.linkedinUrl
                    ? e(
                        "a",
                        {
                          className: "team-social-link",
                          href: member.linkedinUrl,
                          target: "_blank",
                          rel: "noreferrer",
                          "aria-label": `${member.name} on LinkedIn`,
                        },
                        e(LinkedInMark),
                      )
                    : null,
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

function Partners() {
  const renderPartner = (partner, isDuplicate) =>
    e(
      "a",
      {
        className: "partner-link",
        key: `${isDuplicate ? "duplicate" : "primary"}-${partner.name}`,
        href: partner.url,
        target: "_blank",
        rel: "noreferrer",
        title: partner.name,
        "aria-label": `Visit ${partner.name}`,
        "data-partner": partner.name,
        tabIndex: isDuplicate ? -1 : undefined,
      },
      partner.lockup
        ? e(
            "span",
            { className: "partner-lockup" },
            e("img", { className: "partner-logo", src: partner.image, alt: "" }),
            e("span", null, partner.name),
          )
        : e("img", { className: "partner-logo", src: partner.image, alt: isDuplicate ? "" : partner.name }),
    );
  return e(
    "section",
    { className: "partners-section", id: "partners" },
    e(
      "div",
      { className: "partners-inner" },
      e(
        "div",
        { className: "partners-header" },
        e("h2", { className: "partners-heading", id: "partners-heading" }, "Ecosystem Partners"),
        e("p", { className: "partners-intro" }, "Our top-tier collaborators."),
      ),
    ),
    e(
      "div",
      { className: "partners-marquee", role: "region", "aria-labelledby": "partners-heading" },
      e(
        "div",
        { className: "partners-track" },
        e(
          "div",
          { className: "partners-cycle" },
          ...partners.map((partner) => renderPartner(partner, false)),
        ),
        e(
          "div",
          { className: "partners-cycle", "aria-hidden": "true" },
          ...partners.map((partner) => renderPartner(partner, true)),
        ),
      ),
    ),
  );
}

function WallOfLove({ interactive }) {
  return e(
    "section",
    { className: "love-section", id: "wall-of-love", "data-theme": "light" },
    e(
      "div",
      { className: "love-inner" },
      e(
        "div",
        { className: "love-header" },
        e(
          "div",
          null,
          e("h2", { className: "love-heading" }, "Wall of Love"),
          e("p", { className: "love-intro" }, "What our community is saying."),
        ),
        e(
          "a",
          { className: "love-follow", href: socialUrl, target: "_blank", rel: "noreferrer" },
          "Follow @SuperteamDE on X",
          e("span", { "aria-hidden": "true" }, "→"),
        ),
      ),
      interactive ? e(OptionalWidget, null, e(Posts)) : null,
    ),
  );
}

function FAQ() {
  return e(
    "section",
    { className: "faq-section", id: "faq" },
    e(
      "div",
      { className: "faq-inner" },
      e(
        "div",
        { className: "faq-layout" },
        e(
          "div",
          { className: "faq-aside" },
          e("h2", { className: "faq-display" }, "Frequently asked questions."),
          e(
            "p",
            { className: "faq-intro" },
            "Can’t find what you’re looking for? Reach out and we’ll point you in the right direction.",
          ),
          e(
            "a",
            { className: "faq-contact", href: socialUrl, target: "_blank", rel: "noreferrer" },
            "Ask us on X",
            e("span", { "aria-hidden": "true" }, "↗"),
          ),
        ),
        e(
          "div",
          { className: "faq-list" },
          ...faqItems.map((item, index) => {
            return e(
              "details",
              { className: "faq-item", key: item.question, name: "faq", open: index === 0 },
              e(
                "summary",
                { className: "faq-question", id: "faq-question-" + index },
                e("span", null, item.question),
                e("span", { className: "faq-icon", "aria-hidden": "true" }),
              ),
              e(
                "div",
                { className: "faq-panel", id: "faq-answer-" + index },
                e(
                  "div",
                  { className: "faq-answer-clip" },
                  e(
                    "div",
                    { className: "faq-answer" },
                    ...item.paragraphs.map((paragraph, paragraphIndex) =>
                      e("p", { key: paragraphIndex }, paragraph),
                    ),
                    item.bullets
                      ? e("ul", null, ...item.bullets.map((bullet) => e("li", { key: bullet }, bullet)))
                      : null,
                    item.closing ? e("p", null, item.closing) : null,
                  ),
                ),
              ),
            );
          }),
        ),
      ),
    ),
  );
}

function NewsletterCTA({ interactive }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const controllerRef = useRef(null);
  const requestTimeoutRef = useRef(null);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (requestTimeoutRef.current) window.clearTimeout(requestTimeoutRef.current);
      controllerRef.current?.abort();
    },
    [],
  );

  const handleChange = (event) => {
    setEmail(event.target.value);
    if (status === "error") {
      setStatus("idle");
      setMessage("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = email.trim();
    if (!emailPattern.test(value)) {
      setStatus("error");
      setMessage("Enter a valid email address.");
      inputRef.current?.focus();
      return;
    }

    setStatus("loading");
    setMessage("Adding you to the newsletter…");
    try {
      const controller = new AbortController();
      controllerRef.current = controller;
      requestTimeoutRef.current = window.setTimeout(() => controller.abort(), 10000);
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, group: "default" }),
        signal: controller.signal,
      });
      if (response.status !== 201) throw new Error(`Newsletter request failed with ${response.status}`);
      setEmail("");
      setStatus("success");
      setMessage("Thank you for subscribing! Please check your email to confirm your subscription.");
    } catch (error) {
      setStatus("error");
      setMessage(
        "We couldn’t complete your subscription. Please try again or use a different email address.",
      );
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } finally {
      if (requestTimeoutRef.current) window.clearTimeout(requestTimeoutRef.current);
      requestTimeoutRef.current = null;
      controllerRef.current = null;
    }
  };

  const isLoading = status === "loading";
  return e(
    "section",
    { className: "newsletter-section", id: "newsletter" },
    e("div", { className: "newsletter-accent", "aria-hidden": "true" }),
    e(
      "div",
      { className: "newsletter-inner" },
      e("h2", { className: "newsletter-heading" }, "Stay close to what’s happening."),
      e(
        "p",
        { className: "newsletter-copy" },
        "Get upcoming events, opportunities, and community updates from Superteam Germany.",
      ),
      status === "success"
        ? e(
            "div",
            { className: "newsletter-success", role: "status", "aria-live": "polite" },
            e("h3", null, "You’re almost there."),
            e("p", null, message),
          )
        : e(
            React.Fragment,
            null,
            e(
              "form",
              {
                className: `newsletter-form${status === "error" ? " has-error" : ""}`,
                method: "post",
                action: "/api/newsletter",
                onSubmit: handleSubmit,
                noValidate: true,
              },
              e("label", { className: "newsletter-label", htmlFor: "newsletter-email" }, "Email address"),
              e("input", {
                className: "newsletter-input",
                id: "newsletter-email",
                ref: inputRef,
                type: "email",
                name: "email",
                value: email,
                onChange: handleChange,
                placeholder: "Email address",
                autoComplete: "email",
                inputMode: "email",
                required: true,
                disabled: !interactive || isLoading,
                "aria-invalid": status === "error",
                "aria-describedby": "newsletter-status",
              }),
              e(
                "button",
                { className: "newsletter-submit", type: "submit", disabled: !interactive || isLoading },
                isLoading ? "Subscribing…" : "Subscribe",
              ),
            ),
            e(
              "p",
              {
                className: `newsletter-status${status === "error" ? " is-error" : ""}`,
                id: "newsletter-status",
                role: "status",
                "aria-live": "polite",
              },
              interactive ? message : "Enable JavaScript to subscribe to the newsletter.",
            ),
          ),
    ),
  );
}

function Footer() {
  const footerGroups = [
    {
      title: "Navigate",
      links: [
        { label: "What We Do", href: "#what-we-do" },
        { label: "Events", href: "#events" },
        {
          label: "Solana Summit Germany",
          href: "https://de.superteam.fun/solana-summit-germany",
          external: true,
        },
        { label: "Team", href: "#team" },
        { label: "Partners", href: "#partners" },
        { label: "FAQ", href: "#faq" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Global Hackathon", href: "/buildstation", external: false },
        { label: "Grants", href: grantsUrl, external: true },
        { label: "Blog", href: "/blog" },
        { label: "Insights", href: "/insights" },
        { label: "Resources & Docs", href: docsUrl, external: true },
        { label: "Superteam Global", href: "https://superteam.fun", external: true },
      ],
    },
    {
      title: "Connect",
      links: [
        { label: "X", href: socialUrl, external: true },
        { label: "Discord", href: "https://discord.gg/CVwJhHgFfF", external: true },
        { label: "Telegram", href: telegramUrl, external: true },
        { label: "YouTube", href: "https://www.youtube.com/@SuperteamDE", external: true },
      ],
    },
  ];
  return e(
    "footer",
    { className: "site-footer", id: "footer", "aria-labelledby": "footer-heading" },
    e("h2", { className: "site-footer-sr", id: "footer-heading" }, "Footer"),
    e(
      "div",
      { className: "site-footer-inner" },
      e(
        "div",
        { className: "site-footer-main" },
        e(
          "div",
          { className: "site-footer-brand" },
          e(
            "a",
            { href: "#", className: "site-footer-home", "aria-label": "Back to the top" },
            e("img", { src: "https://de.superteam.fun/images/stLogoWithIcon.svg", alt: "Superteam Germany" }),
          ),
          e("p", { className: "site-footer-tagline" }, "Accelerating Internet Capital Markets in Germany."),
        ),
        ...footerGroups.map((group) =>
          e(
            "nav",
            { className: "site-footer-group", key: group.title, "aria-label": group.title },
            e("h3", null, group.title),
            e(
              "ul",
              { className: "site-footer-links" },
              ...group.links.map((link) =>
                e(
                  "li",
                  { key: link.label },
                  e(
                    "a",
                    {
                      className: "site-footer-link",
                      href: link.href,
                      target: link.external ? "_blank" : undefined,
                      rel: link.external ? "noreferrer" : undefined,
                    },
                    link.label,
                    link.external
                      ? e("span", { className: "site-footer-arrow", "aria-hidden": "true" }, "↗")
                      : null,
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
      e(
        "div",
        { className: "site-footer-legal" },
        e("p", null, "© 2026 Superteam Germany. All rights reserved."),
      ),
    ),
  );
}

export function App() {
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  useSectionReveals();
  return e(
    React.Fragment,
    null,
    e(
      "main",
      null,
      e(
        "header",
        { className: "hero" },
        e(
          "div",
          { className: "shader", "aria-hidden": true },
          interactive ? e(OptionalWidget, null, e(Shader)) : null,
        ),
        e("div", { className: "center-protection" }),
        e("div", { className: "bottom-fade" }),
        e(HeroNav, { interactive }),
        e(
          "section",
          { className: "hero-content" },
          e(
            "h1",
            null,
            "Powering the Next Wave ",
            e("br"),
            "of ",
            e("em", null, "Solana Builders"),
            " in Germany",
          ),
          e(
            "a",
            {
              className: "builder-pill",
              href: telegramUrl,
              target: "_blank",
              rel: "noreferrer",
              "aria-label": "Join the Superteam Germany community on Telegram",
            },
            e(
              "span",
              { className: "avatars", "aria-hidden": "true" },
              e("img", {
                src: "/images/hero-optimized/avatar-17-64.webp",
                alt: "",
                width: 26,
                height: 26,
                loading: "eager",
                decoding: "async",
              }),
              e("img", {
                src: "/images/hero-optimized/avatar-13-64.webp",
                alt: "",
                width: 26,
                height: 26,
                loading: "eager",
                decoding: "async",
              }),
              e("img", {
                src: "/images/hero-optimized/avatar-12-64.webp",
                alt: "",
                width: 26,
                height: 26,
                loading: "eager",
                decoding: "async",
              }),
            ),
            e(
              "span",
              null,
              "Join ",
              e("b", null, "1,000+ builders"),
              " ",
              e("span", { className: "builder-pill-arrow", "aria-hidden": "true" }, "↗"),
            ),
          ),
          e(
            "div",
            { className: "collage" },
            heroImg(
              "photo-a",
              "/images/hero-optimized/team-320.webp",
              "/images/hero-optimized/team-320.webp 320w, /images/hero-optimized/team-640.webp 640w, /images/hero-optimized/team-960.webp 960w, /images/hero-optimized/team-1280.webp 1280w",
              "(max-width: 560px) 40vw, (max-width: 800px) 168px, 246px",
              "Superteam Germany team",
            ),
            heroImg(
              "photo-b",
              "/images/hero-optimized/builders-320.webp",
              "/images/hero-optimized/builders-320.webp 320w, /images/hero-optimized/builders-640.webp 640w, /images/hero-optimized/builders-960.webp 960w, /images/hero-optimized/builders-1280.webp 1280w",
              "(max-width: 560px) 36vw, (max-width: 800px) 177px, 260px",
              "Builders celebrating together at a Superteam Germany event",
            ),
            heroImg(
              "photo-c",
              "/images/hero-optimized/frontier-demo-day-640.webp",
              "/images/hero-optimized/frontier-demo-day-640.webp 640w, /images/hero-optimized/frontier-demo-day-1080.webp 1080w, /images/hero-optimized/frontier-demo-day-1600.webp 1600w, /images/hero-optimized/frontier-demo-day-2160.webp 2160w",
              "(max-width: 560px) 74vw, (max-width: 800px) 367px, 540px",
              "Superteam Germany Frontier Demo Day community",
              "high",
            ),
            heroImg(
              "photo-d",
              "/images/hero-optimized/demo-day-320.webp",
              "/images/hero-optimized/demo-day-320.webp 320w, /images/hero-optimized/demo-day-640.webp 640w, /images/hero-optimized/demo-day-960.webp 960w, /images/hero-optimized/demo-day-1280.webp 1280w",
              "(max-width: 560px) 36vw, (max-width: 800px) 177px, 260px",
              "Superteam Germany builders at Demo Day",
            ),
            heroImg(
              "photo-e",
              "/images/hero-optimized/summit-community-320.webp",
              "/images/hero-optimized/summit-community-320.webp 320w, /images/hero-optimized/summit-community-640.webp 640w, /images/hero-optimized/summit-community-960.webp 960w, /images/hero-optimized/summit-community-1280.webp 1280w",
              "(max-width: 560px) 40vw, (max-width: 800px) 168px, 246px",
              "Superteam Germany community at Solana Summit Germany",
            ),
          ),
        ),
      ),
      e(ImpactStrip),
      e(WhatWeDo, { interactive }),
      e(Events),
      e(Team),
      e(Partners),
      e(WallOfLove, { interactive }),
      e(SummitRecap),
      e(FAQ),
      e(NewsletterCTA, { interactive }),
    ),
    e(Footer),
  );
}
