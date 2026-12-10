import { CenariosLogin } from '../domain/login/loginDomain'
import { Credenciais } from '../domain/login/loginTypes'

// Credenciais válidas nunca ficam hardcoded no teste — vêm do .env.
// Os padrões batem com o usuário semeado na demo-app.
const credenciaisValidas = (): Credenciais => ({
  email: process.env.USER_EMAIL ?? 'qa@demo.local',
  senha: process.env.USER_PASSWORD ?? 'Senha@Demo123',
})

// Strategy: decide qual massa de dados usar para cada cenário de login.
export function credenciaisPara(cenario: CenariosLogin = CenariosLogin.LOGIN_SUCESSO): Credenciais {
  switch (cenario) {
    case CenariosLogin.LOGIN_SENHA_ERRADA:
      return { email: credenciaisValidas().email, senha: 'SenhaErrada@123' }
    case CenariosLogin.LOGIN_EMAIL_INVALIDO:
      return { email: 'usuario.nao.cadastrado@example.com', senha: 'QualquerSenha@123' }
    case CenariosLogin.LOGIN_CAMPOS_VAZIOS:
      return { email: '', senha: '' }
    case CenariosLogin.LOGIN_SUCESSO:
    default:
      return credenciaisValidas()
  }
}
