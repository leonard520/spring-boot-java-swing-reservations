export interface Reservation {
  id: number;
  reservationStatus: {
    id: number;
    status: string;
  };
  payment: {
    id: number;
    paymentMethod: {
      id: number;
      name: string;
    };
    value: number;
    dateOfPayment: string;
  };
  client: {
    id: number;
    name: string;
    surname: string;
    pesel: string;
    phoneNumber: string;
    email: string;
  };
  fromDate: string;
  toDate: string;
  reservationDate: string;
  amount: number;
}

export interface ReservationRequest {
  reservationStatusId: number;
  paymentId: number;
  clientId: number;
  fromDate: string;
  toDate: string;
  amount: number;
}
