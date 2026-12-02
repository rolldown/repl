<script setup lang="ts">
import NpmStatus from '~/components/NpmStatus.vue'
import { isDark, toggleDark } from '~/composables/dark'
import { useRolldownVersions } from '~/composables/version'
import {
  activeFile,
  CONFIG_FILES,
  currentVersion,
  DEFAULT_ENTRY,
  defaultFiles,
  entries,
  files,
  timeCost,
} from '~/state/bundler'
import { handleDownloadProject } from '~/utils/download'
import type { Project } from '@stackblitz/sdk'

const { data: rolldownVersions } = await useRolldownVersions()

function selectCommit() {
  // eslint-disable-next-line no-alert
  const commit = prompt(
    'Enter a Rolldown commit hash, branch name, or PR number',
    'main',
  )
  if (!commit) return
  currentVersion.value = `git@${commit}`
}

function resetState() {
  if (
    // eslint-disable-next-line no-alert
    globalThis.confirm(
      'Are you sure you want to reset the code and config to their default values?',
    )
  ) {
    currentVersion.value = 'latest'
    files.value = defaultFiles()
    activeFile.value = DEFAULT_ENTRY
  }
}

async function handleOpenInStackBlitz() {
  const { default: sdk } = await import('@stackblitz/sdk')
  const containerFiles: Record<string, string> = Object.fromEntries(
    Array.from(files.value.entries()).map(([path, file]) => {
      if (CONFIG_FILES.includes(file.filename)) {
        return [
          path,
          file.code.replaceAll(
            'import.meta.input',
            JSON.stringify(entries.value),
          ),
        ]
      }
      return [path, file.code]
    }),
  )
  containerFiles['package.json'] = JSON.stringify(
    {
      name: 'rolldown-repl-project',
      type: 'module',
      scripts: {
        build: 'rolldown -c',
      },
      devDependencies: {
        rolldown: currentVersion.value.startsWith('git@')
          ? `https://pkg.pr.new/@rolldown/browser${currentVersion.value.slice(3)}`
          : `npm:@rolldown/browser@${currentVersion.value}`,
      },
      stackblitz: {
        installDependencies: false,
        startCommand: 'pnpm install && pnpm build',
      },
    },
    null,
    2,
  )
  const project: Project = {
    files: containerFiles,
    title: 'Rolldown REPL Project',
    description: 'A project created with the Rolldown REPL',
    template: 'node',
  }
  sdk.openProject(project, { newWindow: true })
}
</script>

<template>
  <nav
    class="navbar relative z-20 flex flex-wrap items-center justify-between gap2 border-b border-base bg-base px3 py2"
  >
    <div class="flex items-center flex-gap3">
      <img
        :src="isDark ? '/rolldown-light.svg' : '/rolldown-dark.svg'"
        class="h5"
      />
      <h1 class="text-base font-600 tracking-tight">Rolldown REPL</h1>
    </div>

    <div class="flex items-center gap0.5">
      <NpmStatus />

      <div
        v-if="timeCost != null"
        class="time-badge mr1 inline-flex items-center gap1 rounded-sm bg-mute px2 py0.5 text-3 text-secondary font-mono"
        title="Time Cost"
      >
        <div class="i-ri:time-line text-xs" />
        <span>{{ timeCost }}ms</span>
      </div>

      <button title="Select Commit" class="nav-button" @click="selectCommit">
        <div class="i-ri:git-commit-line" />
      </button>

      <select
        v-model="currentVersion"
        class="version-select mx1 max-w-40 cursor-pointer border border-base rounded-1.5 bg-soft px2 py1 text-3.25 text-base"
      >
        <option
          v-if="currentVersion.startsWith('git@')"
          :value="currentVersion"
        >
          {{ currentVersion.slice(4) }}
        </option>
        <option value="latest">Latest</option>
        <option
          v-for="version of rolldownVersions?.versions.slice(0, 40)"
          :key="version"
          :value="version"
        >
          {{ version }}
        </option>
      </select>

      <button title="Reset State" class="nav-button" @click="resetState">
        <div class="i-ri:refresh-line" />
      </button>

      <div class="nav-divider" />

      <button
        title="Open in StackBlitz"
        class="nav-button"
        @click="handleOpenInStackBlitz"
      >
        <div class="i-vscode-icons:file-type-stackblitz scale-110" />
      </button>

      <button
        title="Download Project"
        class="nav-button"
        @click="handleDownloadProject"
      >
        <div class="i-ri:download-line" />
      </button>

      <div class="nav-divider" />

      <button title="Toggle Dark Mode" class="nav-button" @click="toggleDark">
        <div class="i-ri:sun-line dark:i-ri:moon-line" />
      </button>
      <a
        href="https://rolldown.rs/"
        target="_blank"
        title="Documentation"
        class="nav-button"
      >
        <div class="i-ri:book-open-line" />
      </a>
      <a
        href="https://github.com/rolldown/repl"
        target="_blank"
        title="GitHub"
        class="nav-button"
      >
        <div class="i-ri:github-line" />
      </a>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  box-shadow: var(--shadow-navbar);
}

.time-badge {
  font-variant-numeric: tabular-nums;
}

.version-select {
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.version-select:hover {
  border-color: var(--c-accent);
}

.version-select:focus {
  outline: none;
  border-color: var(--c-accent);
  box-shadow: 0 0 0 2px var(--c-accent-soft);
}
</style>
