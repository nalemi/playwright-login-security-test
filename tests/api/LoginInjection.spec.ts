import { test } from '@playwright/test'
import { payloadsInjection } from '../../domain/shared/injectionDomain'
import { tentarLoginApi } from '../../pageServices/authApiService'
import { InjectionAsserts } from '../../pageAsserts/injectionAsserts'
import { tag } from '../../utils/factory/testTags'

// Teste de segurança (OWASP A03:2021-Injection) — SQLi, NoSQLi e XSS nos
// campos de email e senha da API de login. Verifica ausência de bypass de
// autenticação, erro não tratado (500) e vazamento de detalhe interno.
//
// Bate direto na API (não na UI) porque o campo de email é type="email" —
// o navegador bloquearia os payloads antes de a requisição sair.

const SENHA_NORMAL = 'senha-normal-123'
const asserts = new InjectionAsserts()

test.describe('Injection - login API (JSON)', () => {
  payloadsInjection.forEach((payload, i) => {
    test(`${payload.categoria}: "${payload.valor}" no campo email`, { tag: [tag.security] }, async ({ request }) => {
      asserts.resultadoSeguroApi(await tentarLoginApi(request, payload.valor, SENHA_NORMAL))
    })

    test(`${payload.categoria}: "${payload.valor}" no campo senha`, { tag: [tag.security] }, async ({ request }) => {
      // Email único por teste: evita que o rate limiting mascare o resultado.
      asserts.resultadoSeguroApi(await tentarLoginApi(request, `injection.api.${i}@example.com`, payload.valor))
    })
  })
})
