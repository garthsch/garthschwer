import { FullSlug, resolveRelative } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

const SiteNav: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = fileData.slug ?? ("index" as FullSlug)
  const isEssays = slug === "essays/index" || slug.startsWith("essays/")
  const isNotes = slug === "notes/index" || slug.startsWith("notes/")
  const isTalksAbout = slug === "talks-about"

  return (
    <nav class="site-nav" aria-label="Primary">
      <a
        href={resolveRelative(slug, "essays/" as FullSlug)}
        class={isEssays ? "site-nav-link active" : "site-nav-link"}
      >
        Essays
      </a>
      <a
        href={resolveRelative(slug, "notes/" as FullSlug)}
        class={isNotes ? "site-nav-link active" : "site-nav-link"}
      >
        Notes
      </a>
      <a
        href={resolveRelative(slug, "talks-about" as FullSlug)}
        class={isTalksAbout ? "site-nav-link active" : "site-nav-link"}
      >
        {"Talks & About"}
      </a>
    </nav>
  )
}

SiteNav.css = `
.site-nav {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex-wrap: wrap;
}

.site-nav-link {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--darkgray);
  text-decoration: none;
  padding: 0.2rem 0;
  border-bottom: 2px solid transparent;
  white-space: nowrap;
}

.site-nav-link:hover,
.site-nav-link.active {
  color: var(--secondary);
  border-bottom-color: var(--secondary);
}
`

export default (() => SiteNav) satisfies QuartzComponentConstructor
