# Segurança da Vornelix 2.0

- O servidor verifica a sessão com Supabase Auth e a função do usuário em `profiles` antes das páginas e mutações administrativas.
- O trigger de cadastro ignora papéis informados no metadata e grava sempre `player`. O banco limita as colunas editáveis de perfil, jogo e avaliação.
- Jogadores consultam somente seu perfil. O catálogo expõe o nome do desenvolvedor de um jogo publicado por função dedicada. As notas privadas de solicitação ficam fora das permissões de leitura do Data API e as notas de jogos passam pela regra de moderador ou proprietário.
- RLS restringe biblioteca, favoritos, avaliações, versões e operações de desenvolvedor. As views de catálogo e notas agregadas usam `security_invoker`. Aprovação de jogo, aprovação de desenvolvedor e reivindicação de gratuitos usam RPCs com verificação de identidade ou papel no banco.
- Imagens passam por limite de tamanho, lista de MIME e validação de assinatura de formato no servidor. Storage limita uploads às pastas do usuário. `game-builds` é privado e tem zero políticas públicas para objetos.
- A aplicação valida redirecionamentos, texto e URLs. Comentários são renderizados como texto escapado. Cabeçalhos restringem framing, MIME sniffing e objetos embutidos.
- As implementações privilegiadas de workflow ficam no schema privado. Wrappers públicos usam `SECURITY INVOKER` e só podem ser executados pelo papel autenticado. O Supabase Advisor retornou um aviso sobre a proteção de senhas vazadas desativada no Auth.
- O teste de autorização reproduz as permissões em base isolada. O pipeline com Supabase local cobre o comportamento da API, sessão, e-mail e Storage.

## Revisão de segurança — 2026-12-11

- `npm audit` encontrou inicialmente vulnerabilidades em `cross-spawn` e `minimatch`; `npm audit fix` atualizou somente dependências compatíveis. Nova auditoria: zero vulnerabilidades.
- `X-Powered-By` foi desativado. HSTS, CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy` e `Permissions-Policy` foram conferidos na resposta HTTPS de produção.
- Supabase Advisor: `delete_own_game` e `set_game_hero_media` são `SECURITY DEFINER` executáveis por usuários autenticados. A definição ativa foi verificada: ambas exigem `auth.uid()` e restringem a operação ao `developer_id` do usuário; a exclusão também limita estado e histórico. O aviso permanece como revisão de privilégio, não como falha sem autorização.
- `game_play_sessions` tem RLS sem política e sem grants diretos para usuários; a telemetria é acessada por RPCs com sessão e agregação por proprietário/admin.
- Pendente no painel Supabase Auth: habilitar proteção contra senhas vazadas (Have I Been Pwned). A integração de gerenciamento disponível nesta sessão é somente leitura para essa configuração; nenhum ajuste no Auth foi aplicado.
- O ESLint ignora `.agents/`, que contém skills locais externas, para não tratar código auxiliar de terceiros como código da aplicação.
