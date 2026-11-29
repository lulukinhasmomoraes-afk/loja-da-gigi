import React from 'react';
import { createRoot } from 'react-dom/client';
import { Heart, Home, Menu, Package, Search, ShoppingBag, Sparkles } from 'lucide-react';
import './style.css';

function App() {
  const [query, setQuery] = React.useState('');
  return <>
    <header className="header"><div className="header-inner"><a className="logo" href="#inicio" aria-label="Loja da Gigi, início">gigi<span>.</span></a><span className="header-caption">Imagine. Crie. Encante.</span><a className="header-link" href="#colecoes">Conheça a loja <span aria-hidden="true">↗</span></a></div></header>
    <main id="inicio">
      <div className="search-wrap"><Search size={19} aria-hidden="true"/><input aria-label="Buscar produtos" value={query} onChange={event => setQuery(event.target.value)} placeholder="O que você está procurando?" /></div>
      <section className="hero" aria-labelledby="hero-title"><div className="hero-copy"><p className="eyebrow"><Sparkles size={15} aria-hidden="true"/> CRIATIVIDADE EM CADA DETALHE</p><h1 id="hero-title">Ideias que ganham <em>forma.</em></h1><p>Pequenas criações, grandes possibilidades. Uma loja feita para imaginar, criar e encantar.</p><a className="primary" href="#colecoes">Explorar coleções <span aria-hidden="true">↗</span></a></div><div className="hero-illustration" aria-label="Espaço reservado para o mascote oficial"><span>Imagine.</span><span>Crie.</span><span>Encante.</span></div></section>
      <section className="collections" id="colecoes"><div className="section-heading"><div><p className="eyebrow">PARA SE INSPIRAR</p><h2>Explore por categoria</h2></div></div><div className="category-list"><a href="#produtos">Sensoriais <span>↗</span></a><a href="#produtos">Chaveiros <span>↗</span></a><a href="#produtos">Casa criativa <span>↗</span></a><a href="#produtos">Gamer & tecnologia <span>↗</span></a><a href="#produtos">Organização <span>↗</span></a></div></section>
      <section className="products" id="produtos"><div className="section-heading"><div><p className="eyebrow">FEITO COM CRIATIVIDADE</p><h2>Nossas criações</h2></div></div><div className="empty"><div className="empty-icon"><Package size={23}/></div><h3>{query ? 'Nenhum produto encontrado' : 'Estamos preparando novidades'}</h3><p>{query ? 'Experimente buscar por outro termo.' : 'Nossas criações estão em fase de preparação e estarão disponíveis após validação.'}</p></div></section>
      <section className="service"><div><p className="eyebrow">FEITO PERTO DE VOCÊ</p><h2>Uma ideia de cada vez.</h2><p>Produção sob encomenda no Tatuapé, em São Paulo. Retirada e entregas locais serão combinadas com um responsável.</p></div><span className="service-mark" aria-hidden="true">✳</span></section>
    </main><footer><div><a className="logo" href="#inicio">gigi<span>.</span></a><p>Imagine. Crie. Encante.</p></div><p>Loja da Gigi · São Paulo, SP</p></footer>
    <nav className="mobile-nav" aria-label="Navegação principal"><a href="#inicio"><Home size={21}/><span>Início</span></a><a href="#colecoes"><Menu size={21}/><span>Categorias</span></a><button disabled title="Em preparação"><Heart size={21}/><span>Favoritos</span></button><button disabled title="Em preparação"><ShoppingBag size={21}/><span>Carrinho</span></button></nav>
  </>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
