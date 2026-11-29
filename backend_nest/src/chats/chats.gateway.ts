import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatsGateway implements OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private getAllRoomsUserCounts(): Record<string, number> {
    const rooms = this.server.sockets.adapter.rooms;
    const counts: Record<string, number> = {};

    for (const [roomId, socketSet] of rooms.entries()) {
      counts[roomId] = socketSet.size;
    }
    return counts;
  }

  ////////////////////////////////////////////////////////////////////////////////////

  private broadcastRoomUserCount(roomId: string) {
    const room = this.server.sockets.adapter.rooms.get(roomId);
    const count = room ? room.size : 0;
    this.server.to(roomId).emit('room_users_count', { roomId, count });
    this.server.emit('all_rooms_counts', this.getAllRoomsUserCounts());
  }

  ////////////////////////////////////////////////////////////////////////////////////

  handleDisconnect(client: Socket) {
    const roomId = client.data.roomId as string | undefined;
    if (roomId) {
      this.broadcastRoomUserCount(roomId);
    }
  }

  ////////////////////////////////////////////////////////////////////////////////////

  @SubscribeMessage('get_all_counts')
  handleGetAllCounts(@ConnectedSocket() client: Socket) {
    client.emit('all_rooms_counts', this.getAllRoomsUserCounts());
  }

  ////////////////////////////////////////////////////////////////////////////////////

  //  특정 채팅방 입장
  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    await client.join(data.roomId);
    client.data.roomId = data.roomId;
    this.broadcastRoomUserCount(data.roomId);
  }

  ////////////////////////////////////////////////////////////////////////////////////

  // 특정 채팅방 퇴장
  @SubscribeMessage('leave_room')
  async handleLeaveRoom(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    await client.leave(data.roomId);
    client.data.roomId = undefined;
    this.broadcastRoomUserCount(data.roomId);
  }

  ////////////////////////////////////////////////////////////////////////////////////

  //  메시지 생성 브로드캐스트
  notifyNewMessage(roomId: string, message: any) {
    this.server.to(roomId).emit('new_message', message);
  }

  ////////////////////////////////////////////////////////////////////////////////////

  // 메시지 삭제 브로드캐스트
  notifyDeleteMessage(roomId: string, messageId: string) {
    this.server.to(roomId).emit('delete_message', { messageId });
  }
}
