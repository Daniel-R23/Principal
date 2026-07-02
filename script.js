// --- BASE DE DADOS (Simulada em Memória) ---
const setores = ["Administração", "Manutenção", "Patrimonial", "Produção", "Serviços Gerais", "Transporte"];

// Estruturação das perguntas com indicação se uma nota alta é Ruim (isNegative: true) ou Boa (isNegative: false)
const questions = [
    { id: 1, cat: "Carga de Trabalho", text: "No trabalho, diferentes pessoas ou setores pedem coisas difíceis de dar conta.", isNegative: true },
    { id: 2, cat: "Carga de Trabalho", text: "Tenho prazos que não consigo cumprir.", isNegative: true },
    { id: 3, cat: "Carga de Trabalho", text: "Tenho coisas demais para fazer.", isNegative: true },
    { id: 4, cat: "Carga de Trabalho", text: "Trabalho por muito tempo sem conseguir parar.", isNegative: true },
    { id: 5, cat: "Carga de Trabalho", text: "Tenho que acelerar meu trabalho para conseguir terminar as tarefas.", isNegative: true },
    
    { id: 6, cat: "Autonomia", text: "Posso decidir quando fazer uma pausa.", isNegative: false },
    { id: 7, cat: "Autonomia", text: "Posso escolher o ritmo do meu trabalho.", isNegative: false },
    { id: 8, cat: "Autonomia", text: "Posso escolher como fazer meu trabalho.", isNegative: false },
    { id: 9, cat: "Autonomia", text: "Tenho autonomia para organizar a ordem das minhas tarefas.", isNegative: false },
    
    { id: 10, cat: "Apoio da Chefia", text: "Recebo retorno do meu chefe sobre o trabalho que faço.", isNegative: false },
    { id: 11, cat: "Apoio da Chefia", text: "Posso contar com meu chefe para resolver problemas.", isNegative: false },
    { id: 12, cat: "Apoio da Chefia", text: "Meu chefe me dá apoio e motivação.", isNegative: false },
    
    { id: 13, cat: "Apoio dos Colegas", text: "Quando o trabalho fica difícil, meus colegas me ajudam.", isNegative: false },
    { id: 14, cat: "Apoio dos Colegas", text: "Posso contar com o respeito dos meus colegas.", isNegative: false },
    { id: 15, cat: "Apoio dos Colegas", text: "Meus colegas estão dispostos a ouvir meus problemas do trabalho.", isNegative: false },
    
    { id: 16, cat: "Ambiente e Clareza", text: "No trabalho já sofri com palavras grosseiras ou atitudes de assédio.", isNegative: true },
    { id: 17, cat: "Ambiente e Clareza", text: "Já houve atrito ou desentendimento entre colegas.", isNegative: true },
    { id: 18, cat: "Ambiente e Clareza", text: "Os relacionamentos no trabalho são tensos.", isNegative: true },
    { id: 19, cat: "Ambiente e Clareza", text: "Sei claramente o que esperam de mim no trabalho.", isNegative: false },
    { id: 20, cat: "Ambiente e Clareza", text: "As orientações que recebo para executar minhas atividades são claras.", isNegative: false },
    { id: 21, cat: "Ambiente e Clareza", text: "Quando há mudanças, recebo explicação de como elas vão funcionar.", isNegative: false }
];

// Opções de resposta adaptadas para acessibilidade
const scaleOptions = [
    { label: "Nunca", value: 0, color: "bg-green-100 text-green-700", icon: "fa-ban" },
    { label: "Raramente", value: 2, color: "bg-blue-100 text-blue-700", icon: "fa-calendar-minus" },
    { label: "Às vezes", value: 5, color: "bg-yellow-100 text-yellow-700", icon: "fa-adjust" },
    { label: "Frequentemente", value: 8, color: "bg-orange-100 text-orange-700", icon: "fa-calendar-plus" },
    { label: "Sempre", value: 10, color: "bg-red-100 text-red-700", icon: "fa-check-double" }
];

// Estado do Aplicativo
let currentView = 'login';
let currentQuestionIndex = 0;
let userData = { setor: '', respostas: {}, sugestao: '' };
let mockSubmissions = []; 
let radarChartInstance = null; 

const appContainer = document.getElementById('app-container');
const btnSair = document.getElementById('btnSair');

function navigate(view) {
    currentView = view;
    btnSair.style.display = (view === 'login') ? 'none' : 'block';
    
    if(view === 'login') renderLogin();
    else if(view === 'admin') renderAdmin();
    else if(view === 'survey-intro') renderSurveyIntro();
    else if(view === 'survey-question') renderQuestion();
    else if(view === 'survey-open') renderOpenQuestion();
    else if(view === 'survey-end') renderSurveyEnd();
}

btnSair.addEventListener('click', () => {
    userData = { setor: '', respostas: {}, sugestao: '' };
    navigate('login');
});

// --- TELAS ---

function renderLogin() {
    appContainer.innerHTML = `
        <div class="flex-grow flex items-center justify-center fade-in">
            <div class="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center border-t-4 border-blue-600">
                <i class="fas fa-clipboard-list text-5xl text-blue-600 mb-4"></i>
                <h1 class="text-2xl font-bold mb-2">Bem-vindo(a)</h1>
                <p class="text-gray-500 mb-8">Selecione como deseja acessar o sistema.</p>
                
                <div class="space-y-4">
                    <button onclick="navigate('survey-intro')" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl shadow-lg transition flex items-center justify-center gap-3 text-lg">
                        <i class="fas fa-user-hard-hat"></i> Sou Colaborador
                    </button>
                    <button onclick="navigate('admin')" class="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-4 px-4 rounded-xl shadow transition flex items-center justify-center gap-3">
                        <i class="fas fa-chart-pie"></i> Sou Gestor (Relatórios)
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderSurveyIntro() {
    let setorOptions = setores.map(s => `
        <button onclick="startSurvey('${s}')" class="bg-white border-2 border-slate-200 p-4 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition text-lg font-semibold shadow-sm text-left flex justify-between items-center">
            ${s} <i class="fas fa-chevron-right text-slate-400"></i>
        </button>
    `).join('');

    appContainer.innerHTML = `
        <div class="fade-in max-w-2xl mx-auto w-full">
            <div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded mb-8">
                <h2 class="font-bold text-blue-800 text-xl mb-2">Orientações</h2>
                <p class="text-blue-900">Esta pesquisa ajuda a melhorar nosso ambiente de trabalho. É <strong>confidencial</strong> e não precisa colocar seu nome.</p>
            </div>
            <h3 class="text-2xl font-bold mb-6 text-slate-800">Para começar, qual o seu setor?</h3>
            <div class="flex flex-col gap-3">
                ${setorOptions}
            </div>
        </div>
    `;
}

window.startSurvey = function(setor) {
    userData.setor = setor;
    currentQuestionIndex = 0;
    navigate('survey-question');
}

// Adicionamos o "(isSelection = false)" para saber se a tela está recarregando só por causa do clique
function renderQuestion(isSelection = false) {
    const q = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex) / questions.length) * 100;

    let optionsHtml = scaleOptions.map(opt => {
        let colorClass = opt.color;
        if (!q.isNegative) {
            if (opt.value === 0) colorClass = "bg-red-100 text-red-700";
            else if (opt.value === 2) colorClass = "bg-orange-100 text-orange-700";
            else if (opt.value === 5) colorClass = "bg-yellow-100 text-yellow-700";
            else if (opt.value === 8) colorClass = "bg-blue-100 text-blue-700";
            else if (opt.value === 10) colorClass = "bg-green-100 text-green-700";
        }

        const isSelected = userData.respostas[q.id] === opt.value;
        const borderClass = isSelected ? 'border-4 border-slate-600 scale-105 shadow-md' : 'border-2 border-transparent';

        return `
        <button onclick="answerQuestion(${q.id}, ${opt.value})" class="scale-btn flex-1 flex flex-col items-center justify-center p-4 rounded-2xl ${colorClass} ${borderClass} gap-2 hover:brightness-95 h-32">
            <i class="fas ${opt.icon} text-3xl"></i>
            <span class="font-bold text-center leading-tight">${opt.label}</span>
        </button>
        `;
    }).join('');

    // Se for só uma seleção, removemos o "fade-in" para não piscar
    const animationClass = isSelection ? '' : 'fade-in';

    appContainer.innerHTML = `
        <div class="${animationClass} max-w-3xl mx-auto w-full flex flex-col h-full">
            
            <div class="mb-4">
                <div class="flex justify-between text-sm text-slate-500 font-bold mb-1">
                    <span>Pergunta ${currentQuestionIndex + 1} de ${questions.length}</span>
                    <span>Setor: ${userData.setor}</span>
                </div>
                <div class="w-full bg-slate-200 rounded-full h-2.5">
                    <div class="bg-blue-600 h-2.5 rounded-full transition-all duration-500" style="width: ${progress}%"></div>
                </div>
            </div>

            <div class="bg-white p-6 rounded-2xl shadow-md mb-8 flex-grow flex flex-col justify-center text-center">
                <span class="text-sm font-bold text-blue-500 uppercase tracking-wider mb-3">${q.cat}</span>
                <h2 class="text-2xl md:text-3xl font-bold text-slate-800 leading-snug">${q.text}</h2>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
                ${optionsHtml}
            </div>

            <div class="flex justify-between mt-auto pt-4">
                <button onclick="prevQuestion()" class="${currentQuestionIndex === 0 ? 'invisible' : ''} bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 px-6 rounded-lg">
                    <i class="fas fa-arrow-left"></i> Voltar
                </button>
                <button onclick="nextQuestion()" class="${userData.respostas[q.id] !== undefined ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-slate-300 text-slate-500 cursor-not-allowed'} font-bold py-3 px-8 rounded-lg shadow-lg text-lg flex items-center gap-2" ${userData.respostas[q.id] === undefined ? 'disabled' : ''}>
                    Avançar <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        </div>
    `;
}

window.answerQuestion = function(qId, value) {
    userData.respostas[qId] = value;
    
    // Passamos 'true' para avisar que é apenas uma seleção de botão
    renderQuestion(true); 
    
    setTimeout(() => {
        if(userData.respostas[qId] !== undefined) nextQuestion();
    }, 500); // Aproveitei para reduzir o tempo para 500ms, deixando a transição mais ágil
}

window.prevQuestion = function() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
}

window.nextQuestion = function() {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    } else {
        navigate('survey-open');
    }
}

function renderOpenQuestion() {
    appContainer.innerHTML = `
        <div class="fade-in max-w-2xl mx-auto w-full">
            <div class="bg-white p-6 rounded-2xl shadow-md mb-8 text-center">
                <i class="fas fa-comment-dots text-5xl text-blue-500 mb-4"></i>
                <h2 class="text-2xl font-bold text-slate-800 mb-4">Que sugestões você daria para melhorar seu ambiente de trabalho?</h2>
                <p class="text-slate-500 mb-4">Opcional. Escreva o que vier à mente.</p>
                <textarea id="sugestaoInput" rows="5" class="w-full p-4 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-0 outline-none text-lg resize-none" placeholder="Digite aqui sua sugestão..."></textarea>
            </div>
            
            <button onclick="finishSurvey()" class="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg text-xl flex items-center justify-center gap-2">
                <i class="fas fa-paper-plane"></i> Enviar Respostas
            </button>
        </div>
    `;
}

window.finishSurvey = function() {
    userData.sugestao = document.getElementById('sugestaoInput').value;
    mockSubmissions.push(JSON.parse(JSON.stringify(userData)));
    navigate('survey-end');
}

function renderSurveyEnd() {
    appContainer.innerHTML = `
        <div class="fade-in max-w-lg mx-auto w-full flex flex-col items-center justify-center text-center mt-10">
            <i class="fas fa-check-circle text-6xl text-green-500 mb-6"></i>
            <h2 class="text-3xl font-bold text-slate-800 mb-4">Pesquisa Concluída!</h2>
            <p class="text-slate-600 mb-8 text-lg">Suas respostas foram registradas com sucesso. Agradecemos sua participação.</p>
            
            <button onclick="navigate('relatorio')" class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg text-lg flex items-center gap-2 mb-4 transition">
                <i class="fas fa-chart-pie"></i> Gerar Relatório AEP/PGR
            </button>
            
            <button onclick="navigate('login')" class="text-blue-600 font-semibold hover:underline">Voltar ao Início</button>
        </div>
    `;
}

// ==========================================
// MÓDULO DE GERAÇÃO DE RELATÓRIO E PDF
// ==========================================

function renderAdmin() {
    const categorias = ['Carga de Trabalho', 'Autonomia', 'Apoio da Chefia', 'Apoio dos Colegas', 'Ambiente Social'];
    const scores = [4.2, 7.5, 6.8, 8.1, 5.5]; 

    appContainer.innerHTML = `
        <div class="w-full mb-6 flex flex-col sm:flex-row justify-between items-center print:hidden fade-in gap-4">
            <h2 class="text-2xl font-bold text-slate-800">Visualização do Relatório</h2>
            <div class="flex gap-4">
                <button onclick="navigate('admin')" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded font-bold transition">Voltar ao Painel</button>
                <button id="btnExportar" onclick="exportarPDF()" class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-bold transition flex items-center gap-2 shadow-md">
                    <i class="fas fa-file-pdf"></i> Exportar para PDF
                </button>
            </div>
        </div>

        <div id="relatorio-content" class="w-full bg-white shadow-xl rounded-lg pb-10 overflow-visible text-left fade-in">
            
            <div class="cover-header">
                <h1 class="text-3xl font-bold mb-2">Relatório de Avaliação Psicossocial</h1>
                <p class="text-blue-200 text-lg">Análise Ergonômica Preliminar (AEP) - NR 17 e PGR</p>
            </div>
            
            <div class="px-6 md:px-10 py-6">
                <div class="avoid-break">
                    <h2 class="section-title mt-0">1. Informações da Avaliação</h2>
                    <table class="info-table">
                        <tr><th>Empresa Avaliada</th><td>ABVN TRANSPORTES LTDA</td></tr>
                        <tr><th>Setor Analisado</th><td>Todos os Setores</td></tr>
                        <tr><th>Data de Emissão</th><td>${new Date().toLocaleDateString('pt-BR')}</td></tr>
                        <tr><th>Metodologia</th><td>Questionário ABVN Revisado / Escala (0-10)</td></tr>
                    </table>
                </div>

                <div class="page-break"></div>

                <h2 class="section-title">2. Diagnóstico Global (Gráficos)</h2>
<p class="mb-6 text-slate-600">Os gráficos abaixo ilustram a saúde psicossocial da empresa nas principais dimensões avaliadas (escala de 0 a 10).</p>

<div class="flex flex-col gap-10 mb-8">
    
    <div class="avoid-break bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col items-center">
        <h3 class="text-md font-bold mb-2 text-slate-700 text-center w-full">Gráfico 1: Índice de Saúde Psicossocial (Radar)</h3>
        <div class="h-80 w-full max-w-md">
            <canvas id="radarChartReport"></canvas>
        </div>
    </div>
    
    <div class="avoid-break bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col items-center">
        <h3 class="text-md font-bold mb-2 text-slate-700 text-center w-full">Gráfico 2: Média por Dimensão Avaliada</h3>
        <div class="h-64 w-full max-w-2xl">
            <canvas id="barChartReport"></canvas>
        </div>
    </div>
</div>

                <h2 class="section-title">3. Matriz de Riscos Psicossociais (PGR)</h2>
                <table class="risk-table mb-8">
                    <thead>
                        <tr>
                            <th>Dimensão / Fator de Risco</th>
                            <th>Exposição</th>
                            <th>Severidade</th>
                            <th>Nível do Risco</th>
                        </tr>
                    </thead>
                    <tbody id="risk-table-body">
                        </tbody>
                </table>

                <div class="page-break"></div>

                <h2 class="section-title">4. Propostas de Intervenção Automatizadas</h2>
                <p class="mb-4 text-slate-600">Com base nas notas extraídas dos colaboradores, o sistema gerou os seguintes planos de ação:</p>
                <div id="interventions-container">
                    </div>
            </div>
        </div>
    `;

    const riskTbody = document.getElementById('risk-table-body');
    const interventionsContainer = document.getElementById('interventions-container');
    
    categorias.forEach((cat, index) => {
        let score = scores[index];
        // Adicionando a classe "avoid-break" na tag tr e nas divs
        if(score < 6) {
            riskTbody.innerHTML += `<tr class="avoid-break"><td><strong>${cat}</strong></td><td>Provável</td><td>Moderada</td><td><span class="badge-alto">Substancial</span></td></tr>`;
            interventionsContainer.innerHTML += `
                <div class="intervention-box avoid-break">
                    <h4 class="font-bold text-blue-700 mb-2">Atenção Prioritária: ${cat} (Nota: ${score})</h4>
                    <ul class="list-disc pl-5 text-sm space-y-1">${getTextoIntervencao(cat, 'ruim')}</ul>
                </div>`;
        } else if(score >= 6 && score < 8) {
            riskTbody.innerHTML += `<tr class="avoid-break"><td><strong>${cat}</strong></td><td>Possível</td><td>Menor</td><td><span class="badge-medio">Moderado</span></td></tr>`;
            interventionsContainer.innerHTML += `
                <div class="intervention-box warning avoid-break">
                    <h4 class="font-bold text-yellow-700 mb-2">Ponto de Atenção: ${cat} (Nota: ${score})</h4>
                    <ul class="list-disc pl-5 text-sm space-y-1">${getTextoIntervencao(cat, 'medio')}</ul>
                </div>`;
        } else {
            riskTbody.innerHTML += `<tr class="avoid-break"><td><strong>${cat}</strong></td><td>Rara</td><td>Menor</td><td><span class="badge-baixo">Tolerável</span></td></tr>`;
            interventionsContainer.innerHTML += `
                <div class="intervention-box success avoid-break">
                    <h4 class="font-bold text-green-700 mb-2">Fator de Proteção: ${cat} (Nota: ${score})</h4>
                    <p class="text-sm">Área com excelentes indicadores de saúde psicossocial. Recomenda-se manter as práticas gerenciais atuais.</p>
                </div>`;
        }
    });

    renderReportCharts(categorias, scores);
}

// Lógica de intervenção
function getTextoIntervencao(categoria, nivel) {
    const recomendacoes = {
        'Carga de Trabalho': {
            ruim: '<li>Revisar metas diárias junto aos gestores de área, incluindo margem para imprevistos.</li><li>Instituir pausas oficiais de 10 min a cada 90 min de trabalho.</li>',
            medio: '<li>Monitorar picos de demanda sazonal e evitar horas extras excessivas no setor.</li>'
        },
        'Autonomia': {
            ruim: '<li>Aumentar a participação dos colaboradores nas decisões sobre como executar suas tarefas.</li>',
            medio: '<li>Incentivar a escuta de sugestões de melhoria contínua trazidas pela operação.</li>'
        },
        'Apoio da Chefia': {
            ruim: '<li>Realizar treinamento obrigatório de Comunicação Não Violenta (CNV) para as lideranças.</li><li>Implementar reuniões de feedback 1:1 periódicas.</li>',
            medio: '<li>Criar rituais de reconhecimento público por boas entregas e dedicação.</li>'
        },
        'Apoio dos Colegas': {
            ruim: '<li>Implementar dinâmicas de team building e metas coletivas de integração.</li>',
            medio: '<li>Desenvolver um programa de "padrinhos/madrinhas" para apoiar novos funcionários.</li>'
        },
        'Ambiente Social': {
            ruim: '<li>Elaboração de um código de conduta interno.</li><li>Reforçar uso de canais oficiais (e anônimos) para reporte de assédio moral.</li>',
            medio: '<li>Definição explícita de SLA interno para melhorar os atritos na comunicação entre setores.</li>'
        }
    };
    return recomendacoes[categoria]?.[nivel] || '<li>Realizar diagnóstico detalhado com a equipe para mapear raízes do problema.</li>';
}

function renderReportCharts(labels, data) {
    new Chart(document.getElementById('radarChartReport'), {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Pontuação (0-10)',
                data: data,
                backgroundColor: 'rgba(37, 99, 235, 0.2)',
                borderColor: 'rgba(37, 99, 235, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(37, 99, 235, 1)'
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { r: { min: 0, max: 10 } }, plugins: { legend: { display: false } } }
    });

    new Chart(document.getElementById('barChartReport'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Média',
                data: data,
                backgroundColor: data.map(v => v < 6 ? '#ef4444' : (v > 7 ? '#10b981' : '#f59e0b')),
                borderRadius: 4
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 10 } }, plugins: { legend: { display: false } } }
    });
}

window.exportarPDF = function() {
    const element = document.getElementById('relatorio-content');
    const btn = document.getElementById('btnExportar');
    
    // Feedback visual
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processando...';
    btn.disabled = true;

    // Aplica a classe de correção antes de exportar
    element.classList.add('pdf-export-mode');
    
    const configuracoes = {
        margin:       [5, 5, 10, 5],
        filename:     'Relatorio_Riscos_Psicossociais.pdf',
        image:        { type: 'jpeg', quality: 1 }, // Qualidade máxima
        html2canvas:  { 
            scale: 2, 
            useCORS: true, 
            backgroundColor: '#ffffff', // Garante o fundo branco sólido
            letterRendering: true
        },
        pagebreak:    { mode: ['css', 'legacy'] },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(configuracoes).from(element).save().then(() => {
        // Remove a classe após gerar
        element.classList.remove('pdf-export-mode');
        btn.innerHTML = originalText;
        btn.disabled = false;
    });
}

// Iniciar app
navigate('login');