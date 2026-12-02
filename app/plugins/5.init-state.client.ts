import { initUrlState } from '~/state/url'
import { defineNuxtPlugin } from '#app'

export default defineNuxtPlugin({
  hooks: {
    'app:beforeMount': () => {
      initUrlState()
    },
  },
})
