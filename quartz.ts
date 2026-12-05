import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import SiteNavConstructor from "./quartz/components/SiteNav"
import {
  SideMetaConstructor,
  DekConstructor,
  MetaLineConstructor,
  EssayIndexConstructor,
  DomainMapConstructor,
} from "./quartz/components/Literary"

const config = await loadQuartzConfig()
export default config

const baseLayout = await loadQuartzLayout()
const SiteNav = SiteNavConstructor()
const [pageTitle, ...restHeader] = baseLayout.defaults.header ?? []

// Design direction A (literary): masthead = name | nav + search; left column =
// side meta; title, dek and meta line above the body; generated essay list and
// cross-domain table after the homepage body. Each component guards its own page type.
export const layout = await loadQuartzLayout({
  defaults: {
    header: pageTitle ? [pageTitle, SiteNav, ...restHeader] : [SiteNav, ...restHeader],
    left: [SideMetaConstructor(), ...(baseLayout.defaults.left ?? [])],
    beforeBody: [...(baseLayout.defaults.beforeBody ?? []), DekConstructor(), MetaLineConstructor()],
    afterBody: [
      ...(baseLayout.defaults.afterBody ?? []),
      EssayIndexConstructor(),
      DomainMapConstructor(),
    ],
  },
})
