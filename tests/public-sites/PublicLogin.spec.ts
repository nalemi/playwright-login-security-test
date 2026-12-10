import { test, expect } from '@playwright/test'
import { sitesPublicos } from '../../domain/publicSites/publicSites'
import { PublicLoginPage } from '../../pageObjects/PublicLoginPage'
import { tag } from '../../utils/factory/testTags'

// Testes funcionais de login em sites públicos de prática.
// Um describe por site, gerado a partir do domain.
for (const site of sitesPublicos) {
  test.describe(`Login público - ${site.nome}`, () => {
    let tela: PublicLoginPage

    test.beforeEach(async ({ page }) => {
      tela = new PublicLoginPage(page, site)
      await tela.abrir()
    })

    test('login com credenciais válidas', { tag: [tag.critical, tag.publicSite] }, async ({ page }) => {
      await tela.logar(site.credenciaisValidas.usuario, site.credenciaisValidas.senha)
      await expect(page).toHaveURL(site.urlPosLogin)
    })

    test('senha incorreta exibe erro', { tag: [tag.businessRule, tag.publicSite] }, async ({ page }) => {
      await tela.logar(site.credenciaisValidas.usuario, 'senha-incorreta-123')
      await expect(tela.mensagemErro).toBeVisible()
      await expect(tela.mensagemErro).toContainText(site.mensagemErro)
      await expect(page).not.toHaveURL(site.urlPosLogin)
    })

    test('usuário inexistente exibe erro', { tag: [tag.businessRule, tag.publicSite] }, async ({ page }) => {
      await tela.logar('usuario.que.nao.existe', site.credenciaisValidas.senha)
      await expect(tela.mensagemErro).toBeVisible()
      await expect(page).not.toHaveURL(site.urlPosLogin)
    })

    if (site.usuarioBloqueado) {
      const bloqueado = site.usuarioBloqueado
      test('usuário bloqueado não consegue entrar', { tag: [tag.businessRule, tag.publicSite] }, async ({ page }) => {
        await tela.logar(bloqueado.usuario, bloqueado.senha)
        await expect(tela.mensagemErro).toContainText(bloqueado.mensagem)
        await expect(page).not.toHaveURL(site.urlPosLogin)
      })
    }
  })
}
