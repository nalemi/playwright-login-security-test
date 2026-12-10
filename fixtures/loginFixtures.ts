import { test as base } from '@playwright/test'
import { LoginPage } from '../pageObjects/LoginPage'
import { LoginAsserts } from '../pageAsserts/loginAsserts'
import { LoginFlows } from '../pageFlows/loginFlows'

type LoginFixtures = {
  loginPage: LoginPage
  loginAssert: LoginAsserts
  loginFlow: LoginFlows
}

// Injeção de dependência: os specs recebem as camadas prontas.
export const test = base.extend<LoginFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page))
  },
  loginAssert: async ({ loginPage }, use) => {
    await use(new LoginAsserts(loginPage))
  },
  loginFlow: async ({ loginPage }, use) => {
    await use(new LoginFlows(loginPage))
  },
})

export { expect } from '@playwright/test'
