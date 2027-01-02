# Referências de design — intuitivo sem ser infantil

Correção aplicada em 01/01/2027 a pedido de Daniel: a interface anterior
usava emojis em excesso e passava imagem amadora. O sistema é uma
ferramenta profissional de saúde e segurança do trabalho (SST) e precisa
transmitir credibilidade, sem perder a facilidade de uso do questionário
para colaboradores com pouco estudo.

## Fontes consultadas

- Padrão Digital de Governo (gov.br Design System) — princípios de
  experiência única, eficiência e clareza, acessibilidade e reutilização:
  https://next-ds.estaleiro.serpro.gov.br/introducao/principios
- ENAP, Formulários Acessíveis — rótulos visíveis e associados, instruções
  claras, erros próximos ao campo, agrupamento, linguagem simples,
  contraste e não depender apenas de cor:
  http://www.enap.gov.br/educacao-e-capacitacao/rotas/capsulas/formul%C3%A1rios-acess%C3%ADveis/
- GOV.UK Service Manual, Structuring forms — "one thing per page": uma
  pergunta por tela ajuda quem tem pouca confiança, funciona no celular e
  facilita recuperar erros; serviços internos de uso frequente podem ser
  mais densos:
  https://www.gov.uk/service-manual/design/form-structure
- NHS Digital Service Manual, Content — conteúdo fácil de entender é a
  medida de acessibilidade de maior impacto; títulos e rótulos claros:
  https://service-manual.nhs.uk/accessibility/content
- IBM Carbon Design System, Color palettes (data visualization) — paletas
  categóricas, sequenciais e divergentes conforme o tipo de dado; cores
  de alerta com vocabulário fixo (vermelho = perigo/erro, amarelo =
  aviso, verde = normal/sucesso):
  https://v10.carbondesignsystem.com/data-visualization/color-palettes/

Nenhuma marca, logotipo ou componente proprietário dessas referências foi
copiado; apenas os princípios abaixo foram adotados.

## Princípios adotados

### Identidade geral

- Base neutra grafite/branco com uma única cor institucional
  (azul-petróleo escuro) em cabeçalho, ações primárias e destaques.
- Tipografia do sistema, hierarquia clara de títulos, espaçamento
  consistente, bordas finas, raios discretos (6–8 px), sem gradientes
  chamativos e sem sombras decorativas.
- Zero emojis em qualquer tela. Ícones apenas vetoriais, estilo outline
  com traço consistente, e somente onde ajudam a compreender (sigilo,
  anonimato, confirmação, alerta, navegação). Ícone nunca substitui o
  rótulo em texto.
- Cabeçalho com nome do sistema e contexto; rodapé discreto com a nota
  de anonimato e responsabilidade técnica.

### Questionário do colaborador (facilidade sem infantilizar)

O público pode ter pouco estudo, mas são pessoas adultas e capazes:
facilitar sem escancarar, sem texto didático explicando o óbvio e sem
tamanhos exagerados. A referência é o formulário oficial bem feito
(gov.br, GOV.UK, NHS), não um aplicativo infantil. Premissas de Daniel:
simples, profissional e fácil de usar; tom geral sério e objetivo, de
ferramenta de mercado, com cada informação aparecendo uma única vez:

- Uma pergunta por tela, coluna única, fonte grande (pergunta em
  destaque, opções legíveis) e alvos de toque amplos (mínimo de 72 px).
- Consentimento curto e adulto: finalidade, voluntariedade e anonimato
  ditos uma única vez, com sobriedade.
- Cor por polaridade mantida conforme definido por Daniel a partir do
  protótipo dele: verde sempre indica a situação mais saudável e
  vermelho a menos saudável. A aplicação é contida — faixa lateral,
  fundo suave e barras de frequência — em vez de botão inteiro saturado.
- Cor nunca é a única informação: cada opção traz o rótulo da escala
  (Nunca a Sempre) e barras de frequência proporcionais, como indicador
  discreto. Sem textos de apoio explicando cada alternativa.
- Progresso discreto e explícito ("Pergunta X de 21", tópico atual,
  setor selecionado), voltar para corrigir e revisão das respostas
  agrupada por tópico antes do envio.

### Painel do gestor (credibilidade profissional)

Quem usa o painel é o gestor ou consultor; não precisa da simplificação
do questionário. Referência: dashboards B2B e sistemas internos densos
(Carbon; experiência de serviços internos do NHS):

- Layout de sistema de gestão: trilha de navegação (Empresas / empresa /
  campanha), cartões sóbrios, tabelas, densidade de informação adequada
  a profissional e linguagem técnica clara.
- Indicadores com rotulagem direta: nota, faixa x/5 e rótulo sempre
  juntos; legendas discretas; grades leves nos gráficos.
- Cores de status com vocabulário fixo e contido, no espírito das
  paletas divergentes do Carbon: verde (favorável), azul (satisfatória),
  amarelo (atenção moderada), laranja (atenção alta) e vermelho
  (crítica), aplicadas em selos, barras e mapa de calor com o número
  sempre visível.
- Alertas e confirmações como faixas laterais coloridas com texto
  completo, sem ícones decorativos nem emojis.
