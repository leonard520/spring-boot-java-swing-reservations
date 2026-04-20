export interface Room {
  id: number;
  roomStatus: {
    id: number;
    status: string;
    statusDescription: string;
  };
  numberOfPeople: number;
  description: string;
}

export interface RoomRequest {
  roomStatusId: number;
  numberOfPeople: number;
  description: string;
}
