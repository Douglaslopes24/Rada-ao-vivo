export const APP_NAME = 'Finance Control';

export const PAYMENT_METHODS = ['pix', 'debit_card', 'credit_card', 'cash', 'bank_slip', 'transfer', 'auto_debit', 'other'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  pix: 'Pix',
  debit_card: 'Cartão de débito',
  credit_card: 'Cartão de crédito',
  cash: 'Dinheiro',
  bank_slip: 'Boleto',
  transfer: 'Transferência',
  auto_debit: 'Débito automático',
  other: 'Outro',
};

/** Meios de pagamento que não passam pelo cartão de crédito. */
export const DIRECT_PAYMENT_METHODS = PAYMENT_METHODS.filter((m) => m !== 'credit_card');

export const ROUNDING_LABEL = {
  first: 'Diferença de centavos na 1ª parcela',
  last: 'Diferença de centavos na última parcela',
  spread: 'Distribuir 1 centavo nas primeiras parcelas',
} as const;

/** Quantos meses à frente as recorrências são geradas (cobre a visão de 36 meses). */
export const RECURRENCE_HORIZON_MONTHS = 36;

export const CATEGORY_COLORS = [
  '#0ea371',
  '#14b8a6',
  '#0ea5e9',
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#d946ef',
  '#ec4899',
  '#f43f5e',
  '#f97316',
  '#f59e0b',
  '#eab308',
  '#84cc16',
  '#64748b',
  '#78716c',
];

export const CARD_COLORS = ['#6d28d9', '#1d4ed8', '#0f766e', '#be123c', '#c2410c', '#334155', '#a16207', '#111827', '#7e22ce', '#0369a1'];

export const CATEGORY_ICONS = [
  'home',
  'utensils',
  'shopping-cart',
  'car',
  'heart-pulse',
  'graduation-cap',
  'party-popper',
  'repeat',
  'zap',
  'shirt',
  'shopping-bag',
  'paw-print',
  'landmark',
  'sparkles',
  'plane',
  'gift',
  'hand-coins',
  'briefcase',
  'laptop',
  'trending-up',
  'store',
  'rotate-ccw',
  'wallet',
  'baby',
  'dumbbell',
  'fuel',
  'smartphone',
  'wifi',
  'droplets',
  'gamepad-2',
  'book-open',
  'coffee',
  'tag',
  'target',
  'piggy-bank',
  'umbrella',
  'wrench',
  'circle-ellipsis',
] as const;
