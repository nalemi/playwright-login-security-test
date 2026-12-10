import { Locator, Page } from '@playwright/test'
import { PublicLoginSite } from '../domain/publicSites/publicSites'

// Page Object genérico: o mesmo código serve para qualquer site de login,
// só mudam os seletores (vindos do domain).
export class PublicLoginPage {
  readonly inputUsuario: Locator
  readonly inputSenha: Locator
  readonly btnEntrar: Locator
  readonly mensagemErro: Locator

  constructor(readonly page: Page, readonly site: PublicLoginSite) {
    this.inputUsuario = page.locator(site.seletores.usuario)
    this.inputSenha = page.locator(site.seletores.senha)
    this.btnEntrar = page.locator(site.seletores.entrar)
    this.mensagemErro = page.locator(site.seletores.erro)
  }

  async abrir() {
    await this.page.goto(this.site.url)
  }

  async logar(usuario: string, senha: string) {
    await this.inputUsuario.fill(usuario)
    await this.inputSenha.fill(senha)
    await this.btnEntrar.click()
  }
}
