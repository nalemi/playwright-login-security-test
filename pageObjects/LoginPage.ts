import { Locator, Page } from '@playwright/test'
import { rotasUi } from '../domain/login/loginRoutes'

// Page Object da tela de login.
// Só seletores e ações — nenhuma regra de negócio ou asserção aqui.
export class LoginPage {
  readonly page: Page
  readonly inputEmail: Locator
  readonly inputSenha: Locator
  readonly btnMostrarSenha: Locator
  readonly btnEsqueceuSenha: Locator
  readonly btnEntrar: Locator
  readonly toastErro: Locator

  constructor(page: Page) {
    this.page = page
    this.inputEmail = page.locator('#email')
    this.inputSenha = page.locator('#password')
    this.btnMostrarSenha = page.getByRole('button', { name: 'Mostrar senha' })
    this.btnEsqueceuSenha = page.getByRole('button', { name: 'Esqueceu sua senha?' })
    this.btnEntrar = page.getByRole('button', { name: 'Entrar', exact: true })
    this.toastErro = page.locator('[data-toast][data-type="error"]')
  }

  async abrirLogin() {
    await this.page.goto(rotasUi.login)
  }

  async preencherEmail(email: string) {
    await this.inputEmail.fill(email)
  }

  async preencherSenha(senha: string) {
    await this.inputSenha.fill(senha)
  }

  async clicarEntrar() {
    await this.btnEntrar.click()
  }

  async clicarEsqueceuSenha() {
    await this.btnEsqueceuSenha.click()
  }

  async alternarVisibilidadeSenha() {
    await this.btnMostrarSenha.click()
  }
}
