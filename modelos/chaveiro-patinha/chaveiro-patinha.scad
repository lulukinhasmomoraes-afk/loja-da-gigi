// Loja da Gigi — chaveiro de patinha, protótipo original.
// Medidas em milímetros. Imprimir com a base plana sobre a placa.
$fn = 64;

espessura = 3;
relevo = 0.6;
raio_furo = 2.2;

module contorno_patinha() {
  union() {
    // A palma e os dedos se sobrepõem para formar uma peça única.
    circle(r = 12);
    for (dedo = [[-10, 9], [-4, 14], [4, 14], [10, 9]])
      translate(dedo) circle(r = 5);
    // O ilhós tem uma ponte até a palma.
    hull() {
      translate([0, 12]) circle(r = 5);
      translate([0, 22]) circle(r = 5);
    }
  }
}

union() {
  difference() {
    linear_extrude(height = espessura) contorno_patinha();
    translate([0, 22, -0.1]) cylinder(h = espessura + 0.2, r = raio_furo);
  }

  // Sobreposição mínima ao corpo para evitar cascas independentes.
  translate([0, -3, espessura - 0.05])
    linear_extrude(height = relevo + 0.05)
      scale([1.15, 0.85]) circle(r = 5);
  for (dedo = [[-9, 8], [-3.5, 11], [3.5, 11], [9, 8]])
    translate([dedo[0], dedo[1], espessura - 0.05])
      cylinder(h = relevo + 0.05, r = 2);
}
