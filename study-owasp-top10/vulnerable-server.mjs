// Servidor LOCAL, propositalmente vulneravel, criado so para o exemplo de
// estudo em sqli-login-bypass.spec.ts.
//
// Nao e a demo-app segura usada pela suite principal — e um app de brinquedo,
// isolado nesta pasta, que existe unicamente para demonstrar, de forma
// reproduzivel, como e uma OWASP Top 10 A03:2021-Injection (SQL Injection)
// num formulario de login, e como o teste automatizado detecta a falha.
//
// A vulnerabilidade e deliberada: a query e montada por concatenacao de
// string em vez de usar parametros preparados. NUNCA faca isso em codigo
// real — a suite principal (tests/api/LoginInjection.spec.ts) mostra o teste
// que confirma que a demo-app (com query parametrizada) nao tem esse problema.

import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'

const PORT = Number(process.env.VULN_SERVER_PORT || 4001)

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE usuarios (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL,
    senha TEXT NOT NULL,
    papel TEXT NOT NULL
  );
  INSERT INTO usuarios (email, senha, papel)
    VALUES ('admin@estudo-seguranca.local', 'senha-super-secreta-123', 'admin');
`)

function lidarComLogin(corpo) {
  const { email, senha } = corpo

  // VULNERAVEL DE PROPOSITO: concatenacao direta de entrada do usuario numa
  // string SQL. O correto seria uma query parametrizada, ex.:
  //   db.prepare('SELECT * FROM usuarios WHERE email = ? AND senha = ?').get(email, senha)
  const query = `SELECT id, email, papel FROM usuarios WHERE email = '${email}' AND senha = '${senha}'`

  try {
    const linha = db.prepare(query).get()
    if (linha) {
      return { status: 200, corpo: { autenticado: true, usuario: linha } }
    }
    return { status: 401, corpo: { autenticado: false, erro: 'credenciais invalidas' } }
  } catch (erro) {
    // Uma injection malformada pode quebrar a sintaxe SQL — isso por si so
    // ja e um sinal de vulnerabilidade (erro 500 vazando detalhe do banco).
    return { status: 500, corpo: { erro: String(erro.message || erro) } }
  }
}

const PAGINA_LOGIN = `<!doctype html>
<html lang="pt-br">
<head>
<meta charset="utf-8">
<title>Login (demo vulnerável — estudo OWASP)</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 420px; margin: 60px auto; }
  input { display: block; width: 100%; padding: 8px; margin: 6px 0 16px; box-sizing: border-box; }
  button { padding: 10px 20px; }
  #resultado { margin-top: 20px; padding: 12px; border-radius: 6px; white-space: pre-wrap; font-family: monospace; }
  .ok { background: #d4edda; color: #155724; }
  .erro { background: #f8d7da; color: #721c24; }
</style>
</head>
<body>
  <h2>Login — demo vulnerável (estudo)</h2>
  <p>Campo de e-mail aqui é <code>type="text"</code> (não <code>type="email"</code>), então nada bloqueia o payload antes de sair — igual um atacante batendo direto na API.</p>
  <form id="f">
    <label>Email</label>
    <input id="email" type="text" autocomplete="off">
    <label>Senha</label>
    <input id="senha" type="password" autocomplete="off">
    <button type="submit">Entrar</button>
  </form>
  <div id="resultado"></div>
  <script>
    document.getElementById('f').addEventListener('submit', async (e) => {
      e.preventDefault()
      const email = document.getElementById('email').value
      const senha = document.getElementById('senha').value
      const resp = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      })
      const corpo = await resp.json()
      const div = document.getElementById('resultado')
      div.className = resp.ok ? 'ok' : 'erro'
      div.textContent = 'HTTP ' + resp.status + '\\n' + JSON.stringify(corpo, null, 2)
    })
  </script>
</body>
</html>`

const server = createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(PAGINA_LOGIN)
    return
  }
  if (req.method !== 'POST' || req.url !== '/login') {
    res.writeHead(404).end()
    return
  }
  let corpoBruto = ''
  req.on('data', (pedaco) => { corpoBruto += pedaco })
  req.on('end', () => {
    let corpo
    try {
      corpo = JSON.parse(corpoBruto || '{}')
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ erro: 'JSON invalido' }))
      return
    }
    const resultado = lidarComLogin(corpo)
    res.writeHead(resultado.status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(resultado.corpo))
  })
})

server.listen(PORT, () => {
  console.log(`[vulnerable-server] ouvindo em http://localhost:${PORT}`)
})
