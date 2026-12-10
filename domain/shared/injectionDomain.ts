// Fonte única de verdade dos payloads de injection testados contra as rotas
// de login. Cada payload é testado isoladamente em um campo por vez
// (email OU senha), mantendo o outro campo com um valor "normal" — isola
// qual campo (se algum) reage de forma anômala.
export enum CategoriaPayload {
  SQLI = 'sqli',
  NOSQLI = 'nosqli',
  XSS = 'xss',
}

export interface PayloadInjection {
  categoria: CategoriaPayload
  valor: string
}

export const payloadsInjection: PayloadInjection[] = [
  // SQL Injection
  { categoria: CategoriaPayload.SQLI, valor: "' OR '1'='1" },
  { categoria: CategoriaPayload.SQLI, valor: "' OR '1'='1' -- " },
  { categoria: CategoriaPayload.SQLI, valor: "' OR 1=1--" },
  { categoria: CategoriaPayload.SQLI, valor: "admin'--" },
  { categoria: CategoriaPayload.SQLI, valor: "' UNION SELECT NULL,NULL,NULL--" },
  { categoria: CategoriaPayload.SQLI, valor: "'; DROP TABLE usuarios;--" },
  { categoria: CategoriaPayload.SQLI, valor: "' OR ''='" },
  // NoSQL Injection (payload como string — testa se o backend faz parse
  // solto de operadores Mongo dentro de um campo string)
  { categoria: CategoriaPayload.NOSQLI, valor: '{"$ne": null}' },
  { categoria: CategoriaPayload.NOSQLI, valor: '{"$gt": ""}' },
  // XSS refletido (caso a mensagem de erro ecoe o valor enviado sem escapar)
  { categoria: CategoriaPayload.XSS, valor: '<script>alert(1)</script>' },
  { categoria: CategoriaPayload.XSS, valor: '"><img src=x onerror=alert(1)>' },
]

// Strings que, se aparecerem no corpo da resposta, indicam vazamento de
// detalhe interno (stack trace, erro de driver de banco) — não deveriam
// nunca chegar ao cliente.
export const marcadoresDeVazamento = [
  'SqlException',
  'ORA-',
  'syntax error',
  'at System.',
  'at Npgsql.',
  'PostgresException',
  'MongoServerError',
  'StackTrace',
  'Unhandled exception',
]
