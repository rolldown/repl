import { shikiToMonaco } from '@shikijs/monaco'
import { createHighlighterCoreSync } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import themeDark from 'shiki/themes/dark-plus.mjs'
import themeLight from 'shiki/themes/light-plus.mjs'
import { shikiLangs } from '~/composables/shiki'
import { defineNuxtPlugin } from '#app'
import { useMonaco } from '#imports'

export default defineNuxtPlugin(async () => {
  const monaco = await useMonaco()
  monaco.languages.register({ id: 'vue' })

  const highlighter = createHighlighterCoreSync({
    themes: [themeDark, themeLight],
    langs: shikiLangs,
    engine: createJavaScriptRegexEngine(),
  })
  shikiToMonaco(highlighter, monaco)
})
