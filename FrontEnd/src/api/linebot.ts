import axios from 'axios';

const api = axios.create({
  baseURL: '/api/LineBot',
});

export interface BroadcastRequest {
  message: string;
}

export const linebotApi = {
  async broadcast(request: BroadcastRequest): Promise<void> {
    await api.post('/Broadcast', request);
  },
};
