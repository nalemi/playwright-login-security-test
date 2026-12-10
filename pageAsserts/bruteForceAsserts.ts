import { expect } from '@playwright/test'

// Proteção contra força bruta / credential stuffing
// (OWASP A07:2021 — Identification and Authentication Failures).
export class BruteForceAsserts {
  /** API JSON: espera HTTP 429/423 ou alguma mudança de status ao longo das tentativas. */
  protecaoAtivaApi(statusPorTentativa: number[]) {
    const statusUnicos = [...new Set(statusPorTentativa)]

    // 503 em todas normalmente é ambiente fora do ar, não falta de rate
    // limiting — sem isso, instabilidade viraria um "achado" falso.
    if (statusUnicos.length === 1 && statusUnicos[0] === 503) {
      throw new Error('todas as tentativas retornaram 503 — o ambiente parece fora do ar; rode de novo depois.')
    }

    const apareceuBloqueio = statusPorTentativa.some((s) => s === 429 || s === 423)
    expect(
      apareceuBloqueio || statusUnicos.length > 1,
      `após ${statusPorTentativa.length} tentativas de senha errada, o backend deveria reagir ` +
        `(bloqueio, HTTP 429/423) — todas vieram com status ${statusUnicos.join(', ')}`
    ).toBe(true)
  }

  /** Form server-side (sempre 200): a proteção só aparece na mensagem do corpo. */
  protecaoAtivaForm(mensagensPorTentativa: (string | undefined)[]) {
    const mensagensUnicas = [...new Set(mensagensPorTentativa)]
    expect(
      mensagensUnicas.length > 1,
      `após ${mensagensPorTentativa.length} tentativas de senha errada, o backend deveria reagir ` +
        `(ex.: "conta bloqueada") — todas vieram com a mensagem "${mensagensUnicas[0]}"`
    ).toBe(true)
  }
}
