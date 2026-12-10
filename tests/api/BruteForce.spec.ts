import { test } from '@playwright/test'
import { tentarLoginApi } from '../../pageServices/authApiService'
import { BruteForceAsserts } from '../../pageAsserts/bruteForceAsserts'
import { tag } from '../../utils/factory/testTags'

// Teste de segurança (OWASP A07:2021) — sem bloqueio/atraso progressivo um
// atacante pode tentar milhares de senhas sem custo. Um número pequeno e
// controlado de tentativas basta para revelar se existe QUALQUER reação.
//
// Seguro por design: email fabricado e sempre a MESMA senha errada — sem
// risco de acertar por acidente nem de bloquear conta real.

const TENTATIVAS = 15

test('Rate limiting: tentativas seguidas de senha errada (API JSON)', { tag: [tag.security] }, async ({ request }) => {
  const status: number[] = []
  for (let i = 0; i < TENTATIVAS; i++) {
    status.push((await tentarLoginApi(request, 'bruteforce.api@example.com', 'senha-errada-123')).status)
  }
  console.log(`[brute-force api] status por tentativa: ${status.join(', ')}`)
  new BruteForceAsserts().protecaoAtivaApi(status)
})
