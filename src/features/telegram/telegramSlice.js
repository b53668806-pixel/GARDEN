import { createSlice } from '@reduxjs/toolkit';
import {
  formatTelegramTemplate,
  sendTelegramMessage,
  sendTelegramPhoto,
} from '../../utils/telegramApi';

// Telegram Bot sozlamalari, rasm biriktirish, shablonlar va yuborilgan xabarlar tarixi slice'i
const telegramSlice = createSlice({
  name: 'telegram',
  initialState: {
    botToken: '',
    chatId: '',
    defaultPhoto: '',
    attachPhoto: true,
    toggles: {
      onApplication: true,
      onPayment: true,
      onDebtorReminder: true,
      onAbsent: true,
    },
    templates: {
      onApplication: '',
      onPayment: '',
      onDebtorReminder: '',
      onAbsent: '',
    },
    history: [],
  },
  reducers: {
    saveTelegramConfig(state, action) {
      const { botToken, chatId, defaultPhoto, attachPhoto, toggles, templates } = action.payload;
      if (botToken !== undefined) state.botToken = botToken;
      if (chatId !== undefined) state.chatId = chatId;
      if (defaultPhoto !== undefined) state.defaultPhoto = defaultPhoto;
      if (attachPhoto !== undefined) state.attachPhoto = Boolean(attachPhoto);
      if (toggles) state.toggles = { ...state.toggles, ...toggles };
      if (templates) state.templates = { ...state.templates, ...templates };
    },
    addTelegramLog(state, action) {
      state.history.unshift({
        id: `tg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        sentAt: new Date().toISOString(),
        ...action.payload,
      });
      // Tarixni oxirgi 100 ta yozuv bilan cheklash
      if (state.history.length > 100) {
        state.history = state.history.slice(0, 100);
      }
    },
    clearTelegramHistory(state) {
      state.history = [];
    },
  },
});

export const { saveTelegramConfig, addTelegramLog, clearTelegramHistory } = telegramSlice.actions;

// Hodisa bo'yicha Telegram xabar (va rasm) yuboruvchi thunk
export function dispatchTelegramNotification({
  eventKey,
  eventLabel,
  variables,
  customText,
  photo,
  forceTextOnly = false,
}) {
  return async (dispatch, getState) => {
    const { telegram } = getState();
    // Agar ushbu hodisa uchun toggle o'chirilgan bo'lsa yuborilmaydi
    if (eventKey && eventKey !== 'test' && eventKey !== 'custom' && !telegram.toggles?.[eventKey]) {
      return { ok: false, disabled: true };
    }

    const template = customText || telegram.templates?.[eventKey] || '';
    const text = formatTelegramTemplate(template, variables);
    const photoToSend = forceTextOnly
      ? ''
      : photo || (telegram.attachPhoto ? telegram.defaultPhoto : '');

    const res = photoToSend
      ? await sendTelegramPhoto({
          token: telegram.botToken,
          chatId: telegram.chatId,
          photo: photoToSend,
          caption: text,
        })
      : await sendTelegramMessage({
          token: telegram.botToken,
          chatId: telegram.chatId,
          text,
        });

    const historyPhoto =
      photoToSend && /^https?:\/\//i.test(photoToSend) ? photoToSend : '';

    dispatch(
      addTelegramLog({
        eventLabel: eventLabel || eventKey || 'Xabar',
        recipient: variables?.ota_ona || variables?.bola || telegram.chatId || 'Admin chat',
        message: text,
        hasPhoto: Boolean(photoToSend),
        photo: historyPhoto,
        status: res.ok ? 'Yuborildi' : res.skipped ? 'Sozlanmagan' : 'Xatolik',
        error: res.error || '',
      })
    );

    return res;
  };
}

export default telegramSlice.reducer;
