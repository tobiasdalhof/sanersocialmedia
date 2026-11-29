import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const src = resolve(import.meta.dirname, 'src')

export default defineConfig({
  root: src,
  publicDir: resolve(import.meta.dirname, 'extension'),
  resolve: { alias: { '~': src } },
  plugins: [vue(), tailwindcss()],
  builder: {
    async buildApp(builder) {
      // Build only the extension targets. Vite's default app build also tries
      // to build the SSR environment, which rejects our HTML entries.
      for (const name of ['client', 'content', 'background']) {
        await builder.build(builder.environments[name])
      }
    },
  },
  build: {
    outDir: resolve(import.meta.dirname, 'dist'),
    emptyOutDir: false,
    copyPublicDir: false,
  },
  environments: {
    client: {
      build: {
        copyPublicDir: true,
        assetsInlineLimit: 0,
        rolldownOptions: {
          input: {
            popup: resolve(src, 'popup/index.html'),
            options: resolve(src, 'options/index.html'),
          },
          output: {
            entryFileNames: '[name].js',
          },
        },
      },
    },
    content: {
      consumer: 'client',
      build: {
        lib: {
          entry: resolve(src, 'content/main.ts'),
          name: 'content',
          formats: ['iife'],
          fileName: () => 'content.js',
          cssFileName: 'content',
        },
      },
    },
    background: {
      consumer: 'client',
      build: {
        lib: {
          entry: resolve(src, 'background/main.ts'),
          name: 'background',
          formats: ['iife'],
          fileName: () => 'background.js',
        },
      },
    },
  },
})
