<script setup lang="ts">
import InputContainer from '~/components/InputContainer.vue'
import Loading from '~/components/Loading.vue'
import Navbar from '~/components/Navbar.vue'
import OutputView from '~/components/OutputView.vue'
import { openFreshRepl, urlStateError } from './state/url-error'
</script>

<template>
  <Suspense>
    <main class="flex flex-col bg-base text-base lg:h-screen">
      <div
        v-if="urlStateError"
        class="min-h-screen flex flex-col items-center justify-center px4 py8"
      >
        <div
          class="max-w-120 flex flex-col items-center gap4 border border-base rounded-3 bg-soft px6 py8 text-center shadow-sm"
        >
          <img src="/rolldown-bracketless.svg" class="h10 w10" alt="Rolldown" />
          <div class="flex flex-col gap2">
            <p class="text-sm text-secondary">Unable to load this REPL</p>
            <h1 class="text-2xl font-700">Malformed Rolldown REPL URL</h1>
            <p class="text-sm text-secondary">{{ urlStateError }}</p>
          </div>

          <button
            class="rounded-2 bg-$c-accent px4 py2 text-sm text-white font-600 transition-opacity hover:opacity-90"
            @click="openFreshRepl"
          >
            Open fresh REPL
          </button>
        </div>
      </div>

      <template v-else>
        <Navbar />
        <div class="min-h-0 flex flex-1 flex-col lg:flex-row">
          <InputContainer class="min-w-0 flex-1" />
          <div class="panel-divider" />
          <OutputView class="min-w-0 flex-1" />
        </div>
      </template>
    </main>

    <template #fallback>
      <div class="h-100vh">
        <Loading />
      </div>
    </template>
  </Suspense>
</template>

<style scoped>
.panel-divider {
  flex-shrink: 0;
}

@media (min-width: 1024px) {
  .panel-divider {
    width: 1px;
    background: var(--c-border);
  }
}

@media (max-width: 1023px) {
  .panel-divider {
    height: 1px;
    background: var(--c-border);
  }
}
</style>
