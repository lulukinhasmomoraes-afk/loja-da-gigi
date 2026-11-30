import React from 'react';
import { Camera, ImagePlus } from 'lucide-react';
import { calculateProductionPrice } from './pricing.mjs';

const money = (cents: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);

export default function PricingPreview({ onBack }: { onBack: () => void }) {
  const [name, setName] = React.useState('');
  const [weight, setWeight] = React.useState('');
  const [photo, setPhoto] = React.useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = React.useState('');
  const [photoError, setPhotoError] = React.useState('');

  React.useEffect(() => {
    if (!photo) { setPhotoUrl(''); return; }
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const grams = Number(weight.replace(',', '.'));
  let suggested: number | null = null;
  if (weight.trim() && Number.isFinite(grams) && grams > 0 && grams <= 10000) {
    try {
      suggested = calculateProductionPrice({
        filaments: [{ milligrams: Math.ceil(grams * 1000), centsPerKg: 8000 }],
        seconds: 3600, powerWatts: 100, energyCentsPerKwh: 100,
        maintenanceCentsPerHour: 50, failureBps: 1000, units: 1,
        packagingCents: 150, accessoriesCents: 0, laborCents: 0,
        otherCents: 0, marginBps: 7000, feesBps: 0,
      }).recommendedPriceCents;
    } catch { suggested = null; }
  }

  function choosePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setPhotoError('');
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setPhotoError('Escolha uma imagem de até 10 MB.');
      event.target.value = '';
      return;
    }
    setPhoto(file);
  }

  return <section className="products pricing-panel simple-product">
    <p className="eyebrow">ÁREA DA GIGI</p>
    <h2>Vamos criar um produto?</h2>
    <p>Mostre sua criação, dê um nome e coloque o peso que apareceu na balança.</p>
    <div className="simple-product-form">
      <label className="photo-picker">
        {photoUrl ? <img src={photoUrl} alt="Prévia da foto do produto" /> : <span><ImagePlus size={32} aria-hidden="true" /><strong>Adicionar uma foto</strong><small>Toque para tirar ou escolher uma foto</small></span>}
        <input type="file" accept="image/*" capture="environment" onChange={choosePhoto} aria-label="Tirar ou escolher foto do produto" />
      </label>
      {photoUrl && <span className="photo-change"><Camera size={16} aria-hidden="true" /> Toque na foto para trocar</span>}
      {photoError && <p role="alert">{photoError}</p>}
      <label>Nome da criação<input value={name} maxLength={120} placeholder="Ex.: Gatinho porta-recados" onChange={event => setName(event.target.value)} /></label>
      <label>Peso da peça (gramas)<input type="number" inputMode="decimal" min="0.001" max="10000" step="any" value={weight} placeholder="Ex.: 25" onChange={event => setWeight(event.target.value)} /></label>
      <div className="simple-price" aria-live="polite"><span>Preço sugerido</span><strong>{suggested === null ? 'R$ —' : money(suggested)}</strong><small>Uma estimativa para um adulto conferir.</small></div>
      <button className="primary" type="button" disabled>Enviar para aprovação</button>
      <p className="setup-note">Prévia: o envio de foto e o cadastro ainda estão sendo preparados. Nada será publicado por este botão.</p>
    </div>
    <details className="pricing-assumptions"><summary>Como o preço é estimado?</summary><p>Por enquanto, usamos PLA a R$ 80/kg, uma hora de impressão por peça, potência média de 100 W, energia a R$ 1/kWh, manutenção de R$ 0,50 por hora, reserva de 10% para falhas, embalagem de R$ 1,50 e margem de 70%. O peso informado é apenas o da peça: suportes, purga, acessórios e tempo real podem alterar o custo. Um adulto precisa conferir esses dados antes da venda.</p></details>
    <button className="back-button" type="button" onClick={onBack}>Voltar à loja</button>
  </section>;
}
