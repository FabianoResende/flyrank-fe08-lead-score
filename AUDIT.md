# FE-10 | Acessibilidade e Auditoria de Desempenho

**Autor:** Fabiano Faria de Resende
**Trilha:** Engenharia de IA Frontend | **Semana:** 7
**Projeto:** Streaming Chat FE-06
**Repositório:** [FabianoResende/flyrank-fe08-lead-score](https://github.com/FabianoResende/flyrank-fe08-lead-score)
**Branch auditada:** `fe10-a11y-audit`
**Commit das correções:** [`0114a9d`](https://github.com/FabianoResende/flyrank-fe08-lead-score/commit/0114a9d20d4ae6cb8095be7dd446ad0cc50cbcf0)
**Rota:** `/tools/lead-score-runner`
**Prévia pública:** [Chat FE-10 na Vercel](https://flyrank-fe08-lead-score-41y7mk6my-fabiano-resende.vercel.app/tools/lead-score-runner)

## 1. Objetivo e método

Auditar desempenho e acessibilidade móvel do chat com IA, identificar problemas reais, corrigir os prioritários e verificar os resultados com Lighthouse, WAVE e testes manuais de teclado. Os resultados abaixo correspondem às medições e observações fornecidas pelo autor. **As medições foram realizadas em ambientes distintos**; portanto, as diferenças são descritivas, não um experimento controlado que isole cada alteração.

## 2. Lighthouse Mobile: linha de base, versão local e prévia

| Categoria | Antes: versão publicada anterior | Depois: localhost corrigido | Prévia Vercel corrigida | Delta local versus antes |
|---|---:|---:|---:|---:|
| Desempenho | 100 | 100 | 100 | 0 |
| Acessibilidade | 90 | 100 | 100 | +10 |
| Práticas recomendadas | 96 | 96 | 96 | 0 |
| SEO | 80 | 100 | 60 | +20 |

- **Linha de base:** 26/12/2026, 11h09 BRT, Lighthouse 13.6.0, Moto G Power emulado, rede 4G lenta; captura `FE10_01_Lighthouse_Mobile_Antes.png`.
- **Depois local:** 26/12/2026, 16h55 BRT, Lighthouse 13.6.0; captura `FE10_13_Lighthouse_Mobile_Depois.png`. FCP 0,6 s; LCP 0,6 s; TBT 0 ms; CLS 0; Speed Index 0,6 s. O relatório alertou que IndexedDB poderia afetar a medição.
- **Prévia pública:** 26/12/2026, 18h22 BRT, Lighthouse 13.6.0; captura `FE10_16_Lighthouse_Mobile_Preview.png`. FCP 1,0 s; LCP 1,0 s; TBT 40 ms; CLS 0; Speed Index 2,3 s.
- **SEO na prévia:** o relatório identificou `x-robots-tag: noindex`, associado à pontuação 60. Não foi removido para elevar artificialmente a nota da prévia. O SEO 100 foi medido apenas no localhost corrigido.
- Pontuações Lighthouse são estimativas de laboratório e podem variar entre execuções.

## 3. Problemas identificados

1. Documento sem elemento `<title>` na linha de base.
2. Documento sem atributo `lang` na linha de base.
3. Ausência de metadescrição na linha de base.
4. Após interrupção do streaming, o campo de mensagem não recebia foco automaticamente, conforme teste manual inicial.
5. Requisição de `/favicon.ico` retornou 404 nos relatórios locais e da prévia.
6. Lighthouse apontou recomendações sobre CSP, COOP e proteção contra incorporação, ainda sem implementação validada.
7. O anúncio de respostas dinâmicas pelo Narrador do Windows não foi conclusivamente validado.

## 4. Correções implementadas

- Criado `src/pages/_document.tsx` com `<Html lang="pt-BR">`.
- Adicionados título descritivo e `meta description` à página `src/pages/tools/lead-score-runner.tsx` por meio de `next/head`.
- Atualizadas dependências via processo controlado após auditoria e simulação. A instalação e o build do clone foram concluídos com Next.js 16.5.3.
- Em `src/components/chat/ChatRunner.tsx`, conectado `inputRef` ao campo de mensagem e implementada restauração de foco após interrupção solicitada pelo botão Parar, sem deslocar a rolagem (`preventScroll: true`).
- Preservados o consumo de streaming, o `AbortController`, a resposta parcial e o fluxo de reenvio.

**Validação de código:** `npm run build` concluído no clone Git, com rota `/tools/lead-score-runner` gerada. Commit `0114a9d` enviado à branch `fe10-a11y-audit`, com implantação Preview registrada como concluída.

## 5. Segurança de dependências

- Auditoria inicial: **6 vulnerabilidades reportadas** (2 moderadas, 3 altas, 1 crítica), inclusive no escopo `npm audit --omit=dev`.
- Após `npm audit fix` sem `--force`, o npm reportou **0 vulnerabilidades conhecidas**; `npm ci` no clone também reportou zero.
- Permaneceram avisos sobre scripts de instalação de `@google/genai` e `protobufjs`, além de aviso de pacote descontinuado `node-domexception`.
- Arquivo `.env.local` não foi incluído entre os arquivos do commit; a busca limitada por padrões de chaves nas alterações preparadas não encontrou correspondências.
- Uma chave de API anteriormente exposta foi informada como revogada pelo autor e substituída localmente. **Nenhuma credencial deve ser anexada ao relatório.**

Esses resultados não garantem segurança absoluta nem substituem revisão de configuração, segredos e dependências no ambiente implantado.

## 6. WAVE: avaliações locais e prévia

| Medição | Erros | Erros de contraste | Alertas | AIM Score |
|---|---:|---:|---:|---:|
| Primeira avaliação local | 0 | 0 | 1 | 10/10 |
| Avaliação final local | 0 | 0 | 1 | 10/10 |
| Avaliação da prévia Vercel | 0 | 0 | 1 | 10/10 |

O alerta identificado foi **Noscript element**. Ele foi registrado para revisão manual e não foi classificado automaticamente como erro. A primeira avaliação WAVE local já ocorreu após algumas correções semânticas, não representa a versão publicada original.

Evidências: `FE10_06_WAVE_Local_Antes.png`, `FE10_14_WAVE_Local_Depois.png`, `FE10_17_WAVE_Preview.png`.

## 7. Testes manuais de teclado, chat e foco

**Ambiente local:**
- Campo de mensagem e botão Enviar alcançados pelo teclado; envio acionado com Enter.
- Botão Parar alcançado com Tab/Shift+Tab e acionado com Enter, conforme confirmação direta do autor.
- A geração interrompeu, a resposta parcial permaneceu e um novo envio funcionou.
- Após a correção, a recuperação automática do foco foi observada no teste local.

**Prévia pública Vercel:**
- Mensagem enviada e resposta do Gemini recebida (`FE10_18_Streaming_Preview_OK.png`). Uma captura estática não demonstra a progressão token a token.
- O autor confirmou explicitamente que alcançou Parar por teclado, acionou com Enter, observou a geração parar e conseguiu digitar imediatamente, sem novo Tab ou clique (`FE10_19_Stop_Foco_Preview_OK.png`).

**Conclusão:** o fluxo principal e a interrupção por teclado foram testados manualmente. Os detalhes temporais do streaming e a experiência com leitor de tela ainda exigem observação complementar.

## 8. Narrador do Windows e `aria-live`

O componente utiliza `aria-live="polite"` no histórico da conversa e o botão Parar é um botão HTML nativo. No teste com Narrador, o autor relatou leitura de informações da página, caracteres digitados e palavras completadas, além de pequenas interrupções ou mudanças de leitura. **Não foi possível determinar com segurança se a resposta em streaming foi anunciada de modo apropriado, sem repetição excessiva.**

Estado: avaliação funcional de `aria-live` **inconclusiva**, mantida como limitação conhecida. Evidência: `FE10_12_Narrador_AriaLive_Teste.png`.

## 9. Limitações e achados remanescentes

- `favicon.ico` retornou 404 nas auditorias; não há correção comprovada nesta entrega.
- Avisos Lighthouse de cabeçalhos de segurança (CSP, COOP e controle de frames) permanecem para análise específica. A ausência de um cabeçalho na medição não comprova exploração.
- SEO 60 na Preview devido a `x-robots-tag: noindex`; preservar a distinção de ambiente.
- Aviso sobre IndexedDB na auditoria local: recomenda-se repetição em sessão limpa se necessário.
- `aria-live` com Narrador: validação complementar pendente.
- WAVE e Lighthouse não substituem auditoria manual abrangente.

## 10. Evidências e incorporação no repositório

As capturas originais estão na pasta local `C:\Users\fabia\flyrank-fe10-audit\PROOFS\FE-10`. **Para que os links relativos abaixo funcionem no GitHub, copiar as imagens selecionadas para `PROOFS/FE-10/` na branch `fe10-a11y-audit` antes de publicar este arquivo no repositório.** Os caminhos são referências planejadas e não comprovação de que as imagens já foram versionadas.

### Lighthouse antes e depois

![Lighthouse Mobile antes](PROOFS/FE-10/FE10_01_Lighthouse_Mobile_Antes.png)

![Lighthouse Mobile depois, localhost](PROOFS/FE-10/FE10_13_Lighthouse_Mobile_Depois.png)

![Lighthouse Mobile Preview](PROOFS/FE-10/FE10_16_Lighthouse_Mobile_Preview.png)

### WAVE

![WAVE local inicial](PROOFS/FE-10/FE10_06_WAVE_Local_Antes.png)

![WAVE local final](PROOFS/FE-10/FE10_14_WAVE_Local_Depois.png)

![WAVE Preview](PROOFS/FE-10/FE10_17_WAVE_Preview.png)

### Funcionalidade e foco

![Recuperação de foco após Parar na prévia](PROOFS/FE-10/FE10_19_Stop_Foco_Preview_OK.png)

## 11. Estado da entrega

**Concluído e evidenciado:** correções semânticas, atualização de dependências, build, commit na branch isolada, implantação Preview, Lighthouse Mobile Preview (100 desempenho / 100 acessibilidade), WAVE Preview (0 erros / 0 erros de contraste), resposta real do Gemini e teste manual de Parar com recuperação de foco.

**Pendente:** validação complementar dos anúncios `aria-live`; correção ou justificativa final do favicon e revisão dos alertas de segurança; incorporação efetiva deste `AUDIT.md` e das capturas no repositório; submissão oficial FE-10 à FlyRank.

Este relatório registra resultados observados, não certifica acessibilidade ou segurança absolutas.
