export interface Credenciais {
  email: string
  senha: string
}

export interface LoginCenarioConfig {
  /** true = login deve ter sucesso; false = login deve ser rejeitado */
  sucesso: boolean
  tags: string[]
  descricao: string
}

export type LoginCenariosConfig = Record<string, LoginCenarioConfig>
