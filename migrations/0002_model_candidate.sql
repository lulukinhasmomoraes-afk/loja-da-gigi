-- Candidate only. The original MakerWorld page could not be checked directly.
-- Validation flags remain unchanged and the product cannot enter public_products.
INSERT INTO print_models (id, product_id, original_name, author, platform, source_url, license_evidence, safety_notes)
VALUES (
  'candidate-makerworld-754558', 'roda-cliques',
  'clicker wheel fidget toy|quick print| free to sell', 'Bananar', 'MakerWorld',
  'https://makerworld.com/en/models/754558-clicker-wheel-fidget-toy-quick-print-free-to-sell',
  'Um índice de terceiros informa CC0: https://3dgo.app/models/makerworld/754558. A página original não pôde ser acessada; conferir a licença diretamente antes de aprovar.',
  'Dimensões, perfil A1 Mini, fatiamento, impressão de teste, segurança e requisitos legais pendentes.'
);

INSERT INTO print_models (id, product_id, original_name, author, platform, source_url, license, license_evidence, attribution, safety_notes)
VALUES
  ('candidate-printables-1045067', 'clicker-individual', 'Fidget Clicker - Easy To Print!', 'M4trix', 'Printables',
   'https://www.printables.com/model/1045067-fidget-clicker-easy-to-print', 'CC BY-SA 4.0 (a confirmar)',
   'Resultado indexado da página da Printables consultado em 2026-11-29 informa Attribution-ShareAlike e uso comercial. A abertura direta falhou.',
   'Atribuir M4trix e cumprir as condições da licença após confirmação.',
   'Dimensões, compatibilidade A1 Mini, impressão de teste, segurança e requisitos legais pendentes.'),
  ('candidate-printables-1248321', 'cubo-articulado', 'Gear Cube Fidget (No Screws)', 'tree', 'Printables',
   'https://www.printables.com/model/1248321-gear-cube-fidget-no-screws', 'CC BY-SA 4.0 (a confirmar)',
   'Resultado indexado da página da Printables consultado em 2026-11-29 informa Attribution-ShareAlike e uso comercial. A abertura direta falhou.',
   'Atribuir tree e cumprir as condições da licença após confirmação.',
   'Dimensões, compatibilidade A1 Mini, impressão de teste, segurança e requisitos legais pendentes.'),
  ('candidate-printables-428802', 'cabos-mesa', 'Desk cable organizer', 'NsN', 'Printables',
   'https://www.printables.com/model/428802-desk-cable-organizer', 'CC BY-SA 4.0 (a confirmar)',
   'Resultado indexado da página da Printables consultado em 2026-11-29 informa Attribution-ShareAlike e uso comercial. A abertura direta falhou.',
   'Atribuir NsN e cumprir as condições da licença após confirmação.',
   'Confirmar peças, dimensões, compatibilidade A1 Mini, impressão de teste e segurança.');
