import { computed, ref } from 'vue'
import { useSourceFile, type SourceFileMap } from '~/composables/source-file'

export const codeTemplate = 'export const foo = 42'
export const configTemplate = `import { defineConfig } from 'rolldown'

export default defineConfig({
  input: import.meta.input, // the files selected by the button on each tab
  // options
  // ...
  
})
`
export const tsconfigTemplate = `{
  "compilerOptions": {}
}
`

export const DEFAULT_ENTRY = 'index.ts'
export const CONFIG_FILES = ['rolldown.config.ts', 'rolldown.config.js']
export const TSCONFIG_FILES = ['tsconfig.json']
export const PACKAGE_JSON_FILES = ['package.json']

export const packageJsonTemplate = `{
  "dependencies": {}
}
`

export const defaultFiles = () => {
  return new Map([
    [DEFAULT_ENTRY, useSourceFile(DEFAULT_ENTRY, codeTemplate, true)],
    [CONFIG_FILES[0]!, useSourceFile(CONFIG_FILES[0]!, configTemplate)],
    [
      PACKAGE_JSON_FILES[0]!,
      useSourceFile(PACKAGE_JSON_FILES[0]!, packageJsonTemplate),
    ],
  ])
}

export const files = ref<SourceFileMap>(defaultFiles())
export const entries = computed(() =>
  Array.from(files.value.values())
    .filter((file) => file.isEntry)
    .map((file) => file.filename),
)
export const activeFile = ref<string>()
export const timeCost = ref<number>()

export const currentVersion = ref<string>('latest')
