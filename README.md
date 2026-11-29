# Tarefas - SPA com APIs HTML5

Aplicativo de lista de tarefas desenvolvido como SPA para a disciplina de APIs HTML5. A interface utiliza Material Design 3, suporta tema claro/escuro e mantém a animação 3D.

## Demonstração

- Aplicação publicada: https://taywan1.github.io/single-page-application/
- Repositório: https://github.com/Taywan1/single-page-application

## Funcionalidades

- Criar, editar, excluir, concluir e reabrir tarefas
- Prioridades baixa, média e alta
- Data e horário de lembrete
- Busca pelo nome e filtros por situação
- Indicador de tarefas concluídas e identificação de atrasadas
- Compartilhamento, cópia, leitura por voz e feedback sonoro
- Importação e exportação em JSON
- Som suave de saída ao excluir tarefas
- Alertas sonoros graduais conforme a prioridade do lembrete
- Som suave em camadas ao excluir uma tarefa
- Música ambiente com volume moderado e redução automática durante leitura
- Associação opcional de localização
- Persistência automática no dispositivo
- Instalação opcional como aplicativo e cache básico offline

## Recursos HTML5 utilizados

| API / Recurso | Aplicação dentro do projeto |
|---|---|
| Web Storage API | Persistência, recuperação e validação das tarefas e preferências |
| Geolocation API | Associação opcional da localização atual a uma tarefa |
| File API | Importação e exportação de dados em JSON |
| Web Audio API | Efeitos sonoros e música ambiente gerada no navegador |
| Canvas API / WebGL | Visualização 3D animada da progressão das tarefas |
| Notifications API | Solicitação de permissão e lembretes enquanto o aplicativo está aberto |
| Service Worker | Cache dos arquivos da SPA e suporte básico a execução offline |
| Web Share API | Compartilhamento da lista no celular |
| Clipboard API | Cópia da lista como alternativa ao compartilhamento |
| SpeechSynthesis API | Leitura das tarefas pendentes |
| Vibration API | Feedback tátil em ações compatíveis |
| Pointer Events | Arrastar para concluir ou excluir tarefas |
| Dialog API | Diálogos nativos de criação, edição e opções |

## Compatibilidade e permissões

Geolocalização, notificações, compartilhamento e áudio dependem do navegador e das permissões concedidas pelo usuário. Em HTTPS ou `localhost`, o suporte tende a ser maior.

Os lembretes são agendados enquanto a SPA está aberta. GitHub Pages não fornece servidor ou Push API para agendar notificações com o aplicativo fechado. Onde suportado, o navegador pode apresentar notificações persistentes; em outros dispositivos é exibido um aviso interno.

Um arquivo pode ser aberto localmente, mas localStorage, geolocalização, Service Worker e notificações podem variar sem HTTPS. Para testes completos, use um servidor local.

## Executar localmente

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000`. Execute o projeto em HTTPS ou `localhost` para testar recursos dependentes de permissão.

## Atualizar o GitHub Pages

Envie os arquivos modificados para o branch configurado no GitHub Pages. Os caminhos são relativos e continuam compatíveis com `https://taywan1.github.io/single-page-application/`.
