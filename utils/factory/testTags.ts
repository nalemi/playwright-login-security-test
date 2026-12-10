// Tags de classificação dos testes.
// Uso: test('...', { tag: [tag.critical] }, ...) — e filtre com `--grep @security`.
export const tag = {
  critical: '@critical',
  businessRule: '@businessRule',
  alternativeFlow: '@alternativeFlow',
  regression: '@regression',
  security: '@security',
  publicSite: '@publicSite',
} as const
