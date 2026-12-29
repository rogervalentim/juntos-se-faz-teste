# SPEC: Melhoria Visual e de Legibilidade — Cards de Destaque ("Feito para durar, pensado nos detalhes")

## 1. Contexto e Diagnóstico Atual

A seção **Feito para durar, pensado nos detalhes** apresenta um grid de 2 colunas com cards de fotografia full-bleed e texto sobreposto na base (`Weather-Resistant Performance` e `Functional Design`).

**Problemas identificados na implementação atual:**

- **Contraste e Legibilidade Instáveis:** O texto em branco depende exclusivamente de um gradiente linear na base. Em áreas onde o tecido da jaqueta/colete apresenta dobras claras ou reflexos, o contraste do corpo de texto (`14px`) cai abaixo do ideal.
- **Desalinhamento Semântico entre Imagem e Copy:** O segundo card menciona _"Dois bolsos com zíper, gola alta protetora e barra com elástico"_, mas a fotografia exibe bolsos cargo com aba e botão de pressão.
- **Inconsistência de Idioma:** Os títulos dos cards estão em inglês (_Weather-Resistant Performance_, _Functional Design_), enquanto o cabeçalho da seção e as descrições estão em português.
- **Hierarquia Visual Plana:** Falta um indicador visual de categoria/especificação técnica (eyebrow/badge) e micro-interações que reforcem a qualidade tátil do produto.

---

## 2. Objetivos da Atualização

1. Garantir contraste mínimo **WCAG AA (≥ 4.5:1)** independente da luminosidade da imagem de fundo.
2. Elevar o acabamento editorial/técnico alinhado à identidade minimalista da **AESTHETICA**.
3. Introduzir hierarquia tipográfica clara, micro-interações suaves e consistência visual entre desktop e mobile.

---

## 3. Especificações de Design e UI

### 3.1. Layout e Proporção (Grid & Aspect Ratio)

- **Grid Desktop (`≥ 1024px`):** 2 colunas iguais (`grid-cols-2`), `gap: 24px` (`1.5rem`).
- **Grid Tablet/Mobile (`< 1024px`):** 1 coluna (`grid-cols-1`), `gap: 16px` (`1rem`).
- **Aspect Ratio dos Cards:**
  - Desktop: `16 / 10` ou `4 / 3` (evita cortes excessivos nas extremidades da peça).
  - Mobile: `4 / 3` ou `1 / 1` (mantém o foco nos detalhes macro do tecido e costura).
- **Border Radius:** `16px` (`rounded-2xl`) com `overflow: hidden` e borda sutil interna (`1px solid rgba(255, 255, 255, 0.12)`) para definir o recorte contra fundos claros.

### 3.2. Tratamento de Imagem e Scrim (Camada de Proteção)

Substituir o gradiente simples por um **scrim multi-stop** combinado com um backdrop sutil na área de leitura:

- **Gradiente Base (Scrim):**
  ```css
  background: linear-gradient(
    180deg,
    rgba(10, 12, 10, 0) 35%,
    rgba(10, 12, 10, 0.45) 65%,
    rgba(10, 12, 10, 0.88) 100%
  );
  ```
