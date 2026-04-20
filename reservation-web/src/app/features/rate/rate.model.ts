export interface Rate {
  id: number;
  room: {
    id: number;
    numberOfPeople: number;
    description: string;
  };
  roomType: {
    id: number;
    description: string;
    multiplier: number;
  };
  defaultRate: number;
}

export interface RateRequest {
  roomId: number;
  roomTypeId: number;
  defaultRate: number;
}
