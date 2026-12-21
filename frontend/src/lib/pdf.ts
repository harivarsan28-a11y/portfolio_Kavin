import { jsPDF } from "jspdf";
import type { PortfolioData, Project, Skill } from "@/types/portfolio";

/* ------------------------------------------------------------------ */
/* Colour palette & helpers                                            */
/* ------------------------------------------------------------------ */

type RGB = [number, number, number];

const COPPER: RGB = [200, 90, 58];
const AMBER: RGB = [232, 146, 72];
const EMERALD: RGB = [5, 150, 105];
const INDIGO: RGB = [79, 70, 229];
const GOLDEN: RGB = [217, 119, 6];
const INK: RGB = [28, 26, 24];
const BODY: RGB = [72, 68, 62];
const MUTED: RGB = [138, 131, 120];
const SIDEBAR_BG: RGB = [251, 244, 239];
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];

const CATEGORY_COLORS: Record<string, RGB> = {
  frontend: INDIGO,
  backend: GOLDEN,
  database: EMERALD,
  "database & cloud": EMERALD,
};
const EXTRA_COLORS: RGB[] = [COPPER, [219, 39, 119], [8, 145, 178], [124, 58, 237]];

function mix(a: RGB, b: RGB, t: number): RGB {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function hexToRgb(hex: string | null | undefined, fallback: RGB): RGB {
  const m = /^#?([0-9a-f]{6})$/i.exec((hex ?? "").trim());
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** The built-in PDF fonts only cover Latin-1: map/strip anything else so nothing prints as garbage. */
function clean(text: string | null | undefined): string {
  return (text ?? "")
    .replace(/\u00D4\u00C7\u00F6/g, "\u2014") // em dash mis-imported as CP437 text
    .replace(/\u00D4\u00C7\u00F4/g, "\u2013") // en dash mis-imported as CP437 text
    .replace(/\s*\u2014\s*/g, " - ")
    .replace(/\u2013/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, "\u00B7")
    .replace(/\u2026/g, "...")
    .replace(/[^\n\x20-\x7E\xA0-\xFF]/g, "")
    .trim();
}

function displayUrl(url: string | null | undefined): string {
  return clean(url)
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "");
}

function gradientRect(doc: jsPDF, x: number, y: number, w: number, h: number, from: RGB, to: RGB) {
  const steps = Math.max(2, Math.round(w / 3));
  const sw = w / steps;
  for (let i = 0; i < steps; i++) {
    const c = mix(from, to, i / (steps - 1));
    doc.setFillColor(c[0], c[1], c[2]);
    doc.rect(x + i * sw, y, sw + 0.5, h, "F");
  }
}

function layoutPills(doc: jsPDF, items: string[], maxW: number, padX: number, gap: number) {
  let x = 0;
  let row = 0;
  const out: { text: string; x: number; row: number; w: number }[] = [];
  for (const text of items) {
    const w = doc.getTextWidth(text) + padX * 2;
    if (x > 0 && x + w > maxW) {
      row++;
      x = 0;
    }
    out.push({ text, x, row, w });
    x += w + gap;
  }
  return { items: out, rows: items.length ? row + 1 : 0 };
}

/* ------------------------------------------------------------------ */
/* Résumé / CV                                                         */
/* ------------------------------------------------------------------ */

export function buildResumePdf(data: PortfolioData): jsPDF {
  const { profile, skills, experiences, projects } = data;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 36;
  const bottom = H - 50;

  const fill = (c: RGB) => doc.setFillColor(c[0], c[1], c[2]);
  const stroke = (c: RGB) => doc.setDrawColor(c[0], c[1], c[2]);
  const ink = (c: RGB) => doc.setTextColor(c[0], c[1], c[2]);
  const font = (style: "normal" | "bold" | "italic", size: number) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
  };
  const wrap = (text: string, w: number) => (text ? (doc.splitTextToSize(text, w) as string[]) : []);
  const writeLines = (arr: string[], x: number, y: number, lh: number) =>
    arr.forEach((l, i) => doc.text(l, x, y + i * lh));

  const name = clean(profile.full_name) || "Curriculum Vitae";

  /* ---------- Header band ---------- */
  const headerH = 116;
  gradientRect(doc, 0, 0, W, headerH, COPPER, AMBER);
  fill(mix(AMBER, WHITE, 0.22));
  doc.circle(W - 30, 14, 52, "F");
  fill(mix(AMBER, WHITE, 0.35));
  doc.circle(W - 118, headerH - 14, 16, "F");

  fill(WHITE);
  doc.circle(M + 28, headerH / 2, 28, "F");
  font("bold", 24);
  ink(COPPER);
  doc.text(name.charAt(0).toUpperCase(), M + 28, headerH / 2 + 8.5, { align: "center" });

  const hx = M + 70;
  const headAvail = W - hx - 140;
  let nameSize = 24;
  font("bold", nameSize);
  while (doc.getTextWidth(name.toUpperCase()) > headAvail && nameSize > 14) {
    nameSize -= 1;
    font("bold", nameSize);
  }
  ink(WHITE);
  doc.text(name.toUpperCase(), hx, 50);

  font("normal", 10.5);
  doc.text(clean(profile.tagline).toUpperCase(), hx, 67);

  const avail = clean(profile.availability_status);
  if (avail) {
    font("bold", 7.5);
    const aw = doc.getTextWidth(avail) + 24;
    fill(WHITE);
    doc.roundedRect(hx, 77, aw, 15, 7.5, 7.5, "F");
    fill(EMERALD);
    doc.circle(hx + 9, 84.5, 2.6, "F");
    ink(COPPER);
    doc.text(avail, hx + 16, 87.2);
  }

  /* ---------- Sidebar (page 1) ---------- */
  const sideW = 184;
  fill(SIDEBAR_BG);
  doc.rect(0, headerH, sideW, H - headerH, "F");
  const sx = 24;
  const sw = sideW - 46;
  let sy = headerH + 30;

  const sideHeading = (title: string, color: RGB) => {
    fill(color);
    doc.roundedRect(sx, sy - 8, 3, 10, 1.5, 1.5, "F");
    font("bold", 9.5);
    ink(INK);
    doc.text(title.toUpperCase(), sx + 9, sy, { charSpace: 0.6 });
    sy += 16;
  };

  sideHeading("Contact", COPPER);
  const twitter = profile.twitter_url && profile.twitter_url !== profile.github_url ? profile.twitter_url : null;
  const contacts: { label: string; value: string; url?: string; color: RGB }[] = [
    { label: "Location", value: clean(profile.location), color: COPPER },
    {
      label: "Email",
      value: clean(profile.email),
      url: profile.email ? `mailto:${profile.email}` : undefined,
      color: GOLDEN,
    },
    { label: "GitHub", value: displayUrl(profile.github_url), url: profile.github_url ?? undefined, color: [36, 41, 47] },
    { label: "LinkedIn", value: displayUrl(profile.linkedin_url), url: profile.linkedin_url ?? undefined, color: [10, 102, 194] },
    { label: "X / Twitter", value: displayUrl(twitter), url: twitter ?? undefined, color: [8, 145, 178] },
  ].filter((c) => c.value) as { label: string; value: string; url?: string; color: RGB }[];

  for (const c of contacts) {
    fill(c.color);
    doc.circle(sx + 3, sy - 2.4, 3, "F");
    font("bold", 6.8);
    ink(MUTED);
    doc.text(c.label.toUpperCase(), sx + 11, sy, { charSpace: 0.5 });
    font("normal", 8.3);
    ink(BODY);
    const vl = wrap(c.value, sw - 11);
    writeLines(vl, sx + 11, sy + 10.5, 10);
    if (c.url) doc.link(sx + 11, sy + 2, sw - 11, vl.length * 10, { url: c.url });
    sy += 10.5 + vl.length * 10 + 7;
  }

  sy += 8;
  sideHeading("Highlights", AMBER);
  const stats: [number, string, RGB][] = [
    [profile.years_experience, "Years Experience", COPPER],
    [profile.projects_completed, "Projects Completed", INDIGO],
    [profile.happy_clients, "Happy Clients", EMERALD],
  ];
  for (const [num, label, color] of stats) {
    fill(mix(color, WHITE, 0.86));
    doc.roundedRect(sx, sy - 4, sw, 26, 5, 5, "F");
    fill(color);
    doc.rect(sx, sy - 4, 3, 26, "F");
    font("bold", 14);
    ink(color);
    doc.text(`${num}+`, sx + 11, sy + 14);
    font("normal", 8);
    ink(BODY);
    doc.text(label, sx + 46, sy + 12.5);
    sy += 32;
  }

  sy += 8;
  sideHeading("Skills", EMERALD);
  const groups = new Map<string, Skill[]>();
  for (const s of skills) {
    const key = clean(s.category) || "Other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(s);
  }
  let gi = 0;
  outer: for (const [cat, list] of groups) {
    const color = CATEGORY_COLORS[cat.toLowerCase()] ?? EXTRA_COLORS[gi % EXTRA_COLORS.length];
    gi++;
    if (sy > bottom - 30) break;
    font("bold", 7.5);
    ink(color);
    doc.text(cat.toUpperCase(), sx, sy, { charSpace: 0.5 });
    sy += 12;
    for (const s of list) {
      if (sy > bottom - 12) break outer;
      const pct = Math.max(0, Math.min(100, Number(s.proficiency) || 0));
      font("normal", 8);
      ink(BODY);
      doc.text(wrap(clean(s.name), sw - 26)[0] ?? "", sx, sy);
      font("bold", 7);
      ink(MUTED);
      doc.text(`${pct}%`, sx + sw, sy, { align: "right" });
      fill(mix(color, WHITE, 0.82));
      doc.roundedRect(sx, sy + 3.5, sw, 3.5, 1.75, 1.75, "F");
      fill(color);
      doc.roundedRect(sx, sy + 3.5, Math.max(4, (sw * pct) / 100), 3.5, 1.75, 1.75, "F");
      sy += 18;
    }
    sy += 5;
  }

  /* ---------- Main column (flows onto further pages) ---------- */
  let mx = sideW + 24;
  let mw = W - mx - M;
  let ry = headerH + 30;

  const newPage = () => {
    doc.addPage();
    gradientRect(doc, 0, 0, W, 6, COPPER, AMBER);
    mx = M;
    mw = W - 2 * M;
    ry = 46;
  };

  /** Measures a block first; moves it to a fresh page if it would not fit, then draws it. */
  const place = (render: (dry: boolean) => number, keepWith = 0) => {
    const h = render(true);
    if (ry + h + keepWith > bottom && ry > 60) newPage();
    ry += render(false);
  };

  const heading = (title: string, color: RGB) => (dry: boolean) => {
    if (!dry) {
      font("bold", 12.5);
      ink(INK);
      doc.text(title.toUpperCase(), mx, ry, { charSpace: 0.8 });
      gradientRect(doc, mx, ry + 6, 46, 2.6, color, AMBER);
    }
    return 28;
  };

  // Profile
  const bio = clean(profile.bio);
  if (bio) {
    place(heading("Profile", COPPER), 40);
    place((dry) => {
      font("normal", 9.3);
      const l = wrap(bio, mw);
      if (!dry) {
        ink(BODY);
        writeLines(l, mx, ry, 13.5);
      }
      return l.length * 13.5 + 16;
    });
  }

  // Experience
  if (experiences.length) {
    place(heading("Experience", AMBER), 70);
    for (const exp of experiences) {
      place((dry) => {
        const tx = mx + 16;
        const tw = mw - 16;
        const dotC = exp.is_current ? EMERALD : COPPER;
        const period = clean(exp.period);
        font("bold", 7.2);
        const pw = period ? doc.getTextWidth(period) + 14 : 0;
        font("bold", 10.2);
        const roleL = wrap(clean(exp.role), tw - pw - 8);
        font("normal", 8.8);
        const sumL = wrap(clean(exp.summary), tw);
        font("normal", 8.5);
        const hl = exp.highlights.map((h) => wrap(clean(h), tw - 10)).filter((l) => l.length);
        const h =
          roleL.length * 12.5 +
          12.5 +
          (sumL.length ? sumL.length * 12 + 3 : 0) +
          hl.reduce((a, l) => a + l.length * 11.5 + 2, 0) +
          14;

        if (!dry) {
          stroke(mix(COPPER, WHITE, 0.7));
          doc.setLineWidth(1);
          doc.line(mx + 4, ry + 2, mx + 4, ry + h - 8);
          fill(WHITE);
          doc.circle(mx + 4, ry - 3.5, 4.8, "F");
          fill(dotC);
          doc.circle(mx + 4, ry - 3.5, 3.4, "F");

          let y = ry;
          font("bold", 10.2);
          ink(INK);
          writeLines(roleL, tx, y, 12.5);
          if (period) {
            fill(mix(dotC, WHITE, 0.85));
            doc.roundedRect(tx + tw - pw, y - 9.5, pw, 13, 6.5, 6.5, "F");
            font("bold", 7.2);
            ink(dotC);
            doc.text(period, tx + tw - pw / 2, y - 0.6, { align: "center" });
          }
          y += roleL.length * 12.5;

          const comp = clean(exp.company);
          font("bold", 8.6);
          ink(COPPER);
          doc.text(comp, tx, y);
          const loc = clean(exp.location);
          if (loc) {
            const cw = doc.getTextWidth(comp);
            font("normal", 8.3);
            ink(MUTED);
            doc.text(`  \u00B7  ${loc}`, tx + cw, y);
          }
          y += 12.5;

          if (sumL.length) {
            font("normal", 8.8);
            ink(BODY);
            writeLines(sumL, tx, y, 12);
            y += sumL.length * 12 + 3;
          }

          font("normal", 8.5);
          for (const l of hl) {
            fill(mix(COPPER, WHITE, 0.25));
            doc.circle(tx + 3, y - 2.8, 1.6, "F");
            ink(BODY);
            writeLines(l, tx + 10, y, 11.5);
            y += l.length * 11.5 + 2;
          }
        }
        return h;
      });
    }
  }

  // Projects
  if (projects.length) {
    place(() => 10);
    // keep the heading on the same page as (at least) the first project card
    place(heading("Selected Projects", INDIGO), 180);
    for (const p of projects) {
      place((dry) => {
        const color = hexToRgb(p.gradient_from, COPPER);
        const dark = mix(color, BLACK, 0.3);
        const pad = 12;
        const ix = mx + pad + 4;
        const iw = mw - pad * 2 - 4;
        const cat = clean(p.category).toUpperCase();
        font("bold", 6.8);
        const cw = cat ? doc.getTextWidth(cat) + 12 : 0;
        font("bold", 10.5);
        const titleL = wrap(clean(p.title), iw - cw - 8);
        font("italic", 8.5);
        const subL = wrap(clean(p.subtitle), iw);
        font("normal", 8.7);
        const descL = wrap(clean(p.description), iw);
        font("normal", 8.4);
        const csL = wrap(clean(p.full_case_study), iw);
        font("bold", 7);
        const pills = layoutPills(doc, p.metrics.map(clean).filter(Boolean), iw, 6, 5);
        font("normal", 7.8);
        const stack = p.tech_stack.map(clean).filter(Boolean);
        const stackL = stack.length ? wrap(`Stack: ${stack.join("  \u00B7  ")}`, iw) : [];

        const body = (draw: boolean): number => {
          let y = ry + 13;
          if (draw) {
            font("bold", 10.5);
            ink(INK);
            writeLines(titleL, ix, y, 13);
            if (cat) {
              fill(mix(color, WHITE, 0.8));
              doc.roundedRect(ix + iw - cw, y - 9, cw, 12.5, 6, 6, "F");
              font("bold", 6.8);
              ink(dark);
              doc.text(cat, ix + iw - cw / 2, y - 0.6, { align: "center" });
            }
          }
          y += titleL.length * 13;
          if (subL.length) {
            if (draw) {
              font("italic", 8.5);
              ink(dark);
              writeLines(subL, ix, y, 11);
            }
            y += subL.length * 11 + 3;
          }
          if (descL.length) {
            if (draw) {
              font("normal", 8.7);
              ink(BODY);
              writeLines(descL, ix, y, 12);
            }
            y += descL.length * 12 + 2;
          }
          if (csL.length) {
            if (draw) {
              font("normal", 8.4);
              ink(BODY);
              writeLines(csL, ix, y, 11.5);
            }
            y += csL.length * 11.5 + 2;
          }
          if (pills.rows) {
            y += 3;
            if (draw) {
              font("bold", 7);
              for (const it of pills.items) {
                const py = y + it.row * 17;
                fill(mix(color, WHITE, 0.82));
                doc.roundedRect(ix + it.x, py - 9, it.w, 13, 6.5, 6.5, "F");
                ink(dark);
                doc.text(it.text, ix + it.x + it.w / 2, py - 0.5, { align: "center" });
              }
            }
            y += pills.rows * 17;
          }
          if (stackL.length) {
            if (draw) {
              font("normal", 7.8);
              ink(MUTED);
              writeLines(stackL, ix, y, 10.5);
            }
            y += stackL.length * 10.5;
          }
          return y;
        };

        const top = ry - 2;
        const cardH = body(false) - top + pad - 9;
        if (!dry) {
          fill(mix(color, WHITE, 0.93));
          doc.roundedRect(mx, top, mw, cardH, 8, 8, "F");
          gradientRect(doc, mx, top + 6, 4, cardH - 12, color, color);
          body(true);
        }
        return cardH + 12;
      });
    }
  }

  /* ---------- Footer on every page ---------- */
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    stroke(mix(COPPER, WHITE, 0.6));
    doc.setLineWidth(0.6);
    const fx = i === 1 ? sideW + 24 : M;
    doc.line(fx, H - 32, W - M, H - 32);
    font("normal", 7.5);
    ink(MUTED);
    doc.text(`${name}  \u00B7  Curriculum Vitae`, fx, H - 20);
    doc.text(`Page ${i} of ${total}`, W - M, H - 20, { align: "right" });
  }

  return doc;
}

function resumeFileName(data: PortfolioData) {
  const safe = data.profile.full_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${safe || "resume"}-resume-cv.pdf`;
}

/** Downloads the colourful résumé as a PDF file. */
export function downloadResumePdf(data: PortfolioData) {
  buildResumePdf(data).save(resumeFileName(data));
}

/** Opens the browser print dialog for the same PDF (falls back to a new tab, then a download). */
export function printResumePdf(data: PortfolioData) {
  const doc = buildResumePdf(data);
  const url = String(doc.output("bloburl"));
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;";
  frame.onload = () => {
    window.setTimeout(() => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } catch {
        const win = window.open(url, "_blank");
        if (!win) doc.save(resumeFileName(data));
      }
    }, 250);
  };
  frame.src = url;
  document.body.appendChild(frame);
  window.setTimeout(() => {
    frame.remove();
    URL.revokeObjectURL(url);
  }, 120000);
}

export function downloadProjectPdf(project: Project, ownerName: string) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(110, 110, 110);
  doc.text(`CASE STUDY REPORT  |  ${project.category.toUpperCase()}  |  BY ${ownerName.toUpperCase()}`, margin, y);
  y += 22;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(35, 35, 35);
  const titleLines = doc.splitTextToSize(project.title, maxWidth) as string[];
  doc.text(titleLines, margin, y);
  y += titleLines.length * 24 + 4;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(95, 95, 95);
  const subLines = doc.splitTextToSize(project.subtitle, maxWidth) as string[];
  doc.text(subLines, margin, y);
  y += subLines.length * 14 + 14;

  doc.setDrawColor(190, 190, 190);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(35, 35, 35);
  doc.text("PROJECT OVERVIEW", margin, y);
  y += 15;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(70, 70, 70);
  const descLines = doc.splitTextToSize(project.description, maxWidth) as string[];
  doc.text(descLines, margin, y);
  y += descLines.length * 14 + 18;

  if (project.full_case_study) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(35, 35, 35);
    doc.text("ARCHITECTURE & ENGINEERING NOTES", margin, y);
    y += 15;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(70, 70, 70);
    const csLines = doc.splitTextToSize(project.full_case_study, maxWidth) as string[];
    doc.text(csLines, margin, y);
    y += csLines.length * 14 + 18;
  }

  if (project.metrics.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(35, 35, 35);
    doc.text("MEASURED IMPACT", margin, y);
    y += 15;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(70, 70, 70);
    for (const m of project.metrics) {
      doc.text(`•  ${m}`, margin, y);
      y += 14;
    }
    y += 10;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(35, 35, 35);
  doc.text("TECH STACK", margin, y);
  y += 15;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(70, 70, 70);
  const stackLines = doc.splitTextToSize(project.tech_stack.join("  •  "), maxWidth) as string[];
  doc.text(stackLines, margin, y);

  doc.save(`${project.slug}-case-study.pdf`);
}
