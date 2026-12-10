// Aplicação de demonstração (alvo dos testes).
//
// Um app de login pequeno, mas escrito do jeito CERTO, para que a suíte
// rode de ponta a ponta sem depender de nenhum ambiente externo. Ele expõe
// dois estilos de autenticação que aparecem muito no mercado:
//
//   1. SPA + API JSON   → GET /login (tela) e POST /api/auth/login
//      - resultado vem no status HTTP (200 ok / 401 inválido / 429 bloqueado)
//
//   2. Form server-side → GET /form/login (tela com token anti-CSRF)
//                         POST /form/login (x-www-form-urlencoded)
//      - responde SEMPRE 200; o resultado vem em { Success, Message }
//        (padrão comum em apps ASP.NET MVC / legados)
//
// Boas práticas implementadas (e verificadas pelos testes):
//   - query parametrizada (sem SQL Injection)
//   - mesma mensagem para e-mail inexistente e senha errada (sem enumeração)
//   - rate limiting por conta (OWASP A07)
//   - headers de segurança + cookie com Secure/HttpOnly/SameSite (OWASP A05)
//   - nenhum detalhe interno vaza em erro

import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'

const PORT = Number(process.env.DEMO_APP_PORT || 3000)
const USER_EMAIL = process.env.DEMO_USER_EMAIL || 'qa@demo.local'
const USER_PASSWORD = process.env.DEMO_USER_PASSWORD || 'Senha@Demo123'
const MAX_FALHAS = 5
const JANELA_BLOQUEIO_MS = 60_000

const db = new DatabaseSync(':memory:')
db.exec(`CREATE TABLE usuarios (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, senha TEXT NOT NULL)`)
db.prepare('INSERT INTO usuarios (email, senha) VALUES (?, ?)').run(USER_EMAIL, USER_PASSWORD)
const buscarUsuario = db.prepare('SELECT id, email FROM usuarios WHERE email = ? AND senha = ?')

// ---------- rate limiting (em memória, por conta) ----------
const falhas = new Map() // email -> { qtd, desde }

function estaBloqueado(email) {
  const f = falhas.get(email)
  if (!f) return false
  if (Date.now() - f.desde > JANELA_BLOQUEIO_MS) {
    falhas.delete(email)
    return false
  }
  return f.qtd >= MAX_FALHAS
}

function registrarFalha(email) {
  const f = falhas.get(email) ?? { qtd: 0, desde: Date.now() }
  f.qtd++
  falhas.set(email, f)
}

/** @returns {'ok' | 'invalido' | 'bloqueado'} */
function autenticar(email, senha) {
  if (typeof email !== 'string' || typeof senha !== 'string' || !email || !senha) return 'invalido'
  if (estaBloqueado(email)) return 'bloqueado'
  const usuario = buscarUsuario.get(email, senha)
  if (usuario) {
    falhas.delete(email)
    return 'ok'
  }
  registrarFalha(email)
  return 'invalido'
}

// ---------- tokens anti-CSRF do form ----------
const tokensValidos = new Set()

// ---------- helpers HTTP ----------
const HEADERS_SEGURANCA = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
}

function enviar(res, status, tipo, corpo, extras = {}) {
  res.writeHead(status, { ...HEADERS_SEGURANCA, 'Content-Type': tipo, ...extras })
  res.end(corpo)
}
const json = (res, status, obj, extras) => enviar(res, status, 'application/json', JSON.stringify(obj), extras)
const html = (res, corpo, extras) => enviar(res, 200, 'text/html; charset=utf-8', corpo, extras)

function lerCorpo(req) {
  return new Promise((resolve) => {
    let bruto = ''
    req.on('data', (c) => (bruto += c))
    req.on('end', () => resolve(bruto))
  })
}

// ---------- páginas ----------
const CSS = `
body{font-family:system-ui,sans-serif;max-width:400px;margin:60px auto;padding:0 16px}
label{display:block;margin-top:12px}
input{display:block;width:100%;padding:8px;box-sizing:border-box;margin-top:4px}
.linha{display:flex;gap:8px;margin-top:16px}
button{padding:8px 16px}
.toast{margin-top:16px;padding:10px;border-radius:6px;background:#f8d7da;color:#721c24}
`

const paginaLogin = () => `<!doctype html>
<html lang="pt-br"><head><meta charset="utf-8"><title>Login — Demo App</title>
<link rel="stylesheet" href="/app.css"></head>
<body>
  <h1>Entrar</h1>
  <form id="form-login" novalidate>
    <label for="email">E-mail</label>
    <input id="email" name="email" type="email" required autocomplete="username">
    <label for="password">Senha</label>
    <input id="password" name="password" type="password" required autocomplete="current-password">
    <div class="linha">
      <button type="button" id="mostrar-senha">Mostrar senha</button>
      <button type="button" id="esqueci">Esqueceu sua senha?</button>
    </div>
    <div class="linha"><button type="submit">Entrar</button></div>
  </form>
  <div id="toast-area" aria-live="polite"></div>
  <script src="/app.js"></script>
</body></html>`

// JS da tela de login (arquivo separado para respeitar o CSP script-src 'self').
const APP_JS = `
const form = document.getElementById('form-login')
const email = document.getElementById('email')
const senha = document.getElementById('password')
const area = document.getElementById('toast-area')

document.getElementById('mostrar-senha').addEventListener('click', () => {
  senha.type = senha.type === 'password' ? 'text' : 'password'
})
document.getElementById('esqueci').addEventListener('click', () => {
  mostrarErro('Recuperação de senha indisponível na demo.')
})

function mostrarErro(msg) {
  area.innerHTML = ''
  const t = document.createElement('div')
  t.className = 'toast'
  t.setAttribute('role', 'alert')
  t.dataset.toast = ''
  t.dataset.type = 'error'
  t.textContent = msg // textContent: nunca interpreta HTML (sem XSS)
  area.appendChild(t)
}

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  if (!form.checkValidity()) {
    form.reportValidity()
    return
  }
  const resp = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.value, password: senha.value }),
  })
  if (resp.ok) {
    location.href = '/dashboard'
    return
  }
  const corpo = await resp.json().catch(() => ({}))
  mostrarErro(corpo.mensagem || 'Não foi possível entrar.')
})
`

const paginaDashboard = () => `<!doctype html>
<html lang="pt-br"><head><meta charset="utf-8"><title>Dashboard — Demo App</title>
<link rel="stylesheet" href="/app.css"></head>
<body><h1>Dashboard</h1><p>Login realizado com sucesso.</p></body></html>`

const paginaFormLogin = (token) => `<!doctype html>
<html lang="pt-br"><head><meta charset="utf-8"><title>Login (form) — Demo App</title>
<link rel="stylesheet" href="/app.css"></head>
<body>
  <h1>Entrar (form server-side)</h1>
  <form method="post" action="/form/login">
    <input type="hidden" name="__RequestVerificationToken" value="${token}">
    <label for="Login">Login</label>
    <input id="Login" name="Login" type="text" required>
    <label for="Password">Senha</label>
    <input id="Password" name="Password" type="password" required>
    <div class="linha"><button type="submit">Entrar</button></div>
  </form>
</body></html>`

// ---------- rotas ----------
const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  const rota = `${req.method} ${url.pathname}`

  try {
    switch (rota) {
      case 'GET /':
      case 'GET /login':
        return html(res, paginaLogin())
      case 'GET /app.js':
        return enviar(res, 200, 'text/javascript; charset=utf-8', APP_JS)
      case 'GET /app.css':
        return enviar(res, 200, 'text/css; charset=utf-8', CSS)
      case 'GET /dashboard':
        return html(res, paginaDashboard())

      case 'POST /api/auth/login': {
        let corpo
        try {
          corpo = JSON.parse((await lerCorpo(req)) || '{}')
        } catch {
          return json(res, 400, { mensagem: 'Requisição inválida.' })
        }
        const r = autenticar(corpo.email, corpo.password)
        if (r === 'ok') return json(res, 200, { autenticado: true })
        if (r === 'bloqueado') return json(res, 429, { mensagem: 'Muitas tentativas. Tente novamente mais tarde.' }, { 'Retry-After': '60' })
        // Mesma resposta para e-mail inexistente e senha errada (sem enumeração).
        return json(res, 401, { mensagem: 'E-mail ou senha inválidos.' })
      }

      case 'GET /form/login': {
        const token = randomBytes(16).toString('hex')
        tokensValidos.add(token)
        return html(res, paginaFormLogin(token), {
          'Set-Cookie': `antiforgery=${token}; Path=/form; Secure; HttpOnly; SameSite=Strict`,
        })
      }

      case 'POST /form/login': {
        const campos = new URLSearchParams(await lerCorpo(req))
        const token = campos.get('__RequestVerificationToken')
        if (!token || !tokensValidos.delete(token)) {
          return json(res, 200, { Success: false, Message: 'Sessão expirada. Recarregue a página.' })
        }
        const r = autenticar(campos.get('Login'), campos.get('Password'))
        if (r === 'ok') return json(res, 200, { Success: true, Message: 'OK' })
        if (r === 'bloqueado') return json(res, 200, { Success: false, Message: 'Conta bloqueada temporariamente.' })
        return json(res, 200, { Success: false, Message: 'Usuário e/ou senha inválido(s).' })
      }

      default:
        return json(res, 404, { mensagem: 'Não encontrado.' })
    }
  } catch {
    // Nunca devolve stack trace ou mensagem interna ao cliente.
    return json(res, 500, { mensagem: 'Erro interno.' })
  }
})

server.listen(PORT, () => {
  console.log(`[demo-app] ouvindo em http://localhost:${PORT}`)
})
