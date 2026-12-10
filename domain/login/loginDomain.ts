import { tag } from '../../utils/factory/testTags'
import { LoginCenariosConfig } from './loginTypes'

// Fonte única de verdade dos cenários de login.
// Novo cenário nasce aqui: adiciona no enum + no mapa abaixo antes de escrever o spec.
export enum CenariosLogin {
  LOGIN_SUCESSO = 'LOGIN_SUCESSO',
  LOGIN_SENHA_ERRADA = 'LOGIN_SENHA_ERRADA',
  LOGIN_EMAIL_INVALIDO = 'LOGIN_EMAIL_INVALIDO',
  LOGIN_CAMPOS_VAZIOS = 'LOGIN_CAMPOS_VAZIOS',
}

export const mapLoginCenarios: LoginCenariosConfig = {
  [CenariosLogin.LOGIN_SUCESSO]: {
    sucesso: true,
    tags: [tag.critical],
    descricao: 'Login com credenciais válidas',
  },
  [CenariosLogin.LOGIN_SENHA_ERRADA]: {
    sucesso: false,
    tags: [tag.businessRule],
    descricao: 'Login com email válido e senha incorreta',
  },
  [CenariosLogin.LOGIN_EMAIL_INVALIDO]: {
    sucesso: false,
    tags: [tag.businessRule],
    descricao: 'Login com email não cadastrado',
  },
  [CenariosLogin.LOGIN_CAMPOS_VAZIOS]: {
    sucesso: false,
    tags: [tag.alternativeFlow],
    descricao: 'Tentativa de submit com campos obrigatórios vazios',
  },
}
