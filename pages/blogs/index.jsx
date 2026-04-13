import Head from "next/head";
import fs from "fs";
import path from "path";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { siteConfig } from "../../config/site";

export default function Blogs({ posts }) {
  return (
    <>
      <Head>
        <title>Writing — {siteConfig.name}</title>
        <meta name="description" content={`Writing by ${siteConfig.name}`} />
      </Head>

      <div
        className="dot-grid h-screen flex flex-col"
        style={{ background: "var(--bg)" }}
      >
        <Navbar />

        <main className="flex-1 w-full mx-auto max-w-2xl px-6 pt-16 pb-8">
          {/* Header */}
          <section className="mb-14 fade-up fade-up-1">
            <p
              className="font-mono-custom text-xs uppercase tracking-widest mb-4"
              style={{ color: "var(--accent)", letterSpacing: "0.15em" }}
            >
              writing
            </p>
            <h1
              className="text-3xl sm:text-4xl font-medium mb-3 leading-tight"
              style={{
                color: "var(--fg)",
                fontFamily: "'Fraunces', Georgia, serif",
              }}
            >
              Thoughts & Notes
            </h1>
            <p
              className="text-base font-mono-custom"
              style={{ color: "var(--fg-muted)" }}
            >
              Occasional writing on code, craft, and other things.
            </p>
          </section>

          <hr className="divider mb-12 fade-up fade-up-2" />

          {/* Posts or Empty State */}
          {posts.length === 0 ? (
            <EmptyState />
          ) : (
            <section className="space-y-10 fade-up fade-up-2">
              {posts.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </section>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
}

function EmptyState() {
  return (
    <section
      className="fade-up fade-up-2 flex flex-col items-start py-12"
      style={{ borderLeft: "2px solid var(--border)", paddingLeft: "1.5rem" }}
    >
      {/* Decorative glyph */}
      <span
        className="font-mono-custom text-4xl mb-6 select-none"
        style={{ color: "var(--border)", lineHeight: 1 }}
        aria-hidden="true"
      >
        &#x2767;
      </span>

      <p
        className="text-lg font-medium mb-2"
        style={{
          color: "var(--fg)",
          fontFamily: "'Fraunces', Georgia, serif",
          fontStyle: "italic",
        }}
      >
        Nothing here yet.
      </p>
      <p
        className="font-mono-custom text-sm leading-relaxed"
        style={{ color: "var(--fg-muted)", maxWidth: "34ch" }}
      >
        Words are being gathered. Come back soon — or don't, no pressure.
      </p>

      {/* Subtle back link */}
      <a
        href="/"
        className="font-mono-custom text-xs uppercase tracking-widest mt-8 transition-opacity hover:opacity-60"
        style={{ color: "var(--accent)", letterSpacing: "0.12em" }}
      >
        ← back home
      </a>
    </section>
  );
}

function BlogCard({ post }) {
  return (
    <article>
      <a href={`/blogs/${post.slug}`} className="group block">
        <div className="flex items-baseline justify-between gap-4 mb-1">
          <h2
            className="text-lg font-medium transition-opacity group-hover:opacity-70"
            style={{
              color: "var(--fg)",
              fontFamily: "'Fraunces', Georgia, serif",
            }}
          >
            {post.title}
          </h2>
          <span
            className="font-mono-custom text-xs shrink-0"
            style={{ color: "var(--fg-muted)" }}
          >
            {post.date}
          </span>
        </div>
        {post.description && (
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--fg-muted)" }}
          >
            {post.description}
          </p>
        )}
      </a>
    </article>
  );
}

export async function getStaticProps() {
  const blogsDir = path.join(process.cwd(), "content", "blogs");

  let posts = [];
  if (fs.existsSync(blogsDir)) {
    const files = fs.readdirSync(blogsDir).filter((f) => f.endsWith(".md"));
    posts = files
      .map((filename) => {
        const slug = filename.replace(".md", "");
        const raw = fs.readFileSync(path.join(blogsDir, filename), "utf-8");
        // Simple frontmatter parse (no extra deps)
        const frontmatter = {};
        const fmMatch = raw.match(/^---\n([\s\S]*?)\n---/);
        if (fmMatch) {
          fmMatch[1].split("\n").forEach((line) => {
            const [key, ...val] = line.split(":");
            if (key && val.length)
              frontmatter[key.trim()] = val.join(":").trim();
          });
        }
        return {
          slug,
          title: frontmatter.title || slug,
          date: frontmatter.date || "",
          description: frontmatter.description || "",
        };
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  return { props: { posts } };
}
