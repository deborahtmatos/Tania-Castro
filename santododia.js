// Santo do Dia: busca em dados/santos.json (editado pelo painel /admin) o santo da data escolhida.

document.addEventListener('DOMContentLoaded', function () {
    const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
        'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

    const dataInput = document.getElementById('data');
    const card = document.getElementById('santo-info');
    const elData = document.getElementById('santo-data');
    const elNome = document.getElementById('santo-nome');
    const elHistoria = document.getElementById('santo-historia');
    const elImagem = document.getElementById('santo-imagem');
    const elSemImagem = document.getElementById('santo-sem-imagem');

    let santos = null; // lista de santos, carregada uma vez só

    // Converte Date -> "AAAA-MM-DD" no fuso local
    function paraTexto(data) {
        return [
            data.getFullYear(),
            String(data.getMonth() + 1).padStart(2, '0'),
            String(data.getDate()).padStart(2, '0')
        ].join('-');
    }

    // Converte "AAAA-MM-DD" -> Date local (sem erro de fuso)
    function paraData(texto) {
        const p = texto.split('-').map(Number);
        return new Date(p[0], p[1] - 1, p[2]);
    }

    function irPara(data) {
        dataInput.value = paraTexto(data);
        if (santos) mostrarSanto(dataInput.value);
    }

    function somarDias(n) {
        const d = paraData(dataInput.value || paraTexto(new Date()));
        d.setDate(d.getDate() + n);
        irPara(d);
    }

    document.getElementById('dia-anterior').addEventListener('click', function () { somarDias(-1); });
    document.getElementById('dia-seguinte').addEventListener('click', function () { somarDias(1); });
    document.getElementById('dia-hoje').addEventListener('click', function () { irPara(new Date()); });
    dataInput.addEventListener('change', function () {
        if (santos && dataInput.value) mostrarSanto(dataInput.value);
    });

    dataInput.value = paraTexto(new Date());

    fetch('dados/santos.json', { cache: 'no-cache' })
        .then(function (resposta) {
            if (!resposta.ok) throw new Error('HTTP ' + resposta.status);
            return resposta.json();
        })
        .then(function (dados) {
            santos = dados.santos || [];
            mostrarSanto(dataInput.value);
        })
        .catch(function (erro) {
            console.error('Erro ao carregar dados/santos.json:', erro);
            elNome.textContent = 'Não foi possível carregar o Santo do Dia.';
            elHistoria.textContent = 'Tente novamente em alguns instantes.';
        });

    function mostrarSanto(valor) {
        const partes = valor.split('-');
        const mes = partes[1];
        const dia = partes[2];
        const santo = santos.find(function (s) {
            return Number(s.dia) === Number(dia) && Number(s.mes) === Number(mes);
        });

        // pequena transição ao trocar de santo
        card.classList.add('trocando');
        setTimeout(function () {
            elData.textContent = Number(dia) + ' de ' + MESES[Number(mes) - 1];

            if (!santo) {
                elNome.textContent = 'Ainda não temos o santo desta data';
                elHistoria.textContent = 'Estamos completando o calendário. Escolha outra data ou volte em breve!';
                mostrarImagem(null);
            } else {
                elNome.textContent = santo.nome;
                elHistoria.textContent = santo.historia;
                mostrarImagem(santo.imagem ? santo : null);
            }
            card.classList.remove('trocando');
        }, 180);
    }

    function mostrarImagem(santo) {
        if (santo) {
            elImagem.src = window.TC.foto(santo.imagem, 640);
            elImagem.alt = 'Imagem de ' + santo.nome;
            elImagem.hidden = false;
            elSemImagem.hidden = true;
        } else {
            elImagem.hidden = true;
            elImagem.removeAttribute('src');
            elSemImagem.hidden = false;
        }
    }
});
