// Telegram Bot API bilan ishlash uchun yordamchi funksiyalar (matn va rasm yuborish)
import { isIdbImageRef, resolveImageBlob, resolveImageUrl } from './imageStore';

// Shablondagi o'zgaruvchilarni haqiqiy qiymatlarga almashtirish
export function formatTelegramTemplate(template, variables = {}) {
  let result = String(template || '');
  Object.entries(variables).forEach(([key, val]) => {
    const pattern = new RegExp(`\\{${key}\\}`, 'g');
    result = result.replace(pattern, val !== undefined && val !== null ? String(val) : '');
  });
  return result;
}

// Base64 Data URL ni Blob obyektiga aylantirish (fayl sifatida sendPhoto ga yuborish uchun)
function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

// Telegram Bot API ga oddiy matnli xabar yuborish
export async function sendTelegramMessage({ token, chatId, text }) {
  const cleanToken = String(token || '').trim();
  const cleanChatId = String(chatId || '').trim();

  if (!cleanToken || !cleanChatId) {
    return {
      ok: false,
      skipped: true,
      error: "Telegram Bot Token yoki Chat ID kiritilmagan. Sozlamalar bo'limidan to'ldiring.",
    };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${cleanToken}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: cleanChatId,
        text: String(text || ''),
        parse_mode: 'HTML',
      }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        skipped: false,
        error: data?.description || `HTTP xatolik: ${response.status}`,
      };
    }

    return {
      ok: true,
      skipped: false,
      result: data.result,
    };
  } catch (err) {
    return {
      ok: false,
      skipped: false,
      error: err?.message || "Tarmoq xatoligi: Telegram serveriga ulanib bo'lmadi",
    };
  }
}

// Telegram Bot API ga rasm bilan xabar yuborish (URL yoki kompyuterdan yuklangan Data URL)
export async function sendTelegramPhoto({ token, chatId, photo, caption }) {
  const cleanToken = String(token || '').trim();
  const cleanChatId = String(chatId || '').trim();
  const cleanPhoto = String(photo || '').trim();

  if (!cleanToken || !cleanChatId) {
    return {
      ok: false,
      skipped: true,
      error: "Telegram Bot Token yoki Chat ID kiritilmagan. Sozlamalar bo'limidan to'ldiring.",
    };
  }

  if (!cleanPhoto) {
    return sendTelegramMessage({ token: cleanToken, chatId: cleanChatId, text: caption });
  }

  const safeCaption = String(caption || '').slice(0, 1024);

  try {
    let response;
    if (cleanPhoto.startsWith('data:image/') || isIdbImageRef(cleanPhoto)) {
      const blob = isIdbImageRef(cleanPhoto)
        ? await resolveImageBlob(cleanPhoto)
        : dataUrlToBlob(cleanPhoto);
      if (!blob) {
        return {
          ok: false,
          skipped: false,
          error: "Yuborish uchun saqlangan rasm topilmadi",
        };
      }
      const formData = new FormData();
      formData.append('chat_id', cleanChatId);
      formData.append('photo', blob, 'gardenkids-rasm.jpg');
      if (safeCaption) {
        formData.append('caption', safeCaption);
        formData.append('parse_mode', 'HTML');
      }
      response = await fetch(`https://api.telegram.org/bot${cleanToken}/sendPhoto`, {
        method: 'POST',
        body: formData,
      });
    } else {
      response = await fetch(`https://api.telegram.org/bot${cleanToken}/sendPhoto`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: cleanChatId,
          photo: cleanPhoto,
          caption: safeCaption,
          parse_mode: 'HTML',
        }),
      });
    }

    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        skipped: false,
        error: data?.description || `HTTP xatolik: ${response.status}`,
      };
    }

    return {
      ok: true,
      skipped: false,
      result: data.result,
    };
  } catch (err) {
    return {
      ok: false,
      skipped: false,
      error: err?.message || "Tarmoq xatoligi: Telegramga rasm yuborib bo'lmadi",
    };
  }
}

// Bot haqida ma'lumot olish (getMe — xabar yubormasdan faqat bot nomini tekshirish)
export async function fetchTelegramBotInfo(token) {
  const cleanToken = String(token || '').trim();
  if (!cleanToken) {
    return { ok: false, error: 'Bot Token kiritilmagan' };
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${cleanToken}/getMe`);
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.description || "Bot ma'lumotlarini olib bo'lmadi" };
    }

    // Botning joriy profil rasmini ham olishga harakat qilish
    let avatarUrl = '';
    try {
      const photosRes = await fetch(
        `https://api.telegram.org/bot${cleanToken}/getUserProfilePhotos?user_id=${data.result.id}&limit=1`
      );
      const photosData = await photosRes.json().catch(() => null);
      const sizes = photosData?.result?.photos?.[0];
      const bestPhoto = sizes?.[sizes.length - 1];
      if (bestPhoto?.file_id) {
        const fileRes = await fetch(
          `https://api.telegram.org/bot${cleanToken}/getFile?file_id=${bestPhoto.file_id}`
        );
        const fileData = await fileRes.json().catch(() => null);
        if (fileData?.ok && fileData?.result?.file_path) {
          avatarUrl = `https://api.telegram.org/file/bot${cleanToken}/${fileData.result.file_path}`;
        }
      }
    } catch {
      // Profil rasmi bo'lmasa xato bermaslik
    }

    return {
      ok: true,
      bot: data.result,
      avatarUrl,
    };
  } catch (err) {
    return { ok: false, error: err?.message || 'Tarmoq xatoligi' };
  }
}

// Har qanday rasmni (PNG/WEBP/JPG/URL) Telegram talab qilgan kvadrat JPEG Blob ga o'girish
function imageSourceToJpegBlob(src, size = 640) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#0f1115';
      ctx.fillRect(0, 0, size, size);

      // Rasmni markazdan kvadratga moslab joylash (cover)
      const scale = Math.max(size / img.width, size / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      const x = (size - w) / 2;
      const y = (size - h) / 2;
      ctx.drawImage(img, x, y, w, h);

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("JPEG rasm yaratib bo'lmadi"));
        },
        'image/jpeg',
        0.92
      );
    };
    img.onerror = () => reject(new Error("Rasmni yuklab bo'lmadi (CORS yoki noto'g'ri havola)"));
    img.src = src;
  });
}

// Telegram botning o'z profiliga (avatariga) rasm o'rnatish (setMyProfilePhoto)
export async function setTelegramBotProfilePhoto({ token, photoSource }) {
  const cleanToken = String(token || '').trim();
  const cleanSrc = String(photoSource || '').trim();

  if (!cleanToken) {
    return { ok: false, error: 'Bot Token kiritilmagan' };
  }
  if (!cleanSrc) {
    return { ok: false, error: 'Profil rasmi tanlanmagan' };
  }

  try {
    const resolvedSrc = isIdbImageRef(cleanSrc) ? await resolveImageUrl(cleanSrc) : cleanSrc;
    if (!resolvedSrc) {
      return { ok: false, error: 'Tanlangan rasm topilmadi' };
    }
    const jpegBlob = await imageSourceToJpegBlob(resolvedSrc, 640);
    const formData = new FormData();
    formData.append(
      'photo',
      JSON.stringify({
        type: 'static',
        photo: 'attach://avatar',
      })
    );
    formData.append('avatar', jpegBlob, 'gardenkids-bot-avatar.jpg');

    const res = await fetch(`https://api.telegram.org/bot${cleanToken}/setMyProfilePhoto`, {
      method: 'POST',
      body: formData,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        error: data?.description || `HTTP xatolik: ${res.status}`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || "Bot profiliga rasm qo'yishda xatolik",
    };
  }
}

// Telegram botning profil rasmini olib tashlash (removeMyProfilePhoto)
export async function removeTelegramBotProfilePhoto(token) {
  const cleanToken = String(token || '').trim();
  if (!cleanToken) {
    return { ok: false, error: 'Bot Token kiritilmagan' };
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${cleanToken}/removeMyProfilePhoto`, {
      method: 'POST',
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        error: data?.description || `HTTP xatolik: ${res.status}`,
      };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Tarmoq xatoligi' };
  }
}
