// Sites PÚBLICOS feitos para praticar automação de testes. As credenciais
// abaixo são públicas, publicadas pelos próprios sites.
//
// Só testes FUNCIONAIS rodam contra eles. Testes de segurança (injection,
// força bruta) rodam apenas na demo-app local: atacar sistemas de terceiros
// sem autorização não é aceitável, nem em sites de prática.
//
// Para adicionar um site novo: inclua uma entrada aqui. O spec
// tests/public-sites/PublicLogin.spec.ts gera os cenários sozinho.

export interface PublicLoginSite {
  nome: string
  url: string
  seletores: {
    usuario: string
    senha: string
    entrar: string
    erro: string
  }
  credenciaisValidas: { usuario: string; senha: string }
  /** Regex da URL esperada após login com sucesso. */
  urlPosLogin: RegExp
  /** Trecho esperado na mensagem de erro de credencial inválida. */
  mensagemErro: RegExp
  /** Cenário extra: usuário bloqueado (só alguns sites têm). */
  usuarioBloqueado?: { usuario: string; senha: string; mensagem: RegExp }
}

export const sitesPublicos: PublicLoginSite[] = [
  {
    nome: 'the-internet (Herokuapp)',
    url: 'https://the-internet.herokuapp.com/login',
    seletores: {
      usuario: '#username',
      senha: '#password',
      entrar: 'button[type="submit"]',
      erro: '#flash.error',
    },
    credenciaisValidas: { usuario: 'tomsmith', senha: 'SuperSecretPassword!' },
    urlPosLogin: /\/secure$/,
    mensagemErro: /invalid/i,
  },
  {
    nome: 'SauceDemo',
    url: 'https://www.saucedemo.com/',
    seletores: {
      usuario: '[data-test="username"]',
      senha: '[data-test="password"]',
      entrar: '[data-test="login-button"]',
      erro: '[data-test="error"]',
    },
    credenciaisValidas: { usuario: 'standard_user', senha: 'secret_sauce' },
    urlPosLogin: /\/inventory\.html$/,
    mensagemErro: /do not match/i,
    usuarioBloqueado: { usuario: 'locked_out_user', senha: 'secret_sauce', mensagem: /locked out/i },
  },
  {
    nome: 'Practice Test Automation',
    url: 'https://practicetestautomation.com/practice-test-login/',
    seletores: {
      usuario: '#username',
      senha: '#password',
      entrar: '#submit',
      erro: '#error',
    },
    credenciaisValidas: { usuario: 'student', senha: 'Password123' },
    urlPosLogin: /logged-in-successfully/,
    mensagemErro: /invalid/i,
  },
]
