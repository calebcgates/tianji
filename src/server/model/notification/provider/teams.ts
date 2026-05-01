import { NotificationProvider } from './type.js';
import { baseContentTokenizer } from '../token/index.js';
import axios from 'axios';
import dayjs from 'dayjs';

interface TeamsWebhookPayload {
  teamsWebhookUrl: string;
}

export const teams: NotificationProvider = {
  send: async (notification, title, message) => {
    const payload = notification.payload as unknown as TeamsWebhookPayload;
    const teamsWebhookUrl = payload.teamsWebhookUrl;

    const text = baseContentTokenizer.parse(message);

    try {
      await axios.post(teamsWebhookUrl, {
        notification,
        title,
        text,
        raw: message,
        time: dayjs().toISOString(),
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status ?? 'unknown';
        throw new Error(
          `Teams notification failed (HTTP ${status}): ${error.message}`
        );
      }
      throw error;
    }
  },
};
