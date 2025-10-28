export interface ChargeItem {
  itemId: string;
  description?: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface CheckoutLinkProps {
  mode: "staging" | "production";
  merchantCode: string;
  secureKey: string;
  customerProfileId: string;
  customerName?: string;
  customerEmail?: string;
  customerMobile?: string;
  returnUrl: string;
  items: ChargeItem[];
  language?: "en-gb" | "ar-eg";
  paymentExpiry?: number;
  authCaptureModePayment?: boolean;
}
