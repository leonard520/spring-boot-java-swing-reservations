export interface RoomStatus {
  id: number;
  status: string;
  statusDescription: string;
}

export interface RoomStatusRequest {
  status: string;
  statusDescription: string;
}

export function formatRoomStatus(rs: RoomStatus): string {
  return `${rs.status} ${rs.statusDescription}`;
}
