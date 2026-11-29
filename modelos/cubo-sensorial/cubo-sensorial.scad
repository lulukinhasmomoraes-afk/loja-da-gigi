// Loja da Gigi — cubo sensorial simples, protótipo original.
// Medidas em milímetros. Uma peça, sem partes móveis.
// Gire a peça com a face plana voltada para a mesa de impressão.
$fn = 64;

lado = 36;
raio_canto = 3;
altura_relevo = 0.8;

module coracao_2d() {
  union() {
    translate([-3, 2]) circle(r = 3);
    translate([3, 2]) circle(r = 3);
    polygon(points = [[-6, 2], [0, -6], [6, 2]]);
  }
}

union() {
  linear_extrude(height = lado)
    offset(r = raio_canto)
      square([lado - 2 * raio_canto, lado - 2 * raio_canto], center = true);

  // Overlap avoids separate shells at the top surface.
  translate([0, 0, lado - 0.05])
    linear_extrude(height = altura_relevo + 0.05)
      coracao_2d();

  for (x = [-10, 10], y = [-10, 10])
    translate([x, y, lado - 0.05])
      cylinder(h = altura_relevo + 0.05, r = 2);
}
