export interface RoomReservation {
  roomId: number;
  reservationId: number;
  room: {
    id: number;
    numberOfPeople: number;
    description: string;
  };
  reservation: {
    id: number;
    clientName: string;
    fromDate: string;
    toDate: string;
  };
  roomPrice: number;
}

export interface RoomReservationRequest {
  roomId: number;
  reservationId: number;
  roomPrice: number;
}

export interface RoomReservationDeleteRequest {
  roomId: number;
  reservationId: number;
}
