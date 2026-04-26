import api from './axios';
import { Session, SessionPayload, Stats } from '../types';

export const saveSession = (payload: SessionPayload) =>
  api.post<{ session: Session }>('/sessions', payload);

export const getSessions = (page = 1, limit = 20) =>
  api.get<{ sessions: Session[]; total: number; pages: number }>('/sessions', {
    params: { page, limit },
  });

export const getStats = () =>
  api.get<Stats>('/stats');
