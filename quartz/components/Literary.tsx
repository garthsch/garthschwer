// Design direction A (literary) components, plus B's cross-domain table.
// Everything here is generated from frontmatter, so new essays and notes
// appear in the homepage list and the cross-domain table automatically:
//   type: essay | note | page | index
//   date: YYYY-MM-DD
//   description: dek / blurb
//   domains: [Security operations, AI governance, ...]
import { FullSlug, resolveRelative } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { QuartzPluginData } from "../plugins/vfile"

export const DOMAINS = [
  "Security operations",
  "AI governance",
  "Tokenomics",
  "Myth",
  "TTRPG design",
  "Contemplative practice",
] as const

const AUTHOR = "Garth Schwer"
const PIECE_TYPES = new Set(["essay", "note"])
const TYPE_LABEL: Record<string, string> = { essay: "Essay", note: "Note", page: "Page" }
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

type FM = Record<string, unknown>
const fm = (f: QuartzPluginData): FM => (f.frontmatter ?? {}) as FM
const pageType = (f: QuartzPluginData): string => String(fm(f).type ?? "").toLowerCase()

// Calendar date from frontmatter, without timezone drift: a bare YYYY-MM-DD is read
// as written; a YAML-parsed Date (UTC midnight) is read in UTC.
function pieceDate(f: QuartzPluginData): { y: number; m: number; d: number } | undefined {
  const raw = fm(f).date
  if (raw instanceof Date && !isNaN(raw.getTime())) {
    return { y: raw.getUTCFullYear(), m: raw.getUTCMonth(), d: raw.getUTCDate() }
  }
  const match = typeof raw === "string" ? raw.match(/^(\d{4})-(\d{2})-(\d{2})/) : null
  if (match) return { y: +match[1], m: +match[2] - 1, d: +match[3] }
  return undefined
}
const sortKey = (f: QuartzPluginData) => {
  const d = pieceDate(f)
  return d ? d.y * 10000 + d.m * 100 + d.d : 0
}
const longDate = (f: QuartzPluginData) => {
  const d = pieceDate(f)
  return d ? `${d.d} ${MONTHS[d.m]} ${d.y}` : undefined
}
const shortDate = (f: QuartzPluginData) => {
  const d = pieceDate(f)
  return d ? `${d.d} ${MONTHS[d.m].slice(0, 3)} ${d.y}` : undefined
}
const isoDate = (f: QuartzPluginData) => {
  const d = pieceDate(f)
  if (!d) return undefined
  const p = (n: number) => String(n).padStart(2, "0")
  return `${d.y}-${p(d.m + 1)}-${p(d.d)}`
}

function readMinutes(f: QuartzPluginData): number {
  const words = (f.text ?? "").trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function pieceDomains(f: QuartzPluginData): string[] {
  const raw = fm(f).domains
  const list = Array.isArray(raw) ? raw : typeof raw === "string" ? [raw] : []
  const wanted = new Set(list.map((d) => String(d).trim().toLowerCase()))
  return DOMAINS.filter((d) => wanted.has(d.toLowerCase()))
}

const title = (f: QuartzPluginData) => String(fm(f).title ?? f.slug ?? "")
const description = (f: QuartzPluginData) => {
  const d = fm(f).description
  return typeof d === "string" && d.trim() ? d.trim() : undefined
}

function publishedPieces(allFiles: QuartzPluginData[], types = PIECE_TYPES) {
  return allFiles
    .filter((f) => types.has(pageType(f)) && fm(f).publish === true)
    .sort((a, b) => sortKey(b) - sortKey(a) || title(a).localeCompare(title(b)))
}

function roman(n: number): string {
  const table: [number, string][] = [
    [1000, "m"],
    [900, "cm"],
    [500, "d"],
    [400, "cd"],
    [100, "c"],
    [90, "xc"],
    [50, "l"],
    [40, "xl"],
    [10, "x"],
    [9, "ix"],
    [5, "v"],
    [4, "iv"],
    [1, "i"],
  ]
  let out = ""
  for (const [v, s] of table) {
    while (n >= v) {
      out += s
      n -= v
    }
  }
  return out
}

// Left column on essays and notes: kind, date, read time, domains ("threads").
const SideMeta: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const type = pageType(fileData)
  if (!PIECE_TYPES.has(type)) return null
  const date = longDate(fileData)
  const domains = pieceDomains(fileData)
  return (
    <div class="side-meta" data-type={type}>
      <div class="side-label">{TYPE_LABEL[type]}</div>
      <div class="side-facts">
        {date && <time datetime={isoDate(fileData)}>{date}</time>}
        <span>{readMinutes(fileData)} minute read</span>
      </div>
      {domains.length > 0 && (
        <>
          <div class="side-label">Threads</div>
          <ul class="side-domains">
            {domains.map((d) => (
              <li>{d}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

// Italic dek under the title, from frontmatter `description`.
const Dek: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const type = pageType(fileData)
  if (!PIECE_TYPES.has(type) && type !== "page") return null
  const d = description(fileData)
  return d ? <p class="dek">{d}</p> : null
}

// Small-caps meta line under the dek.
const MetaLine: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const type = pageType(fileData)
  if (!PIECE_TYPES.has(type)) return null
  return (
    <div class="meta-line">
      {AUTHOR} · {TYPE_LABEL[type]}
    </div>
  )
}

// Numbered essays table of contents, on the homepage and the essays index.
const EssayIndex: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  const slug = (fileData.slug ?? "") as FullSlug
  if (slug !== "index" && slug !== "essays/index") return null
  const essays = publishedPieces(allFiles, new Set(["essay"]))
  if (essays.length === 0) return null
  return (
    <section class="essay-index">
      {slug === "index" && <h3 class="sec">Essays</h3>}
      <ol class="essay-toc">
        {essays.map((f, i) => {
          const blurb = description(f)
          return (
            <li>
              <span class="num">{roman(i + 1)}.</span>
              <a class="t internal" href={resolveRelative(slug, f.slug as FullSlug)}>
                {title(f)}
              </a>
              {shortDate(f) && (
                <time class="d" datetime={isoDate(f)}>
                  {shortDate(f)}
                </time>
              )}
              {blurb && <p class="blurb">{blurb}</p>}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

// B's cross-domain table: one row per published essay or note, one column per domain.
const DomainMap: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  const slug = (fileData.slug ?? "") as FullSlug
  if (slug !== "index") return null
  const pieces = publishedPieces(allFiles)
  if (pieces.length === 0) return null
  return (
    <section class="domain-map">
      <h3 class="sec">Cross-domain map</h3>
      <div class="domain-map-scroll">
        <table>
          <caption>Which domains each published piece crosses</caption>
          <thead>
            <tr>
              <th scope="col">Piece</th>
              {DOMAINS.map((d) => (
                <th scope="col">{d}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pieces.map((f) => {
              const crossed = new Set(pieceDomains(f))
              return (
                <tr>
                  <th scope="row">
                    <a class="internal" href={resolveRelative(slug, f.slug as FullSlug)}>
                      {title(f)}
                    </a>
                    <span class="kind">{TYPE_LABEL[pageType(f)]}</span>
                  </th>
                  {DOMAINS.map((d) =>
                    crossed.has(d) ? (
                      <td class="on">
                        <span class="dot" aria-hidden="true"></span>
                        <span class="sr">Yes</span>
                      </td>
                    ) : (
                      <td class="off">
                        <span class="dot" aria-hidden="true"></span>
                        <span class="sr">No</span>
                      </td>
                    ),
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export const SideMetaConstructor = (() => SideMeta) satisfies QuartzComponentConstructor
export const DekConstructor = (() => Dek) satisfies QuartzComponentConstructor
export const MetaLineConstructor = (() => MetaLine) satisfies QuartzComponentConstructor
export const EssayIndexConstructor = (() => EssayIndex) satisfies QuartzComponentConstructor
export const DomainMapConstructor = (() => DomainMap) satisfies QuartzComponentConstructor
