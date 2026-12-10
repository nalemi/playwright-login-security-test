import { expect } from '@playwright/test'
import { LoginPage } from '../pageObjects/LoginPage'
import { CenariosLogin, mapLoginCenarios } from '../domain/login/loginDomain'
import { rotasUi } from '../domain/login/loginRoutes'

// Centraliza as verificações de resultado do login.
// Decide sucesso/falha consultando o domain — nunca com condicional solta no spec.
export class LoginAsserts {
  constructor(private readonly loginPage: LoginPage) {}

  async resultadoLogin(cenario: CenariosLogin = CenariosLogin.LOGIN_SUCESSO) {
    if (mapLoginCenarios[cenario].sucesso) {
      await expect(this.loginPage.page).toHaveURL(new RegExp(rotasUi.posLogin), { timeout: 10_000 })
      return
    }
    await expect(this.loginPage.toastErro).toBeVisible({ timeout: 10_000 })
  }

  async permaneceNaTelaDeLogin() {
    await expect(this.loginPage.page).toHaveURL(new RegExp(rotasUi.login))
  }

  async senhaVisivel(visivel: boolean) {
    await expect(this.loginPage.inputSenha).toHaveAttribute('type', visivel ? 'text' : 'password')
  }
}
