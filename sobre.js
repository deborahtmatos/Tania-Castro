// Sobre: preenche a página com dados/sobre.json (editado pelo painel /admin).
// O texto escrito no HTML fica como reserva, caso os dados não carreguem.

document.addEventListener('DOMContentLoaded', function () {
    const TC = window.TC;

    fetch('dados/sobre.json', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) {
            if (d.titulo) document.getElementById('sobre-titulo').textContent = d.titulo;
            if (d.subtitulo) document.getElementById('sobre-subtitulo').textContent = d.subtitulo;
            if (d.foto) document.getElementById('sobre-foto').src = TC.foto(d.foto, 800);

            // Parágrafos separados por linha em branco
            if (d.texto) {
                document.getElementById('sobre-texto').innerHTML = d.texto
                    .split(/\n\s*\n/)
                    .map(function (p) { return '<p>' + TC.escapar(p.trim()).replace(/\n/g, '<br>') + '</p>'; })
                    .join('');
            }

            const frase = document.getElementById('sobre-frase');
            if (d.frase) frase.textContent = '“' + d.frase.replace(/^["“]|["”]$/g, '') + '”';
            else frase.hidden = true;

            const fotos = (d.galeria || []).filter(function (g) { return g.foto; });
            if (fotos.length) {
                document.getElementById('galeria').innerHTML = fotos.map(function (g) {
                    return '<figure><img src="' + TC.escapar(TC.foto(g.foto, 600)) + '" alt="' + TC.escapar(g.legenda || 'Trabalho da Tânia Castro') + '" loading="lazy">' +
                        (g.legenda ? '<figcaption>' + TC.escapar(g.legenda) + '</figcaption>' : '') + '</figure>';
                }).join('');
                document.getElementById('galeria-secao').hidden = false;
            }
        })
        .catch(function (erro) { console.error('Erro ao carregar sobre.json:', erro); });
});
