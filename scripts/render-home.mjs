import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { App } from "../src/home/app.mjs";
import {
  calendarUrl,
  docsUrl,
  faqItems,
  formatMetric,
  grantsUrl,
  metrics,
  socialUrl,
  team,
  telegramUrl,
} from "../src/home/content.mjs";

export function renderBody() {
  return renderToString(createElement(App));
}

export function renderGuide() {
  return [
    "# Superteam Germany",
    "",
    "> " + faqItems[0].paragraphs[0],
    "",
    "## Programs and events",
    "",
    "- [Events on Luma](" + calendarUrl + ") for upcoming public dates, venues and registration.",
    "- [Grants on Superteam Earn](" + grantsUrl + ") for current funding opportunities and eligibility.",
    "- [BuildStation](https://de.superteam.fun/buildstation) for the 2026 hackathon guide and submission checklist.",
    "- [Solana Summit Germany](https://de.superteam.fun/solana-summit-germany) for the 2026 Berlin event.",
    "",
    "## Community impact",
    "",
    "| Measure | Total |",
    "| --- | --- |",
    ...metrics.map((metric) => "| " + metric.title + " | " + formatMetric(metric) + " |"),
    "",
    "## Team",
    "",
    ...team.map((member) => "- [" + member.name + "](" + member.xUrl + "), " + member.role),
    "",
    "## Official resources",
    "",
    "- [Website](https://de.superteam.fun/)",
    "- [Frequently asked questions](https://de.superteam.fun/#faq)",
    "- [Community documentation](" + docsUrl + ")",
    "- [Blog](https://de.superteam.fun/blog)",
    "- [Research and insights](https://de.superteam.fun/insights)",
    "- [Telegram](" + telegramUrl + ")",
    "- [X](" + socialUrl + ")",
    "",
  ].join("\n");
}
