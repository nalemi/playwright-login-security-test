import { test } from '@playwright/test'
import { rotasForm, rotasUi } from '../../domain/login/loginRoutes'
import { SecurityHeadersAsserts } from '../../pageAsserts/securityHeadersAsserts'
import { tag } from '../../utils/factory/testTags'

// OWASP A05:2021-Security Misconfiguration: headers ausentes ou mal
// configurados enfraquecem defesas do navegador contra clickjacking,
// MIME sniffing e, principalmente, XSS (via Content-Security-Policy).

const ALVOS = { 'login ui': rotasUi.login, 'login form': rotasForm.pagina }
const asserts = new SecurityHeadersAsserts()

for (const [nome, rota] of Object.entries(ALVOS)) {
  test.describe(`Security headers - ${nome}`, () => {
    test('headers básicos de segurança presentes', { tag: [tag.security] }, async ({ request }) => {
      asserts.headersBasicosPresentes(await request.get(rota))
    })

    test("CSP não permite 'unsafe-inline'/'unsafe-eval' em script-src", { tag: [tag.security] }, async ({ request }) => {
      asserts.cspNaoPermiteInlineOuEval(await request.get(rota))
    })

    test('cookies com Secure, HttpOnly e SameSite', { tag: [tag.security] }, async ({ request }) => {
      asserts.cookiesSeguros(await request.get(rota))
    })
  })
}
