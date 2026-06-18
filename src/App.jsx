import React, { useState, useEffect, useMemo } from "react";
import { Moon, Sun, ChevronDown, Quote, AlertTriangle, Dna } from "lucide-react";

/**
 * Evidence-tiered reference on adult neuroplasticity habits.
 * Visual logic: a left-hand "signal rail" encodes evidence strength as a
 * filled/tapering bar, so confidence is something you see, not just read.
 * Light mode = lab-notebook paper; dark mode = after-hours research desk.
 */

const TIERS = [
  {
    id: "tier1",
    label: "Tier 1",
    sub: "Strongest, most consistent evidence",
    signal: 3,
    kind: "do",
    items: [
      {
        title: "Aerobic exercise",
        cadence: "30–40 min, 3–4×/week, moderate intensity",
        body:
          "The single most robustly supported habit on this list. Moderate cardio raises BDNF — the growth factor behind new connections and neuron survival — and measurably grows the hippocampus.",
        stat: "+1–2% hippocampal volume · +5–10% executive function in older adults",
        source: "Frontiers in Neuroscience, 2025 — physical activity & neuroplasticity review",
      },
      {
        title: "Resistance training",
        cadence: "2×/week, progressive load",
        body:
          "Works through a parallel, non-redundant mechanism: muscle-released myokines, not just blood flow. Pairs with cardio rather than substituting for it.",
        stat: "+12–18% cognitive control & memory performance in elderly cohorts",
        source: "Frontiers in Neuroscience, 2025",
      },
      {
        title: "Quality sleep",
        cadence: "7–9 hrs, consistent schedule",
        body:
          "Not passive downtime — NREM sleep replays the day's experiences in the hippocampus for consolidation; REM consolidates skills and emotional memory. Deprivation activates microglia, shifts cytokines pro-inflammatory, and reduces glymphatic (waste-clearance) flow.",
        stat: "Foundational — weakens every other habit on this list if neglected",
        source: "ScienceDirect, 2026 — sleep deprivation neurobiological review",
      },
      {
        title: "Learning a genuinely new, hard skill",
        cadence: "Sustained, effortful, ongoing",
        body:
          "Not puzzles or trivia — real skill acquisition with sustained difficulty builds 'cognitive reserve,' a buffer against decline. The active ingredient is effortful novelty, not the specific skill: language, instrument, sport, all plausibly share the mechanism.",
        stat: "+11.4% memory domain gains vs +0.3% control, in structured training trials",
        source: "PLOS One, 2025 — MTT24.5 cognitive reserve trial",
      },
      {
        title: "Mediterranean / MIND-style diet",
        cadence: "Daily pattern, not supplements",
        body:
          "Backed by randomized trial data, not just observation. The inverse holds too: high-sugar, high-fat diets measurably narrow synaptic structure in the hippocampus, even short-term.",
        stat: "Caveat: isolated omega-3 / polyphenol supplements show inconsistent effects — whole-food pattern matters more than pills",
        source: "PREDIMED trial; Nature Scientific Reports, 2025",
      },
    ],
  },
  {
    id: "tier2",
    label: "Tier 2",
    sub: "Real effects, with more nuance than wellness content admits",
    signal: 2,
    kind: "nuance",
    items: [
      {
        title: "Social connection — but loneliness is the lever, not headcount",
        cadence: "Quality over quantity",
        body:
          "A 2026 study found isolation alone doesn't predict decline — solitude can be entirely healthy. What predicts decline is the subjective feeling of loneliness, which triggers chronic cortisol release, inflammation, and blood-brain-barrier damage. The fix isn't 'socialize more,' it's whether your existing ties feel meaningful.",
        stat: "Isolation ≠ risk factor · perceived loneliness = risk factor",
        source: "Neuroscience News, 2026 — multi-state lifespan modeling study",
      },
      {
        title: "Meditation / mindfulness",
        cadence: "Daily, but expect functional before structural change",
        body:
          "Functional connectivity changes (attention & emotion-regulation networks) show up reliably. Structural brain growth claims are overstated — one review found most studies showed no significant gray matter change. The clearer structural effects appear mainly in practitioners with years, not weeks, of practice.",
        stat: "fMRI changes: consistent · MRI structural changes: inconsistent short-term",
        source: "European Journal of Radiology, 2025 — MBSR structural/functional review",
      },
    ],
  },
  {
    id: "tier3",
    label: "Tier 3",
    sub: "Negatives and myths worth knowing",
    signal: 1,
    kind: "myth",
    items: [
      {
        title: "Brain-training apps mostly don't transfer to real life",
        cadence: "Lumosity, Peak, Elevate, CogniFit",
        body:
          "The single biggest myth in this space. You get better at the games themselves ('near transfer'), but a large meta-analysis found little convincing evidence of 'far transfer' to real tasks like remembering where you left your keys. Chess or a hard puzzle gives the same active-engagement benefit for free.",
        stat: "Insufficient evidence for real-world cognitive improvement",
        source: "Psychological Science in the Public Interest, meta-analysis",
      },
      {
        title: "Alcohol — even 'moderate' levels, contested but leaning harmful",
        cadence: "Dose-dependent",
        body:
          "A 30-year Oxford cohort found moderate drinking (14–21 units/week) tripled the odds of hippocampal atrophy, with no protective effect from light drinking. In fairness, a 2025 U.S. National Academies review called the evidence insufficient to settle the question either way. Read: directional risk is real, certainty is not. Less is better; zero is safest if brain health is the priority.",
        stat: "3× odds of hippocampal atrophy at 'moderate' intake (Oxford cohort)",
        source: "BMJ, 2017 longitudinal cohort; NCBI Bookshelf, 2025 review",
      },
      {
        title: "Chronic media multitasking & undersleeping",
        cadence: "The everyday culprits",
        body:
          "More common than any supplement deficiency, and more fixable. Heavy attention-splitting across tabs, texts, and social feeds is associated with distractibility and poor memory. Stagnation cuts the other way too — under-stimulation also produces brain fog.",
        stat: "Cheapest fix on this entire list — costs nothing, helps immediately",
        source: "Clinical sleep & trauma therapist commentary, 2026",
      },
    ],
  },
];

const SIGNAL_LABEL = { 3: "High confidence", 2: "Moderate, nuanced", 1: "Caution / myth" };

function SignalRail({ level, kind }) {
  return (
    <div className="rail" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={`rail-seg ${n <= level ? "filled" : ""} ${kind === "myth" ? "myth" : ""}`}
        />
      ))}
    </div>
  );
}

function HabitRow({ item, kind, isOpen, onToggle }) {
  return (
    <div className={`habit ${kind} ${isOpen ? "open" : ""}`}>
      <button className="habit-head" onClick={onToggle} aria-expanded={isOpen}>
        <span className="habit-title-wrap">
          {kind === "myth" && <AlertTriangle className="myth-icon" size={15} strokeWidth={2} />}
          <span className="habit-title">{item.title}</span>
        </span>
        <span className="habit-cadence">{item.cadence}</span>
        <ChevronDown className="chev" size={17} strokeWidth={2} />
      </button>
      <div className="habit-body-wrap">
        <div className="habit-body">
          <p className="habit-text">{item.body}</p>
          <div className="habit-stat">
            <Dna size={13} strokeWidth={2} />
            <span>{item.stat}</span>
          </div>
          <div className="habit-source">
            <Quote size={12} strokeWidth={2} />
            <span>{item.source}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BrainHabitsReference() {
  const [theme, setTheme] = useState("light");
  const [openMap, setOpenMap] = useState(() => {
    const init = {};
    TIERS.forEach((t, ti) =>
      t.items.forEach((_, ii) => {
        init[`${ti}-${ii}`] = ti === 0; // tier 1 expanded by default
      })
    );
    return init;
  });

  useEffect(() => {
    const mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
    if (mq && mq.matches) setTheme("dark");
  }, []);

  const toggle = (key) => setOpenMap((m) => ({ ...m, [key]: !m[key] }));

  const totalCount = useMemo(() => TIERS.reduce((s, t) => s + t.items.length, 0), []);

  return (
    <div className={`bh-root ${theme}`}>
      <style>{css}</style>

      <header className="bh-header">
        <div className="bh-header-top">
          <div className="bh-kicker">
            <span className="kicker-dot" />
            Evidence reference · adult neuroplasticity
          </div>
          <button
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            aria-label="Toggle color theme"
          >
            {theme === "light" ? <Moon size={16} strokeWidth={2} /> : <Sun size={16} strokeWidth={2} />}
            <span>{theme === "light" ? "Dark" : "Light"}</span>
          </button>
        </div>
        <h1 className="bh-title">
          What actually <em>rewires</em> the brain after 25
        </h1>
        <p className="bh-dek">
          {totalCount} habits, ranked by how well the evidence holds up — research papers, meta-analyses,
          and the myths that don't survive scrutiny. Sorted strongest to weakest, not alphabetically.
        </p>
      </header>

      <main className="bh-main">
        {TIERS.map((tier, ti) => (
          <section key={tier.id} className="tier-section">
            <div className="tier-head">
              <div className="tier-label-block">
                <span className="tier-num">{tier.label}</span>
                <span className="tier-sub">{tier.sub}</span>
              </div>
              <div className="tier-signal-key">
                <SignalRail level={tier.signal} kind={tier.kind} />
                <span className="signal-key-text">{SIGNAL_LABEL[tier.signal]}</span>
              </div>
            </div>

            <div className="tier-list">
              {tier.items.map((item, ii) => {
                const key = `${ti}-${ii}`;
                return (
                  <div className="habit-row-outer" key={key}>
                    <SignalRail level={tier.signal} kind={tier.kind} />
                    <HabitRow
                      item={item}
                      kind={tier.kind}
                      isOpen={!!openMap[key]}
                      onToggle={() => toggle(key)}
                    />
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </main>

      <footer className="bh-footer">
        <p>
          Ranked by evidence strength, not popularity. Tier 3 entries are flagged risks or
          unsupported claims, included so the gaps are visible alongside the wins.
        </p>
      </footer>
    </div>
  );
}

const css = `
:root {
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
}

.bh-root {
  --bg: #FAF9F6;
  --ink: #1A1D1B;
  --ink-soft: #4A4D49;
  --meta: #6B6358;
  --paper-line: #E4E0D6;
  --card-bg: #FFFFFF;
  --pine: #2D5C4D;
  --pine-soft: #E8EFEC;
  --clay: #B8542E;
  --clay-soft: #F5E8E2;
  --rail-empty: #E4E0D6;

  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  background: var(--bg);
  color: var(--ink);
  min-height: 100%;
  padding: 0;
  transition: background 0.35s var(--ease), color 0.35s var(--ease);
  -webkit-font-smoothing: antialiased;
}

.bh-root.dark {
  --bg: #13151A;
  --ink: #E8E6E0;
  --ink-soft: #B7B4AC;
  --meta: #8A8578;
  --paper-line: #2A2D33;
  --card-bg: #1A1D23;
  --pine: #5FAE94;
  --pine-soft: #1C2924;
  --clay: #E08858;
  --clay-soft: #2C211C;
  --rail-empty: #2A2D33;
}

.bh-root * { box-sizing: border-box; }

.bh-header {
  max-width: 760px;
  margin: 0 auto;
  padding: 40px 24px 28px;
  border-bottom: 1px solid var(--paper-line);
}

.bh-header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
}

.bh-kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  font-size: 11.5px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--meta);
}

.kicker-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--pine);
  flex-shrink: 0;
}

.theme-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--card-bg);
  border: 1px solid var(--paper-line);
  border-radius: 99px;
  padding: 6px 12px 6px 10px;
  font-size: 12.5px;
  color: var(--ink-soft);
  cursor: pointer;
  transition: border-color 0.2s var(--ease), color 0.2s var(--ease);
  font-family: inherit;
}
.theme-toggle:hover { border-color: var(--pine); color: var(--pine); }
.theme-toggle:focus-visible { outline: 2px solid var(--pine); outline-offset: 2px; }

.bh-title {
  font-family: Georgia, "Iowan Old Style", "Palatino Linotype", serif;
  font-size: clamp(28px, 4.4vw, 38px);
  line-height: 1.18;
  font-weight: 400;
  margin: 0 0 14px;
  letter-spacing: -0.01em;
  color: var(--ink);
}
.bh-title em {
  font-style: italic;
  color: var(--pine);
}

.bh-dek {
  font-size: 15.5px;
  line-height: 1.6;
  color: var(--ink-soft);
  margin: 0;
  max-width: 560px;
}

.bh-main {
  max-width: 760px;
  margin: 0 auto;
  padding: 8px 24px 40px;
}

.tier-section {
  padding: 34px 0 18px;
  border-bottom: 1px solid var(--paper-line);
}
.tier-section:last-child { border-bottom: none; }

.tier-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.tier-label-block {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.tier-num {
  font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  font-size: 13px;
  font-weight: 600;
  color: var(--pine);
  letter-spacing: 0.02em;
}

.tier-sub {
  font-size: 13.5px;
  color: var(--meta);
  font-style: italic;
}

.tier-signal-key {
  display: flex;
  align-items: center;
  gap: 8px;
}

.signal-key-text {
  font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  font-size: 10.5px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--meta);
}

.rail {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex-shrink: 0;
}
.rail-seg {
  width: 3px;
  height: 10px;
  border-radius: 1px;
  background: var(--rail-empty);
  transition: background 0.3s var(--ease);
}
.rail-seg.filled { background: var(--pine); }
.rail-seg.filled.myth { background: var(--clay); }

.tier-signal-key .rail { flex-direction: row; }
.tier-signal-key .rail-seg { width: 14px; height: 4px; }

.tier-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.habit-row-outer {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.habit-row-outer > .rail {
  margin-top: 18px;
}

.habit {
  flex: 1;
  background: var(--card-bg);
  border: 1px solid var(--paper-line);
  border-radius: 10px;
  overflow: hidden;
  transition: border-color 0.25s var(--ease), box-shadow 0.25s var(--ease);
}
.habit.myth { border-style: dashed; }
.habit.open { border-color: var(--pine); }
.habit.myth.open { border-color: var(--clay); }

.habit-head {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  background: transparent;
  border: none;
  padding: 15px 16px;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  color: var(--ink);
}
.habit-head:focus-visible { outline: 2px solid var(--pine); outline-offset: -2px; }

.habit-title-wrap {
  display: flex;
  align-items: center;
  gap: 7px;
  flex: 1;
  min-width: 0;
}

.myth-icon { color: var(--clay); flex-shrink: 0; }

.habit-title {
  font-size: 15.5px;
  font-weight: 600;
  letter-spacing: -0.005em;
  overflow: hidden;
  text-overflow: ellipsis;
}

.habit-cadence {
  font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  font-size: 11px;
  color: var(--meta);
  white-space: nowrap;
  flex-shrink: 0;
  display: none;
}
@media (min-width: 560px) {
  .habit-cadence { display: inline; }
}

.chev {
  color: var(--meta);
  flex-shrink: 0;
  transition: transform 0.3s var(--ease);
}
.habit.open .chev { transform: rotate(180deg); }

.habit-body-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.32s var(--ease);
}
.habit.open .habit-body-wrap { grid-template-rows: 1fr; }

.habit-body {
  overflow: hidden;
  min-height: 0;
}

.habit-body > * {
  padding-left: 16px;
  padding-right: 16px;
}

.habit-text {
  font-size: 14.5px;
  line-height: 1.65;
  color: var(--ink-soft);
  margin: 0 0 14px;
  padding-top: 2px;
}

.habit-stat {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 13px;
  font-weight: 600;
  color: var(--pine);
  background: var(--pine-soft);
  border-radius: 7px;
  padding: 9px 12px;
  margin: 0 16px 10px;
  line-height: 1.45;
}
.habit.myth .habit-stat {
  color: var(--clay);
  background: var(--clay-soft);
}
.habit-stat svg { flex-shrink: 0; margin-top: 2px; }

.habit-source {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 12px;
  color: var(--meta);
  padding-bottom: 16px !important;
  line-height: 1.5;
}
.habit-source svg { flex-shrink: 0; margin-top: 2px; opacity: 0.7; }

.bh-footer {
  max-width: 760px;
  margin: 0 auto;
  padding: 24px 24px 48px;
}
.bh-footer p {
  font-size: 12.5px;
  color: var(--meta);
  line-height: 1.6;
  margin: 0;
  border-top: 1px solid var(--paper-line);
  padding-top: 20px;
}

@media (max-width: 480px) {
  .bh-header { padding: 32px 18px 24px; }
  .bh-main { padding: 4px 18px 32px; }
  .habit-row-outer { gap: 10px; }
}
`;
