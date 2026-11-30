import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cartTotal, whatsappUrl} from '../src/checkout.mjs';
const products = [{id:'a',name:'Estrela',price_cents:1990},{id:'b',name:'Tartaruga',price_cents:1090}];
const cart = [{id:'a',quantity:2,color:'Lilás',name:''},{id:'b',quantity:1,color:'Rosa',name:''}];
test('soma preços e quantidades em centavos',()=>assert.equal(cartTotal(cart,products),5070));
test('rejeita sacola vazia ou produto sem preço',()=>{assert.throws(()=>cartTotal([],products)); assert.throws(()=>cartTotal([{...cart[0],id:'missing'}],products));});
test('envia resumo para o WhatsApp sem marcar pagamento como confirmado',()=>{const u = new URL(whatsappUrl('5511999999999',cart,products)); assert.equal(u.hostname,'wa.me'); assert.match(u.searchParams.get('text'),/50,70/); assert.match(u.searchParams.get('text'),/comprovante/); assert.doesNotMatch(u.searchParams.get('text'),/pagamento confirmado/i);});
