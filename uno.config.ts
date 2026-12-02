import { defineConfig, presetIcons, presetWebFonts, presetWind3 } from 'unocss'

export default defineConfig({
  shortcuts: {
    'border-base': 'border-$c-border',

    'bg-base': 'bg-$c-bg-base',
    'bg-soft': 'bg-$c-bg-soft',
    'bg-mute': 'bg-$c-bg-mute',

    'text-base': 'text-$c-text-base',
    'text-secondary': 'text-$c-text-secondary',

    'flex-center': 'items-center justify-center',

    'nav-button':
      'flex flex-center rounded-md p1.5 text-$c-text-secondary hover:text-$c-text-base hover:bg-$c-bg-mute active:scale-95 transition-all duration-150',

    'nav-divider': 'w-px h-5 bg-$c-border mx1',
  },
  presets: [
    presetWind3(),
    presetIcons({
      scale: 1.2,
      extraProperties: {
        color: 'inherit',
        // Avoid crushing of icons in crowded situations
        'min-width': '1.2em',
      },
    }),
    presetWebFonts({
      provider: 'google',
      fonts: {
        sans: 'DM Sans:400,500,600,700',
        mono: 'DM Mono',
      },
    }),
  ],
})
