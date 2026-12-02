import * as monaco from 'monaco-editor'
import { effectScope, watch } from 'vue'
import { resolveVersion } from '~/composables/npm/resolve'
import { currentVersion } from '~/state/bundler'
import { npmVfsFiles, userDependencies } from '~/state/npm'

type Files = Record<string, string>

const TYPE_FILE_RE = /\.d(?:\.[^./]+)?\.[cm]?ts$/
const PACKAGE_JSON_RE = /(?:^|\/)package\.json$/

const isTypeRelated = (path: string) =>
  TYPE_FILE_RE.test(path) || PACKAGE_JSON_RE.test(path)

// Fetches single files instead of the tarball, which for `@rolldown/browser`
// would mean downloading the whole WASM binary again.
async function fetchTypeFiles(name: string, specifier: string) {
  const version = await resolveVersion(name, specifier)
  const listing = await fetch(
    `https://data.jsdelivr.com/v1/packages/npm/${name}@${version}?structure=flat`,
  )
  if (!listing.ok) throw new Error(`Failed to list ${name}@${version}`)
  const { files } = (await listing.json()) as { files: { name: string }[] }

  const result: Files = {}
  await Promise.all(
    files
      .filter((file) => isTypeRelated(file.name))
      .map(async (file) => {
        const res = await fetch(
          `https://cdn.jsdelivr.net/npm/${name}@${version}${file.name}`,
        )
        if (!res.ok) throw new Error(`Failed to fetch ${name}${file.name}`)
        result[`node_modules/${name}${file.name}`] = await res.text()
      }),
  )
  return result
}

async function rolldownTypes(version: string) {
  // Git builds are not published to npm, so their types are approximated.
  const specifier = version.startsWith('git@') ? 'latest' : version
  const files = await fetchTypeFiles('@rolldown/browser', specifier)
  // User code imports it as `rolldown`.
  return Object.fromEntries(
    Object.entries(files).map(([path, content]) => [
      path.replace('node_modules/@rolldown/browser/', 'node_modules/rolldown/'),
      content,
    ]),
  )
}

async function dependencyTypes(vfsFiles: Files) {
  const paths = Object.keys(vfsFiles).filter((path) => isTypeRelated(path))
  const result: Files = Object.fromEntries(
    paths.map((path) => [path, vfsFiles[path]!]),
  )

  // Packages without bundled declarations may have them on DefinitelyTyped.
  await Promise.all(
    Object.keys(userDependencies.value).map(async (name) => {
      const root = `node_modules/${name}/`
      const manifest = vfsFiles[`${root}package.json`]
      const isTyped = paths.some(
        (path) => path.startsWith(root) && TYPE_FILE_RE.test(path),
      )
      if (!manifest || isTyped) return

      const typesName = `@types/${name.replace('@', '').replace('/', '__')}`
      const [major] = String(JSON.parse(manifest).version).split('.', 1)
      try {
        Object.assign(result, await fetchTypeFiles(typesName, String(major)))
      } catch {
        // Most untyped packages have no `@types` counterpart.
      }
    }),
  )
  return result
}

// Replaces the previously registered libs whenever the source changes.
function syncLibs<T>(source: () => T, load: (value: T) => Promise<Files>) {
  let libs: monaco.IDisposable[] = []
  watch(
    source,
    async (value, _, onCleanup) => {
      let isStale = false
      onCleanup(() => (isStale = true))
      for (const lib of libs) lib.dispose()
      libs = []

      try {
        const files = await load(value)
        if (isStale) return
        libs = Object.entries(files).map(([path, content]) =>
          monaco.typescript.typescriptDefaults.addExtraLib(
            content,
            `file:///${path}`,
          ),
        )
      } catch (error) {
        console.warn('Failed to load types:', error)
      }
    },
    { immediate: true },
  )
}

export function syncTypes() {
  effectScope(true).run(() => {
    syncLibs(() => currentVersion.value, rolldownTypes)
    syncLibs(() => npmVfsFiles.value, dependencyTypes)
  })
}
