export interface Client {
  id: number;
  name: string;
  surname: string;
  pesel: string;
  phoneNumber: string;
  email: string;
  address: {
    id: number;
    street: string;
    houseNumber: string;
    flatNumber: string;
    city: string;
    postalCode: string;
  };
}

export interface ClientRequest {
  name: string;
  surname: string;
  pesel: string;
  phoneNumber: string;
  email: string;
  addressId: number;
}

export function formatClient(c: Client): string {
  return `${c.name} ${c.surname}`;
}
