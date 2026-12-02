export function useSourceFile(
  filename: string,
  code: string,
  isEntry?: boolean,
): SourceFile {
  return {
    filename,
    code,
    isEntry,
    toJSON() {
      return {
        n: this.filename,
        c: this.code,
        e: this.isEntry,
      }
    },
  }
}

export function useSourceFileFromJSON(json: any) {
  return useSourceFile(json.n, json.c, json.e)
}

export interface SourceFile {
  filename: string
  code: string
  isEntry?: boolean | undefined

  toJSON: () => object
}

export type SourceFileMap = Map<string, SourceFile>

export type MonacoLanguage =
  | 'javascript'
  | 'typescript'
  | 'json'
  | 'html'
  | 'vue'
  | 'css'
  | 'yaml'
  | 'plaintext'

export const ExtMap: Record<string, MonacoLanguage> = {
  '.ts': 'typescript',
  '.cts': 'typescript',
  '.mts': 'typescript',
  '.tsx': 'typescript',

  '.js': 'javascript',
  '.cjs': 'javascript',
  '.mjs': 'javascript',
  '.jsx': 'javascript',

  '.json': 'json',
  '.vue': 'vue',
  '.css': 'css',
  '.html': 'html',
  '.txt': 'plaintext',
  '.yaml': 'yaml',
  '.yml': 'yaml',
}
