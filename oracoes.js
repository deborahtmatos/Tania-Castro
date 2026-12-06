// Orações: monta os cartões a partir de dados/oracoes.json (editado pelo painel /admin)
// e destaca os mistérios do Terço do dia.

document.addEventListener('DOMContentLoaded', function () {
    const TC = window.TC;
    const area = document.getElementById('oracoes');
    const areaFiltros = document.getElementById('filtros-oracoes');
    const aviso = document.getElementById('aviso-copiado');
    let oracoes = [];

    // Mistérios do dia (0 = domingo ... 6 = sábado)
    const hoje = String(new Date().getDay());
    document.querySelectorAll('.misterio-card').forEach(function (card) {
        if (card.dataset.dias.split(',').indexOf(hoje) !== -1) card.classList.add('hoje');
    });

    fetch('dados/oracoes.json', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (dados) {
            oracoes = (dados.oracoes || []).filter(function (o) { return o.titulo && o.texto; });
            montarFiltros();
            montar();
        })
        .catch(function (erro) {
            console.error('Erro ao carregar orações:', erro);
            area.innerHTML = '<p class="catalogo-aviso">Não foi possível carregar as orações agora.</p>';
        });

    function montarFiltros() {
        const categorias = [];
        oracoes.forEach(function (o) {
            if (o.categoria && categorias.indexOf(o.categoria) === -1) categorias.push(o.categoria);
        });
        let html = '<button type="button" class="categoria-item" data-filtro="" aria-pressed="true"><i class="fas fa-book-open"></i>Todas</button>';
        categorias.forEach(function (c) {
            html += '<button type="button" class="categoria-item" data-filtro="' + TC.escapar(c) + '" aria-pressed="false">' + TC.escapar(c) + '</button>';
        });
        html += '<a href="#terco" class="categoria-item"><i class="fas fa-hands-praying"></i>Como rezar o Terço</a>';
        areaFiltros.innerHTML = html;

        areaFiltros.querySelectorAll('button').forEach(function (botao) {
            botao.addEventListener('click', function () {
                areaFiltros.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === botao); });
                const filtro = botao.dataset.filtro;
                area.querySelectorAll('.oracao-card').forEach(function (card) {
                    card.hidden = !!filtro && card.dataset.categoria !== filtro;
                });
            });
        });
    }

    function montar() {
        area.innerHTML = oracoes.map(function (o, i) {
            return '<article class="oracao-card" id="' + TC.slug(o.titulo) + '" data-categoria="' + TC.escapar(o.categoria || '') + '">' +
                (o.categoria ? '<span class="oracao-categoria">' + TC.escapar(o.categoria) + '</span>' : '') +
                '<h2>' + TC.escapar(o.titulo) + '</h2>' +
                '<p class="oracao-texto">' + TC.escapar(o.texto) + '</p>' +
                '<div class="oracao-acoes">' +
                '<button type="button" class="btn-acao" data-copiar="' + i + '"><i class="far fa-copy"></i>Copiar</button>' +
                '<a class="btn-acao" target="_blank" rel="noopener" href="https://wa.me/?text=' +
                encodeURIComponent(o.titulo + '\n\n' + o.texto + '\n\n🙏 Tânia Castro Artesanatos') +
                '"><i class="fab fa-whatsapp"></i>Enviar</a>' +
                '</div></article>';
        }).join('');

        area.querySelectorAll('[data-copiar]').forEach(function (botao) {
            botao.addEventListener('click', function () {
                const o = oracoes[Number(botao.dataset.copiar)];
                copiar(o.titulo + '\n\n' + o.texto);
            });
        });

        // Se o endereço tiver #nome-da-oracao, rola até ela
        if (location.hash) {
            const alvo = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (alvo) alvo.scrollIntoView();
        }
    }

    function copiar(texto) {
        const pronto = function () {
            aviso.hidden = false;
            clearTimeout(copiar.t);
            copiar.t = setTimeout(function () { aviso.hidden = true; }, 2200);
        };
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(texto).then(pronto);
        } else {
            const area = document.createElement('textarea');
            area.value = texto;
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            area.remove();
            pronto();
        }
    }
});
