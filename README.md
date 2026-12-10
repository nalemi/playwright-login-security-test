# Playwright Login & Security Tests

![Playwright](https://img.shields.io/badge/Playwright-1.63-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![OWASP](https://img.shields.io/badge/OWASP-Top%2010-000000)

Suíte de testes automatizados com **Playwright + TypeScript** para fluxos de
login, cobrindo testes **funcionais (UI)** e **de segurança (OWASP Top 10)**:
injection, força bruta / rate limiting e headers HTTP de segurança.

Os testes funcionais rodam em **sites públicos feitos para praticar
automação** ([the-internet](https://the-internet.herokuapp.com/login),
[SauceDemo](https://www.saucedemo.com/) e
[Practice Test Automation](https://practicetestautomation.com/practice-test-login/)).
Os testes de segurança rodam numa **aplicação de demonstração local**
(`demo-app/`) que o Playwright sobe sozinho, já que não se ataca sistema de
terceiros sem autorização.
Todas as rotas e credenciais são configuráveis por variável de ambiente, então
a mesma suíte pode apontar para qualquer sistema com um login parecido.

## Destaques

- **Arquitetura em camadas**: `domain` → `pageObjects` → `pageServices` →
  `pageFlows` → `pageAsserts`, ligadas por **fixtures** (injeção de dependência).
- **Cenários dirigidos por dados**: cada cenário nasce no domain (enum + mapa
  de configuração), e o spec só itera sobre eles.
- **Testes de segurança via API**: contornam a validação client-side
  (`type="email"`) para testar o backend de verdade.
- **Dois estilos de autenticação**:
  - API JSON, em que o resultado vem no status HTTP (200/401/429).
  - Form server-side (urlencoded + **token anti-CSRF** de uso único), em que a
    resposta é sempre 200 e o resultado vem no corpo (`Success`/`Message`).
- **Reporter customizado** que gera um resumo em Markdown
  (`test-results/relatorio-resumo.md`) além do HTML report.
- **Estudo OWASP A03**: servidor propositalmente vulnerável que **prova** um
  bypass de login por SQL Injection, como contraponto à suíte principal.
- **Page Object genérico para qualquer site**: adicionar um site novo é só
  incluir seletores e credenciais em `domain/publicSites/publicSites.ts`.
- **CI no GitHub Actions** com upload do relatório.

## Estrutura

```
demo-app/            # app de login de demonstração (alvo dos testes)
domain/              # cenários, rotas, tipos e payloads (fonte única de verdade)
pageObjects/         # seletores e ações da tela (sem asserção)
pageServices/        # massa de dados + chamadas diretas à API
pageFlows/           # orquestra ações completas (ex.: "logar")
pageAsserts/         # verificações de resultado
fixtures/            # injeção de dependência (Playwright fixtures)
tests/
  public-sites/      # login em sites públicos de prática (data-driven)
  ui/                # login via navegador na demo-app
  api/               # injection e brute force na API JSON
  form/              # injection e brute force no login form + CSRF
  security/          # headers HTTP e cookies
study-owasp-top10/   # exemplo didático de SQLi (servidor vulnerável)
utils/               # tags e reporter customizado
```

## O que está coberto

| Suíte | Tipo | OWASP | O que verifica |
|---|---|---|---|
| `tests/public-sites/PublicLogin.spec.ts` | Funcional (sites públicos) | — | login válido, senha errada, usuário inexistente e usuário bloqueado em 3 sites de prática |
| `tests/ui/Login.spec.ts` | Funcional | — | sucesso, senha errada, email não cadastrado, campos vazios, mostrar senha |
| `tests/api/LoginInjection.spec.ts` | Segurança | A03 | SQLi, NoSQLi e XSS nos campos email/senha: sem bypass, sem 500, sem vazamento interno |
| `tests/api/BruteForce.spec.ts` | Segurança | A07 | bloqueio (HTTP 429) após tentativas seguidas de senha errada |
| `tests/form/FormLoginInjection.spec.ts` | Segurança | A03 | mesmos payloads no login form com token anti-CSRF |
| `tests/form/FormBruteForce.spec.ts` | Segurança | A07 | bloqueio detectado pela mensagem (resposta sempre 200) |
| `tests/security/SecurityHeaders.spec.ts` | Segurança | A05 | CSP sem `unsafe-inline`/`unsafe-eval`, HSTS, X-Frame-Options, nosniff, cookies `Secure`/`HttpOnly`/`SameSite` |
| `study-owasp-top10/` | Estudo | A03 | demonstra o bypass de login num servidor vulnerável de propósito |

## Como rodar

Requer **Node.js 22.5+** (a demo-app usa o `node:sqlite` nativo).

```bash
npm install
npx playwright install chromium

npm test                 # suíte completa (sobe a demo-app automaticamente)
npm run test:public      # só os sites públicos (precisa de internet)
npm run test:local       # tudo menos os sites públicos (roda offline)
npm run test:ui          # só os testes de UI da demo-app
npm run test:security    # só os testes com a tag @security
npm run test:study       # exemplo didático de SQL Injection
npm run report           # abre o relatório HTML
```

Para explorar a aplicação de demonstração no navegador:

```bash
npm run demo-app         # http://localhost:3000/login
# usuário: qa@demo.local / senha: Senha@Demo123
```

## Apontando para outro sistema

Copie `.env.example` para `.env` e preencha `BASE_URL`, as rotas e as
credenciais. Com `BASE_URL` definido, a demo-app não é iniciada.

```bash
cp .env.example .env
```

> ⚠️ Rode os testes de segurança **somente em sistemas que você tem
> autorização para testar**. Os testes de força bruta usam um número pequeno
> e controlado de tentativas, com e-mail fabricado e sempre a mesma senha
> errada, para não gerar carga nem bloquear contas reais.

## Licença

[MIT](LICENSE)
