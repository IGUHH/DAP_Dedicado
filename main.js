// ==UserScript==
// @name         DAP - Lote Produtividade Dedicado (Subtópicos + Carimbos)
// @match        *://dap.atento.com.br/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const STORAGE_CARIMBOS_KEY = 'dap_carimbos_envio_v1';

    // =========================================================================
    // 1. CADA SUBTÓPICO COMO UMA COMBINAÇÃO SEPARADA (PRODUTIVIDADE.DOCX)
    // =========================================================================
    const COMBINACOES = [
        {
            id: 'comb_01',
            letra: 'A1',
            titulo: 'ATIVIDADE — Atividade sem necessidade de registro',
            servico: 'ATIVIDADE',
            descricao: 'ATIVIDADE SEM NECESSIDADE DE REGISTRO',
            notas: 'Atividade sem necessidade de registro no sistema.'
        },
        {
            id: 'comb_02',
            letra: 'B1',
            titulo: 'Devices / Configurar dispositivos — Tela inicial (Android/iOS)',
            servico: 'Devices',
            descricao: 'Configurar dispositivos',
            notas: '1. Configuracao tela inicial em aparelhos (Android/iOS).'
        },
        {
            id: 'comb_03',
            letra: 'B2',
            titulo: 'Devices / Configurar dispositivos — MDM e instalacao de apps',
            servico: 'Devices',
            descricao: 'Configurar dispositivos',
            notas: '2. Configuracao de MDM e instalacao de aplicativos (apps) que fazem a gestao do aparelho (fisico ou plataforma MDM).'
        },
        {
            id: 'comb_04',
            letra: 'B3',
            titulo: 'Devices / Configurar dispositivos — e-SIM (chip virtual)',
            servico: 'Devices',
            descricao: 'Configurar dispositivos',
            notas: '3. Configuracao de e-SIM (chip virtual).'
        },
        {
            id: 'comb_05',
            letra: 'B4',
            titulo: 'Devices / Configurar dispositivos — Atualizacao de SO (Android/iOS)',
            servico: 'Devices',
            descricao: 'Configurar dispositivos',
            notas: '4. Atualizacao de sistemas operacionais de aparelhos (Android/iOS).'
        },
        {
            id: 'comb_06',
            letra: 'B5',
            titulo: 'Devices / Configurar dispositivos — Ativacao/troca de chip fisico/virtual',
            servico: 'Devices',
            descricao: 'Configurar dispositivos',
            notas: '5. Ativacao/troca de chip fisico e/ou virtual.'
        },
        {
            id: 'comb_07',
            letra: 'B6',
            titulo: 'Devices / Configurar dispositivos — Reset (fisico ou MDM)',
            servico: 'Devices',
            descricao: 'Configurar dispositivos',
            notas: '6. Reset do aparelho fisico ou via plataforma MDM (para devolucao de uso, descarte ou novo usuario).'
        },
        {
            id: 'comb_08',
            letra: 'B7',
            titulo: 'Devices / Configurar dispositivos — Teste envio/descarte/malotes',
            servico: 'Devices',
            descricao: 'Configurar dispositivos',
            notas: '7. Teste de aparelho para envio e/ou descarte ou conferencia de aparelhos recebidos (malotes e outros).'
        },
        {
            id: 'comb_09',
            letra: 'B8',
            titulo: 'Devices / Configurar dispositivos — Configuracao de e-mails',
            servico: 'Devices',
            descricao: 'Configurar dispositivos',
            notas: '8. Configuracao de e-mails.'
        },
        {
            id: 'comb_10',
            letra: 'B9',
            titulo: 'Devices / Configurar dispositivos — Envio para assistencia/autorizada',
            servico: 'Devices',
            descricao: 'Configurar dispositivos',
            notas: '9. Preparacao e envio de aparelhos danificados para a assistencia tecnica ou autorizada.'
        },
        {
            id: 'comb_11',
            letra: 'C1',
            titulo: 'Devices / Instalar dispositivos — Insercao de chips (Android/iOS)',
            servico: 'Devices',
            descricao: 'Instalar dispositivos',
            notas: '1. Insercao de chips fisicos e virtuais em aparelhos (Android/iOS).'
        },
        {
            id: 'comb_12',
            letra: 'C2',
            titulo: 'Devices / Instalar dispositivos — Pelicula e capinhas (Android/iOS)',
            servico: 'Devices',
            descricao: 'Instalar dispositivos',
            notas: '2. Aplicacao de pelicula e capinhas em aparelhos (Android/iOS).'
        },
        {
            id: 'comb_13',
            letra: 'D1',
            titulo: 'Devices / Transferencia de agenda — Backup aparelho antigo p/ novo',
            servico: 'Devices',
            descricao: 'Realizar transferencia de agenda',
            notas: '1. Auxilio em backup para transferir informacoes do aparelho antigo p/ o novo aparelho.'
        },
        {
            id: 'comb_14',
            letra: 'E1',
            titulo: 'Faturamento / Duvidas — Emissao de faturas via Meu Vivo',
            servico: 'Faturamento',
            descricao: 'Suportar o cliente/usuarios sobre duvidas de faturamento',
            notas: '1. Emissao de faturas via plataforma Meu Vivo.'
        },
        {
            id: 'comb_15',
            letra: 'E2',
            titulo: 'Faturamento / Duvidas — Solicitacao de faturas via consultoria',
            servico: 'Faturamento',
            descricao: 'Suportar o cliente/usuarios sobre duvidas de faturamento',
            notas: '2. Solicitacao de faturas via consultoria de relacionamento.'
        },
        {
            id: 'comb_16',
            letra: 'E3',
            titulo: 'Faturamento / Duvidas — Exportar fatura PDF ou FEBRABAN',
            servico: 'Faturamento',
            descricao: 'Suportar o cliente/usuarios sobre duvidas de faturamento',
            notas: '3. Exportar fatura em PDF ou FEBRABAM para visualizar em Excel ou outros aplicativos.'
        },
        {
            id: 'comb_17',
            letra: 'F1',
            titulo: 'Inventario / Controlar parque — Organizacao no estoque do cliente',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: '1. Auxilio em organizacao de linhas, aparelhos e chips no estoque do cliente.'
        },
        {
            id: 'comb_18',
            letra: 'F2',
            titulo: 'Inventario / Controlar parque — Conferencia com nota fiscal',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: '2. Conferencia de aparelhos, linhas e chips comprados com a nota fiscal entregue pela Vivo ou terceiros.'
        },
        {
            id: 'comb_19',
            letra: 'F3',
            titulo: 'Inventario / Controlar parque — Validacao estoque vs controle',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: '3. Validacao de linhas, aparelhos e chips que constam no estoque com o controle do cliente.'
        },
        {
            id: 'comb_20',
            letra: 'F4',
            titulo: 'Inventario / Controlar parque — Troca de utilizacao entre colaboradores',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: '4. Atualizacao ou consulta para troca de utilizacao de aparelhos entre colaboradores.'
        },
        {
            id: 'comb_21',
            letra: 'F5',
            titulo: 'Inventario / Controlar parque — Troca/retirada/entrega/envio',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: '5. Troca, retirada, entrega ou envio de aparelhos e chips p/ colaboradores e/ou estoque.'
        },
        {
            id: 'comb_22',
            letra: 'F6',
            titulo: 'Inventario / Controlar parque — Solicitacao ou verificacao em estoque',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: '6. Solicitacao de aparelhos e linhas (novos e backup) ou verificacao no estoque.'
        },
        {
            id: 'comb_23',
            letra: 'F7',
            titulo: 'Inventario / Controlar parque — Contato com colaboradores',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: '7. Contato com colaboradores (telefone, e-mail, Teams, WhatsApp, etc).'
        },
        {
            id: 'comb_24',
            letra: 'F8',
            titulo: 'Inventario / Controlar parque — Planilhas e plataformas de chamados',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: '8. Atualizacao ou consulta de informacoes em planilhas de controle e plataformas de controle de chamados do cliente: (linhas, aparelhos e chips) disponibilizados ou retidos dos colaboradores.'
        },
        {
            id: 'comb_25',
            letra: 'F9',
            titulo: 'Inventario / Controlar parque — Listagem danificados p/ autorizada',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: '9. Envio de listagem para aparelhos danificados para a autorizada.'
        },
        {
            id: 'comb_26',
            letra: 'F10',
            titulo: 'Inventario / Controlar parque — Termo de responsabilidade/devolucao',
            servico: 'Inventario',
            descricao: 'Controlar o parque do cliente (equipamentos novos, backups, assistencia tecnica, emprestimo, etc)',
            notas: '10. Preenchimento e envio de termo de responsabilidade ou termo de devolucao de aparelhos e chips.'
        },
        {
            id: 'comb_27',
            letra: 'G1',
            titulo: 'Inventario / Elaborar inventario — Planilha de ativos',
            servico: 'Inventario',
            descricao: 'Elaborar o inventario do parque, usuarios e devices',
            notas: '1. Criacao de planilhas para controle de ativos (aparelhos, linhas e chips).'
        },
        {
            id: 'comb_28',
            letra: 'G2',
            titulo: 'Inventario / Elaborar inventario — Planilha estoque ou descarte',
            servico: 'Inventario',
            descricao: 'Elaborar o inventario do parque, usuarios e devices',
            notas: '2. Criacao de planilha so para estoque ou descarte.'
        },
        {
            id: 'comb_29',
            letra: 'G3',
            titulo: 'Inventario / Elaborar inventario — Planilha chamados e SLA',
            servico: 'Inventario',
            descricao: 'Elaborar o inventario do parque, usuarios e devices',
            notas: '3. Criacao de planilha para chamados e SLA de atendimentos.'
        },
        {
            id: 'comb_30',
            letra: 'H1',
            titulo: 'Portabilidade — Organizacao de linhas p/ Vivo (bipagem/identificacao)',
            servico: 'Portabilidade',
            descricao: 'Suportar o cliente/usuario nas portabilidades',
            notas: '1. Auxilio em organizacao de linhas a serem portadas da operadora xxx p/ a Vivo, (bipagem e identificacao).'
        },
        {
            id: 'comb_31',
            letra: 'H2',
            titulo: 'Portabilidade — Conferencia com romaneio da Vivo',
            servico: 'Portabilidade',
            descricao: 'Suportar o cliente/usuario nas portabilidades',
            notas: '2. Conferencia de linhas com o romaneio da operadora Vivo.'
        },
        {
            id: 'comb_32',
            letra: 'H3',
            titulo: 'Portabilidade — Suporte em agendamento (consultoria/pos-venda)',
            servico: 'Portabilidade',
            descricao: 'Suportar o cliente/usuario nas portabilidades',
            notas: '3. Suporte em agendamento junto a (consultoria de relacionamento/pos-venda) das linhas a serem portadas para a operadora Vivo.'
        },
        {
            id: 'comb_33',
            letra: 'H4',
            titulo: 'Portabilidade — Suporte na ativacao das linhas portadas',
            servico: 'Portabilidade',
            descricao: 'Suportar o cliente/usuario nas portabilidades',
            notas: '4. Suporte no procedimento de ativacao das linhas portadas para os colaboradores.'
        },
        {
            id: 'comb_34',
            letra: 'H5',
            titulo: 'Portabilidade — Validacao e atualizacao das linhas portadas',
            servico: 'Portabilidade',
            descricao: 'Suportar o cliente/usuario nas portabilidades',
            notas: '5. Validacao e atualizacao das linhas que foram portadas.'
        },
        {
            id: 'comb_35',
            letra: 'I1',
            titulo: 'Roaming — Ativacao/bloqueio roaming internacional (Meu Vivo Empresas)',
            servico: 'Roaming',
            descricao: 'Suportar o cliente/usuario em Roaming',
            notas: '1. Ativacao/bloqueio de roaming internacional via consultoria de plataforma Meu Vivo Empresas.'
        },
        {
            id: 'comb_36',
            letra: 'I2',
            titulo: 'Roaming — Roaming internacional e pacotes via consultoria',
            servico: 'Roaming',
            descricao: 'Suportar o cliente/usuario em Roaming',
            notas: '2. Solicitacao de ativacao/bloqueio de roaming internacional via consultoria de relacionamento e contratacao e cancelamento de pacotes (diario/mensal).'
        },
        {
            id: 'comb_37',
            letra: 'I3',
            titulo: 'Roaming — Configuracao de rede movel/roaming fora do pais',
            servico: 'Roaming',
            descricao: 'Suportar o cliente/usuario em Roaming',
            notas: '3. Configuracao de rede movel/roaming fora do pais.'
        },
        {
            id: 'comb_38',
            letra: 'I4',
            titulo: 'Roaming — Envio do guia de bolso',
            servico: 'Roaming',
            descricao: 'Suportar o cliente/usuario em Roaming',
            notas: '4. Envio do guia de bolso (para apoio e correcao de falhas).'
        },
        {
            id: 'comb_39',
            letra: 'I5',
            titulo: 'Roaming — Roaming (Servico e descricao iguais)',
            servico: 'Roaming',
            descricao: 'Roaming',
            notas: 'Atendimento referente a Roaming com servico e descricao Roaming.'
        },
        {
            id: 'comb_40',
            letra: 'J1',
            titulo: 'Suporte / Inoperancia — Atualizacao de linhas (voz/dados) p/ consultoria',
            servico: 'Suporte',
            descricao: 'Abrir e acompanhar chamados junto a Consultoria referente a inoperancia de dados, voz, sms e total',
            notas: '1. Atualizacao de linhas com problemas de (voz/dados) junto a consultoria de relacionamento.'
        },
        {
            id: 'comb_41',
            letra: 'J2',
            titulo: 'Suporte / Inoperancia — Atualizacao (reconcilie) Meu Vivo Empresas',
            servico: 'Suporte',
            descricao: 'Abrir e acompanhar chamados junto a Consultoria referente a inoperancia de dados, voz, sms e total',
            notas: '2. Atualizacao (reconcilie) de linhas com problemas de (voz/dados) via plataforma Meu Vivo Empresas.'
        },
        {
            id: 'comb_42',
            letra: 'J3',
            titulo: 'Suporte / Inoperancia — Chamado tecnico problemas criticos (voz/dados)',
            servico: 'Suporte',
            descricao: 'Abrir e acompanhar chamados junto a Consultoria referente a inoperancia de dados, voz, sms e total',
            notas: '3. Abertura de chamado tecnico de linhas com problemas criticos de (voz/dados).'
        },
        {
            id: 'comb_43',
            letra: 'J4',
            titulo: 'Suporte / Inoperancia — Ativacao/bloqueio/desbloqueio linhas',
            servico: 'Suporte',
            descricao: 'Abrir e acompanhar chamados junto a Consultoria referente a inoperancia de dados, voz, sms e total',
            notas: '4. Ativacao e bloqueio e desbloqueio de linhas: (suspensas e bloqueio temporario).'
        },
        {
            id: 'comb_44',
            letra: 'J5',
            titulo: 'Suporte / Inoperancia — Sinistro (perda/furto/roubo) e B.O.',
            servico: 'Suporte',
            descricao: 'Abrir e acompanhar chamados junto a Consultoria referente a inoperancia de dados, voz, sms e total',
            notas: '5. Solicitacao de bloqueio e desbloqueio de linhas com sinistro (perda/furto/roubo) - envio de documentos (boletim de ocorrencia).'
        },
        {
            id: 'comb_45',
            letra: 'J6',
            titulo: 'Suporte / Inoperancia — Verificacao de planos e servicos ativos',
            servico: 'Suporte',
            descricao: 'Abrir e acompanhar chamados junto a Consultoria referente a inoperancia de dados, voz, sms e total',
            notas: '6. Verificacao de planos e servicos ativos na linha.'
        },
        {
            id: 'comb_46',
            letra: 'J7',
            titulo: 'Suporte / Inoperancia — Validacao de multa contratual',
            servico: 'Suporte',
            descricao: 'Abrir e acompanhar chamados junto a Consultoria referente a inoperancia de dados, voz, sms e total',
            notas: '7. Validacao de multa contratual.'
        },
        {
            id: 'comb_47',
            letra: 'K1',
            titulo: 'Suporte / Transferencia de linha — Solicitacao de MUREG',
            servico: 'Suporte',
            descricao: 'Suportar o cliente/usuario em transferencia de linha',
            notas: '1. Solicitacao de MUREG (mudanca de area de registro) da linha (DDD/numero) que pertence a um DDD e migra para outro DDD.'
        },
        {
            id: 'comb_48',
            letra: 'L1',
            titulo: 'Suporte / Titularidade — Envio documentacao PJ/PF, PJ/PJ, PF/PJ',
            servico: 'Suporte',
            descricao: 'Suportar o cliente/usuario em transferencia de titularidade',
            notas: '1. Solicitacao e/ou envio via e-mail de documentacao de transferencia de titularidade entre (PJ p/ PF), (PJ p/ PJ) e (PF p/ PJ), para a consultoria de relacionamento.'
        },
        {
            id: 'comb_49',
            letra: 'L2',
            titulo: 'Suporte / Titularidade — Termo de transferencia com colaborador',
            servico: 'Suporte',
            descricao: 'Suportar o cliente/usuario em transferencia de titularidade',
            notas: '2. Auxilio, conferencia e preenchimento de termo de transferencia de documentacao com o colaborador.'
        },
        {
            id: 'comb_50',
            letra: 'L3',
            titulo: 'Suporte / Titularidade — Orientacao pre e pos transferencia',
            servico: 'Suporte',
            descricao: 'Suportar o cliente/usuario em transferencia de titularidade',
            notas: '3. Orientacao do procedimento (pre e pos) de transferencia de titularidade para o (colaborador/empresa).'
        },
        {
            id: 'comb_51',
            letra: 'L4',
            titulo: 'Suporte / Titularidade — Validacao transferencia efetivada',
            servico: 'Suporte',
            descricao: 'Suportar o cliente/usuario em transferencia de titularidade',
            notas: '4. Validacao da transferencia de titularidade efetivada.'
        },
        {
            id: 'comb_52',
            letra: 'L5',
            titulo: 'Suporte / Titularidade — Residual de linha na consultoria',
            servico: 'Suporte',
            descricao: 'Suportar o cliente/usuario em transferencia de titularidade',
            notas: '5. Solicitacao e informacao de residual de linha na consultoria (cancelamento / transferencia de titularidade) para o cliente/colaborador.'
        },
        {
            id: 'comb_53',
            letra: 'M1',
            titulo: 'Treinamentos — Treinamento do MVE ou auxilio com duvidas',
            servico: 'Treinamentos',
            descricao: 'Orientar usuarios sobre as funcionalidades e manuseio dos dispositivos',
            notas: '1. Ministrar treinamento do MVE ou auxiliar com duvidas.'
        },
        {
            id: 'comb_54',
            letra: 'M2',
            titulo: 'Treinamentos — Treinamento Vivo Gestao ou tirar duvidas',
            servico: 'Treinamentos',
            descricao: 'Orientar usuarios sobre as funcionalidades e manuseio dos dispositivos',
            notas: '2. Ministrar treinamento Vivo Gestao ou tirar duvidas.'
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
        if (ifr && ifr.contentDocument && (ifr.contentDocument.getElementById('DT_ATENDIMENTO') || ifr.contentDocument.body)) {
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

    function acharBotaoPorRotulo(rotulo) {
        const alvo = normalizarTexto(rotulo);
        const { doc } = getFormContext();
        const candidatos = Array.from(doc.querySelectorAll('a, button, input[type="button"], input[type="submit"]'));
        return candidatos.find(el => normalizarTexto(el.textContent || el.value || '').includes(alvo)) || null;
    }

    async function clicarRecomecarSeDisponivel() {
        const btnRecomecar = acharBotaoPorRotulo('RECOMECAR');
        if (btnRecomecar) {
            btnRecomecar.click();
            await sleep(TEMPO_POS_RECOMECAR_MS);
        }
    }

    // =========================================================================
    // 2. CAPTURA E VALIDAÇÃO DO BLOCO "CARIMBO" APÓS ENVIAR
    // =========================================================================
    function lerCarimbosSalvos() {
        try {
            const bruto = localStorage.getItem(STORAGE_CARIMBOS_KEY);
            const lista = bruto ? JSON.parse(bruto) : [];
            return Array.isArray(lista) ? lista : [];
        } catch (e) {
            return [];
        }
    }

    function salvarCarimboRegistro(registro) {
        const lista = lerCarimbosSalvos();
        lista.push(registro);
        localStorage.setItem(STORAGE_CARIMBOS_KEY, JSON.stringify(lista));
        return lista.length;
    }

    function limparCarimbosSalvos() {
        localStorage.removeItem(STORAGE_CARIMBOS_KEY);
    }

    function extrairBlocoCarimboDeDocumento(doc) {
        if (!doc || !doc.body) return null;

        const elementos = Array.from(doc.querySelectorAll('div, pre, textarea, p, td, section, article'));
        let melhorTexto = null;

        for (const el of elementos) {
            if (el.closest && el.closest('#dap-painel-lote')) continue;
            const bruto = (el.tagName === 'TEXTAREA' ? el.value : (el.innerText || el.textContent || '')).trim();
            if (!bruto) continue;

            const temMarcador =
                bruto.includes('Tabulador Produtividade Dedicado') ||
                bruto.includes('Data do atendimento [') ||
                (bruto.includes('SERVIÇO SOLICITADO [') && bruto.includes('Quantidade ['));

            if (temMarcador && bruto.length <= 2500) {
                const linhasLimpa = bruto
                    .split(/\r?\n/)
                    .map(l => l.trim())
                    .filter(Boolean)
                    .join('\n');

                if (!melhorTexto || linhasLimpa.length < melhorTexto.length) {
                    melhorTexto = linhasLimpa;
                }
            }
        }

        return melhorTexto;
    }

    function capturarTextoCarimboPosEnvio() {
        const { doc } = getFormContext();
        const noIframe = extrairBlocoCarimboDeDocumento(doc);
        if (noIframe) return noIframe;

        const noPrincipal = extrairBlocoCarimboDeDocumento(document);
        if (noPrincipal) return noPrincipal;

        return '(Carimbo não encontrado na tela após o envio)';
    }

    function validarCarimboContraComb(carimboTexto, comb, qtd) {
        const normCarimbo = normalizarTexto(carimboTexto);
        const faltaServico = !normCarimbo.includes(normalizarTexto(`SERVIÇO SOLICITADO [${comb.servico}]`));
        const faltaDesc = !normCarimbo.includes(normalizarTexto(`DESCRIÇÃO DE SERVIÇO SOLICITADO [${comb.descricao}]`));
        const faltaQtd = !normCarimbo.includes(normalizarTexto(`QUANTIDADE [${qtd}]`));
        const faltaNota = comb.notas ? !normCarimbo.includes(normalizarTexto(comb.notas)) : false;

        if (!faltaServico && !faltaDesc && !faltaQtd && !faltaNota) {
            return 'OK';
        }
        return 'DIVERGENCIA';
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
                    <span style="display:block;margin-top:2px;color:#4ade80;font-size:11px;">Nota: ${c.notas}</span>
                </span>
                <input type="number" min="0" value="0" data-comb-id="${c.id}" style="width:56px;padding:4px;border-radius:4px;border:1px solid #4b5563;background:#1f2937;color:#fde047;font-weight:bold;text-align:center;">
            </div>
        `).join('');

        painel.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <strong style="color:#fbbf24;font-size:13px;">Combinações (${COMBINACOES.length} itens)</strong>
                <button id="dap-zerar" type="button" style="background:#374151;color:#fff;border:none;border-radius:4px;padding:2px 7px;cursor:pointer;font-size:11px;">Zerar tudo</button>
            </div>
            <div>${linhas}</div>
            <label style="display:flex;align-items:center;gap:6px;margin:8px 0;cursor:pointer;opacity:0.6;" title="Envio automático desativado no código">
                <input id="dap-auto-salvar" type="checkbox" disabled> Envio automático desativado (modo teste)
            </label>
            <button id="dap-rodar" type="button" style="width:100%;padding:8px;background:#16a34a;color:#fff;border:none;border-radius:5px;font-weight:bold;cursor:pointer;">Preencher Selecionados (> 0)</button>
            <div style="display:flex;gap:6px;margin-top:6px;">
                <button id="dap-copiar-carimbos" type="button" style="flex:1;padding:5px;background:#2563eb;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:11px;">Copiar Carimbos (<span id="dap-qtd-carimbos">${lerCarimbosSalvos().length}</span>)</button>
                <button id="dap-limpar-carimbos" type="button" style="padding:5px 8px;background:#7f1d1d;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:11px;">Limpar</button>
            </div>
            <div id="dap-log" style="margin-top:7px;font-size:11px;color:#9ca3af;white-space:pre-line;"></div>
        `;
        document.body.appendChild(painel);

        const logEl = painel.querySelector('#dap-log');
        const qtdCarimbosEl = painel.querySelector('#dap-qtd-carimbos');

        function atualizarContadorCarimbos() {
            if (qtdCarimbosEl) {
                qtdCarimbosEl.textContent = String(lerCarimbosSalvos().length);
            }
        }

        painel.querySelector('#dap-copiar-carimbos').addEventListener('click', async () => {
            const lista = lerCarimbosSalvos();
            if (lista.length === 0) {
                logEl.textContent = 'Nenhum carimbo salvo ainda.';
                return;
            }
            const textoFormatado = lista.map((item, idx) =>
                `=== ENVIO #${idx + 1} | ${item.dataHora} | [${item.letra}] | Validacao: ${item.validacao} ===\n${item.carimbo}`
            ).join('\n\n');

            try {
                await navigator.clipboard.writeText(textoFormatado);
                logEl.textContent = `${lista.length} carimbo(s) copiado(s) para a área de transferência.`;
            } catch (e) {
                logEl.textContent = textoFormatado;
            }
        });

        painel.querySelector('#dap-limpar-carimbos').addEventListener('click', () => {
            limparCarimbosSalvos();
            atualizarContadorCarimbos();
            logEl.textContent = 'Carimbos salvos apagados.';
        });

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
                    // Envio automático + captura de carimbo (remova /* e */ para ativar)
                    await sleep(300);
                    const btnSalvar = acharBotaoPorRotulo('SALVAR');
                    if (btnSalvar) btnSalvar.click();
                    await sleep(TEMPO_POS_SALVAR_MS);

                    const textoCarimbo = capturarTextoCarimboPosEnvio();
                    const validacao = validarCarimboContraComb(textoCarimbo, comb, qtd);
                    salvarCarimboRegistro({
                        dataHora: new Date().toLocaleString('pt-BR'),
                        letra: comb.letra,
                        titulo: comb.titulo,
                        qtd,
                        servico: comb.servico,
                        descricao: comb.descricao,
                        notas: comb.notas,
                        validacao,
                        carimbo: textoCarimbo
                    });
                    atualizarContadorCarimbos();

                    await clicarRecomecarSeDisponivel();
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
