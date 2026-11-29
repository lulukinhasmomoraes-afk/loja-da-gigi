import React from 'react';
import { createRoot } from 'react-dom/client';
import { Heart, Home, Menu, Package, Search, ShoppingBag, Sparkles } from 'lucide-react';
import './style.css';

type Product = { id: string; name: string; category_id: string; short_description: string | null; price_cents: number };
const categories = [
  ['sensoriais', 'Sensoriais'], ['chaveiros', 'Chaveiros'], ['cozinha', 'Casa criativa'],
  ['gamer', 'Gamer & tecnologia'], ['organizacao', 'Organização'],
];

function App() {
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('');
  const [sort, setSort] = React.useState('relevancia');
  const [products, setProducts] = React.useState<Product[]>([]);
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'error'>('loading');
  React.useEffect(() => {
    const controller = new AbortController();
    fetch('/api/products', { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Catálogo indisponível'); return response.json(); })
      .then(data => { if (!Array.isArray(data.products)) throw new Error('Resposta inválida'); setProducts(data.products); setStatus('ready'); })
      .catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    return () => controller.abort();
  }, []);
  const visibleProducts = products.filter(product =>
    (!category || product.category_id === category) && product.name.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR'))
  ).sort((a, b) => sort === 'menor' ? a.price_cents - b.price_cents : sort === 'maior' ? b.price_cents - a.price_cents : a.name.localeCompare(b.name, 'pt-BR'));
  return <>
    <header className="header"><div className="header-inner"><a className="logo" href="#inicio" aria-label="Loja da Gigi, início">gigi<span>.</span></a><span className="header-caption">Imagine. Crie. Encante.</span><a className="header-link" href="#colecoes">Conheça a loja <span aria-hidden="true">↗</span></a></div></header>
    <main id="inicio">
      <div className="search-wrap"><Search size={19} aria-hidden="true"/><input aria-label="Buscar produtos" value={query} onChange={event => setQuery(event.target.value)} placeholder="O que você está procurando?" /></div>
      <section className="hero" aria-labelledby="hero-title"><div className="hero-copy"><p className="eyebrow"><Sparkles size={15} aria-hidden="true"/> CRIATIVIDADE EM CADA DETALHE</p><h1 id="hero-title">Ideias que ganham <em>forma.</em></h1><p>Pequenas criações, grandes possibilidades. Uma loja feita para imaginar, criar e encantar.</p><a className="primary" href="#colecoes">Explorar coleções <span aria-hidden="true">↗</span></a></div><div className="hero-illustration" aria-label="Espaço reservado para o mascote oficial"><span>Imagine.</span><span>Crie.</span><span>Encante.</span></div></section>
      <section className="collections" id="colecoes"><div className="section-heading"><div><p className="eyebrow">PARA SE INSPIRAR</p><h2>Explore por categoria</h2></div></div><div className="category-list"><button type="button" aria-pressed={!category} onClick={() => setCategory('')}>Todas</button>{categories.map(([id, name]) => <button type="button" key={id} aria-pressed={category === id} onClick={() => setCategory(id)}>{name}</button>)}</div></section>
      <section className="products" id="produtos"><div className="section-heading"><div><p className="eyebrow">FEITO COM CRIATIVIDADE</p><h2>Nossas criações</h2></div></div>{status === 'ready' && products.length > 0 && <label className="sort">Ordenar <select value={sort} onChange={event => setSort(event.target.value)}><option value="relevancia">Nome</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option></select></label>}{status === 'ready' && visibleProducts.length > 0 ? <div className="product-grid">{visibleProducts.map(product => <article className="product-card" key={product.id}><div className="product-placeholder"><Package aria-hidden="true" /></div><h3>{product.name}</h3>{product.short_description && <p>{product.short_description}</p>}<strong>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price_cents / 100)}</strong></article>)}</div> : <div className="empty" role="status"><div className="empty-icon"><Package size={23}/></div><h3>{status === 'loading' ? 'Carregando produtos' : status === 'error' ? 'Não foi possível carregar o catálogo' : query || category ? 'Nenhum produto encontrado' : 'Estamos preparando novidades'}</h3><p>{status === 'error' ? 'Tente novamente mais tarde.' : status === 'loading' ? 'Aguarde um instante.' : query || category ? 'Experimente outra busca ou categoria.' : 'Nossas criações estão em fase de preparação e estarão disponíveis após validação.'}</p></div>}</section>
      <section className="service"><div><p className="eyebrow">FEITO PERTO DE VOCÊ</p><h2>Uma ideia de cada vez.</h2><p>Produção sob encomenda no Tatuapé, em São Paulo. Retirada e entregas locais serão combinadas com um responsável.</p></div><span className="service-mark" aria-hidden="true">✳</span></section>
    </main><footer><div><a className="logo" href="#inicio">gigi<span>.</span></a><p>Imagine. Crie. Encante.</p></div><p>Loja da Gigi · São Paulo, SP</p></footer>
    <nav className="mobile-nav" aria-label="Navegação principal"><a href="#inicio"><Home size={21}/><span>Início</span></a><a href="#colecoes"><Menu size={21}/><span>Categorias</span></a><button disabled title="Em preparação"><Heart size={21}/><span>Favoritos</span></button><button disabled title="Em preparação"><ShoppingBag size={21}/><span>Carrinho</span></button></nav>
  </>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
