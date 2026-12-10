import { expect } from '@playwright/test'
import { marcadoresDeVazamento } from '../domain/shared/injectionDomain'
import { ResultadoTentativaLogin } from '../pageServices/authApiService'
import { ResultadoTentativaLoginForm } from '../pageServices/formAuthService'

// Um payload "passou no teste de segurança" quando NENHUMA destas reações
// aconteceu — não prova ausência de vulnerabilidade, só ausência destes
// sinais específicos.
export class InjectionAsserts {
  private semVazamento(corpoTexto: string) {
    for (const marcador of marcadoresDeVazamento) {
      expect(corpoTexto, `resposta não deve vazar "${marcador}"`).not.toContain(marcador)
    }
  }

  /** API JSON: o resultado vem no status HTTP. */
  resultadoSeguroApi(resultado: ResultadoTentativaLogin) {
    expect(resultado.status, 'não pode autenticar via injection (bypass)').not.toBe(200)
    expect(resultado.status, 'não pode derrubar o backend (erro não tratado)').not.toBe(500)
    this.semVazamento(resultado.corpoTexto)
  }

  /**
   * Form server-side: responde sempre 200, quem decide é o campo Success.
   * Checar só o status aqui daria falso negativo (todo payload "passaria").
   */
  resultadoSeguroForm(resultado: ResultadoTentativaLoginForm) {
    expect(resultado.status, 'não pode derrubar o backend (erro não tratado)').not.toBe(500)
    expect(resultado.json?.Success, 'não pode autenticar via injection (bypass)').not.toBe(true)
    this.semVazamento(resultado.corpoTexto)
  }
}
