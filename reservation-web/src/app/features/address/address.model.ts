export interface Address {
  id: number;
  street: string;
  houseNumber: string;
  flatNumber: string;
  city: string;
  postalCode: string;
}

export interface AddressRequest {
  street: string;
  houseNumber: string;
  flatNumber: string;
  city: string;
  postalCode: string;
}

export function formatAddress(a: Address): string {
  return `${a.street} ${a.houseNumber}/${a.flatNumber} ${a.city} ${a.postalCode}`;
}
