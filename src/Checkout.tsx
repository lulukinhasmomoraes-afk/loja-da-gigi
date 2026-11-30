import React from 'react';
import {cartTotal, whatsappUrl} from './checkout.mjs';

type Item = {id: string; color: string; name: string; quantity: number};
type Product = {id: string; name: string; price_cents: number};
const money = (cents: number) => new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'}).format(cents / 100);
export default function Checkout({items, products, onBack}: {items: Item[]; products: Product[]; onBack: () => void}) {
  const [config, setConfig] = React.useState<{pixKey: string; whatsapp: string} | null>(null);
  const [status, setStatus] = React.useState('Carregando dados de pagamento…');
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    const controller = new AbortController();
    fetch('/api/checkout-config', {signal: controller.signal}).then(async response => {
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (typeof data.pixKey !== 'string' || !data.pixKey || typeof data.whatsapp !== 'string' || !/^\d{10,15}$/.test(data.whatsapp)) throw new Error();
      setConfig(data); setStatus('');
    }).catch(() => { if (!controller.signal.aborted) setStatus('Os dados de pagamento estão indisponíveis. Tente novamente mais tarde.'); });
    return () => controller.abort();
  }, []);
  let total: number;
  try { total = cartTotal(items, products); } catch { return <section className="products checkout"><h2>Sua sacola está vazia</h2><button className="back-button" onClick={onBack}>Voltar à sacola</button></section>; }
  const url = config ? whatsappUrl(config.whatsapp, items, products) : null;
  async function copy() { try { await navigator.clipboard.writeText(config!.pixKey); setCopied(true); } catch { setCopied(false); } }
  return <section className="products checkout"><p className="eyebrow">FINALIZAÇÃO</p><h2>Seu pedido</h2>
    <div className="cart-list">{items.map(item => {const product = products.find(p => p.id === item.id)!; return <div className="cart-row" key={`${item.id}-${item.color}-${item.name}`}><div><strong>{product.name}</strong><p>{item.quantity} × {item.color}{item.name && ` · ${item.name}`}</p></div><strong>{money(product.price_cents * item.quantity)}</strong></div>;})}</div>
    <h3>Total: {money(total)}</h3><h3>Pagamento por Pix</h3><ol><li>Copie a chave Pix e pague <strong>{money(total)}</strong> no aplicativo do seu banco.</li><li>Abra o WhatsApp da Paula pelo botão abaixo e anexe o comprovante na conversa.</li><li>Combine a entrega em mãos com a Paula.</li></ol>
    {config ? <><p><strong>Chave Pix:</strong> <span className="pix-key">{config.pixKey}</span></p><button className="back-button" onClick={copy}>{copied ? 'Chave copiada!' : 'Copiar chave Pix'}</button><p>O pagamento será confirmado pela Paula após a conferência.</p><a className="primary" href={url!} target="_blank" rel="noopener noreferrer">Enviar comprovante pelo WhatsApp</a></> : <p role="status">{status}</p>}
    <p>O WhatsApp abrirá com o resumo; anexe o comprovante na conversa.</p><button className="back-button" onClick={onBack}>Voltar à sacola</button>
  </section>;
}
