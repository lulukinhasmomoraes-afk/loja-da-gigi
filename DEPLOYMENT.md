# Implantação em preparação

O Worker serve os arquivos de `dist` e disponibiliza apenas `GET /api/products`. A rota lê a visão `public_products`, que exclui rascunhos e dados privados. Todas as escritas pela API são recusadas. Sem banco configurado, a rota informa indisponibilidade.

Após criar um banco D1 em uma conta Cloudflare autorizada, adicione em `wrangler.jsonc` a propriedade `d1_databases` com um objeto contendo `binding: "DB"`, `database_name` e `database_id` do banco criado. Aplique as migrations em ordem antes de publicar. O Wrangler está instalado e o empacotamento inicial foi verificado com `npx wrangler deploy --dry-run`. A conexão e as migrations no D1, bem como a implantação da API, ainda precisam ser verificadas.

O código inclui uma API inicial para criar rascunhos de produtos com estimativas de produção. Ela começa bloqueada e exige `ADMIN_USER_ID` e `TRUST_SITES_IDENTITY=true`. Essa opção só pode ser ativada atrás do serviço Sites quando ele fornecer e proteger os cabeçalhos de identidade. Um Worker exposto diretamente permite que clientes forjem esses cabeçalhos e deve usar outra autenticação verificada no servidor. As migrações do banco e a identidade administrativa ainda precisam ser configuradas e verificadas antes do uso. A prévia estática não executa essa API, e o botão de salvar informa que a administração está indisponível.

As tabelas de pedidos e pagamentos estão preparadas, mas não há API de checkout ou confirmação de Pix implementada. Não habilite vendas a partir desta versão.
