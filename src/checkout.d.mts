type Item = { id: string; quantity: number; color: string; name: string };
type Product = { id: string; name: string; price_cents: number };
export function cartTotal(items: Item[], products: Product[]): number;
export function whatsappUrl(phone: string, items: Item[], products: Product[]): string;
