import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { projects } from '../src/content/projects'
import { projectPath } from '../src/i18n/routes'

const slugs = projects.filter((p) => p.featured).map((p) => p.slug)
const pages = ['/404', '/en', ...slugs.flatMap((slug) => [projectPath('it', slug), projectPath('en', slug)])]

for (const page of pages) {
  const file = `dist${page}.html`
  mkdirSync(dirname(file), { recursive: true })
  copyFileSync('dist/index.html', file)
}
