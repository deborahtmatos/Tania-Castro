# Site Tania Castro

Site de artesanatos católicos da Tânia Castro (BH e Bonfim - MG).

## Como abrir no computador

Dê dois cliques em **`abrir-no-computador.bat`**. Ele abre o site (http://localhost:8000)
e o painel (http://localhost:8000/admin). Precisa do Python e do Node.js instalados.

Ou, pelo terminal, dentro desta pasta:

```
python -m http.server 8000      # o site
npx decap-server                # o painel /admin (em outro terminal)
```

## Painel de administração (/admin)

A Tânia cadastra peças e santos sem mexer em código, pelo endereço `/admin`.
O painel é o [Decap CMS](https://decapcms.org) (gratuito).

- **Catálogo:** nome, categoria, foto, descrição, preço (ou "sob consulta"), selo,
  destaque na página inicial e "mostrar no site" (esconde sem apagar).
- **Santo do Dia:** dia, mês, nome, história e imagem.
- **Orações:** título, categoria e texto.
- **Páginas → Sobre a Tânia:** título, texto, foto principal, frase e galeria de trabalhos.

Ao clicar em **Publicar → Publicar agora**, o painel salva em `dados/produtos.json` ou
`dados/santos.json` (e as fotos em `img/produtos/` ou `img/santos/`). No site publicado,
a Netlify atualiza a página sozinha em cerca de 1 minuto.

No computador, o painel grava direto nos arquivos desta pasta (modo de teste).
Configuração dos campos: `admin/config.yml`.

## Estrutura

| Arquivo | O que é |
|---|---|
| `index.html` / `index.css` / `index.js` | Página inicial (destaques vêm de `dados/produtos.json`) |
| `Catalogo/catalogo.html` / `.css` / `.js` | Catálogo, montado a partir de `dados/produtos.json` |
| `santododia.html` / `.css` / `.js` | Santo do Dia, lê `dados/santos.json` (366 dias) |
| `oracoes.html` / `.css` / `.js` | Orações (lê `dados/oracoes.json`) e como rezar o Terço |
| `sobre.html` / `.css` / `.js` | Sobre a Tânia (lê `dados/sobre.json`) |
| `dados/produtos.json` | Peças do catálogo (editado pelo painel) |
| `dados/santos.json` | Calendário de santos (editado pelo painel) |
| `dados/oracoes.json` | Orações (editado pelo painel) |
| `dados/sobre.json` | Texto, foto e galeria da página Sobre (editado pelo painel) |
| `admin/` | Painel de administração (Decap CMS) |
| `estilo.css` | Visual compartilhado (cores, fontes, topo, rodapé, botões) |
| `site.js` | Menu do celular, animações, preço, link do WhatsApp, fotos otimizadas |
| `img/produtos/` | Fotos das peças (as enviadas pelo painel também vão para cá) |
| `img/santos/` | Imagens dos santos |
| `IMAGEM/`, `Catalogo/imagens do catalogo/` | Fotos originais em alta resolução (não usadas direto no site) |
| `vendor/fontawesome/` | Ícones (Font Awesome Free 6.5.2, guardado no próprio site) |
| `vendor/fonts/` | Fontes Cormorant Garamond (títulos) e Nunito Sans (textos) |
| `netlify.toml` | Configuração da publicação na Netlify |

Categorias do catálogo (ordem, ícone e frase) ficam em `site.js` (`CATEGORIAS`) e as opções
do painel em `admin/config.yml`: ao criar uma categoria nova, adicione nos dois.

No site publicado, as fotos são reduzidas automaticamente pela Netlify (função `TC.foto` em
`site.js`), então a Tânia pode enviar a foto direto do celular.

## Cores do site

| Cor | Código | Uso |
|---|---|---|
| Marfim | `#FBF7F0` | Fundo |
| Azul-marinho | `#1D4A68` | Títulos, botões (mesma cor do logo) |
| Dourado | `#C2A15B` | Detalhes e ornamentos |
| Rosa suave | `#F2D7DA` | Destaques delicados |

Todas ficam no topo do `estilo.css` (`:root`): trocando ali, muda no site inteiro.

## Como colocar ícones

Os ícones são do **Font Awesome Free**, guardado dentro do site (não depende de internet).

1. Procure o ícone em https://fontawesome.com/search?ic=free (deixe o filtro **Free** marcado).
2. Clique no ícone e copie o código HTML, por exemplo:
   ```html
   <i class="fa-solid fa-cross"></i>
   ```
3. Cole no HTML onde quiser o ícone.

Tipos de ícone:

- `fa-solid` (ou `fas`): ícones comuns preenchidos
- `fa-regular` (ou `far`): versão só com contorno (poucos são grátis)
- `fa-brands` (ou `fab`): marcas, como WhatsApp, Instagram, Facebook

Ícones úteis para o site:

| Ícone | Código |
|---|---|
| Cruz | `<i class="fa-solid fa-cross"></i>` |
| Mãos rezando | `<i class="fa-solid fa-hands-praying"></i>` |
| Igreja | `<i class="fa-solid fa-church"></i>` |
| Pomba | `<i class="fa-solid fa-dove"></i>` |
| Bíblia | `<i class="fa-solid fa-book-bible"></i>` |
| Aliança | `<i class="fa-solid fa-ring"></i>` |
| Coração | `<i class="fa-solid fa-heart"></i>` |
| Presente | `<i class="fa-solid fa-gift"></i>` |
| Estrela | `<i class="fa-solid fa-star"></i>` |
| WhatsApp | `<i class="fa-brands fa-whatsapp"></i>` |
| Instagram | `<i class="fa-brands fa-instagram"></i>` |

Tamanho e cor: use as classes `fa-lg`, `fa-2x` ou `fa-3x` para o tamanho, ou mude pelo CSS
(`font-size` e `color`), como qualquer texto.

> Atenção: ícones marcados como **Pro** no site do Font Awesome são pagos e não aparecem aqui.

Para atualizar o Font Awesome no futuro, baixe o pacote "Free for Web" em
https://fontawesome.com/download e substitua `vendor/fontawesome/css/all.min.css`
e os arquivos de `vendor/fontawesome/webfonts/`.
