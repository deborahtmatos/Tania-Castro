// Script compartilhado - Tânia Castro Artesanatos
// Menu do celular, sombra do topo ao rolar, animação de entrada e ano do rodapé.

document.documentElement.classList.add('js');

// ---------- Funções usadas pelo catálogo e pela página inicial ----------
window.TC = {
    WHATSAPP: '5531995316594',

    // Ordem, ícone e frase de cada categoria do catálogo.
    // Uma categoria nova cadastrada no painel e que não esteja aqui usa o ícone padrão.
    CATEGORIAS: [
        { nome: 'Casamento', icone: 'fa-ring', frase: 'Peças delicadas para abençoar o grande dia.' },
        { nome: 'Batizado', icone: 'fa-baby', frase: 'Lembranças cheias de ternura para o batismo.' },
        { nome: 'Primeira Comunhão', icone: 'fa-bread-slice', frase: 'Para marcar esse encontro especial com Jesus.' },
        { nome: 'Terços', icone: 'fa-hands-praying', frase: 'Para rezar, presentear e guardar com carinho.' },
        { nome: 'Imagens Sacras', icone: 'fa-cross', frase: 'Santos e santas para o seu oratório.' },
        { nome: 'Presentes', icone: 'fa-gift', frase: 'Presentes com fé para quem você ama.' }
    ],

    categoria: function (nome) {
        return this.CATEGORIAS.find(function (c) { return c.nome === nome; }) ||
            { nome: nome, icone: 'fa-star', frase: '' };
    },

    // "Imagens Sacras" -> "imagens-sacras" (usado no endereço, ex.: catalogo.html#tercos)
    slug: function (texto) {
        return String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '')
            .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    },

    preco: function (produto) {
        if (produto.sob_consulta || produto.preco === null || produto.preco === undefined || produto.preco === '') {
            return 'Sob consulta';
        }
        return Number(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    },

    linkWhatsApp: function (produto) {
        const texto = produto
            ? 'Olá! Gostaria de fazer um pedido: ' + produto.nome +
              (this.preco(produto) !== 'Sob consulta' ? ' (' + this.preco(produto) + ')' : '')
            : 'Olá! Gostaria de saber mais sobre seus artesanatos.';
        return 'https://wa.me/' + this.WHATSAPP + '?text=' + encodeURIComponent(texto);
    },

    // Endereço da pasta principal do site (onde está este site.js).
    // Ex.: "http://localhost:8000/" ou "https://deborahtmatos.github.io/Tania-Castro/"
    BASE: (document.currentScript && document.currentScript.src)
        ? new URL('./', document.currentScript.src).href
        : location.origin + '/',

    // Caminhos do painel começam com "/" (ex.: /img/produtos/foto.jpg) e são relativos à pasta
    // principal do site, que no GitHub Pages fica dentro de /Tania-Castro/.
    // Na Netlify, as fotos enviadas pelo celular também são reduzidas automaticamente.
    foto: function (caminho, largura) {
        if (!caminho) return '';
        if (/^https?:/.test(caminho)) return caminho;
        const relativo = caminho.replace(/^\/+/, '');
        if (/\.netlify\.app$/.test(location.hostname)) {
            return '/.netlify/images?url=' + encodeURIComponent('/' + relativo) + '&w=' + (largura || 700) + '&q=80';
        }
        return this.BASE + relativo;
    },

    // Evita que um texto cadastrado quebre o HTML da página
    escapar: function (texto) {
        return String(texto == null ? '' : texto)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    // Produtos visíveis no site
    carregarProdutos: function (caminhoJson) {
        return fetch(caminhoJson, { cache: 'no-cache' })
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
            .then(function (dados) {
                return (dados.produtos || []).filter(function (p) { return p.disponivel !== false && p.nome; });
            });
    }
};

document.addEventListener('DOMContentLoaded', function () {

    // Menu "hambúrguer" no celular
    const botaoMenu = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.topo nav');

    if (botaoMenu && nav) {
        botaoMenu.addEventListener('click', function () {
            const aberto = nav.classList.toggle('aberto');
            botaoMenu.setAttribute('aria-expanded', aberto);
            botaoMenu.innerHTML = aberto ? '<i class="fas fa-xmark"></i>' : '<i class="fas fa-bars"></i>';
        });

        nav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                nav.classList.remove('aberto');
                botaoMenu.setAttribute('aria-expanded', 'false');
                botaoMenu.innerHTML = '<i class="fas fa-bars"></i>';
            });
        });
    }

    // Sombra no topo depois de rolar um pouco
    const topo = document.querySelector('.topo');
    function atualizarTopo() {
        if (topo) topo.classList.toggle('rolou', window.scrollY > 10);
    }
    window.addEventListener('scroll', atualizarTopo, { passive: true });
    atualizarTopo();

    // Elementos com a classe "revelar" aparecem suavemente ao rolar
    const elementos = document.querySelectorAll('.revelar');
    if ('IntersectionObserver' in window) {
        const observador = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (entrada) {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add('visivel');
                    observador.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.12 });
        elementos.forEach(function (el) { observador.observe(el); });
    } else {
        elementos.forEach(function (el) { el.classList.add('visivel'); });
    }

    // Ano atual no rodapé
    document.querySelectorAll('.ano-atual').forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });
});
