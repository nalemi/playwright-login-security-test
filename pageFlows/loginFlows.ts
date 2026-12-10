import { LoginPage } from '../pageObjects/LoginPage'
import { CenariosLogin } from '../domain/login/loginDomain'
import { credenciaisPara } from '../pageServices/loginServices'

// Orquestra a ação completa de "logar", combinando Page Object + massa de dados.
export class LoginFlows {
  constructor(private readonly loginPage: LoginPage) {}

  async logar(cenario: CenariosLogin = CenariosLogin.LOGIN_SUCESSO) {
    const credenciais = credenciaisPara(cenario)
    await this.loginPage.abrirLogin()
    await this.loginPage.preencherEmail(credenciais.email)
    await this.loginPage.preencherSenha(credenciais.senha)
    await this.loginPage.clicarEntrar()
  }
}
