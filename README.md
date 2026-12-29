# BRUMA — Checkout do Colete Eco Tech

Desafio técnico de Front-end Júnior. Um e-commerce minimalista para a marca fictícia **BRUMA** (visual editorial escandinavo/utilitário): a página do **Colete Eco Tech** com seleção de cor e tamanho, venda cruzada e um checkout completo que roda **100% no navegador**, com pagamento pela **Juntos Se Faz** em modo sandbox.

**Deploy:** https://juntos-se-faz-teste.vercel.app/

**Objetivo:** mostrar fidelidade visual ao layout, um formulário de checkout bem validado e uma máquina de estados de pagamento clara, tudo sem back-end.

## Stack

| Área | Escolha |
| --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript `strict` |
| Estilo | Tailwind CSS v4 + shadcn/ui (Base UI) com tokens editoriais em `globals.css` |
| Formulários | React Hook Form + Zod (validação em tempo real e máscaras) |
| Estado global | Zustand |
| Testes | Jest + React Testing Library |
| Ícones | Lucide React |

## Arquitetura

```
src/
├─ app/                  layout (fonte Inter) e a página (server component que monta as seções)
├─ components/
│  ├─ ui/                componentes shadcn/ui (button, input, label, accordion, sheet)
│  ├─ product/           galeria e caixa de compra (variações, CTAs, "Combine com")
│  ├─ checkout/          gaveta, resumo do pedido, formulário do comprador, etapa de pagamento
│  ├─ sections.tsx       garantias, avaliações, perguntas frequentes
│  ├─ feature-bento.tsx  grid bento editorial (cards com foto + painel de materiais)
│  ├─ framed-image.tsx   recorta uma região de uma foto (miniaturas da galeria e bento)
│  └─ also-like.tsx      carrossel
├─ lib/
│  ├─ catalog.ts         catálogo estático (preços em centavos)
│  ├─ features.ts        ProductFeatureBentoData: textos e imagens do bento, separados do componente
│  ├─ format.ts          BRL, máscaras, validação de CPF / Luhn / validade
│  ├─ schemas.ts         schemas Zod (comprador e cartão)
│  └─ payment/gateway.ts adaptador do gateway de pagamento (sandbox)
└─ store/cart.ts         Zustand: sacola, variações, cupom, gaveta do checkout e máquina de estados do pagamento
```

### Sem back-end, de propósito

O desafio proíbe servidores, rotas `/api/*`, Edge Functions e bancos de dados. O catálogo é um arquivo estático, a sacola vive no Zustand (em memória) e a página é pré-renderizada como conteúdo estático (`next build` mostra `○ /`). Não existe nenhum route handler.

Os preços são guardados em **centavos inteiros**, então os totais não têm erros de arredondamento de ponto flutuante.

## Como rodar

Requer Node 22+.

```bash
npm install && npm run dev   # http://localhost:3000
npm test                     # Jest + RTL
npm run build                # build de produção
npm run lint
```

## `.env.example`

```bash
cp .env.example .env.local   # opcional
```

| Variável | Uso |
| --- | --- |
| `NEXT_PUBLIC_PAGSMILE_APP_ID` | Identificador público da loja na Pagsmile. Reservado para um adaptador real; o mock atual o ignora. |
| `NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY` | Chave pública que o SDK Pagsmile.js usa para tokenizar o cartão no navegador. Reservada; o mock a ignora. |

Nenhuma variável é obrigatória. **Nunca** coloque `security_key`, `client_secret` ou qualquer token privado neste arquivo: tudo que começa com `NEXT_PUBLIC_` vai para o bundle JavaScript e qualquer pessoa pode ler.

## Integração de pagamento

### Limitação do client-side (por que o modo sandbox existe)

Consultei a documentação da Pagsmile, o gateway que o edital permite como alternativa. A criação do pedido (`POST https://gateway-test.pagsmile.com/trade/create`) é autenticada com `Authorization: Basic base64(app_id:security_key)`. A `security_key` é secreta, então chamar isso pelo navegador a exporia para qualquer pessoa. O SDK Pagsmile.js usa só a `public_key`, mas ele **tokeniza um cartão para um pedido que já existe**, criado num servidor. Não encontrei documentação pública de um SDK client-side da "Juntos Se Faz".

Por isso, seguindo o SPEC §1, a integração passa por um **adaptador mock isolado**. A interface o identifica como **"Modo Demonstração / Sandbox Client-Side"**, com um selo no cabeçalho do checkout.

### Como ele é isolado

`src/lib/payment/gateway.ts` define a interface `PaymentGateway`:

```ts
interface PaymentGateway {
  createPayment(req): Promise<PaymentInitiated>; // Pix: código copia e cola + validade | Cartão: autenticação do banco
  confirmPayment(transactionId): Promise<{ transactionId }>;
}
```

`createSandboxGateway()` implementa essa interface simulando a latência de rede. A store recebe o gateway como parte do seu estado (`useCart.getState().gateway`), então um adaptador real substitui o mock sem mexer em nenhum componente. Os testes usam o mesmo mecanismo para injetar um gateway sem latência.

**Nenhum dado do cartão sai do navegador.** O mock lê só os 4 últimos dígitos para escolher o cenário do sandbox.

### Cenários do sandbox

| Método | Entrada | Resultado |
| --- | --- | --- |
| Pix | qualquer | QR code + código copia e cola + timer de 10 min → "Simular pagamento confirmado" |
| Cartão | `4111 1111 1111 1111` | tela de autenticação do banco → aprovado |
| Cartão | `4000 0000 0000 0002` | recusado pelo banco emissor |
| Cartão | `4000 0000 0000 0119` | falha de comunicação com o gateway |

Qualquer validade futura e qualquer CVV funcionam. CPF de teste válido: `529.982.247-25`. Cupom: `BRUMA10` (10% de desconto). Frete grátis a partir de R$ 299.

O QR code é **ilustrativo**. Ele é gerado de forma determinística a partir do ID da transação e não codifica um BR Code real.

### Os estados visuais (`store/cart.ts`)

```
idle ──pagar──▶ loading ──▶ initiated ──confirmar──▶ success
                   │            │
                   ▼            ├──cancelar / fechar gaveta──▶ cancelled ──tentar de novo──▶ idle
                 error ◀────────┴──Pix expirado
```

| Estado | O que o usuário vê |
| --- | --- |
| `idle` | Formulário pronto, botão "Pagar R$ X". |
| `loading` | Botão e campos desabilitados, spinner e "Conectando ao ambiente seguro...". |
| `initiated` | Pix: QR code, copia e cola com botão de copiar, contagem regressiva. Cartão: tela de autenticação do banco emissor (final do cartão, valor, parcelas). |
| `success` | ID da transação sandbox, itens, valor pago e botão "Voltar à loja" (esvazia a sacola). |
| `cancelled` | Aviso explicando o motivo (cancelado pelo usuário ou gaveta fechada). **Os dados do cartão e do comprador são mantidos**, prontos para tentar de novo. |
| `error` | Alerta amigável: cartão recusado, falha de conexão ou Pix expirado. Os valores continuam no formulário. |

Detalhes:

- **Respostas atrasadas são ignoradas.** Cada tentativa recebe um número `attempt`. Se o usuário cancela durante o `loading`, a resposta tardia do gateway é descartada em vez de levar o checkout para `initiated`.
- **O estado do formulário do cartão vive em `PaymentStep`**, que continua montado. Quando o usuário cancela ou acontece um erro, os campos digitados continuam lá.

## Validação

- **Comprador:** nome e sobrenome, e-mail válido, CPF com os **dígitos verificadores** calculados, telefone com DDD (10 ou 11 dígitos).
- **Cartão:** verificação de Luhn, data MM/AA não vencida, CVV de 3 a 4 dígitos, nome do titular, de 1 a 6 parcelas.
- **Modo de validação:** `onTouched`. Cada campo é validado ao sair dele e, depois disso, a cada tecla. Assim os erros aparecem em tempo real sem marcar um campo que o usuário ainda está digitando pela primeira vez.
- **Máscaras:** CPF, CEP, telefone, cartão, validade e CVV, aplicadas durante a digitação.

## Testes

`npm test` roda 30 testes:

- `src/lib/__tests__/validation.test.ts`: CPF, Luhn, validade, máscaras, schemas Zod.
- `src/store/__tests__/cart.test.ts`: sacola, cupom e frete, a máquina de estados completa (`idle → loading → initiated → success`, cartão recusado, falha de rede, cancelamento durante o `loading` com resposta atrasada, nova tentativa).
- `src/components/checkout/__tests__/checkout.test.tsx`: RTL no formulário do comprador (erros, máscaras, validação em tempo real) e no `PaymentStep` (todos os estados visuais, dados mantidos após cancelamento e erro).

## Uso de Inteligência Artificial

- **Ferramenta:** Claude Code (Anthropic, modelo Claude Opus) no terminal.
- **Geração de imagens:** as imagens de produto em `public/` foram geradas com o Nano Banana (Google Gemini).
- **Onde foi usada:** leitura do SPEC e planejamento da arquitetura, pesquisa da documentação da Pagsmile (que levou à decisão do adaptador mock), geração dos componentes, da store, das validações, dos testes e deste README.
- **Revisão e verificações humanas:**
  - `npm run build` e `tsc` sem erros.
  - `npm test` com 30 testes passando.
  - Teste manual no Chrome do fluxo completo: seleção de tamanho → sacola com venda cruzada → cupom `BRUMA10` → dados do comprador (incluindo um CPF inválido para ver o erro) → Pix → loading → QR code → sucesso, sem erros no console.
- **Correções feitas após a revisão visual:**
  - as linhas de costura da primeira ilustração em SVG saíam do contorno do colete (a ilustração depois foi trocada pelas fotos reais);
  - a tela de sucesso dizia que um e-mail tinha sido enviado, o que não acontece no sandbox.

## Limitações conhecidas

- O pagamento é simulado, como explicado acima. Nenhuma cobrança real acontece.
- A sacola não é persistida: recarregar a página a esvazia.
- No bento "Feito para durar", o card "Proteção contra o clima" já usa a foto final (`public/colete-garoa.jpeg`). O card "Design funcional" ainda usa um recorte da foto do colete Verde Sálvia como placeholder, e o painel de materiais usa a mesma foto mesclada ao fundo com `mix-blend-multiply`, porque ainda não há fotos macro nem PNGs com fundo transparente. Para trocar, mude só os caminhos em `src/lib/features.ts` (por exemplo `/images/features/...`).
- Os produtos de "Você também pode gostar" usam as fotos de `public/you-may-also/` e os de "Combine com" usam as de `public/pair-it-with/`.
- A galeria tem uma foto por cor (`public/coletes/`). As 5 miniaturas (frente, capuz, bolso do peito, bolso inferior, mosquetão) são enquadramentos dessa mesma foto, já que não há fotos separadas das costas ou de detalhes.
