// Questionário v1 — perguntas, blocos e polaridades extraídos do protótipo
// (script.js da branch main), sem alteração de texto.
export const QUESTIONARIO_VERSAO = "v1-prototipo";
export const BLOCOS: { nome: string; perguntas: { texto: string; negativo: boolean }[] }[] = [
  { nome: "Carga de Trabalho", perguntas: [
    { texto: "No trabalho, diferentes pessoas ou setores pedem coisas difíceis de dar conta.", negativo: true },
    { texto: "Tenho prazos que não consigo cumprir.", negativo: true },
    { texto: "Tenho coisas demais para fazer.", negativo: true },
    { texto: "Trabalho por muito tempo sem conseguir parar.", negativo: true },
    { texto: "Tenho que acelerar meu trabalho para conseguir terminar as tarefas.", negativo: true },
  ]},
  { nome: "Autonomia", perguntas: [
    { texto: "Posso decidir quando fazer uma pausa.", negativo: false },
    { texto: "Posso escolher o ritmo do meu trabalho.", negativo: false },
    { texto: "Posso escolher como fazer meu trabalho.", negativo: false },
    { texto: "Tenho autonomia para organizar a ordem das minhas tarefas.", negativo: false },
  ]},
  { nome: "Apoio da Chefia", perguntas: [
    { texto: "Recebo retorno do meu chefe sobre o trabalho que faço.", negativo: false },
    { texto: "Posso contar com meu chefe para resolver problemas.", negativo: false },
    { texto: "Meu chefe me dá apoio e motivação.", negativo: false },
  ]},
  { nome: "Apoio dos Colegas", perguntas: [
    { texto: "Quando o trabalho fica difícil, meus colegas me ajudam.", negativo: false },
    { texto: "Posso contar com o respeito dos meus colegas.", negativo: false },
    { texto: "Meus colegas estão dispostos a ouvir meus problemas do trabalho.", negativo: false },
  ]},
  { nome: "Ambiente e Clareza", perguntas: [
    { texto: "No trabalho já sofri com palavras grosseiras ou atitudes de assédio.", negativo: true },
    { texto: "Já houve atrito ou desentendimento entre colegas.", negativo: true },
    { texto: "Os relacionamentos no trabalho são tensos.", negativo: true },
    { texto: "Sei claramente o que esperam de mim no trabalho.", negativo: false },
    { texto: "As orientações que recebo para executar minhas atividades são claras.", negativo: false },
    { texto: "Quando há mudanças, recebo explicação de como elas vão funcionar.", negativo: false },
  ]},
];
