/**
 * Script de login assistido no Gemini Web -- scripts/geminiLogin.ts
 *
 * Uso:
 *   npm.cmd run gemini:login [nome-da-conta]
 *
 * Abre https://gemini.google.com no navegador padrao para voce escolher a
 * conta Google manualmente, orienta como copiar os cookies de sessao e valida
 * a conexao em seguida.
 */

import { spawn } from 'node:child_process'
import { stdin as input, stdout as output } from 'node:process'
import { createInterface } from 'node:readline/promises'

import '../src/config/env.js'
import {
  listGeminiAccounts,
  normalizeAccountName,
  saveGeminiAccount,
} from '../src/modules/gemini/geminiSessionStore.js'
import { defaultGeminiWebClient } from '../src/modules/gemini/geminiWebClient.js'

const GEMINI_URL = 'https://gemini.google.com'

function openBrowser(url: string): void {
  try {
    if (process.platform === 'win32') {
      const child = spawn('cmd', ['/c', 'start', '', url], {
        detached: true,
        stdio: 'ignore',
      })
      child.unref()
      return
    }

    const command = process.platform === 'darwin' ? 'open' : 'xdg-open'
    const child = spawn(command, [url], {
      detached: true,
      stdio: 'ignore',
    })
    child.unref()
  } catch {
    // Se nao conseguir abrir o navegador automaticamente, usuario abre manualmente
  }
}

async function main(): Promise<void> {
  const rl = createInterface({ input, output })

  try {
    const argName = process.argv[2]?.trim()
    const { activeAccount, accounts } = listGeminiAccounts()

    console.log('\n=== Spectro Bot - Login Assistido Gemini Web ===\n')
    if (accounts.length > 0) {
      console.log('Contas ja salvas:')
      for (const acc of accounts) {
        const mark = acc.name === activeAccount ? ' (ativa)' : ''
        console.log(`  - ${acc.name}${mark}`)
      }
      console.log('')
    }

    const chosenRaw =
      argName ||
      (await rl.question(
        'Apelido para esta conta (Enter para "principal"): '
      ))
    const accountName = normalizeAccountName(chosenRaw || 'principal')

    console.log(`\nAbrindo ${GEMINI_URL} no seu navegador...`)
    openBrowser(GEMINI_URL)

    console.log('\nPassos no navegador:')
    console.log('  1. Escolha e entre na conta Google que deseja usar no bot.')
    console.log('  2. Pressione F12 -> aba Application (Aplicativo).')
    console.log(
      '  3. No menu esquerdo, abra Cookies -> https://gemini.google.com.'
    )
    console.log('  4. Copie o valor de __Secure-1PSID.')
    console.log(
      '  5. Se existir __Secure-1PSIDTS, copie tambem (recomendado).\n'
    )

    const psid = (await rl.question('Cole __Secure-1PSID: ')).trim()
    if (!psid) {
      console.error('\nErro: __Secure-1PSID nao pode ficar vazio.')
      process.exitCode = 1
      return
    }

    const psidts = (
      await rl.question('Cole __Secure-1PSIDTS (opcional, Enter para pular): ')
    ).trim()

    saveGeminiAccount(
      accountName,
      {
        secure1PSID: psid,
        secure1PSIDTS: psidts || undefined,
      },
      true
    )

    defaultGeminiWebClient.reset()
    console.log(`\nValidando conexao com a conta "${accountName}"...`)
    const ok = await defaultGeminiWebClient.init()

    if (!ok) {
      console.error(
        '\nAviso: os cookies foram salvos, mas o Gemini Web recusou a sessao.'
      )
      console.error(
        'Verifique se voce copiou o cookie completo da conta logada.'
      )
      process.exitCode = 1
      return
    }

    console.log(
      `\nSucesso! Conta "${accountName}" conectada, validada e definida como ativa.`
    )
    console.log(
      'O arquivo salvo fica em data/gemini-session.json (ignorado pelo Git).\n'
    )
  } finally {
    rl.close()
  }
}

main().catch((err: unknown) => {
  console.error('Erro no login assistido:', err)
  process.exit(1)
})
