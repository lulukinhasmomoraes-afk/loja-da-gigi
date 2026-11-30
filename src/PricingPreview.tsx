import React from 'react';
import { calculateProductionPrice, type ProductionPriceResult } from './pricing.mjs';

const fields = [
  ['partGrams', 'Peça (g)', '0'], ['supportGrams', 'Suportes (g)', '0'],
  ['purgeGrams', 'Purga e torre (g)', '0'], ['filamentPrice', 'Filamento (R$/kg)', '80'],
  ['minutes', 'Tempo de impressão (min)', '60'], ['units', 'Unidades por placa', '1'],
  ['power', 'Potência média estimada (W)', '100'], ['energyPrice', 'Energia (R$/kWh)', '1'],
  ['maintenance', 'Manutenção (R$/hora)', '0.50'], ['failures', 'Falhas estimadas (%)', '10'],
  ['packaging', 'Embalagem por unidade (R$)', '1.50'], ['accessories', 'Acessórios por unidade (R$)', '0'],
  ['labor', 'Mão de obra por unidade (R$)', '0'], ['other', 'Outros custos por unidade (R$)', '0'],
  ['margin', 'Margem desejada (%)', '70'], ['fees', 'Taxas sobre a venda (%)', '0'],
] as const;

type Field = (typeof fields)[number][0];
const currency = (cents: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
const initial = Object.fromEntries(fields.map(([key, , value]) => [key, value])) as Record<Field, string>;

export default function PricingPreview({ onBack }: { onBack: () => void }) {
  const [values, setValues] = React.useState(initial);
  const [result, setResult] = React.useState<ProductionPriceResult | null>(null);
  const [error, setError] = React.useState('');
  const [name, setName] = React.useState('');
  const [category, setCategory] = React.useState('sensoriais');
  const [material, setMaterial] = React.useState('PLA');
  const [color, setColor] = React.useState('Branco');
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState('');
  const number = (key: Field) => values[key].trim() === '' ? NaN : Number(values[key].replace(',', '.'));
  const scaled = (key: Field, factor: number) => Math.round(number(key) * factor);
  function pricingInput() {
    const units = number('units');
    if (!Number.isSafeInteger(units) || units < 1) throw new RangeError('Informe uma quantidade inteira de unidades por placa.');
    if (!(number('partGrams') > 0) || !(number('minutes') > 0)) throw new RangeError('Informe o peso da peça e o tempo de impressão.');
    const filament = { material, color, partMilligrams: scaled('partGrams', 1000),
      supportMilligrams: scaled('supportGrams', 1000), purgeMilligrams: scaled('purgeGrams', 1000), centsPerKg: scaled('filamentPrice', 100) };
    const common = { seconds: scaled('minutes', 60), units, powerWatts: number('power'),
      energyCentsPerKwh: scaled('energyPrice', 100), maintenanceCentsPerHour: scaled('maintenance', 100),
      failureBps: scaled('failures', 100), packagingCents: scaled('packaging', 100),
      accessoriesCents: scaled('accessories', 100), laborCents: scaled('labor', 100),
      otherCents: scaled('other', 100), marginBps: scaled('margin', 100), feesBps: scaled('fees', 100) };
    const local = { ...common, filaments: [{ milligrams: filament.partMilligrams + filament.supportMilligrams + filament.purgeMilligrams, centsPerKg: filament.centsPerKg }] };
    return { calculation: calculateProductionPrice(local), estimate: { ...common, filaments: [filament], dataQuality: 'estimate' } };
  }
  function calculate(event: React.FormEvent) {
    event.preventDefault();
    try {
      setResult(pricingInput().calculation);
      setError('');
      setSaved('');
    } catch (cause) {
      setResult(null);
      setError(cause instanceof Error ? cause.message : 'Não foi possível calcular.');
    }
  }
  async function saveDraft() {
    try {
      if (!name.trim()) throw new Error('Informe o nome do produto.');
      const { calculation, estimate } = pricingInput();
      setResult(calculation);
      setSaving(true); setError(''); setSaved('');
      const response = await fetch('/api/admin/products', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, categoryId: category, estimate }) });
      if (!response.ok) throw new Error('Cadastro indisponível. A administração e o banco ainda precisam ser configurados.');
      const body = await response.json().catch(() => null);
      if (!body || body.status !== 'draft') throw new Error('Não foi possível confirmar o cadastro.');
      setSaved('Produto salvo como rascunho. Ele ainda precisa de validação.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível salvar.');
    } finally { setSaving(false); }
  }
  return <section className="products pricing-panel">
    <p className="eyebrow">PRECIFICAÇÃO</p><h2>Calcular custo de produção</h2>
    <p>Calculadora em preparação. O cadastro depende da configuração segura do painel e do banco.</p>
    <p>Informe o consumo total da placa, incluindo suportes e purga. A energia é uma estimativa.</p>
    <form onSubmit={calculate}>
      <div className="pricing-grid product-inputs">
        <label>Nome do produto<input value={name} maxLength={120} onChange={event => setName(event.target.value)} /></label>
        <label>Categoria<select value={category} onChange={event => setCategory(event.target.value)}>
          <option value="sensoriais">Sensoriais</option><option value="chaveiros">Chaveiros</option><option value="cozinha">Cozinha criativa</option><option value="gamer">Gamer e tecnologia</option><option value="organizacao">Organização</option>
        </select></label>
        <label>Material<input value={material} maxLength={60} onChange={event => setMaterial(event.target.value)} /></label>
        <label>Cor<input value={color} maxLength={40} onChange={event => setColor(event.target.value)} /></label>
      </div>
      <div className="pricing-grid">{fields.map(([key, label]) => <label key={key}>{label}
        <input type="number" min="0" step={key === 'units' || key === 'power' ? '1' : 'any'} required value={values[key]}
          onChange={event => { setValues(current => ({ ...current, [key]: event.target.value })); setResult(null); }} />
      </label>)}</div>
      <button className="primary" type="submit">Calcular</button>
      <button className="back-button" type="button" disabled={saving} onClick={saveDraft}>{saving ? 'Salvando…' : 'Salvar rascunho'}</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {saved && <p role="status">{saved}</p>}
    {result && <div className="pricing-result" role="status"><h3>Resultado estimado</h3>
      <p>Filamento por placa: {currency(result.filamentCentsPerBatch)}</p>
      <p>Energia por placa: {currency(result.energyCentsPerBatch)} · {result.energyKwhEstimate.toFixed(3)} kWh</p>
      <p>Manutenção por placa: {currency(result.maintenanceCentsPerBatch)}</p>
      <p>Custo total por unidade: <strong>{currency(result.totalCents)}</strong></p>
      <p>Preço mínimo para a margem: <strong>{currency(result.minimumPriceCents)}</strong></p>
      <p>Preço sugerido terminado em ,90: <strong>{currency(result.recommendedPriceCents)}</strong></p>
    </div>}
    <button className="back-button" type="button" onClick={onBack}>Voltar à loja</button>
  </section>;
}
