export interface Payment {
  id: number;
  paymentMethod: {
    id: number;
    name: string;
  };
  value: number;
  dateOfPayment: string;
}

export interface PaymentRequest {
  paymentMethodId: number;
  value: number;
  dateOfPayment: string;
}
