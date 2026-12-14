# Doca & Divina Artesanato — Guia Técnico do Site

Site-catálogo oficial da **Doca & Divina Artesanato**, marca familiar de artesanato goiano feito à mão por **Jaci ("Seu Doca")** e **Dona Divina** (casados desde 1968) na **Chácara Duas Cabeceiras**, em Mara Rosa (GO), com pronta entrega em **Goiânia (GO)** e pedidos diretos via **WhatsApp**.

- **Repositório GitHub:** `https://github.com/Ricktheus/Doca-e-Divina-Artesanato` (branch `main`)
- **Hospedagem:** Netlify (site 100% estático, sem build step, publicado diretamente da raiz via `netlify.toml`)
- **Stack:** HTML5 + CSS3 + JavaScript puro (Vanilla JS) — zero dependências externas de build ou pacotes npm.

---

## 1. Mapa Rápido: Onde Mexer Para Cada Tarefa

| O que você precisa fazer | Onde olhar / editar | Observações importantes |
| :--- | :--- | :--- |
| **Alterar WhatsApp, `@` do Instagram, cidade ou mensagem padrão** | `js/config.js` | Edite `window.DOCA_DIVINA_CONFIG`. Todos os botões `.js-wa-general` e `.js-ig-link` leem daqui. |
| **Alterar preços, títulos, medidas, descrições ou adicionar/remover produtos e kits** | `js/produtos.js` | Edite `window.DOCA_DIVINA_PRODUCTS` e `window.DOCA_DIVINA_KITS`. Se mudar preços de destaque ou adicionar produtos principais, atualize também o JSON-LD em `index.html` e o `llms.txt`. |
| **Trocar uma foto existente por outra** | `assets/img/` | Forma mais rápida: substitua o arquivo mantendo **exatamente o mesmo nome** (veja o inventário de imagens na Seção 4). Se o tema da foto mudar, revise o `alt` em `index.html` ou `js/produtos.js`. |
| **Adicionar foto real ao Porta-Celular** | `assets/img/` + `js/produtos.js` | O item `porta-celular-pallet-pintado` usa `image: null` (mostra um placeholder SVG). Salve a foto em `assets/img/` e preencha `image`, `gallery` e `alt` em `js/produtos.js`. |
| **Alterar comportamento dos filtros, cards, kits ou modal de personalização** | `js/app.js` | Contém renderização do catálogo, filtros, galeria do modal, preço dinâmico de personalização e geração de links `wa.me`. |
| **Alterar textos das seções (Hero, Duas Linhas, História, Como Pedir, FAQ, Rodapé)** | `index.html` | Seções marcadas por IDs (`#inicio`, `#duas-linhas`, `#catalogo`, `#kits`, `#historia`, `#como-pedir`, `#duvidas`). |
| **Alterar paleta de cores, tipografia ou layout responsivo** | `css/styles.css` | Tokens principais no bloco `:root` no topo do arquivo; breakpoints em `1024px`, `820px` e `600px`. |
| **Alterar SEO (Google) e GEO (descoberta por IAs)** | `index.html`, `llms.txt`, `robots.txt`, `sitemap.xml` | Bloco `<script type="application/ld+json">` em `index.html` contém `LocalBusiness`/`HomeGoodsStore`, `ItemList` e `FAQPage`. |
| **Alterar URL final do domínio no Netlify** | `index.html`, `robots.txt`, `sitemap.xml` | Substitua `https://docaedivina.netlify.app` pelo domínio definitivo escolhido no Netlify. |
| **Alterar headers HTTP ou cache de imagens** | `netlify.toml` | Define `publish = "."`, headers de segurança, cache de 30 dias em `/assets/img/*` e UTF-8 em `/llms.txt`. |

---

## 2. Estrutura de Arquivos do Repositório

```text
site/
├── index.html                      # Página única completa + meta tags OG + JSON-LD (Schema.org)
├── css/
│   └── styles.css                  # Design tokens (:root), componentes, modal, animações e responsivo
├── js/
│   ├── config.js                   # Dados do negócio (WhatsApp, Instagram, cidade, mensagem padrão)
│   ├── produtos.js                 # Catálogo (DOCA_DIVINA_PRODUCTS) e combos (DOCA_DIVINA_KITS)
│   └── app.js                      # Renderização de cards/kits, filtros, modal interativo e links WhatsApp
├── assets/
│   └── img/                        # 19 imagens otimizadas com nomes descritivos para SEO
├── llms.txt                        # Resumo estruturado do negócio e preços para leitores/agentes de IA
├── robots.txt                      # Liberação para buscadores e crawlers de IA + link do sitemap
├── sitemap.xml                     # Mapa de URLs para indexação
├── netlify.toml                    # Configuração de publicação estática e headers no Netlify
├── .gitignore                      # Ignora lixo de SO e COMO-PUBLICAR-NO-NETLIFY.md
└── README.md                       # Este guia técnico
```

> Nota: O arquivo local `COMO-PUBLICAR-NO-NETLIFY.md` está listado no `.gitignore` e existe apenas localmente como guia rápido de deploy manual.

---

## 3. Como a Aplicação Funciona (Arquitetura JS)

Os scripts são carregados no final de `index.html` com `defer`, nesta ordem obrigatória:
1. `js/config.js` → expõe `window.DOCA_DIVINA_CONFIG`
2. `js/produtos.js` → expõe `window.DOCA_DIVINA_PRODUCTS` e `window.DOCA_DIVINA_KITS`
3. `js/app.js` → executa dentro de `DOMContentLoaded` e controla toda a interatividade:

### Pontos-chave em `js/app.js`
- **Links globais:** preenche todos os `.js-wa-general` usando `buildWhatsAppUrl(config.defaultWhatsappMessage)`, preenche `.js-ig-handle` / `.js-ig-link` com `config.instagramHandle` e atualiza `#current-year`.
- **Menu mobile:** alterna a classe `.open` em `#nav-links` via `#menu-toggle`.
- **Catálogo e Filtros (`renderProducts`, `setFilter`):**
  - Lê os botões de `#category-filters` pelos atributos `data-filter-type` (`"category"` ou `"line"`) e `data-filter` (`"all"`, `"porteiras"`, `"barro"`, `"casa"`, `"raiz"`, `"cores"`).
  - Os botões da seção *As Duas Linhas* (`.js-select-line` com `data-line="raiz"|"cores"`) também acionam `setFilter("line", ...)` ao rolar até `#catalogo`.
  - Atualiza o contador `#catalog-count` e renderiza os cards dentro de `#products-grid`.
  - Quando `product.image` é `null` (atualmente no item `porta-celular-pallet-pintado`), renderiza `PORTA_CELULAR_SVG` como ilustração artesanal substituta.
  - Quando `product.imagePosition` está definido (ex.: nos bonecos de barro), aplica `object-position` inline para não cortar rostos/chapéus.
- **Kits (`#kits-grid`):** renderiza `DOCA_DIVINA_KITS` com preço riscado (`originalPrice`), preço do kit (`price`) e link direto para WhatsApp.
- **Modal de Produto (`#product-modal`):**
  - Aberto por qualquer elemento `.js-open-modal[data-id]`.
  - Suporta múltiplas fotos em `product.gallery` (renderiza miniaturas `#modal-thumbs` quando há mais de 1 foto).
  - Se `product.allowLineChoice === true`, mostra os botões para escolher entre `"Linha Raiz (Rústico)"` e `"Linha Cores da Divina"`.
  - Se `product.personalizable === true`, mostra `#custom-name-input`; ao digitar qualquer texto, `updateModalWhatsAppAndPrice()` troca o preço exibido de `product.price` para `product.customPrice` (R$ 135 → R$ 155) e inclui o texto na mensagem do WhatsApp (`#modal-wa-btn`).

### Estrutura de um item em `js/produtos.js`
```js
{
  id: "identificador-unico",
  name: "Nome completo exibido no card e modal",
  shortName: "Nome curto enviado na mensagem do WhatsApp",
  category: "porteiras" | "barro" | "casa",
  categoryLabel: "Porteiras & Roça" | "Barro Queimado" | "Cantinho do Café & Casa",
  line: "raiz" | "cores",
  lineLabel: "Linha Raiz" | "Cores da Divina",
  price: 135,
  customPrice: 155,          // opcional; usado se personalizable === true e usuário preencher texto
  priceNote: "Texto abaixo do preço",
  dimensions: "36 cm larg. × 27 cm alt.",
  material: "Descrição do material",
  badge: "Texto curto no canto superior esquerdo da foto",
  featured: true,
  personalizable: true,      // exibe campo de texto personalizado no modal
  allowLineChoice: true,     // exibe seletor Linha Raiz / Cores da Divina no modal
  image: "assets/img/arquivo.jpg", // ou null para usar PORTA_CELULAR_SVG
  imagePosition: "center 18%",     // opcional; ajusta object-position da foto
  gallery: [{ src: "assets/img/arquivo.jpg", caption: "Legenda" }],
  alt: "Texto alternativo descritivo",
  description: "Descrição exibida no modal",
  highlights: ["Tópico 1", "Tópico 2"]
}
```

---

## 4. Inventário Completo de Imagens (`assets/img/`)

| Arquivo em `assets/img/` | O que mostra | Onde é usado |
| :--- | :--- | :--- |
| `logo-doca-e-divina-artesanato.jpg` | Logo principal (*Chácara Duas Cabeceiras • Mara Rosa - Goiás*) | Rodapé (`index.html`), JSON-LD `logo` |
| `selo-doca-e-divina-artesanato.jpg` | Selo redondo (*Doca & Divina • Mara Rosa - Goiás*) | Cabeçalho e favicon (`index.html`) |
| `porteira-madeira-telhadinho-linha-raiz.jpg` | Porteira grande pintada (simulação *Linha Raiz*, "Bem-vindo") | Hero, card Linha Raiz, produto `porteira-grande-linha-raiz`, kit `kit-boas-vindas-chacara`, `og:image` |
| `porteira-madeira-telhadinho-cores-da-divina.jpg` | Porteira grande pintada (simulação *Cores da Divina*, rosa-goiaba floral) | Card Cores da Divina, produto `porteira-grande-cores-da-divina` |
| `porteira-madeira-telhadinho-crua.jpg` | Foto original da porteira grande sem pintura final | Galeria interna das duas porteiras (`js/produtos.js`) |
| `porteirinha-porta-chaves-parede-madeira.jpg` | Porteirinha pequena porta-chaves (rosa, 5 ganchos) | Produto `porteirinha-porta-chaves-parede` |
| `boneco-barro-queimado-chapeu-goias.jpg` | Boneco de barro queimado (homem de chapéu) | Produto `boneco-barro-homem-chapeu` e kit `kit-dupla-barro` |
| `boneca-barro-queimado-gamela-arte-popular.jpg` | Boneca de barro queimado (mulher com gamela) | Produto `boneca-barro-mulher-gamela` |
| `mini-curral-comedouro-bois-madeira.jpg` | Mini curral / comedouro com telhadinho e 4 boizinhos | Produto `mini-curral-comedouro-bois` |
| `carro-de-boi-miniatura-madeira-goias.jpg` | Carro de boi em madeira (22 cm) | Produto `carro-de-boi-madeira` |
| `suporte-porta-xicaras-madeira-natural-56cm.jpg` | Suporte grande de xícaras em madeira natural (56 cm) | Produto `suporte-xicaras-grande-56cm` e kit `kit-cantinho-cafe` |
| `suporte-porta-xicaras-madeira-oliva-56cm.jpg` | Suporte grande de xícaras verde-oliva (56 cm) | Galeria do produto `suporte-xicaras-grande-56cm` |
| `suporte-porta-xicaras-patina-ganchos-31cm.jpg` | Suporte pequeno em pátina clara com ganchos (31 cm) | Produto `suporte-xicaras-pequeno-31cm` |
| `cabideiro-sanfonado-parede-madeira.jpg` | Cabideiro sanfonado de parede com 7 pinos | Produto `cabideiro-sanfonado-madeira` |
| `vassourinha-artesanal-palha-rustica.jpg` | Vassourinha artesanal de palha | Produto `vassourinha-palha-artesanal` |
| `seu-doca-dona-divina-balanco-chacara.jpg` | Casal no balanço de madeira | Card flutuante do Hero e foto principal da seção `#historia` |
| `seu-doca-dona-divina-varanda-duas-cabeceiras.jpg` | Casal sentado na varanda da chácara | Seção `#historia` (foto pequena superior) |
| `chacara-duas-cabeceiras-mesa-artesanato.jpg` | Casal com gorros natalinos na varanda terracota (substituiu antiga foto da mesa) | Seção `#historia` (foto pequena inferior) |
| `varanda-terracota-chacara-duas-cabeceiras.jpg` | Foto da varanda terracota da chácara (acervo extra) | Disponível em `assets/img/` para uso futuro |

---

## 5. Identidade Visual e Design Tokens (`css/styles.css`)

As cores da marca foram baseadas na Chácara Duas Cabeceiras (varanda terracota, madeira e verde) + tons da pintura da Dona Divina:

| Token CSS | HEX | Uso no projeto |
| :--- | :--- | :--- |
| `--bg-cream` | `#FAF5ED` | Fundo principal do site |
| `--bg-sand` | `#EFE4D2` | Faixas secundárias (`trust-strip`, `catalog-section`, `faq-section`, galerias) |
| `--bg-card` | `#FFFDF9` | Superfície de cards, botões outline e modal |
| `--wood` | `#4A2E1B` | Cor estrutural, textos principais, fundo da seção `#historia` e badge `Linha Raiz` |
| `--terracotta` | `#B8532F` | Destaque principal, títulos em itálico, botões `.btn-primary` e banner final |
| `--cerrado` | `#4A6B4E` | Eyebrows secundários, subtítulo da marca e checks de lista |
| `--goiaba` | `#C95B6B` | Destaque exclusivo da linha `Cores da Divina` |
| `--ipe` | `#D99B26` | Selos/fitas de economia nos kits |
| `--whatsapp` | `#258A4A` | Todos os botões de pedido/contato WhatsApp |

Fontes carregadas do Google Fonts em `index.html`:
- Display / títulos: `Fraunces` (`--font-display`)
- Corpo / interface: `DM Sans` (`--font-body`)

---

## 6. Regras de Manutenção & Checklist Antes de Fazer Push

Sempre que alterar algo no site, mantenha os dados consistentes entre as camadas:
1. **Alterou preço ou adicionou/removeu produto principal?**
   - Atualize `js/produtos.js` **e** confira se o produto está listado no bloco `<script type="application/ld+json">` de `index.html` e em `llms.txt`.
2. **Adicionou ou renomeou uma imagem?**
   - Use apenas nomes minúsculos sem espaços nem acentos (ex.: `porta-celular-florido.jpg`) dentro de `assets/img/`.
   - Confira se todos os caminhos referenciados em `index.html` e `js/produtos.js` existem de fato.
3. **Validação rápida no terminal (PowerShell) antes do commit:**
   ```powershell
   node --check js/config.js
   node --check js/produtos.js
   node --check js/app.js
   ```
   E valide também se o JSON-LD de `index.html` continua sendo um JSON válido (`ConvertFrom-Json` ou validador online).
4. **Publicar alteração (deploy automático no Netlify):**
   ```powershell
   git status
   git add .
   git commit -m "Descrição objetiva da alteração"
   git push origin main
   ```
