// Página inicial:
// 1) "Peças em destaque" vêm dos produtos marcados como destaque no painel (dados/produtos.json)
// 2) O card "Santo do Dia" mostra o santo de hoje (dados/santos.json)

document.addEventListener('DOMContentLoaded', function () {
    const TC = window.TC;
    const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
        'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

    // ---------- Destaques ----------
    // Os dois cards escritos no HTML ficam como reserva, caso os dados não carreguem.
    TC.carregarProdutos('dados/produtos.json')
        .then(function (produtos) {
            const destaques = produtos.filter(function (p) { return p.destaque; }).slice(0, 5);
            const grade = document.getElementById('destaques-grid');
            const cardEncomenda = grade.querySelector('.destaque-encomenda');

            grade.querySelectorAll('.destaque-produto').forEach(function (el) { el.remove(); });

            destaques.forEach(function (p) {
                const link = 'Catalogo/catalogo.html#' + TC.slug(p.categoria || '');
                const precoTexto = TC.preco(p);
                const art = document.createElement('article');
                art.className = 'destaque-card destaque-produto revelar visivel';
                art.innerHTML =
                    '<a href="' + link + '" class="destaque-foto">' +
                    (p.foto
                        ? '<img src="' + TC.escapar(TC.foto(p.foto, 640)) + '" alt="' + TC.escapar(p.nome) + '" loading="lazy">'
                        : '<span class="destaque-sem-foto"><i class="fas fa-camera"></i></span>') +
                    '</a>' +
                    '<div class="destaque-info">' +
                    '<span class="destaque-categoria">' + TC.escapar(p.categoria || '') + '</span>' +
                    '<h3>' + TC.escapar(p.nome) + '</h3>' +
                    '<p>' + TC.escapar(p.descricao || '') + '</p>' +
                    '<div class="destaque-rodape">' +
                    '<span class="preco' + (precoTexto === 'Sob consulta' ? ' preco-consulta' : '') + '">' + precoTexto + '</span>' +
                    '<a href="' + link + '" class="link-seta">Ver no catálogo <i class="fas fa-arrow-right"></i></a>' +
                    '</div></div>';
                grade.insertBefore(art, cardEncomenda);
            });

            grade.dataset.quantidade = destaques.length;
        })
        .catch(function () { /* mantém os cards escritos no HTML */ });

    // ---------- Santo de hoje ----------
    const hoje = new Date();
    document.getElementById('santo-hoje-data').textContent =
        'Hoje, ' + hoje.getDate() + ' de ' + MESES[hoje.getMonth()];

    fetch('dados/santos.json', { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (dados) {
            const santo = (dados.santos || []).find(function (s) {
                return Number(s.dia) === hoje.getDate() && Number(s.mes) === hoje.getMonth() + 1;
            });
            if (!santo) return; // mantém o texto padrão
            document.getElementById('santo-hoje-nome').textContent = santo.nome;
            document.getElementById('santo-hoje-texto').textContent = santo.historia;
        })
        .catch(function () { /* mantém o texto padrão */ });
});
