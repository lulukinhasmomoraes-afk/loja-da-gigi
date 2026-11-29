// Loja da Gigi — bandeja organizadora, protótipo original.
// Dimensões em milímetros; uma peça com fundo plano.
$fn = 48;
comprimento = 96;
largura = 72;
altura = 32;
parede = 3;
fundo = 3;
raio = 5;

module contorno() {
  offset(r = raio)
    square([comprimento - 2 * raio, largura - 2 * raio], center = true);
}

difference() {
  linear_extrude(height = altura) contorno();
  for (x = [-1, 1], y = [-1, 1])
    translate([x * (comprimento - parede) / 4,
               y * (largura - parede) / 4, (altura + fundo + 0.1) / 2])
      cube([(comprimento - 3 * parede) / 2,
            (largura - 3 * parede) / 2,
            altura - fundo + 0.1], center = true);
}
