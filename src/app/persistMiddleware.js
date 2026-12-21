// Bo'limlar bo'yicha saqlovchi, kvota xatolarida rollback qiluvchi va tablararo xabardor middleware
import { addToast } from '../features/ui/uiSlice';
import {
  clearAllMediaImages,
  collectImageRefsFromState,
  deleteImageRef,
} from '../utils/imageStore';
import { getSliceStorageKey, removeFromStorage, saveSliceToStorage } from '../utils/storage';
import {
  CLEAR_ALL_DATA,
  HYDRATE_ALL,
  HYDRATE_SLICE,
  PERSISTENT_KEYS,
  ROLLBACK_STATE,
} from './storeConstants';
import { broadcastTabEvent } from './tabSync';

const SKIP_PERSIST_ACTIONS = new Set([HYDRATE_SLICE, HYDRATE_ALL, ROLLBACK_STATE]);

let lastPersistOutcome = { ok: true, isQuotaError: false, error: '' };
let suppressSuccessToastUntil = 0;

export function getLastPersistOutcome() {
  return { ...lastPersistOutcome };
}

export function resetLastPersistOutcome() {
  lastPersistOutcome = { ok: true, isQuotaError: false, error: '' };
}

// Redux action yuborish va saqlash natijasini tekshirish uchun yordamchi
export function dispatchMutation(dispatch, action) {
  resetLastPersistOutcome();
  dispatch(action);
  return getLastPersistOutcome();
}

function buildPersistentSnapshot(state) {
  const snap = {};
  PERSISTENT_KEYS.forEach((key) => {
    snap[key] = state[key];
  });
  return snap;
}

function getBusinessRuleError(prevState, action) {
  const actionType = String(action?.type || '');
  const closings = prevState?.cashbox?.closings || [];
  const isClosed = (dateStr) => Boolean(dateStr && closings.some((c) => c.date === dateStr));

  const checkDates = (dates) => {
    const lockedDate = dates.find((d) => isClosed(d));
    if (lockedDate) {
      return `${lockedDate} sanasi uchun kassa smenasi yopilgan — ushbu kunga oid yozuvlarni qo'shib, tahrirlab yoki o'chirib bo'lmaydi.`;
    }
    return '';
  };

  if (actionType === 'cashbox/addShiftClosing') {
    const d = action.payload?.date;
    if (isClosed(d)) {
      return `${d} sanasi uchun smena allaqachon yopilgan.`;
    }
  } else if (actionType === 'payments/addPayment') {
    return checkDates([action.payload?.date]);
  } else if (actionType === 'payments/updatePayment') {
    const existing = prevState?.payments?.items?.find((p) => p.id === action.payload?.id);
    return checkDates([existing?.date, action.payload?.date]);
  } else if (actionType === 'payments/deletePayment') {
    const existing = prevState?.payments?.items?.find((p) => p.id === action.payload);
    return checkDates([existing?.date]);
  } else if (actionType === 'expenses/addExpense') {
    return checkDates([action.payload?.date]);
  } else if (actionType === 'expenses/updateExpense') {
    const existing = prevState?.expenses?.items?.find((e) => e.id === action.payload?.id);
    return checkDates([existing?.date, action.payload?.date]);
  } else if (actionType === 'expenses/deleteExpense') {
    const existing = prevState?.expenses?.items?.find((e) => e.id === action.payload);
    const lockErr = checkDates([existing?.date]);
    if (lockErr) return lockErr;

    const linkedMov = prevState?.warehouse?.movements?.find(
      (m) => m.expenseId === action.payload && m.type === 'kirim'
    );
    if (linkedMov) {
      const item = prevState?.warehouse?.items?.find((i) => i.id === linkedMov.itemId);
      if (item && item.currentStock < linkedMov.quantity) {
        return `"${item.name}" mahsulotining ushbu kirimidan (${linkedMov.quantity} ${item.unit}) bir qismi allaqachon chiqim qilingan (qoldiq: ${item.currentStock} ${item.unit}), shu sababli xarajatni o'chirib bo'lmaydi.`;
      }
    }
  } else if (actionType === 'cashbox/addManualCashTransaction') {
    return checkDates([action.payload?.date]);
  } else if (actionType === 'cashbox/updateManualCashTransaction') {
    const existing = prevState?.cashbox?.transactions?.find((t) => t.id === action.payload?.id);
    return checkDates([existing?.date, action.payload?.date]);
  } else if (actionType === 'cashbox/deleteCashTransaction') {
    const existing = prevState?.cashbox?.transactions?.find((t) => t.id === action.payload);
    return checkDates([existing?.date]);
  }

  return '';
}

export const persistMiddleware = (storeApi) => (next) => (action) => {
  // Saqlash xatolik bergan zahoti ortidan keladigan soxta "muvaffaqiyatli" toastni to'sish
  if (
    action?.type === 'ui/addToast' &&
    action.payload?.type === 'success' &&
    Date.now() < suppressSuccessToastUntil
  ) {
    suppressSuccessToastUntil = 0;
    return action;
  }

  const prevState = storeApi.getState();

  const ruleError = getBusinessRuleError(prevState, action);
  if (ruleError) {
    lastPersistOutcome = { ok: false, isQuotaError: false, error: ruleError };
    suppressSuccessToastUntil = Date.now() + 300;
    storeApi.dispatch(addToast({ message: ruleError, type: 'error' }));
    return action;
  }

  const result = next(action);
  const nextState = storeApi.getState();

  const actionType = String(action?.type || '');

  // UI mavzu o'zgarsa faqat boshqa tablarga xabar beriladi, asosiy ma'lumotlar yozilmaydi
  if (actionType === 'ui/toggleTheme' || actionType === 'ui/setTheme') {
    broadcastTabEvent('theme_changed', { theme: nextState.ui.theme });
    return result;
  }

  // Logout bo'lsa boshqa ochiq tablarda ham chiqarish
  if (actionType === 'auth/logoutAdmin' && !action?.meta?.fromTabSync) {
    broadcastTabEvent('auth_logout', {});
    return result;
  }

  if (
    SKIP_PERSIST_ACTIONS.has(actionType) ||
    actionType.startsWith('ui/') ||
    actionType.startsWith('auth/')
  ) {
    return result;
  }

  const changedKeys =
    actionType === CLEAR_ALL_DATA
      ? [...PERSISTENT_KEYS]
      : PERSISTENT_KEYS.filter((key) => prevState[key] !== nextState[key]);

  if (changedKeys.length === 0) {
    return result;
  }

  // Har bir o'zgargan bo'limni alohida kalitga saqlash va xatolikda zaxiraga qaytarish
  const writtenKeys = [];
  for (const key of changedKeys) {
    const storageKey = getSliceStorageKey(key);
    let hadPrev = false;
    let prevRaw = null;
    try {
      prevRaw = window.localStorage.getItem(storageKey);
      hadPrev = prevRaw !== null;
    } catch {
      hadPrev = false;
    }

    const res = saveSliceToStorage(key, nextState[key]);
    if (!res.ok) {
      // Oldin yozilgan bo'limlarni orqaga qaytarish
      writtenKeys.forEach((item) => {
        try {
          if (item.hadPrev) {
            window.localStorage.setItem(item.storageKey, item.prevRaw);
          } else {
            removeFromStorage(item.storageKey);
          }
        } catch {
          // ignore
        }
      });

      // Redux holatini saqlashdan oldingi holatga qaytarish
      storeApi.dispatch({
        type: ROLLBACK_STATE,
        payload: buildPersistentSnapshot(prevState),
      });

      lastPersistOutcome = res;
      suppressSuccessToastUntil = Date.now() + 300;
      storeApi.dispatch(
        addToast({
          message: res.error || "Xotira to'lgan! Ma'lumot saqlanmadi.",
          type: 'error',
        })
      );
      return result;
    }

    writtenKeys.push({ key, storageKey, hadPrev, prevRaw });
  }

  lastPersistOutcome = { ok: true, isQuotaError: false, error: '' };
  broadcastTabEvent('slices_updated', { keys: changedKeys });

  // O'chirilgan yoki almashtirilgan idb:// rasmlarni tozalash
  if (actionType === CLEAR_ALL_DATA) {
    clearAllMediaImages();
  } else {
    const prevRefs = collectImageRefsFromState(prevState);
    const nextRefs = collectImageRefsFromState(nextState);
    prevRefs.forEach((ref) => {
      if (!nextRefs.has(ref)) {
        deleteImageRef(ref);
      }
    });
  }

  return result;
};
