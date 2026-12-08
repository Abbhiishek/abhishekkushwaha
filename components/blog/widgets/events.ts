// The story every widget in the Kafka vs RabbitMQ post shares: "Tiffin",
// a small food-delivery app. The same events and colours appear in every
// widget so a reader can follow one order through all of them.

export type EventType =
  | 'order.placed'
  | 'order.delivered'
  | 'payment.failed'
  | 'user.signup';

export const eventStyle: Record<
  EventType,
  { label: string; dot: string; chip: string }
> = {
  'order.placed': {
    label: 'order.placed',
    dot: 'bg-[#6FA55A]',
    chip: 'bg-[#6FA55A]/15 text-[#3F6B2E] ring-[#6FA55A]/40 dark:text-[#BCD6A0]',
  },
  'order.delivered': {
    label: 'order.delivered',
    dot: 'bg-[#3B82C4]',
    chip: 'bg-[#3B82C4]/15 text-[#1F5A91] ring-[#3B82C4]/40 dark:text-[#9CC7EE]',
  },
  'payment.failed': {
    label: 'payment.failed',
    dot: 'bg-[#E8553D]',
    chip: 'bg-[#E8553D]/15 text-[#B93D25] ring-[#E8553D]/40 dark:text-[#F4A898]',
  },
  'user.signup': {
    label: 'user.signup',
    dot: 'bg-[#D49A1F]',
    chip: 'bg-[#D49A1F]/15 text-[#8A6110] ring-[#D49A1F]/40 dark:text-[#EBC877]',
  },
};

/** Customers in the story. Kafka keys orders by customer. */
export const customers = ['Asha', 'Ben', 'Chen'] as const;

/** RabbitMQ brand orange, and a darker shade for text on light surfaces. */
export const RABBIT = '#FF6600';
export const RABBIT_INK = '#B84A00';
