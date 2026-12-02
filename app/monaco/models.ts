import * as monaco from 'monaco-editor'
import { extname } from 'pathe'
import { effectScope, watch } from 'vue'
import { ExtMap } from '~/composables/source-file'
import { files } from '~/state/bundler'

export function ensureFileModel(filename: string, code: string) {
  const uri = monaco.Uri.file(filename)
  const model = monaco.editor.getModel(uri)
  if (!model) {
    const language = ExtMap[extname(filename)] || 'plaintext'
    return monaco.editor.createModel(code, language, uri)
  }
  // Only update if the content is actually different to prevent cursor reset
  if (model.getValue() !== code) model.setValue(code)
  return model
}

// Every source file needs a model, not only the visible one, so that imports
// between files resolve in the TypeScript worker.
export function syncFileModels() {
  const synced = new Set<string>()
  effectScope(true).run(() => {
    watch(
      files,
      () => {
        for (const filename of synced) {
          if (files.value.has(filename)) continue
          monaco.editor.getModel(monaco.Uri.file(filename))?.dispose()
          synced.delete(filename)
        }
        for (const [filename, file] of files.value) {
          ensureFileModel(filename, file.code)
          synced.add(filename)
        }
      },
      { deep: true, immediate: true },
    )
  })
}
