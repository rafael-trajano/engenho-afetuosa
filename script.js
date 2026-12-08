// ENGENHO AFETUOSA — script.js

(function () {
    'use strict';

    function initMenu() {
        const menuHamburguer = document.querySelector('.menu-hamburguer');
        const menuFechar = document.querySelector('.menu-fechar');
        const nav = document.querySelector('.nav');
        const overlay = document.querySelector('.menu-overlay');

        if (!menuHamburguer || !menuFechar || !nav || !overlay) return;

        function fecharMenu() {
            nav.classList.remove('ativo');
            overlay.classList.remove('ativo');
            document.body.classList.remove('menu-aberto');
            menuHamburguer.setAttribute('aria-expanded', 'false');
            menuHamburguer.focus();
        }

        function abrirMenu(event) {
            event.stopPropagation();
            nav.classList.add('ativo');
            overlay.classList.add('ativo');
            document.body.classList.add('menu-aberto');
            menuHamburguer.setAttribute('aria-expanded', 'true');
            menuFechar.focus();
        }

        menuHamburguer.addEventListener('click', abrirMenu);
        menuFechar.addEventListener('click', fecharMenu);
        overlay.addEventListener('click', fecharMenu);

        nav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', fecharMenu);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') fecharMenu();
        });
    }

    function initAnimacoes() {
        if (!('IntersectionObserver' in window)) {
            document.querySelectorAll('.animar').forEach(function (el) {
                el.classList.add('visivel');
            });
            return;
        }

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visivel');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        document.querySelectorAll('.animar').forEach(function (el) {
            observer.observe(el);
        });
    }

    function initHeaderScroll() {
        const header = document.querySelector('.header');
        if (!header) return;

        window.addEventListener('scroll', function () {
            header.style.boxShadow = window.scrollY > 20
                ? '0 2px 20px rgba(14,12,10,0.35)'
                : '0 1px 0 rgba(178,134,0,0.25)';
        }, { passive: true });
    }

    function initFaq() {
        const itens = document.querySelectorAll('.faq-item');
        if (!itens.length) return;

        itens.forEach(function (item) {
            const botao = item.querySelector('.faq-pergunta');
            const resposta = item.querySelector('.faq-resposta');
            if (!botao || !resposta) return;

            botao.addEventListener('click', function () {
                const estaAtivo = item.classList.contains('ativo');

                itens.forEach(function (outroItem) {
                    const outroBotao = outroItem.querySelector('.faq-pergunta');
                    const outraResposta = outroItem.querySelector('.faq-resposta');

                    outroItem.classList.remove('ativo');

                    if (outroBotao) {
                        outroBotao.setAttribute('aria-expanded', 'false');
                    }

                    if (outraResposta) {
                        outraResposta.style.maxHeight = null;
                    }
                });

                if (!estaAtivo) {
                    item.classList.add('ativo');
                    botao.setAttribute('aria-expanded', 'true');
                    resposta.style.maxHeight = resposta.scrollHeight + 'px';
                }
            });
        });
    }

    initMenu();
    initAnimacoes();
    initHeaderScroll();
    initFaq();
    initEventosCarrossel();

    // CARROSSEL DOS EVENTOS — um por vez, setas e arrastar no celular
    function initEventosCarrossel() {
        const carrossel = document.querySelector('.eventos-carrossel');
        if (!carrossel) return;

        const trilho = carrossel.querySelector('.eventos-carrossel-trilho');
        const slides = carrossel.querySelectorAll('.eventos-slide');
        const anterior = carrossel.querySelector('.eventos-anterior');
        const proximo = carrossel.querySelector('.eventos-proximo');
        let atual = 0;

        function mostrar(indice) {
            // dá a volta: depois do último vem o primeiro, e antes do primeiro vem o último
            atual = (indice + slides.length) % slides.length;
            // anda até o início do slide (funciona com o espaçamento do computador e do celular)
            trilho.style.transform = 'translateX(-' + (slides[atual].offsetLeft - slides[0].offsetLeft) + 'px)';
            slides.forEach(function (slide, i) {
                // o que está fora da tela não recebe foco nem é lido
                slide.inert = i !== atual;
                slide.setAttribute('aria-hidden', i !== atual ? 'true' : 'false');
            });
        }

        // faixas brancas de patrocinadores com a mesma altura em todos os banners
        const faixas = carrossel.querySelectorAll('.evento-banner-patrocinios');
        function igualarFaixas() {
            faixas.forEach(function (f) { f.style.minHeight = ''; });
            let maior = 0;
            faixas.forEach(function (f) { maior = Math.max(maior, f.offsetHeight); });
            faixas.forEach(function (f) { f.style.minHeight = maior + 'px'; });
        }
        igualarFaixas();
        window.addEventListener('load', igualarFaixas);

        // se a tela mudar de tamanho, recalcula a posição e as faixas
        window.addEventListener('resize', function () { igualarFaixas(); mostrar(atual); });

        anterior.addEventListener('click', function () { mostrar(atual - 1); });
        proximo.addEventListener('click', function () { mostrar(atual + 1); });

        // arrastar para o lado no celular
        let inicioX = null;
        trilho.addEventListener('touchstart', function (e) {
            inicioX = e.touches[0].clientX;
        }, { passive: true });
        trilho.addEventListener('touchend', function (e) {
            if (inicioX === null) return;
            const diferenca = e.changedTouches[0].clientX - inicioX;
            if (Math.abs(diferenca) > 40) mostrar(atual + (diferenca < 0 ? 1 : -1));
            inicioX = null;
        });

        mostrar(0);
    }
}());

// Na imprensa: "Fechar matéria" no fim do texto fecha o card e volta para o título
(function () {
    document.querySelectorAll('.imprensa-fechar').forEach(function (botao) {
        botao.addEventListener('click', function () {
            const materia = botao.closest('details');
            const card = botao.closest('.imprensa-item');
            materia.open = false;
            const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            card.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
            materia.querySelector('summary').focus({ preventScroll: true });
        });
    });
}());
