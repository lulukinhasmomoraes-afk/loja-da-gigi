export function cartTotal(items, products) {
  if (!Array.isArray(items) || items.length === 0) throw new Error('Sacola vazia.');
  return items.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    if (!product || !Number.isSafeInteger(product.price_cents) || product.price_cents < 1 || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 100) throw new Error('Confira os produtos da sacola.');
    const next = sum + product.price_cents * item.quantity;
    if (!Number.isSafeInteger(next)) throw new Error('Valor inválido.');
    return next;
  }, 0);
}
export function whatsappUrl(phone, items, products) {
  if (!/^\d{10,15}$/.test(phone)) throw new Error('Contato indisponível.');
  const total = cartTotal(items, products);
  const format = cents => (cents / 100).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
  const lines = items.map(item => {
    const product = products.find(p => p.id === item.id);
    return `${item.quantity} × ${product.name} — ${item.color}${item.name ? ` — ${item.name}` : ''} — ${format(product.price_cents * item.quantity)}`;
  });
  const message = ['Olá, Paula! Meu pedido na Loja da Gigi:', ...lines, `Total: ${format(total)}`, 'Vou enviar o comprovante do Pix por aqui e combinar a entrega em mãos.'].join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
