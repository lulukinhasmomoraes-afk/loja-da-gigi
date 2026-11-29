import React from 'react';
import { createRoot } from 'react-dom/client';
import { Heart, Home, Menu, Package, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { demoProducts } from './demo';
import './style.css';

type Product = (typeof demoProducts)[number];
type CartItem = { id: string; color: string; name: string; quantity: number };
const categories = [['', 'Todas'], ['sensoriais', 'Sensoriais'], ['chaveiros', 'Chaveiros'], ['cozinha', 'Casa criativa'], ['gamer', 'Gamer e tecnologia'], ['organizacao', 'Organização']];
const colors = ['Lilás', 'Menta', 'Pêssego', 'Creme', 'Roxo'];
const modelCandidates: Record<string, string> = {
  'roda-cliques': 'https://makerworld.com/en/models/754558-clicker-wheel-fidget-toy-quick-print-free-to-sell',
  'clicker-individual': 'https://www.printables.com/model/1045067-fidget-clicker-easy-to-print',
  'cubo-articulado': 'https://www.printables.com/model/1248321-gear-cube-fidget-no-screws',
  'cabos-mesa': 'https://www.printables.com/model/428802-desk-cable-organizer',
};
function readLocal<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
}
function App() {
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('');
  const [favorites, setFavorites] = React.useState<string[]>(() => readLocal('gigi-demo-favorites', []));
  const [cart, setCart] = React.useState<CartItem[]>(() => readLocal('gigi-demo-cart', []));
  const [view, setView] = React.useState<'catalog' | 'favorites' | 'cart'>('catalog');
  const [selected, setSelected] = React.useState<Product | null>(null);
  const [color, setColor] = React.useState(colors[0]);
  const [name, setName] = React.useState('');
  React.useEffect(() => { localStorage.setItem('gigi-demo-favorites', JSON.stringify(favorites)); }, [favorites]);
  React.useEffect(() => { localStorage.setItem('gigi-demo-cart', JSON.stringify(cart)); }, [cart]);
  React.useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [selected]);
  function toggleFavorite(id: string) { setFavorites(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]); }
  function addItem() {
    if (!selected || (selected.id === 'chaveiro-nome' && !name.trim())) return;
    const personalized = selected.id === 'chaveiro-nome' ? name.trim() : '';
    setCart(current => {
      const exists = current.some(item => item.id === selected.id && item.color === color && item.name === personalized);
      return exists ? current.map(item => item.id === selected.id && item.color === color && item.name === personalized ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { id: selected.id, color, name: personalized, quantity: 1 }];
    });
    setSelected(null); setName(''); setView('cart');
  }
  const visible = demoProducts.filter(product => (!category || product.category_id === category) && product.name.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')) && (view !== 'favorites' || favorites.includes(product.id)));
  return <>
    <div className="demo-notice">Demonstração · produtos em estudo, sem vendas ou preços ativos</div>
    <header className="header"><div className="header-inner"><a className="logo" href="#inicio" onClick={() => setView('catalog')}>gigi<span>.</span></a><span className="header-caption">Imagine. Crie. Encante.</span><button className="header-action" onClick={() => setView('favorites')} aria-label="Ver favoritos"><Heart size={20}/></button><button className="header-action" onClick={() => setView('cart')} aria-label="Ver carrinho"><ShoppingBag size={20}/> {cart.reduce((sum, item) => sum + item.quantity, 0)}</button></div></header>
    <main id="inicio"><div className="search-wrap"><Search size={19} aria-hidden="true"/><input aria-label="Buscar produtos" value={query} onChange={event => {setQuery(event.target.value); setView('catalog');}} placeholder="O que você está procurando?" /></div>
    {view === 'catalog' && <><section className="hero"><div className="hero-copy"><p className="eyebrow"><Sparkles size={15}/> CRIATIVIDADE EM CADA DETALHE</p><h1>Ideias que ganham <em>forma.</em></h1><p>Pequenas criações, grandes possibilidades. Uma loja feita para imaginar, criar e encantar.</p><a className="primary" href="#colecoes">Explorar coleções</a></div><div className="hero-illustration" aria-label="Espaço reservado para o mascote oficial"><span>Imagine.</span><span>Crie.</span><span>Encante.</span></div></section><section className="collections" id="colecoes"><p className="eyebrow">PARA SE INSPIRAR</p><h2>Explore por categoria</h2><div className="category-list">{categories.map(([id, label]) => <button key={id} aria-pressed={category === id} onClick={() => setCategory(id)}>{label}</button>)}</div></section></>}
    {view === 'cart' ? <section className="products"><h2>Carrinho de demonstração</h2><p>Este carrinho serve para testar a experiência. Produtos, preços e vendas ainda estão em validação.</p>{cart.length === 0 ? <div className="empty">Seu carrinho está vazio.</div> : <div className="cart-list">{cart.map((item, index) => {const product = demoProducts.find(p => p.id === item.id); if (!product) return null; return <article className="cart-row" key={`${item.id}-${item.color}-${item.name}`}><div><strong>{product.name}</strong><p>{item.color}{item.name && ` · ${item.name}`}</p></div><div className="quantity"><button aria-label={`Diminuir ${product.name}`} onClick={() => setCart(current => current.flatMap((entry, i) => i !== index ? [entry] : entry.quantity > 1 ? [{ ...entry, quantity: entry.quantity - 1 }] : []))}>−</button><span>{item.quantity}</span><button aria-label={`Aumentar ${product.name}`} onClick={() => setCart(current => current.map((entry, i) => i === index ? { ...entry, quantity: entry.quantity + 1 } : entry))}>+</button><button onClick={() => setCart(current => current.filter((_, i) => i !== index))}>Remover</button></div></article>;})}</div>}<button className="primary" onClick={() => setView('catalog')}>Continuar explorando</button></section> : <section className="products" id="produtos"><p className="eyebrow">FEITO COM CRIATIVIDADE</p><h2>{view === 'favorites' ? 'Seus favoritos' : 'Nossas ideias'}</h2><p>Seleção conceitual em validação. Imagens e preços serão adicionados após aprovação.</p>{visible.length ? <div className="product-grid">{visible.map(product => <article className="product-card" key={product.id}><div className="product-placeholder"><Package aria-hidden="true"/><button className="favorite" aria-label={`${favorites.includes(product.id) ? 'Remover dos' : 'Adicionar aos'} favoritos: ${product.name}`} aria-pressed={favorites.includes(product.id)} onClick={() => toggleFavorite(product.id)}><Heart size={19} fill={favorites.includes(product.id) ? 'currentColor' : 'none'}/></button></div><h3>{product.name}</h3><p>Em validação</p><button className="detail-button" onClick={() => {setSelected(product);setColor(colors[0]);setName('');}}>Ver detalhes</button></article>)}</div> : <div className="empty">Nenhuma ideia encontrada.</div>}</section>}
    <section className="service"><div><p className="eyebrow">FEITO PERTO DE VOCÊ</p><h2>Uma ideia de cada vez.</h2><p>Produção sob encomenda no Tatuapé, em São Paulo. Retirada e entregas locais serão combinadas com um responsável.</p></div></section></main>
    <footer><div><a className="logo" href="#inicio">gigi<span>.</span></a><p>Imagine. Crie. Encante.</p></div><p>Loja da Gigi · São Paulo, SP</p></footer>
    <nav className="mobile-nav" aria-label="Navegação principal"><a href="#inicio" onClick={() => setView('catalog')}><Home size={21}/><span>Início</span></a><a href="#colecoes" onClick={() => setView('catalog')}><Menu size={21}/><span>Categorias</span></a><button onClick={() => setView('favorites')}><Heart size={21}/><span>Favoritos</span></button><button onClick={() => setView('cart')}><ShoppingBag size={21}/><span>Carrinho</span></button></nav>
    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="product-title" onClick={event => event.stopPropagation()}><button className="close" onClick={() => setSelected(null)} aria-label="Fechar"><X/></button><div className="modal-image"><Package size={36}/></div><p className="eyebrow">IDEIA EM VALIDAÇÃO</p><h2 id="product-title">{selected.name}</h2><p>Esta criação está em estudo. Modelo, materiais e preço ainda serão confirmados.</p>{modelCandidates[selected.id] && <p><a className="model-link" href={modelCandidates[selected.id]} target="_blank" rel="noreferrer">Ver modelo candidato e sua licença</a> · ainda não aprovado</p>}<label>Cor<select value={color} onChange={event => setColor(event.target.value)}>{colors.map(value => <option key={value}>{value}</option>)}</select></label>{selected.id === 'chaveiro-nome' && <label>Nome para personalização<input value={name} maxLength={30} onChange={event => setName(event.target.value)} placeholder="Digite um nome"/></label>}<button className="primary" disabled={selected.id === 'chaveiro-nome' && !name.trim()} onClick={addItem}>Comprar (simulação)</button><p className="fine-print">Adiciona ao carrinho de demonstração. Nenhum pedido será enviado.</p></section></div>}
  </>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
