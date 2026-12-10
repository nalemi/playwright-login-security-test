import { expect, APIResponse } from '@playwright/test'

// OWASP A05:2021-Security Misconfiguration — headers de segurança HTTP e
// atributos de cookie.
export class SecurityHeadersAsserts {
  headersBasicosPresentes(resp: APIResponse) {
    const h = resp.headers()
    expect(h['x-content-type-options'], 'X-Content-Type-Options ausente').toBe('nosniff')
    expect(h['x-frame-options'], 'X-Frame-Options ausente (risco de clickjacking)').toBeTruthy()
    expect(h['strict-transport-security'], 'Strict-Transport-Security (HSTS) ausente').toBeTruthy()
    expect(h['content-security-policy'], 'Content-Security-Policy ausente').toBeTruthy()
  }

  cspNaoPermiteInlineOuEval(resp: APIResponse) {
    const csp = resp.headers()['content-security-policy'] || ''
    const scriptSrc = (csp.match(/script-src([^;]*)/)?.[1] || '').trim()
    expect(scriptSrc, `CSP script-src permite 'unsafe-inline': "${scriptSrc}"`).not.toContain("'unsafe-inline'")
    expect(scriptSrc, `CSP script-src permite 'unsafe-eval': "${scriptSrc}"`).not.toContain("'unsafe-eval'")
  }

  cookiesSeguros(resp: APIResponse) {
    const cookies = (resp.headers()['set-cookie'] || '').split('\n').filter(Boolean)
    for (const cookie of cookies) {
      const nome = cookie.split('=')[0]
      const lower = cookie.toLowerCase()
      expect(lower, `cookie "${nome}" sem a flag Secure`).toContain('secure')
      expect(lower, `cookie "${nome}" sem a flag HttpOnly`).toContain('httponly')
      expect(lower, `cookie "${nome}" sem SameSite`).toContain('samesite')
    }
  }
}
