import {
  BookOpen, Briefcase, Car, CircleEllipsis, Coffee, CreditCard, Droplets, Dumbbell, Fuel, Gamepad2, Gift,
  GraduationCap, HandCoins, HeartPulse, House, Landmark, Laptop, PartyPopper, PawPrint, PiggyBank, Plane,
  Repeat, RotateCcw, Shirt, ShoppingBag, ShoppingCart, Smartphone, Sparkles, Store, Tag, Target, TrendingUp,
  Umbrella, Utensils, Wallet, Wifi, Wrench, Zap, Baby, type LucideIcon,
} from 'lucide-react';

/** Ícones disponíveis para categorias (nomes guardados no banco). */
export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  home: House,
  utensils: Utensils,
  'shopping-cart': ShoppingCart,
  car: Car,
  'heart-pulse': HeartPulse,
  'graduation-cap': GraduationCap,
  'party-popper': PartyPopper,
  repeat: Repeat,
  zap: Zap,
  shirt: Shirt,
  'shopping-bag': ShoppingBag,
  'paw-print': PawPrint,
  landmark: Landmark,
  sparkles: Sparkles,
  plane: Plane,
  gift: Gift,
  'hand-coins': HandCoins,
  briefcase: Briefcase,
  laptop: Laptop,
  'trending-up': TrendingUp,
  store: Store,
  'rotate-ccw': RotateCcw,
  wallet: Wallet,
  baby: Baby,
  dumbbell: Dumbbell,
  fuel: Fuel,
  smartphone: Smartphone,
  wifi: Wifi,
  droplets: Droplets,
  'gamepad-2': Gamepad2,
  'book-open': BookOpen,
  coffee: Coffee,
  tag: Tag,
  target: Target,
  'piggy-bank': PiggyBank,
  umbrella: Umbrella,
  wrench: Wrench,
  'circle-ellipsis': CircleEllipsis,
  'credit-card': CreditCard,
};

export function CategoryIcon({ name, className }: { name: string | null | undefined; className?: string }) {
  const Icon = (name && CATEGORY_ICON_MAP[name]) || Tag;
  return <Icon className={className} aria-hidden />;
}

/** Selo redondo com o ícone da categoria na cor dela. */
export function CategoryBadge({ icon, color, size = 32 }: { icon: string | null | undefined; color: string | null | undefined; size?: number }) {
  const c = color ?? '#94a3b8';
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-xl"
      style={{ width: size, height: size, background: `color-mix(in srgb, ${c} 16%, transparent)`, color: c }}
    >
      <CategoryIcon name={icon} className="size-[55%]" />
    </span>
  );
}
