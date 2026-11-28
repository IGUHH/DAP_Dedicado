// ==UserScript==
// @name         DAP - Lote Produtividade Dedicado (A-M)
// @match        *://dap.atento.com.br/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // =========================================================================
    // 1. LISTA ORGANIZADA (A A M) - MANTÉM TUDO E ADICIONA TREINAMENTOS EM [J]
    // =========================================================================
    const COMBINACOES = [
        {
            id: 'comb_a',
            letra: 'A',
            titulo: 'ATIVIDADE — Atividade sem necessidade de registro',
            servico: 'ATIVIDADE',
            descricao: 'ATIVIDADE SEM NECESSIDADE DE REGISTRO',
            notas: 'TEXTO EXCLUSIVO [A] - Edite aqui.'
        },
        {
            id: 'comb_b',
            letra: 'B',
            titulo: 'Devices — Configurar dispositivos',
            servico: 'Devices',
            descricao: 'Configurar dispositivos',
            notas: 'TEXTO EXCLUSIVO [B] - Edite aqui.'
        },
        {
            id: 'comb_c',
            letra: 'C',
            titulo: 'Devices — Instalar dispositivos',
            servico: 'Devices',
            descricao: 'Instalar dispositivos',
            notas: 'TEXTO EXCLUSIVO [C] - Edite aqui.'
        },
        {
            id: 'comb_d',
            letra: 'D',
            titulo: 'Devices — Realizar transferencia de agenda',
            servico: 'Devices',
            descricao: 'Realizar transferencia de agenda',
            notas: 'TEXTO EXCLUSIVO [D] - Edite aqui.'
        },
        {
            id: 'comb_e',
            letra: 'E',
            titulo: 'Inventario — Controlar o parque do cliente',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: 'TEXTO EXCLUSIVO [E] - Edite aqui.'
        },
        {
            id: 'comb_f',
            letra: 'F',
            titulo: 'Inventario — Elaborar o inventario do parque',
            servico: 'Inventario',
            descricao: 'Elaborar o inventario do parque, usuarios e devices',
            notas: 'TEXTO EXCLUSIVO [F] - Edite aqui.'
        },
        {
            id: 'comb_g',
            letra: 'G',
            titulo: 'Portabilidade — Suportar o cliente/usuario nas portabilidades',
            servico: 'Portabilidade',
            descricao: 'Suportar o cliente/usuario nas portabilidades',
            notas: 'TEXTO EXCLUSIVO [G] - Edite aqui.'
        },
        {
            id: 'comb_h',
            letra: 'H',
            titulo: 'Roaming — Suportar o cliente/usuario em Roaming',
            servico: 'Roaming',
            descricao: 'Suportar o cliente/usuario em Roaming',
            notas: 'TEXTO EXCLUSIVO [H] - Edite aqui.'
        },
        {
            id: 'comb_i_extra',
            letra: 'I',
            titulo: 'Roaming — Serviço e descrição iguais (Texto I)',
            servico: 'Roaming',
            descricao: 'Roaming',
            notas: 'TEXTO EXCLUSIVO [I] - Edite aqui.'
        },
        {
            id: 'comb_j_treinamentos',
            letra: 'J',
            titulo: 'Treinamentos — Orientar usuarios sobre funcionalidades e manuseio',
            servico: 'Treinamentos',
            descricao: 'Orientar usuarios sobre as funcionalidades e manuseio dos dispositivos',
            notas: 'TEXTO EXCLUSIVO [J] - Edite aqui.'
        },
        {
            id: 'comb_k',
            letra: 'K',
            titulo: 'Suporte — Abrir/acompanhar chamados Consultoria (inoperancia)',
            servico: 'Suporte',
            descricao: 'Abrir e acompanhar chamados junto a Consultoria referente a inoperancia de dados, voz, sms e total',
            notas: 'TEXTO EXCLUSIVO [K] - Edite aqui.'
        },
        {
            id: 'comb_l',
            letra: 'L',
            titulo: 'Suporte — Transferencia de linha',
            servico: 'Suporte',
            descricao: 'Suportar o cliente/usuario em transferencia de linha',
            notas: 'TEXTO EXCLUSIVO [L] - Edite aqui.'
        },
        {
            id: 'comb_m',
            letra: 'M',
            titulo: 'Suporte — Transferencia de titularidade',
            servico: 'Suporte',
            descricao: 'Suportar o cliente/usuario em transferencia de titularidade',
            notas: 'TEXTO EXCLUSIVO [M] - Edite aqui.'
        }
    ];

    const FIXOS = {
        estado: 'SP',
        cliente: 'JBS',
        tipoAtendimento: 'Dedicado Presencial',
        solicitacao: 'Chamado'
    };

    const TEMPO_POS_SALVAR_MS = 5500;
    const TEMPO_POS_RECOMECAR_MS = 1200;

    const sleep = (ms) => new Promise(r => setTimeout(r, ms));

    function normalizarTexto(str) {
        return (str || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .toUpperCase();
    }

    function getDataHojeBR() {
        const hoje = new Date();
        const dia = String(hoje.getDate()).padStart(2, '0');
        const mes = String(hoje.getMonth() + 1).padStart(2, '0');
        const ano = hoje.getFullYear();
        return `${dia}/${mes}/${ano}`;
    }

    function getFormContext() {
        const ifr = document.getElementById('frame_prod');
        if (ifr && ifr.contentDocument && ifr.contentDocument.getElementById('DT_ATENDIMENTO')) {
            return { doc: ifr.contentDocument, win: ifr.contentWindow };
        }
        return { doc: document, win: window };
    }

    function getById(id) {
        const { doc } = getFormContext();
        return doc.getElementById(id);
    }

    function dispararEventos(el) {
        if (!el) return;
        const { win } = getFormContext();
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('blur', { bubbles: true }));
        if (typeof el.onchange === 'function') el.onchange();
        if (win && win.jQuery) {
            try {
                const $el = win.jQuery(el);
                $el.trigger('change');
                if (typeof $el.material_select === 'function') {
                    $el.material_select('update');
                }
            } catch (e) {}
        }
    }

    function preencherTexto(el, valor) {
        if (!el) return false;
        el.value = valor;
        dispararEventos(el);
        return true;
    }

    function selecionarOpcao(selectEl, texto) {
        if (!selectEl || selectEl.tagName !== 'SELECT') return false;
        const busca = normalizarTexto(texto);
        const op = Array.from(selectEl.options).find(o => {
            if (!o.value) return false;
            const txtOp = normalizarTexto(o.text);
            const valOp = normalizarTexto(o.value);
            return txtOp === busca || txtOp.includes(busca) || valOp === busca || valOp.includes(busca);
        });
        if (!op) return false;
        selectEl.value = op.value;
        dispararEventos(selectEl);
        return true;
    }

    async function esperarOpcao(selectId, texto, maxTentativas = 24) {
        for (let i = 0; i < maxTentativas; i++) {
            const sel = getById(selectId);
            if (sel && sel.options && sel.options.length > 1) {
                if (selecionarOpcao(sel, texto)) return true;
            }
            await sleep(250);
        }
        return false;
    }

    async function garantirCliente() {
        const selCliente = getById('CLIENTE');
        if (!selCliente) return false;

        if (selCliente.value && normalizarTexto(selCliente.options[selCliente.selectedIndex]?.text || '').includes(normalizarTexto(FIXOS.cliente))) {
            return true;
        }

        if (selecionarOpcao(selCliente, FIXOS.cliente)) return true;

        const cEstado = getById('ESTADO');
        if (cEstado) {
            selecionarOpcao(cEstado, FIXOS.estado);
        }
        return await esperarOpcao('CLIENTE', FIXOS.cliente, 24);
    }

    async function aplicarFixos() {
        const cData = getById('DT_ATENDIMENTO');
        if (cData) {
            preencherTexto(cData, getDataHojeBR());
        }

        const cEstado = getById('ESTADO');
        if (cEstado) {
            selecionarOpcao(cEstado, FIXOS.estado);
            await esperarOpcao('CLIENTE', FIXOS.cliente, 24);
        }

        const cTipo = getById('TP_ATENDIMENTO');
        if (cTipo) selecionarOpcao(cTipo, FIXOS.tipoAtendimento);

        const cSolic = getById('SOLICITACAO');
        if (cSolic) selecionarOpcao(cSolic, FIXOS.solicitacao);

        const cAnexo = getById('ANEXO');
        if (cAnexo) preencherTexto(cAnexo, '');
    }

    async function preencherUmaComb(comb, qtd) {
        if (!getById('DT_ATENDIMENTO') || !getById('SERVICO_SOLICITADO')) {
            throw new Error('Abra a aba "Produtividade Dedicado" e role até o formulário.');
        }

        await aplicarFixos();

        const cServico = getById('SERVICO_SOLICITADO');
        if (!selecionarOpcao(cServico, comb.servico)) {
            throw new Error(`Serviço não encontrado: ${comb.servico}`);
        }

        const achouDesc = await esperarOpcao('DS_SERVICO_SOLICITADO', comb.descricao, 20);
        if (!achouDesc) {
            throw new Error(`Descrição não carregou ou não encontrada: ${comb.descricao}`);
        }

        await garantirCliente();

        const cQtd = getById('QUANTIDADE');
        const cNotas = getById('NOTAS');
        if (cQtd) preencherTexto(cQtd, String(qtd));
        if (cNotas) preencherTexto(cNotas, comb.notas || '');
    }

    function montarPainel() {
        if (window.self !== window.top) return;
        if (!document.body || document.getElementById('dap-painel-lote')) return;

        const painel = document.createElement('div');
        painel.id = 'dap-painel-lote';
        painel.style.cssText = 'position:fixed;bottom:14px;left:14px;z-index:999999;background:#111827;color:#f9fafb;padding:12px;border-radius:8px;font-family:sans-serif;font-size:12px;box-shadow:0 6px 20px rgba(0,0,0,.45);width:330px;max-height:82vh;overflow-y:auto;';

        const linhas = COMBINACOES.map(c => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #374151;">
                <span style="flex:1;line-height:1.25;" title="${c.servico} -> ${c.descricao}">
                    <strong>[${c.letra}]</strong> ${c.titulo}<br>
                    <span style="display:block;margin-top:2px;color:#93c5fd;font-size:11px;">Nota: ${c.notas}</span>
                </span>
                <input type="number" min="0" value="0" data-comb-id="${c.id}" style="width:56px;padding:4px;border-radius:4px;border:1px solid #4b5563;background:#1f2937;color:#fde047;font-weight:bold;text-align:center;">
            </div>
        `).join('');

        painel.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <strong style="color:#fbbf24;font-size:13px;">Combinações A–M (0 = não preenche)</strong>
                <button id="dap-zerar" type="button" style="background:#374151;color:#fff;border:none;border-radius:4px;padding:2px 7px;cursor:pointer;font-size:11px;">Zerar tudo</button>
            </div>
            <div>${linhas}</div>
            <label style="display:flex;align-items:center;gap:6px;margin:8px 0;cursor:pointer;opacity:0.6;" title="Envio automático desativado no código">
                <input id="dap-auto-salvar" type="checkbox" disabled> Envio automático desativado (modo teste)
            </label>
            <button id="dap-rodar" type="button" style="width:100%;padding:8px;background:#16a34a;color:#fff;border:none;border-radius:5px;font-weight:bold;cursor:pointer;">Preencher Selecionados (> 0)</button>
            <div id="dap-log" style="margin-top:7px;font-size:11px;color:#9ca3af;white-space:pre-line;"></div>
        `;
        document.body.appendChild(painel);

        const logEl = painel.querySelector('#dap-log');

        painel.querySelector('#dap-zerar').addEventListener('click', () => {
            painel.querySelectorAll('input[data-comb-id]').forEach(inp => inp.value = 0);
            logEl.textContent = 'Todas as quantidades voltaram para 0.';
        });

        painel.querySelector('#dap-rodar').addEventListener('click', async () => {
            const inputs = Array.from(painel.querySelectorAll('input[data-comb-id]'));
            const fila = [];

            for (const inp of inputs) {
                const qtd = parseInt(inp.value, 10) || 0;
                if (qtd > 0) {
                    const comb = COMBINACOES.find(x => x.id === inp.dataset.combId);
                    if (comb) fila.push({ comb, qtd });
                }
            }

            if (fila.length === 0) {
                logEl.textContent = 'Nenhuma combinação com quantidade maior que 0.';
                return;
            }

            for (let i = 0; i < fila.length; i++) {
                const { comb, qtd } = fila[i];
                logEl.textContent = `(${i + 1}/${fila.length}) [${comb.letra}] Qtd: ${qtd}...`;

                try {
                    await preencherUmaComb(comb, qtd);

                    /*
                    // Envio automático desativado
                    await sleep(300);
                    const { doc } = getFormContext();
                    const btnSalvar = Array.from(doc.querySelectorAll('a, button, input[type="button"], input[type="submit"]'))
                        .find(el => normalizarTexto(el.textContent || el.value || '') === 'SALVAR');
                    if (btnSalvar) btnSalvar.click();
                    await sleep(1200);
                    */
                } catch (err) {
                    logEl.textContent = `Erro em [${comb.letra}]: ${err.message}`;
                    return;
                }
            }

            logEl.textContent = 'Finalizado! (Nada foi enviado)';
        });
    }

    montarPainel();
    setInterval(montarPainel, 1000);
})();
