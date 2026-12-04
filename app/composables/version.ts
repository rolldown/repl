import { compareReversed, isGreaterThanOrEqual, parse } from 'verkit'
import { useAsyncData } from '#app'

interface VersionInfo {
  latest: string
  versions: string[]
}

const V1 = parse('1.0.0')

export async function getRolldownVersions(): Promise<VersionInfo> {
  const response = await fetch('https://registry.npmjs.org/rolldown').then(
    (r) => r.json(),
  )
  const versions = Object.keys(response.versions)
    .filter((v) => isGreaterThanOrEqual(v, V1))
    .toSorted(compareReversed)
    .slice(0, 50)
  return {
    latest: response['dist-tags'].latest,
    versions,
  }
}

export function useRolldownVersions() {
  return useAsyncData('rolldown-versions', getRolldownVersions)
}
