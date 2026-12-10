import { APIRequestContext } from '@playwright/test'
import { rotasApi } from '../domain/login/loginRoutes'

export interface ResultadoTentativaLogin {
  status: number
  corpoTexto: string
}

// Acesso direto à API de login (JSON). Usado pelos testes de segurança
// porque o campo de email tem type="email" no HTML e o navegador bloqueia
// nativamente qualquer valor fora do formato antes do submit. Bater na API
// contorna essa validação client-side e testa o backend de verdade — que é
// o alvo real de um ataque.
export async function tentarLoginApi(
  request: APIRequestContext,
  email: string,
  password: string
): Promise<ResultadoTentativaLogin> {
  const resp = await request.post(rotasApi.login, {
    data: { email, password },
    failOnStatusCode: false,
  })
  return { status: resp.status(), corpoTexto: await resp.text() }
}
