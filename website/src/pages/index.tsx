import type { ReactNode } from "react";
import Link from "@docusaurus/Link";
import Layout from "@theme/Layout";
import Heading from "@theme/Heading";
import CodeBlock from "@theme/CodeBlock";
import Head from "@docusaurus/Head";
import useBaseUrl from "@docusaurus/useBaseUrl";
import { RELEASES_URL, useReleases } from "@site/src/hooks/useReleases";
import styles from "./styles.module.css";

const NOTION_URL =
  "https://blue-touch-18c.notion.site/Griffon-AV-1c6f05587c8380eb9fbeea36f549fd47?pvs=74";
const GITHUB_URL = "https://github.com/GriffonAV/griffon";

type IconName = "shield" | "trash" | "network" | "clock";

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    shield: (
      <>
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
      </>
    ),
    network: (
      <>
        <rect x="9" y="2" width="6" height="6" rx="1" />
        <rect x="2" y="16" width="6" height="6" rx="1" />
        <rect x="16" y="16" width="6" height="6" rx="1" />
        <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" />
        <path d="M12 12V8" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
  };
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function Hero() {
  const { latest } = useReleases();

  return (
    <header className={styles.hero}>
      <div className={styles.heroInner}>
        <div className={styles.heroText}>
          {latest && (
            <Link className={styles.releasePill} href={`${RELEASES_URL}/latest`}>
              {latest.tag} released →
            </Link>
          )}
          <Heading as="h1" className={styles.heroTitle}>
            Griffon
          </Heading>
          <p className={styles.heroTagline}>A modular security toolbox for Linux, written in Rust.</p>
          <p className={styles.heroLead}>
            Scan for malware, clean your system and map your network from one desktop app. Every
            tool is a plugin, and you can write your own.
          </p>
          <div className={styles.heroActions}>
            <Link className="button button--primary button--lg" to="/docs/installation">
              {latest ? `Install ${latest.tag}` : "Install"}
            </Link>
            <Link className={`button button--lg ${styles.ghostButton}`} to="/docs/introduction">
              Read the docs
            </Link>
          </div>
          <p className={styles.heroMeta}>
            Ubuntu and Fedora · .deb and .rpm packages · <a href={GITHUB_URL}>Open source on GitHub</a>
          </p>
        </div>
        <div className={styles.heroVisual}>
          <img
            className={styles.screenshot}
            src={useBaseUrl("/img/app.png")}
            alt="The Griffon desktop application"
            width={1280}
            height={720}
          />
        </div>
      </div>
    </header>
  );
}

type Feature = {
  icon: IconName;
  title: string;
  text: string;
};

const FEATURES: Feature[] = [
  {
    icon: "shield",
    title: "Malware scanner",
    text: "Scans files, folders and archives with YARA-X rules, then quarantines, restores or deletes what it finds.",
  },
  {
    icon: "trash",
    title: "System cleaner",
    text: "Finds caches, logs and temporary files, and shows what would be removed before deleting anything.",
  },
  {
    icon: "network",
    title: "Network scanner",
    text: "Runs Nmap scans from a form, lists open services and keeps a history of past scans.",
  },
  {
    icon: "clock",
    title: "Scheduler",
    text: "Runs plugin tasks automatically, at the frequency you choose.",
  },
];

function Features() {
  return (
    <section className={styles.section}>
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>
          What's inside
        </Heading>
        <div className={styles.featureGrid}>
          {FEATURES.map((feature) => (
            <div key={feature.title} className={styles.card}>
              <div className={styles.iconBox}>
                <Icon name={feature.icon} />
              </div>
              <Heading as="h3" className={styles.cardTitle}>
                {feature.title}
              </Heading>
              <p className={styles.cardText}>{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const MANIFEST_SAMPLE = `[[tabs.elements]]
type = "paths"
field = "paths"
label = "Folders to audit"

[[tabs.elements]]
type = "button"
name = "Run audit"
call = "audit"

[[tabs.elements]]
type = "table"
from = "audit.findings"`;

const RUST_SAMPLE = `#[derive(Deserialize)]
struct AuditRequest {
    paths: Vec<String>,
}

fn audit(req: AuditRequest) -> Result<Report, String> {
    let output = Command::new("find")
        .args(&req.paths)
        .args(["-type", "f", "-perm", "-4000"])
        .output()
        .map_err(|e| e.to_string())?;
    Ok(parse(&output.stdout))
}`;

function PluginSection() {
  return (
    <section className={`${styles.section} ${styles.sectionAlt}`}>
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>
          A simple interface for any command-line tool
        </Heading>
        <p className={styles.sectionLead}>
          Write the logic as a Rust function and describe the interface in a few lines of TOML.
          Griffon builds the screen, sends the user's input to your function and shows the result.
        </p>
        <div className={styles.codeGrid}>
          <div>
            <p className={styles.codeLabel}>libpermission_audit.toml — the interface</p>
            <CodeBlock language="toml">{MANIFEST_SAMPLE}</CodeBlock>
          </div>
          <div>
            <p className={styles.codeLabel}>src/lib.rs — the logic (simplified)</p>
            <CodeBlock language="rust">{RUST_SAMPLE}</CodeBlock>
          </div>
        </div>
        <div className={styles.centerActions}>
          <Link className="button button--primary button--lg" to="/docs/first_plugin">
            Build your first plugin
          </Link>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { title: "Desktop app & CLI", text: "Build each plugin's screen from its manifest and send requests." },
  { title: "Daemon", text: "Runs in the background and routes every request." },
  { title: "Runner", text: "One process per plugin, so a crash stays contained." },
  { title: "Plugin", text: "Your Rust functions: JSON in, JSON out." },
];

function Architecture() {
  return (
    <section className={styles.section}>
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>
          How it works
        </Heading>
        <ol className={styles.steps}>
          {STEPS.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.stepNumber}>{index + 1}</span>
              <Heading as="h3" className={styles.cardTitle}>
                {step.title}
              </Heading>
              <p className={styles.cardText}>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function OpenProject() {
  return (
    <section className={`${styles.section} ${styles.sectionAlt}`}>
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>
          Built in the open
        </Heading>
        <p className={styles.sectionLead}>
          Griffon is made by a team of four students who love Rust and Linux. Our research,
          architecture decisions and development logs are public, and feedback is welcome.
        </p>
        <div className={styles.centerActions}>
          <Link className="button button--primary" href={GITHUB_URL}>
            GitHub
          </Link>
          <Link className="button button--secondary" href={NOTION_URL}>
            Notion board
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  const title = "Griffon | Linux security toolbox";
  const description =
    "A modular security toolbox for Linux, written in Rust: malware scanner, system cleaner, network scanner and your own plugins.";
  const imageUrl = "https://griffon-av.vercel.app/img/griffon.png";

  return (
    <Layout title={title} description={description}>
      <Head>
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={imageUrl} />
        <meta property="og:url" content="https://griffon-av.vercel.app" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={imageUrl} />
      </Head>
      <Hero />
      <main>
        <Features />
        <PluginSection />
        <Architecture />
        <OpenProject />
      </main>
    </Layout>
  );
}
