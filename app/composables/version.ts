import { compareReversed, isGreaterThanOrEqual } from 'verkit'
import { useAsyncData } from '#app'

interface VersionInfo {
  latest: string
  versions: string[]
}

export async function getRolldownVersions(): Promise<VersionInfo> {
  const response = await fetch('https://registry.npmjs.org/rolldown').then(
    (r) => r.json(),
  )
  const versions = Object.keys(response.versions)
    .filter((v) => isGreaterThanOrEqual(v, '1.0.0-rc'))
    .toSorted(compareReversed)
  return {
    latest: response['dist-tags'].latest,
    versions,
  }
}

export function useRolldownVersions() {
  return useAsyncData('rolldown-versions', getRolldownVersions)
}
