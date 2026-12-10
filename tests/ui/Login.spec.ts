import { test } from '../../fixtures/loginFixtures'
import { CenariosLogin, mapLoginCenarios } from '../../domain/login/loginDomain'
import { tag } from '../../utils/factory/testTags'

test.describe('Login - UI', () => {
  // Cenários de credencial vêm todos do domain — um teste por cenário.
  for (const cenario of [
    CenariosLogin.LOGIN_SUCESSO,
    CenariosLogin.LOGIN_SENHA_ERRADA,
    CenariosLogin.LOGIN_EMAIL_INVALIDO,
  ]) {
    const config = mapLoginCenarios[cenario]
    test(config.descricao, { tag: config.tags }, async ({ loginFlow, loginAssert }) => {
      await loginFlow.logar(cenario)
      await loginAssert.resultadoLogin(cenario)
    })
  }

  test(
    mapLoginCenarios[CenariosLogin.LOGIN_CAMPOS_VAZIOS].descricao,
    { tag: [tag.alternativeFlow] },
    async ({ loginPage, loginAssert }) => {
      await loginPage.abrirLogin()
      await loginPage.clicarEntrar()
      // Campos são required — a validação do navegador impede o submit.
      await loginAssert.permaneceNaTelaDeLogin()
    }
  )

  test('Botão "Mostrar senha" alterna a visibilidade', { tag: [tag.alternativeFlow] }, async ({ loginPage, loginAssert }) => {
    await loginPage.abrirLogin()
    await loginPage.preencherSenha('qualquer')
    await loginAssert.senhaVisivel(false)
    await loginPage.alternarVisibilidadeSenha()
    await loginAssert.senhaVisivel(true)
  })
})
