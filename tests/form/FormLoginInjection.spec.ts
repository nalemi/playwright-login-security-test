import { test } from '@playwright/test'
import { payloadsInjection } from '../../domain/shared/injectionDomain'
import { tentarLoginForm } from '../../pageServices/formAuthService'
import { InjectionAsserts } from '../../pageAsserts/injectionAsserts'
import { tag } from '../../utils/factory/testTags'

// Mesmos payloads de injection, agora contra o login "form server-side"
// (urlencoded + token anti-CSRF + resposta sempre 200). Cada tentativa
// refaz o GET da tela para obter um token novo (uso único).

const SENHA_NORMAL = 'senha-normal-123'
const asserts = new InjectionAsserts()

test.describe('Injection - login form (urlencoded + CSRF)', () => {
  payloadsInjection.forEach((payload, i) => {
    test(`${payload.categoria}: "${payload.valor}" no campo login`, { tag: [tag.security] }, async ({ request }) => {
      asserts.resultadoSeguroForm(await tentarLoginForm(request, payload.valor, SENHA_NORMAL))
    })

    test(`${payload.categoria}: "${payload.valor}" no campo senha`, { tag: [tag.security] }, async ({ request }) => {
      asserts.resultadoSeguroForm(await tentarLoginForm(request, `injection.form.${i}@example.com`, payload.valor))
    })
  })
})
