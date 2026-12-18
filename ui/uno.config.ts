import presetHaloDesignTokens from '@halo-dev/design-tokens/unocss'
import { defineConfig, presetWind4, transformerCompileClass } from 'unocss'

export default defineConfig({
  outputToCssLayers: {
    cssLayerName: (layer) => `halo-plugins.PluginMigrate.${layer}`
  },
  presets: [
    presetWind4({
      dark: {
        dark: '[data-theme="dark"]'
      },
      preflights: {
        reset: false
      },
      variablePrefix: 'plugin-migrate-'
    }),
    presetHaloDesignTokens({ preset: 'wind4' })
  ],
  transformers: [transformerCompileClass()]
})
