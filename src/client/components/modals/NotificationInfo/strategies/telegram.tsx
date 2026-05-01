import { Form, Input, Typography, message } from 'antd';
import React from 'react';
import { useEvent } from '../../../../hooks/useEvent';
import axios from 'axios';
import { AutoLoadingButton } from '../../../AutoLoadingButton';
import { get, last } from 'lodash-es';
import { useTranslation } from '@i18next-toolkit/react';

export const NotificationTelegram: React.FC = React.memo(() => {
  const { t } = useTranslation();
  const token = Form.useWatch(['payload', 'botToken']);
  const form = Form.useFormInstance();

  const getUpdatesUrl = (t: string = '<YOUR BOT TOKEN HERE>') =>
    `https://api.telegram.org/bot${t}/getUpdates`;

  const handleAutoGet = useEvent(async () => {
    try {
      const res = await axios.get(getUpdatesUrl(token));

      const update = last(get(res, ['data', 'result']));

      let chatId;
      if (get(update, 'channel_post')) {
        chatId = get(update, 'channel_post.chat.id');
      } else if (get(update, 'message')) {
        chatId = get(update, 'message.chat.id');
      }

      if (chatId) {
        form.setFieldValue(['payload', 'chatId'], String(chatId));
      } else {
        message.warning(
          t('No chat found. Send a message to the bot first, then retry.')
        );
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const detail =
          error.response?.data?.description ?? error.message;
        message.error(
          t('Failed to fetch chat ID: {{detail}}', { detail })
        );
      } else {
        message.error(
          t('Failed to fetch chat ID: {{detail}}', {
            detail: error instanceof Error ? error.message : String(error),
          })
        );
      }
    }
  });

  return (
    <>
      <Form.Item
        label={t('Bot Token')}
        name={['payload', 'botToken']}
        rules={[{ required: true }]}
      >
        <Input.Password />
      </Form.Item>
      <Typography.Paragraph className="text-neutral-500">
        {t('You can get a token from https://t.me/BotFather.')}
      </Typography.Paragraph>
      <Form.Item label={t('Chat ID')} required={true}>
        <div className="flex gap-2 overflow-hidden">
          <Form.Item
            className="flex-1"
            name={['payload', 'chatId']}
            noStyle={true}
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>

          {token && (
            <AutoLoadingButton onClick={handleAutoGet}>
              {t('Auto Fetch')}
            </AutoLoadingButton>
          )}
        </div>
      </Form.Item>
      <Typography.Paragraph className="text-neutral-500">
        {t("Support Direct Chat / Group / Channel's Chat ID")}
      </Typography.Paragraph>
      <Typography.Paragraph className="text-neutral-500">
        {t(
          'You can get your chat ID by sending a message to the bot and going to this URL to view the chat_id'
        )}
        :
      </Typography.Paragraph>
      <Typography.Link href={getUpdatesUrl(token)} target="_blank">
        {getUpdatesUrl('*'.repeat(token?.length ?? 0))}
      </Typography.Link>
    </>
  );
});
NotificationTelegram.displayName = 'NotificationTelegram';
