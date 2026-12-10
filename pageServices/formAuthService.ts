import { APIRequestContext } from '@playwright/test'
import { rotasForm } from '../domain/login/loginRoutes'

// Login "form server-side" — padrão comum em apps MVC (ex.: ASP.NET):
//   - POST x-www-form-urlencoded, não JSON
//   - exige um token anti-CSRF (__RequestVerificationToken) que vem no HTML
//     da própria tela e é de uso único
//   - responde SEMPRE HTTP 200; o resultado está em { Success, Message }
export interface ResultadoTentativaLoginForm {
  status: number
  corpoTexto: string
  json: { Success?: boolean; Message?: string } | null
}

async function obterTokenAntiCsrf(request: APIRequestContext): Promise<string> {
  const html = await (await request.get(rotasForm.pagina)).text()
  const match = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/)
  if (!match) {
    throw new Error('Token __RequestVerificationToken não encontrado no HTML da tela de login — a página mudou?')
  }
  return match[1]
}

export async function tentarLoginForm(
  request: APIRequestContext,
  login: string,
  password: string
): Promise<ResultadoTentativaLoginForm> {
  const token = await obterTokenAntiCsrf(request)
  const resp = await request.post(rotasForm.post, {
    form: { Login: login, Password: password, __RequestVerificationToken: token },
    failOnStatusCode: false,
  })
  const corpoTexto = await resp.text()
  let json: ResultadoTentativaLoginForm['json'] = null
  try {
    json = JSON.parse(corpoTexto)
  } catch {
    // corpo não é JSON — os asserts tratam via corpoTexto
  }
  return { status: resp.status(), corpoTexto, json }
}
