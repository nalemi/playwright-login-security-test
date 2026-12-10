import { test } from '@playwright/test'
import { tentarLoginForm } from '../../pageServices/formAuthService'
import { BruteForceAsserts } from '../../pageAsserts/bruteForceAsserts'
import { tag } from '../../utils/factory/testTags'

// Rate limiting no login form. Como a resposta é sempre HTTP 200, a
// proteção só é detectável pela mudança na mensagem do corpo.
//
// Dica: se o alvo NÃO tiver rate limiting por decisão conhecida, marque com
// test.fail() — o teste segue documentando o achado, e o Playwright avisa
// "unexpected pass" no dia em que a proteção for implementada.

const TENTATIVAS = 15

test('Rate limiting: tentativas seguidas de senha errada (form)', { tag: [tag.security] }, async ({ request }) => {
  const mensagens: (string | undefined)[] = []
  for (let i = 0; i < TENTATIVAS; i++) {
    mensagens.push((await tentarLoginForm(request, 'bruteforce.form@example.com', 'senha-errada-123')).json?.Message)
  }
  console.log(`[brute-force form] mensagens: ${JSON.stringify(mensagens)}`)
  new BruteForceAsserts().protecaoAtivaForm(mensagens)
})
