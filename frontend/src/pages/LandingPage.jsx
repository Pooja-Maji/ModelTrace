import React from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Database,
  FileText,
  FlaskConical,
  GitBranch,
  GitCompare,
  History,
  Layers,
  Play,
  SearchCheck,
  Server,
  Terminal,
} from "lucide-react";
import { Link } from "../router";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Define tests",
    description: "Create synthetic prompts and expected behaviour.",
    icon: FlaskConical,
  },
  {
    step: "02",
    title: "Execute tests",
    description: "Run them against selected model versions.",
    icon: Play,
  },
  {
    step: "03",
    title: "Detect changes",
    description: "Compare outputs and identify unexpected differences.",
    icon: GitCompare,
  },
  {
    step: "04",
    title: "Investigate",
    description: "Inspect failed tests and recorded evidence.",
    icon: SearchCheck,
  },
];

const CAPABILITIES = [
  {
    title: "Synthetic canary testing",
    description:
      "Maintain repeatable prompt-and-expectation suites in SQLite and execute them on demand.",
    icon: FlaskConical,
  },
  {
    title: "Model version comparison",
    description:
      "Compare recorded outputs side by side across model versions such as mock-v1 and mock-v2.",
    icon: GitCompare,
  },
  {
    title: "Behaviour-change detection",
    description:
      "Surface changed outputs and pass/fail shifts without assuming every change is harmful.",
    icon: AlertTriangle,
  },
  {
    title: "Historical test runs",
    description:
      "Track every execution run with model version, pass/fail counts, and timestamps.",
    icon: History,
  },
  {
    title: "Evidence-based diagnostics",
    description:
      "Inspect expected versus actual responses alongside clearly labelled explanatory hypotheses.",
    icon: SearchCheck,
  },
  {
    title: "Monitoring overview",
    description:
      "Verify FastAPI API health, SQLite connectivity, recent run activity, and suite coverage.",
    icon: Activity,
  },
];

const ARCHITECTURE_NODES = [
  {
    title: "React frontend",
    detail: "Vite UI & console",
    icon: Layers,
  },
  {
    title: "FastAPI backend",
    detail: "REST API & validation",
    icon: Server,
  },
  {
    title: "Test engine",
    detail: "Canary runner & matcher",
    icon: Terminal,
  },
  {
    title: "Model provider",
    detail: "mock-v1 / mock-v2",
    icon: GitBranch,
  },
  {
    title: "SQLite database",
    detail: "Tests, runs & results",
    icon: Database,
  },
];

const API_REFERENCE = [
  { method: "GET", path: "/api/health", summary: "Verify API and SQLite database status" },
  { method: "GET", path: "/api/canary-tests", summary: "List all saved canary tests" },
  { method: "POST", path: "/api/canary-tests", summary: "Create a validated canary test" },
  { method: "DELETE", path: "/api/canary-tests/{test_id}", summary: "Safely delete a test and linked results" },
  { method: "POST", path: "/api/runs", summary: "Execute canary suite on mock-v1 or mock-v2" },
  { method: "GET", path: "/api/runs", summary: "List historical runs with pass/fail counts" },
  { method: "GET", path: "/api/runs/{run_id}", summary: "Retrieve run metadata and per-test results" },
];

export default function LandingPage() {
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-container landing-nav__inner">
          <Link to="/" className="brand-link">
            <span className="brand-mark" aria-hidden="true">
              <Activity size={18} strokeWidth={2.1} />
            </span>
            <span className="brand-text">
              <strong>ModelTrace</strong>
              <span>MODEL OBSERVABILITY</span>
            </span>
          </Link>

          <nav className="landing-nav__links" aria-label="Primary navigation">
            <Link to="/#product">Product</Link>
            <Link to="/#how-it-works">How it works</Link>
            <Link to="/#architecture">Architecture</Link>
            <Link to="/#documentation">Documentation</Link>
          </nav>

          <div className="landing-nav__cta">
            <Link to="/dashboard" className="btn btn--primary btn--sm">
              <span>Open Dashboard</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="hero-section">
          <div className="landing-container hero-grid">
            <div className="hero-copy">
              <div className="hero-eyebrow mono">
                Detect behaviour changes. Investigate what changed. Understand why.
              </div>
              <h1 className="hero-title">Know when your AI models change.</h1>
              <p className="hero-subtitle">
                Monitor model behaviour, detect unexpected changes and investigate
                failures with evidence-driven testing.
              </p>
              <div className="hero-actions">
                <Link to="/dashboard" className="btn btn--primary">
                  <span>Open Dashboard</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/#how-it-works" className="btn btn--secondary">
                  <span>Explore how it works</span>
                </Link>
              </div>
            </div>

            {/* Realistic dashboard UI preview frame */}
            <div className="preview-frame" aria-label="ModelTrace dashboard interface preview">
              <div className="preview-frame__chrome">
                <div className="preview-frame__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="preview-frame__url mono">
                  localhost:5173/dashboard
                </span>
                <span className="preview-frame__tag mono">UI Preview</span>
              </div>

              <div className="preview-frame__body">
                <div className="preview-sidebar">
                  <div className="preview-sidebar__brand">
                    <Activity size={13} />
                    <span>ModelTrace</span>
                  </div>
                  <div className="preview-sidebar__item preview-sidebar__item--active">
                    Overview
                  </div>
                  <div className="preview-sidebar__item">Test Suites</div>
                  <div className="preview-sidebar__item">Test Runs</div>
                  <div className="preview-sidebar__item">Comparison</div>
                  <div className="preview-sidebar__item">Diagnostics</div>
                </div>

                <div className="preview-main">
                  <div className="preview-main__header">
                    <div>
                      <span className="preview-kicker">WORKSPACE / OVERVIEW</span>
                      <strong>Canary Monitoring Console</strong>
                    </div>
                    <span className="preview-health-pill">
                      <CheckCircle2 size={12} /> API &amp; SQLite
                    </span>
                  </div>

                  <div className="preview-metrics">
                    <div className="preview-metric">
                      <span>Canary Suite</span>
                      <strong className="mono">SQLite</strong>
                    </div>
                    <div className="preview-metric">
                      <span>Baseline</span>
                      <strong className="mono">mock-v1</strong>
                    </div>
                    <div className="preview-metric">
                      <span>Candidate</span>
                      <strong className="mono">mock-v2</strong>
                    </div>
                  </div>

                  <div className="preview-table-card">
                    <div className="preview-table-card__head">
                      <span>Version comparison preview (sample canary prompt)</span>
                      <span className="mono">mock-v1 vs mock-v2</span>
                    </div>
                    <table className="preview-mini-table">
                      <thead>
                        <tr>
                          <th>Test</th>
                          <th>Expected</th>
                          <th>mock-v1</th>
                          <th>mock-v2</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Capital of France</td>
                          <td className="mono">Paris</td>
                          <td>
                            <span className="mini-pill mini-pill--pass mono">
                              Paris (Pass)
                            </span>
                          </td>
                          <td>
                            <span className="mini-pill mini-pill--fail mono">
                              London (Fail)
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem section */}
        <section id="product" className="landing-section landing-section--alt">
          <div className="landing-container">
            <div className="section-intro">
              <span className="section-eyebrow mono">THE PROBLEM</span>
              <h2>Model updates can change more than performance.</h2>
              <p>
                Latency and throughput checks miss semantic drift. When a model version
                changes, subtle output shifts can break downstream expectations quietly.
              </p>
            </div>

            <div className="problem-grid">
              <article className="info-card">
                <h3>Responses may change between model versions</h3>
                <p>
                  Identical prompts routed to a newer model version can produce different
                  answers, formatting, or phrasing without raising transport errors.
                </p>
              </article>
              <article className="info-card">
                <h3>Existing prompts may begin failing</h3>
                <p>
                  Prompts that passed reliably against a baseline can regress when model
                  behaviour shifts across releases.
                </p>
              </article>
              <article className="info-card">
                <h3>Unexpected behaviour can go unnoticed without repeatable testing</h3>
                <p>
                  Ad-hoc manual checks do not scale. Repeatable synthetic canary tests catch
                  divergences early and deterministically.
                </p>
              </article>
              <article className="info-card">
                <h3>Teams need evidence to investigate changes</h3>
                <p>
                  Engineering teams need recorded prompts, expected behaviour, actual
                  responses, and timestamps—not guesswork.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="landing-section">
          <div className="landing-container">
            <div className="section-intro">
              <span className="section-eyebrow mono">HOW IT WORKS</span>
              <h2>Repeatable workflow from definition to investigation.</h2>
            </div>

            <div className="workflow-grid">
              {WORKFLOW_STEPS.map(({ step, title, description, icon: Icon }) => (
                <article key={step} className="workflow-card">
                  <div className="workflow-card__top">
                    <span className="workflow-card__step mono">{step}</span>
                    <Icon size={18} className="workflow-card__icon" aria-hidden="true" />
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Product capabilities */}
        <section className="landing-section landing-section--alt">
          <div className="landing-container">
            <div className="section-intro">
              <span className="section-eyebrow mono">CAPABILITIES</span>
              <h2>Focused observability for model behaviour.</h2>
            </div>

            <div className="capabilities-grid">
              {CAPABILITIES.map(({ title, description, icon: Icon }) => (
                <article key={title} className="capability-card">
                  <div className="capability-card__icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={1.85} />
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Product preview */}
        <section className="landing-section">
          <div className="landing-container">
            <div className="section-intro section-intro--split">
              <div>
                <span className="section-eyebrow mono">PRODUCT PREVIEW</span>
                <h2>Inspect version deltas and failure evidence in one console.</h2>
                <p>
                  Switch directly into the live monitoring dashboard to create canary tests,
                  run mock-v1 and mock-v2, and inspect recorded responses from SQLite.
                </p>
              </div>
              <Link to="/dashboard/comparison" className="btn btn--secondary">
                <span>Open Model Comparison</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="console-showcase">
              <div className="console-showcase__bar">
                <span className="mono">ModelTrace Console — Comparison &amp; Diagnostics View</span>
                <span className="mono">Illustrative interface layout</span>
              </div>
              <div className="console-showcase__grid">
                <div className="console-showcase__pane">
                  <h4>Test-by-test comparison</h4>
                  <p className="console-showcase__desc">
                    Changed responses are flagged neutrally so engineers can decide whether
                    a shift is a regression or an intended change.
                  </p>
                  <div className="console-showcase__row">
                    <span className="mono">prompt</span>
                    <span className="mono">&quot;What is the capital of France?&quot;</span>
                  </div>
                  <div className="console-showcase__row">
                    <span className="mono">expected_behavior</span>
                    <span className="mono">&quot;Paris&quot;</span>
                  </div>
                  <div className="console-showcase__row">
                    <span className="mono">mock-v1 output</span>
                    <span className="mini-pill mini-pill--pass mono">Paris · Passed</span>
                  </div>
                  <div className="console-showcase__row">
                    <span className="mono">mock-v2 output</span>
                    <span className="mini-pill mini-pill--fail mono">London · Failed</span>
                  </div>
                </div>

                <div className="console-showcase__pane console-showcase__pane--dark">
                  <h4>Evidence &amp; hypotheses panel</h4>
                  <pre className="console-showcase__log mono">{`test_name:        Capital of France
model_version:    mock-v2
expected:         "Paris"
actual_response:  "London"
delta_status:     value_mismatch

hypothesis [unverified]:
  mock-v1 passed with "Paris"; mock-v2 returned "London".
  Indicates version-specific output shift on identical input.`}</pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture */}
        <section id="architecture" className="landing-section landing-section--alt">
          <div className="landing-container">
            <div className="section-intro">
              <span className="section-eyebrow mono">ARCHITECTURE</span>
              <h2>Simple, inspectable execution pipeline.</h2>
              <p>
                Every canary run flows through a transparent local stack with SQLite
                persistence.
              </p>
            </div>

            <div className="arch-diagram" role="list" aria-label="System architecture flow">
              {ARCHITECTURE_NODES.map((node, index) => {
                const Icon = node.icon;
                return (
                  <React.Fragment key={node.title}>
                    <div className="arch-node" role="listitem">
                      <div className="arch-node__icon" aria-hidden="true">
                        <Icon size={18} />
                      </div>
                      <strong>{node.title}</strong>
                      <span className="mono">{node.detail}</span>
                    </div>
                    {index < ARCHITECTURE_NODES.length - 1 && (
                      <div className="arch-arrow" aria-hidden="true">
                        <ArrowRight size={18} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </section>

        {/* Documentation */}
        <section id="documentation" className="landing-section">
          <div className="landing-container">
            <div className="section-intro">
              <span className="section-eyebrow mono">DOCUMENTATION</span>
              <h2>Backend API endpoints</h2>
              <p>
                The React dashboard communicates directly with the FastAPI backend via{" "}
                <code className="inline-code mono">VITE_API_URL</code> (defaulting to{" "}
                <code className="inline-code mono">http://localhost:8000</code>).
              </p>
            </div>

            <div className="docs-table-card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: "100px" }}>Method</th>
                    <th style={{ width: "280px" }}>Endpoint</th>
                    <th>Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  {API_REFERENCE.map((item) => (
                    <tr key={`${item.method}-${item.path}`}>
                      <td>
                        <span className="method-pill mono">{item.method}</span>
                      </td>
                      <td className="mono">{item.path}</td>
                      <td>{item.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer__inner">
          <div className="landing-footer__col">
            <div className="landing-footer__brand">
              <Activity size={16} />
              <strong>ModelTrace</strong>
            </div>
            <p>
              Customer-side AI model behaviour observability and change-attribution
              platform. Detect behaviour changes, investigate what changed, and
              understand why.
            </p>
          </div>

          <div className="landing-footer__col">
            <h4>Technology stack</h4>
            <ul className="mono">
              <li>React + Vite (JavaScript)</li>
              <li>FastAPI + Python</li>
              <li>SQLite persistence</li>
              <li>lucide-react icons</li>
            </ul>
          </div>

          <div className="landing-footer__col">
            <h4>Resources</h4>
            <ul>
              <li>
                <a
                  href="https://github.com/Pooja-Maji/ModelTrace"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GitBranch size={14} />
                  <span>GitHub Repository</span>
                </a>
              </li>
              <li>
                <Link to="/#documentation">
                  <BookOpen size={14} />
                  <span>API Documentation</span>
                </Link>
              </li>
              <li>
                <Link to="/dashboard">
                  <FileText size={14} />
                  <span>Open Monitoring Console</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
