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
        <div class="flex-grow flex items-center justify-center fade-in">
            <div class="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-md text-center">
                <div class="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-5xl">
                    <i class="fas fa-check"></i>
                </div>
                <h1 class="text-3xl font-bold mb-4 text-slate-800">Muito Obrigado!</h1>
                <p class="text-slate-600 text-lg mb-8">Suas respostas foram registradas com sucesso e ajudarão a construir um ambiente melhor.</p>
                <button onclick="navigate('login')" class="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-6 rounded-lg w-full">
                    Voltar ao Início
                </button>
            </div>
        </div>
    `;
}

function renderAdmin() {
    if (mockSubmissions.length === 0) {
        generateMockData();
    }

    appContainer.innerHTML = `
        <div class="fade-in w-full max-w-6xl mx-auto">
            <div class="flex justify-between items-end mb-6 border-b pb-4">
                <div>
                    <h1 class="text-3xl font-bold text-slate-800">Painel do Gestor</h1>
                    <p class="text-slate-500">Resultados da empresa ABVN TRANSPORTES LTDA</p>
                </div>
                <div class="text-right">
                    <span class="block text-3xl font-bold text-blue-600">${mockSubmissions.length}</span>
                    <span class="text-sm text-slate-500 font-bold uppercase">Respostas Coletadas</span>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div class="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 class="text-lg font-bold mb-4 text-slate-700">Índice Geral de Risco por Categoria</h3>
                    <div class="relative h-[300px] w-full">
                        <canvas id="radarChart"></canvas>
                    </div>
                </div>
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                    <h3 class="text-lg font-bold mb-4 text-slate-700">Diagnóstico IA (Simulado)</h3>
                    <div id="aiText" class="text-sm text-slate-600 space-y-3 flex-grow overflow-y-auto pr-2">
                        <!-- Texto gerado via JS -->
                    </div>
                </div>
            </div>
            
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 class="text-lg font-bold mb-4 text-slate-700">Sugestões Recentes dos Colaboradores</h3>
                <ul id="sugestoesList" class="divide-y divide-slate-100">
                    <!-- Injetado via JS -->
                </ul>
            </div>
        </div>
    `;

    renderChartsAndText();
}

function renderChartsAndText() {
    let catScores = {};
    let catCounts = {};

    questions.forEach(q => {
        if(!catScores[q.cat]) { catScores[q.cat] = 0; catCounts[q.cat] = 0; }
    });

    mockSubmissions.forEach(sub => {
        questions.forEach(q => {
            let ans = sub.respostas[q.id];
            if (ans !== undefined) {
                let score = q.isNegative ? (10 - ans) : ans; 
                catScores[q.cat] += score;
                catCounts[q.cat]++;
            }
        });
    });

    let labels = [];
    let data = [];
    let diagnoses = [];

    Object.keys(catScores).forEach(cat => {
        labels.push(cat);
        let avg = (catScores[cat] / (catCounts[cat] || 1)).toFixed(1);
        data.push(avg);

        if(avg >= 7.5) {
            diagnoses.push(`<strong>${cat}:</strong> <span class="text-green-600">Excelente.</span> O ambiente apresenta fatores de proteção altos nesta área.`);
        } else if (avg >= 5) {
            diagnoses.push(`<strong>${cat}:</strong> <span class="text-yellow-600">Atenção.</span> Existem pontos de atrito que precisam ser monitorados para não evoluírem para riscos reais.`);
        } else {
            diagnoses.push(`<strong>${cat}:</strong> <span class="text-red-600">Risco Crítico.</span> É necessária intervenção imediata nesta área. Os colaboradores reportam forte impacto negativo.`);
        }
    });

    document.getElementById('aiText').innerHTML = diagnoses.map(d => `<p>${d}</p>`).join('');

    const sugestoes = mockSubmissions.filter(s => s.sugestao && s.sugestao.trim() !== '').slice(-5);
    const sugestoesHtml = sugestoes.length > 0 
        ? sugestoes.map(s => `<li class="py-3 text-slate-600 text-sm"><i class="fas fa-quote-left text-slate-300 mr-2"></i> ${s.sugestao} <span class="text-xs text-slate-400 block mt-1">Setor: ${s.setor}</span></li>`).join('')
        : '<li class="py-3 text-slate-400 text-sm">Nenhuma sugestão registrada ainda.</li>';
    document.getElementById('sugestoesList').innerHTML = sugestoesHtml;

    if (radarChartInstance) {
        radarChartInstance.destroy();
    }

    const ctx = document.getElementById('radarChart').getContext('2d');
    radarChartInstance = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Índice de Saúde Psicossocial (0 a 10)',
                data: data,
                backgroundColor: 'rgba(37, 99, 235, 0.2)',
                borderColor: 'rgba(37, 99, 235, 1)',
                pointBackgroundColor: 'rgba(37, 99, 235, 1)',
                borderWidth: 2,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: { 
                    angleLines: { color: 'rgba(0,0,0,0.1)' }, 
                    grid: { color: 'rgba(0,0,0,0.1)' },
                    pointLabels: { font: { size: 12, family: 'Inter' }, color: '#475569' },
                    suggestedMin: 0, 
                    suggestedMax: 10 
                }
            },
            plugins: { legend: { display: false } }
        }
    });
}

function generateMockData() {
    for(let i=0; i<12; i++) {
        let mockRes = {};
        questions.forEach(q => {
            let base = q.isNegative ? (Math.random() > 0.5 ? 2 : 5) : (Math.random() > 0.5 ? 8 : 5);
            mockRes[q.id] = base; 
        });
        mockSubmissions.push({
            setor: setores[Math.floor(Math.random() * setores.length)],
            respostas: mockRes,
            sugestao: Math.random() > 0.7 ? "Melhorar a ventilação do refeitório." : ""
        });
    }
}

// Iniciar app
navigate('login');