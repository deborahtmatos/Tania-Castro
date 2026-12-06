// Catálogo: monta as peças a partir de dados/produtos.json
// (o arquivo que a Tânia edita pelo painel /admin).

document.addEventListener('DOMContentLoaded', function () {
    const TC = window.TC;
    const areaFiltros = document.getElementById('filtros');
    const areaCatalogo = document.getElementById('catalogo');
    let produtos = [];
    let grupos = []; // [{ categoria, itens }]

    TC.carregarProdutos('../dados/produtos.json')
        .then(function (lista) {
            produtos = lista;
            grupos = agrupar(lista);
            if (!grupos.length) {
                areaCatalogo.innerHTML = '<p class="catalogo-aviso">Novas peças em breve! Enquanto isso, ' +
                    '<a href="' + TC.linkWhatsApp() + '" target="_blank" rel="noopener">fale com a Tânia pelo WhatsApp</a>.</p>';
                return;
            }
            montarFiltros();
            montarCatalogo();
            aplicarFiltro(location.hash.replace('#', ''), false);
        })
        .catch(function (erro) {
            console.error('Erro ao carregar produtos:', erro);
            areaCatalogo.innerHTML = '<p class="catalogo-aviso">Não foi possível carregar o catálogo agora. ' +
                '<a href="' + TC.linkWhatsApp() + '" target="_blank" rel="noopener">Fale com a Tânia pelo WhatsApp</a>.</p>';
        });

    // Agrupa os produtos por categoria, na ordem definida em TC.CATEGORIAS
    function agrupar(lista) {
        const ordem = TC.CATEGORIAS.map(function (c) { return c.nome; });
        const mapa = {};
        lista.forEach(function (p) {
            const cat = p.categoria || 'Outros';
            (mapa[cat] = mapa[cat] || []).push(p);
        });
        return Object.keys(mapa)
            .sort(function (a, b) {
                const ia = ordem.indexOf(a), ib = ordem.indexOf(b);
                return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
            })
            .map(function (nome) { return { categoria: TC.categoria(nome), itens: mapa[nome] }; });
    }

    function montarFiltros() {
        let html = '<button type="button" class="categoria-item" data-filtro=""><i class="fas fa-border-all"></i>Todas</button>';
        grupos.forEach(function (g) {
            html += '<button type="button" class="categoria-item" data-filtro="' + TC.slug(g.categoria.nome) + '">' +
                '<i class="fas ' + g.categoria.icone + '"></i>' + TC.escapar(g.categoria.nome) +
                '<span class="contador">' + g.itens.length + '</span></button>';
        });
        areaFiltros.innerHTML = html;
        areaFiltros.querySelectorAll('button').forEach(function (botao) {
            botao.addEventListener('click', function () { aplicarFiltro(botao.dataset.filtro, true); });
        });
    }

    function montarCatalogo() {
        let html = '';
        grupos.forEach(function (g, i) {
            const slug = TC.slug(g.categoria.nome);
            html += '<section class="secao categoria-bloco' + (i % 2 ? ' secao-alt' : '') + '" id="' + slug + '" data-categoria="' + slug + '">' +
                '<div class="container">' +
                '<div class="categoria-titulo"><h2>' + TC.escapar(g.categoria.nome) + '</h2>' +
                (g.categoria.frase ? '<p>' + TC.escapar(g.categoria.frase) + '</p>' : '') + '</div>' +
                '<div class="produtos-grid">' + g.itens.map(cartao).join('') + '</div>' +
                '</div></section>';
        });
        areaCatalogo.innerHTML = html;

        areaCatalogo.querySelectorAll('[data-ampliar]').forEach(function (el) {
            el.addEventListener('click', function () { ampliar(produtos[Number(el.dataset.ampliar)]); });
        });
    }

    function cartao(p) {
        const indice = produtos.indexOf(p);
        const precoTexto = TC.preco(p);
        const consulta = precoTexto === 'Sob consulta';
        const foto = p.foto
            ? '<button type="button" class="produto-foto" data-ampliar="' + indice + '" aria-label="Ampliar foto de ' + TC.escapar(p.nome) + '">' +
              '<img src="' + TC.escapar(TC.foto(p.foto, 640)) + '" alt="' + TC.escapar(p.nome) + '" loading="lazy">' +
              '<span class="produto-lupa"><i class="fas fa-magnifying-glass-plus"></i></span>' +
              (p.selo ? '<span class="produto-selo">' + TC.escapar(p.selo) + '</span>' : '') + '</button>'
            : '<div class="produto-foto foto-em-breve" role="img" aria-label="Foto em breve"><i class="fas fa-camera"></i><span>Foto em breve</span>' +
              (p.selo ? '<span class="produto-selo">' + TC.escapar(p.selo) + '</span>' : '') + '</div>';

        return '<article class="produto-card">' + foto +
            '<div class="produto-info">' +
            '<h3>' + TC.escapar(p.nome) + '</h3>' +
            (p.descricao ? '<p class="descricao">' + TC.escapar(p.descricao) + '</p>' : '<p class="descricao"></p>') +
            '<p class="preco' + (consulta ? ' preco-consulta' : '') + '">' + precoTexto + '</p>' +
            '<a href="' + TC.escapar(TC.linkWhatsApp(p)) + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-pequeno">' +
            '<i class="fab fa-whatsapp"></i>Pedir pelo WhatsApp</a>' +
            '</div></article>';
    }

    // Mostra só uma categoria (ou todas, com filtro vazio)
    function aplicarFiltro(filtro, rolar) {
        const existe = grupos.some(function (g) { return TC.slug(g.categoria.nome) === filtro; });
        if (!existe) filtro = '';

        areaFiltros.querySelectorAll('button').forEach(function (b) {
            b.setAttribute('aria-pressed', b.dataset.filtro === filtro);
        });

        let visiveis = 0;
        areaCatalogo.querySelectorAll('.categoria-bloco').forEach(function (sec) {
            const mostrar = !filtro || sec.dataset.categoria === filtro;
            sec.hidden = !mostrar;
            if (mostrar) {
                sec.classList.toggle('secao-alt', visiveis % 2 === 1);
                visiveis++;
            }
        });

        history.replaceState(null, '', filtro ? '#' + filtro : location.pathname);

        if (rolar) {
            const topoFiltros = document.querySelector('.categorias').getBoundingClientRect().top + window.scrollY;
            window.scrollTo({ top: topoFiltros - parseInt(getComputedStyle(document.documentElement).getPropertyValue('--altura-topo')), behavior: 'smooth' });
        }
    }

    // ---------- Foto ampliada ----------
    const janela = document.getElementById('ampliada');

    function ampliar(p) {
        if (!p) return;
        document.getElementById('ampliada-img').src = TC.foto(p.foto, 1200);
        document.getElementById('ampliada-img').alt = p.nome;
        document.getElementById('ampliada-categoria').textContent = p.categoria || '';
        document.getElementById('ampliada-nome').textContent = p.nome;
        document.getElementById('ampliada-descricao').textContent = p.descricao || '';
        const preco = document.getElementById('ampliada-preco');
        preco.textContent = TC.preco(p);
        preco.classList.toggle('preco-consulta', TC.preco(p) === 'Sob consulta');
        document.getElementById('ampliada-pedir').href = TC.linkWhatsApp(p);

        if (typeof janela.showModal === 'function') janela.showModal();
        else janela.setAttribute('open', '');
    }

    document.getElementById('ampliada-fechar').addEventListener('click', function () { janela.close(); });
    // Fecha ao clicar fora da janela
    janela.addEventListener('click', function (e) { if (e.target === janela) janela.close(); });
});
