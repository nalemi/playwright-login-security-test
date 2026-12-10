import type { Reporter, TestCase, TestResult, FullResult } from '@playwright/test/reporter'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

// Reporter customizado — gera um relatorio curto em Markdown ao final da
// execucao, complementar ao relatorio HTML padrao do Playwright (que fica
// pesado para uma leitura rapida). Pensado para bater o olho depois de rodar
// as suites de seguranca (injection, brute force, headers),
// mas funciona para qualquer execucao.
//
// Nao substitui o HTML report (trace, video, screenshot continuam so nele) —
// este arquivo e so um resumo textual, gitignored, em test-results/.

interface ResultadoPorSuite {
  suite: string
  passou: number
  falhou: number
  quebrado: number
  pulado: number
  falhas: { titulo: string; erro: string }[]
}

export default class RelatorioResumo implements Reporter {
  private inicio = Date.now()
  private porSuite = new Map<string, ResultadoPorSuite>()
  private totalGeral = { passou: 0, falhou: 0, quebrado: 0, pulado: 0 }

  onTestEnd(test: TestCase, result: TestResult) {
    // Agrupa pelo describe mais interno (penúltimo item do titlePath — o
    // último é o título do próprio teste). Sem describe, cai no nome do
    // arquivo, que é o penúltimo item de qualquer forma.
    const caminho = test.titlePath()
    const suite = caminho[caminho.length - 2] || 'Sem suíte'

    if (!this.porSuite.has(suite)) {
      this.porSuite.set(suite, { suite, passou: 0, falhou: 0, quebrado: 0, pulado: 0, falhas: [] })
    }
    const grupo = this.porSuite.get(suite)!

    // test.outcome() (não result.status!) já leva em conta test.fail()/
    // test.fixme() — uma falha ESPERADA (ex.: um achado conhecido que sabemos que
    // ainda não foi corrigido) conta como 'expected', não 'unexpected'. Usar só
    // result.status faria um test.fail() aparecer como falha no resumo,
    // mesmo o Playwright tratando como passou.
    switch (test.outcome()) {
      case 'expected':
        grupo.passou++
        this.totalGeral.passou++
        break
      case 'unexpected':
        grupo.falhou++
        this.totalGeral.falhou++
        grupo.falhas.push({
          titulo: test.title,
          erro: (result.errors[0]?.message || 'erro sem mensagem').split('\n')[0].slice(0, 200),
        })
        break
      case 'flaky':
        grupo.quebrado++
        this.totalGeral.quebrado++
        break
      case 'skipped':
        grupo.pulado++
        this.totalGeral.pulado++
        break
    }
  }

  onEnd(resultadoFinal: FullResult) {
    const duracaoSeg = ((Date.now() - this.inicio) / 1000).toFixed(1)
    const agora = new Date().toISOString()
    const totalTestes = this.totalGeral.passou + this.totalGeral.falhou + this.totalGeral.quebrado + this.totalGeral.pulado

    let md = `# Relatório de execução — ${agora}\n\n`
    md += `Status geral: **${resultadoFinal.status.toUpperCase()}** · Duração: ${duracaoSeg}s\n\n`
    md += `| Total | Passou | Falhou | Quebrado | Pulado |\n`
    md += `|---|---|---|---|---|\n`
    md += `| ${totalTestes} | ${this.totalGeral.passou} | ${this.totalGeral.falhou} | ${this.totalGeral.quebrado} | ${this.totalGeral.pulado} |\n\n`

    md += `## Por suíte\n\n`
    md += `| Suíte | Passou | Falhou |\n|---|---|---|\n`
    for (const grupo of this.porSuite.values()) {
      md += `| ${grupo.suite} | ${grupo.passou} | ${grupo.falhou} |\n`
    }

    const falhasTotais = [...this.porSuite.values()].flatMap((g) => g.falhas.map((f) => ({ suite: g.suite, ...f })))
    if (falhasTotais.length > 0) {
      md += `\n## Falhas\n\n`
      for (const f of falhasTotais) {
        md += `- **${f.suite}** — ${f.titulo}\n  \`${f.erro}\`\n`
      }
    } else if (totalTestes > 0) {
      md += `\nNenhuma falha nesta execução.\n`
    }

    md += `\n---\nRelatório completo (trace/vídeo/screenshot): \`playwright-report/index.html\` (\`npm run report\`)\n`

    const destino = join('test-results', 'relatorio-resumo.md')
    mkdirSync(dirname(destino), { recursive: true })
    writeFileSync(destino, md, 'utf8')
    console.log(`\n[relatorio-resumo] gravado em ${destino}`)
  }
}
