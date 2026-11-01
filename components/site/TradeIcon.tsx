import { Droplets, House, Leaf, Sparkles, Thermometer } from 'lucide-react';
import type { TradeIconKey } from '@/lib/site-content';

const ICONS = { droplets: Droplets, thermometer: Thermometer, house: House, leaf: Leaf, sparkles: Sparkles } as const;

export function TradeIcon({ name, size = 26 }: { name: TradeIconKey; size?: number }) {
  const Icon = ICONS[name];
  return <Icon size={size} aria-hidden="true" />;
}
