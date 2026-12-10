// Rotas da aplicação sob teste. Os valores padrão apontam para a demo-app
// local (demo-app/server.mjs), mas cada rota pode ser sobrescrita por
// variável de ambiente — assim a mesma suíte roda contra qualquer sistema
// com um login parecido, sem mexer no código.
export const rotasUi = {
  login: process.env.LOGIN_PATH ?? '/login',
  /** Regex (string) da URL esperada após login com sucesso. */
  posLogin: process.env.POST_LOGIN_URL_PATTERN ?? '/dashboard',
} as const

export const rotasApi = {
  login: process.env.API_LOGIN_PATH ?? '/api/auth/login',
} as const

// Login "form server-side" (x-www-form-urlencoded + token anti-CSRF).
export const rotasForm = {
  pagina: process.env.FORM_LOGIN_PAGE_PATH ?? '/form/login',
  post: process.env.FORM_LOGIN_POST_PATH ?? '/form/login',
} as const
