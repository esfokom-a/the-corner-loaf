export type Contact = { customer: string; contact: string };
export type OrderItem = {
  key: string;
  bake: string;
  quantity: number;
  unitPrice: number;
  unavailable?: boolean;
};
export type Order = Contact & {
  items: OrderItem[];
  pickup: string;
  pickupTime: string;
  missingItems?: boolean;
};
export type Availability = { times: string[]; noDates: boolean };
export type Issue = [field: HTMLElement, message: string];
