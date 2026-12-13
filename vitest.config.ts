import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Alguns testes carregam SQLite em memoria e alteram variaveis de ambiente.
    // Executa arquivos de forma serial para impedir que esses estados se cruzem.
    fileParallelism: false,
    passWithNoTests: true,
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      '**/reference/**',
      '**/archive/**',
    ],
  },
})
