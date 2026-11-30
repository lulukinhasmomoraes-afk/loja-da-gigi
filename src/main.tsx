import React from 'react';
import { createRoot } from 'react-dom/client';
import { Heart, Home, Menu, Search, ShoppingBag, Sparkles } from 'lucide-react';
import printableProducts from './printable-products.json';
import PricingPreview from './PricingPreview';
import './style.css';

type Product = (typeof printableProducts)[number];
type CartItem = { id: string; color: string; name: string; quantity: number };
const categories = [['', 'Todos'], ['sensoriais', 'Sensoriais'], ['chaveiros', 'Chaveiros']];
const storeProducts = printableProducts;
const visibleProductIds = new Set(storeProducts.map(product => product.id));
const colors = ['Branco', 'Preto', 'Lilás', 'Rosa'];
const colorValues: Record<string, string> = { Branco: '#ffffff', Preto: '#242028', Lilás: '#bba2d3', Rosa: '#e9a6bd' };
const productColors: Record<string, string[]> = {};
function readLocal<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
}
function App() {
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('');
  const [favorites, setFavorites] = React.useState<string[]>(() => {
    const saved = readLocal<unknown>('gigi-demo-favorites', []);
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string' && visibleProductIds.has(id)) : [];
  });
  const [cart, setCart] = React.useState<CartItem[]>(() => {
    const saved = readLocal<unknown>('gigi-demo-cart', []);
    return Array.isArray(saved) ? saved.filter((item): item is CartItem =>
      item !== null && typeof item === 'object' && visibleProductIds.has(item.id) &&
      typeof item.color === 'string' && typeof item.name === 'string' &&
      Number.isSafeInteger(item.quantity) && item.quantity > 0
    ) : [];
  });
  const [view, setView] = React.useState<'catalog' | 'favorites' | 'cart' | 'checkout' | 'pricing'>('catalog');
  const [selectedColors, setSelectedColors] = React.useState<Record<string, string>>({});
  const [customNames, setCustomNames] = React.useState<Record<string, string>>({});
  const [feedback, setFeedback] = React.useState('');
  React.useEffect(() => { localStorage.setItem('gigi-demo-favorites', JSON.stringify(favorites)); }, [favorites]);
  React.useEffect(() => { localStorage.setItem('gigi-demo-cart', JSON.stringify(cart)); }, [cart]);
  function toggleFavorite(id: string) { setFavorites(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]); }
  function addItem(product: Product) {
    const color = selectedColors[product.id] || (productColors[product.id] || colors)[0];
    const personalized = product.id === 'chaveiro-nome' ? (customNames[product.id] || '').trim() : '';
    if (product.id === 'chaveiro-nome' && !personalized) return;
    setCart(current => {
      const exists = current.some(item => item.id === product.id && item.color === color && item.name === personalized);
      return exists ? current.map(item => item.id === product.id && item.color === color && item.name === personalized ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { id: product.id, color, name: personalized, quantity: 1 }];
    });
    setFeedback(`${product.name} foi adicionado ao carrinho de demonstração.`);
    setView('cart');
    window.scrollTo(0, 0);
  }
  const visible = storeProducts.filter(product => (!category || product.category_id === category) && product.name.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')) && (view !== 'favorites' || favorites.includes(product.id)));
  return <>
    <div className="demo-notice">Demonstração · produtos em estudo, sem vendas ou preços ativos</div>
    <header className="header"><div className="header-inner"><a className="logo" href="#inicio" onClick={() => setView('catalog')}>gigi<span>.</span></a><span className="header-caption">Imagine. Crie. Encante.</span><button className="header-action" onClick={() => setView('favorites')} aria-label="Ver favoritos"><Heart size={20}/></button><button className="header-action" onClick={() => setView('cart')} aria-label="Ver carrinho"><ShoppingBag size={20}/> {cart.reduce((sum, item) => sum + item.quantity, 0)}</button></div></header>
    <div className="cart-feedback" role="status" aria-live="polite">{feedback}{feedback && <button onClick={() => setView('cart')}>Ver carrinho</button>}</div><main id="inicio"><div className="search-wrap"><Search size={19} aria-hidden="true"/><input aria-label="Buscar produtos" value={query} onChange={event => {setQuery(event.target.value); setView('catalog');}} placeholder="O que você está procurando?" /></div>
    {view === 'catalog' && <><section className="hero"><div className="hero-copy"><p className="eyebrow"><Sparkles size={15}/> CRIATIVIDADE EM CADA DETALHE</p><h1>Ideias que ganham <em>forma.</em></h1><p>Pequenas criações, grandes possibilidades. Uma loja feita para imaginar, criar e encantar.</p><a className="primary" href="#colecoes">Explorar coleções</a></div><div className="hero-illustration"><img src="/images/gigi-avatar.webp" alt="Mascote inventora da Gigi, com óculos lilás e estrela roxa" /></div></section><section className="collections" id="colecoes"><p className="eyebrow">PARA SE INSPIRAR</p><h2>Explore por categoria</h2><div className="category-list">{categories.map(([id, label]) => <button key={id} aria-pressed={category === id} onClick={() => setCategory(id)}>{label}</button>)}</div></section></>}
    {view === 'pricing' ? <PricingPreview onBack={() => setView('catalog')} /> : view === 'checkout' ? <section className="products checkout"><p className="eyebrow">FINALIZAÇÃO</p><h2>Resumo do pedido</h2><p>Esta é uma simulação. Ainda não é possível enviar pedidos ou pagar.</p><div className="cart-list">{cart.map(item => { const product = storeProducts.find(p => p.id === item.id); return product && <div className="cart-row" key={`${item.id}-${item.color}-${item.name}`}><div><strong>{product.name}</strong><p>{item.quantity} × {item.color}{item.name && ` · ${item.name}`}</p></div><span>Preço em validação</span></div>; })}</div><div className="delivery-info"><strong>Entrega em mãos</strong><p>O local e o horário serão combinados pelo WhatsApp da Paula.</p></div><p>Total: a confirmar após validação dos preços.</p><h3>Pagamento via Pix</h3><p>O pagamento será confirmado manualmente por um adulto. O checkout real será habilitado depois da validação dos produtos.</p><button className="detail-button" disabled>Enviar pedido e pagar</button><button className="back-button" onClick={() => setView('cart')}>Voltar ao carrinho</button></section> : view === 'cart' ? <section className="products"><h2>Carrinho de demonstração</h2><p>Este carrinho serve para testar a experiência. Produtos, preços e vendas ainda estão em validação.</p>{cart.length === 0 ? <div className="empty">Seu carrinho está vazio.</div> : <div className="cart-list">{cart.map((item, index) => {const product = storeProducts.find(p => p.id === item.id); if (!product) return null; return <article className="cart-row" key={`${item.id}-${item.color}-${item.name}`}><div><strong>{product.name}</strong><p>{item.color}{item.name && ` · ${item.name}`}</p></div><div className="quantity"><button aria-label={`Diminuir ${product.name}`} onClick={() => setCart(current => current.flatMap((entry, i) => i !== index ? [entry] : entry.quantity > 1 ? [{ ...entry, quantity: entry.quantity - 1 }] : []))}>−</button><span>{item.quantity}</span><button aria-label={`Aumentar ${product.name}`} onClick={() => setCart(current => current.map((entry, i) => i === index ? { ...entry, quantity: entry.quantity + 1 } : entry))}>+</button><button onClick={() => setCart(current => current.filter((_, i) => i !== index))}>Remover</button></div></article>;})}</div>}{cart.length > 0 && <button className="primary" onClick={() => setView('checkout')}>Revisar pedido</button>} <button className="back-button" onClick={() => setView('catalog')}>Continuar explorando</button></section> : <section className="products" id="produtos"><p className="eyebrow">FEITO COM CRIATIVIDADE</p><h2>{view === 'favorites' ? 'Seus favoritos' : 'Nossas ideias'}</h2><p>Modelos gratuitos com licença comercial e arquivo para fatiar. Cada peça ainda precisa de impressão de teste e aprovação.</p>{visible.length ? <div className="product-grid">{visible.map(product => <article className="product-card" key={product.id}><div className="product-placeholder"><img src={product.image} alt={`Visualização 3D de ${product.name}`} loading="lazy" /><span className="illustrative">Foto do modelo original</span><button className="favorite" aria-label={`${favorites.includes(product.id) ? 'Remover dos' : 'Adicionar aos'} favoritos: ${product.name}`} aria-pressed={favorites.includes(product.id)} onClick={() => toggleFavorite(product.id)}><Heart size={19} fill={favorites.includes(product.id) ? 'currentColor' : 'none'}/></button></div><h3>{product.name}</h3><p>Teste de impressão pendente</p><p className="photo-credit">{product.note}</p><fieldset className="color-picker"><legend>Cor: {selectedColors[product.id] || (productColors[product.id] || colors)[0]}</legend><div className="color-options">{(productColors[product.id] || colors).map(value => <label key={value} className="color-option"><input type="radio" name={`color-${product.id}`} value={value} checked={(selectedColors[product.id] || (productColors[product.id] || colors)[0]) === value} onChange={() => setSelectedColors(current => ({ ...current, [product.id]: value }))} aria-label={`${value}, ${product.name}`} /><span className="color-dot" style={{ backgroundColor: colorValues[value] }} aria-hidden="true" /></label>)}</div></fieldset>{product.id === 'chaveiro-nome' && <label className="card-label">Nome<input aria-label="Nome para personalização" maxLength={30} value={customNames[product.id] || ''} onChange={event => setCustomNames(current => ({ ...current, [product.id]: event.target.value }))} placeholder="Digite um nome" /></label>}<button className="detail-button" disabled={product.id === 'chaveiro-nome' && !(customNames[product.id] || '').trim()} onClick={() => addItem(product)}>Comprar (simulação)</button><a className="model-link card-model" href={product.model} target="_blank" rel="noreferrer">Abrir modelo e arquivos gratuitos</a><p className="photo-credit">Modelo e foto: <a href={product.source} target="_blank" rel="noreferrer">{product.author}</a> · <a href={product.licenseUrl} target="_blank" rel="noreferrer">{product.license}</a> · foto convertida para WebP</p></article>)}</div> : <div className="empty">Nenhuma ideia encontrada.</div>}</section>}
    <section className="service"><div><p className="eyebrow">FEITO PERTO DE VOCÊ</p><h2>Uma ideia de cada vez.</h2><p>Produção sob encomenda no Tatuapé, em São Paulo. A entrega em mãos será combinada pelo WhatsApp da Paula.</p></div></section></main>
    <footer><div><a className="logo" href="#inicio">gigi<span>.</span></a><p>Imagine. Crie. Encante.</p></div><button className="back-button" type="button" onClick={() => { setView('pricing'); window.scrollTo(0, 0); }}>Criar produto</button><p>Loja da Gigi · São Paulo, SP</p></footer>
    <nav className="mobile-nav" aria-label="Navegação principal"><a href="#inicio" onClick={() => setView('catalog')}><Home size={21}/><span>Início</span></a><a href="#colecoes" onClick={() => setView('catalog')}><Menu size={21}/><span>Categorias</span></a><button onClick={() => setView('favorites')}><Heart size={21}/><span>Favoritos</span></button><button onClick={() => setView('cart')}><ShoppingBag size={21}/><span>Carrinho</span></button></nav>
  </>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
