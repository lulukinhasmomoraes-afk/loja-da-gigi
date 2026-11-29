# Implantação em preparação

O Worker serve os arquivos de `dist` e disponibiliza apenas `GET /api/products`. A rota lê a visão `public_products`, que exclui rascunhos e dados privados. Todas as escritas pela API são recusadas. Sem banco configurado, a rota informa indisponibilidade.

Após criar um banco D1 em uma conta Cloudflare autorizada, adicione em `wrangler.jsonc` a propriedade `d1_databases` com um objeto contendo `binding: "DB"`, `database_name` e `database_id` do banco criado. Aplique a migration `0001_catalog.sql` ao banco antes de publicar. O Wrangler está instalado e o empacotamento foi verificado com `npx wrangler deploy --dry-run`. A conexão e a migration no D1, bem como a implantação, ainda precisam ser verificadas. Não há API administrativa ou sistema de pedidos nesta etapa.
