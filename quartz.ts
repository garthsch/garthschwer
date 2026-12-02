import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import SiteNavConstructor from "./quartz/components/SiteNav"

const config = await loadQuartzConfig()
export default config

const baseLayout = await loadQuartzLayout()
const SiteNav = SiteNavConstructor()
const [pageTitle, ...restHeader] = baseLayout.defaults.header ?? []

export const layout = await loadQuartzLayout({
  defaults: {
    header: pageTitle ? [pageTitle, SiteNav, ...restHeader] : [SiteNav, ...restHeader],
  },
})
