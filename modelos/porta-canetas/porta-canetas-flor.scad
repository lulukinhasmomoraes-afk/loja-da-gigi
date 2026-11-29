// Loja da Gigi — porta-canetas com contorno de flor, protótipo original.
// Medidas em milímetros. Uma peça, aberta em cima e com fundo plano.
$fn = 96;

altura = 70;
raio_externo = 30;
raio_interno = 26;
espessura_fundo = 3;

difference() {
  union() {
    cylinder(h = altura, r = raio_externo);
    for (angle = [0 : 45 : 315])
      rotate([0, 0, angle])
        translate([raio_externo - 3, 0, 0])
          cylinder(h = altura, r = 6);
  }
  translate([0, 0, espessura_fundo])
    cylinder(h = altura - espessura_fundo + 0.1, r = raio_interno);
}
