import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import MarketingPage, { PageHero } from "@/components/landing/MarketingPage";
import { EFFECTIVE, LEGAL_DOCS } from "@/lib/legal";

export const dynamicParams = false;
export const generateStaticParams = () => LEGAL_DOCS.map((d) => ({ slug: d.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = LEGAL_DOCS.find((d) => d.slug === slug);
  return { title: doc?.title };
}

/** Turns emails in a line into mailto links. */
const linkify = (s: string): ReactNode[] =>
  s.split(/([\w.+-]+@[\w-]+\.[\w.]+)/g).map((p, i) => (i % 2 ? <a key={i} href={`mailto:${p.replace(/\.$/, "")}`}>{p}</a> : p));

/** Renders the compact format in lib/legal.ts. */
function Body({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const items = list.items.map((t, i) => <li key={i}>{linkify(t)}</li>);
    out.push(list.ordered ? <ol key={out.length}>{items}</ol> : <ul key={out.length}>{items}</ul>);
    list = null;
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = line.startsWith("- ");
    const num = /^\d+\. /.test(line) && !line.startsWith("#");
    if (!bullet && !num) flush();
    if (!line) continue;
    if (line.startsWith("## ")) out.push(<h3 key={out.length}>{line.slice(3)}</h3>);
    else if (line.startsWith("# ")) out.push(<h2 key={out.length}>{line.slice(2)}</h2>);
    else if (bullet || num) {
      const ordered = num;
      if (!list || list.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list.items.push(line.replace(/^(- |\d+\. )/, ""));
    } else out.push(<p key={out.length}>{linkify(line)}</p>);
  }
  flush();
  return <>{out}</>;
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = LEGAL_DOCS.find((d) => d.slug === slug);
  if (!doc) notFound();

  return (
    <MarketingPage>
      <PageHero
        eyebrow="LEGAL & POLICIES"
        title={doc.title}
        lede={<p>Operated by Cirrus Trade Global. Effective {EFFECTIVE}.</p>}
      />
      <section className="section-tail">
        <div className="wrap legal-layout">
          <nav className="legal-nav" aria-label="Policies">
            {LEGAL_DOCS.map((d) => (
              <Link key={d.slug} href={`/legal/${d.slug}`} className={d.slug === slug ? "is-on" : undefined}>
                {d.title}
              </Link>
            ))}
          </nav>
          <article className="legal-body">
            <Body text={doc.body} />
          </article>
        </div>
      </section>
    </MarketingPage>
  );
}
