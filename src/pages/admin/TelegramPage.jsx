import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Save,
  Send,
  AlertTriangle,
  Trash2,
  Bot,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  X,
  UserCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import FormField from '../../components/FormField';
import { dispatchMutation } from '../../app/persistMiddleware';
import StoredImage from '../../components/StoredImage';
import {
  saveTelegramConfig,
  clearTelegramHistory,
  dispatchTelegramNotification,
} from '../../features/telegram/telegramSlice';
import { addToast } from '../../features/ui/uiSlice';
import {
  fetchTelegramBotInfo,
  setTelegramBotProfilePhoto,
  removeTelegramBotProfilePhoto,
} from '../../utils/telegramApi';
import { formatDateTime, getFallbackAvatar } from '../../utils/formatters';
import { blobToDataUrl, compressImageFileToBlob, saveUploadedImage } from '../../utils/imageStore';

// Telegram Bot sozlamalari, rasm biriktirish, shablonlar va rasmli xabar yuborish sahifasi
export default function TelegramPage() {
  const dispatch = useDispatch();
  const telegram = useSelector((state) => state.telegram);
  const gallery = useSelector((state) => state.gallery.items);

  const [botToken, setBotToken] = useState(telegram.botToken || '');
  const [showBotToken, setShowBotToken] = useState(false);
  const [chatId, setChatId] = useState(telegram.chatId || '');
  const [defaultPhoto, setDefaultPhoto] = useState(telegram.defaultPhoto || '');
  const [attachPhoto, setAttachPhoto] = useState(
    telegram.attachPhoto !== undefined ? Boolean(telegram.attachPhoto) : true
  );
  const [toggles, setToggles] = useState(telegram.toggles || {});
  const [templates, setTemplates] = useState(telegram.templates || {});

  const [sendingTest, setSendingTest] = useState(false);
  const [checkingBot, setCheckingBot] = useState(false);
  const [botProfile, setBotProfile] = useState(null);
  const [liveAvatarUrl, setLiveAvatarUrl] = useState('');
  const [avatarDraft, setAvatarDraft] = useState('/bot-avatar.jpg');
  const [updatingAvatar, setUpdatingAvatar] = useState(false);

  // Qo'lda rasmli post yuborish holati
  const [postPhoto, setPostPhoto] = useState(telegram.defaultPhoto || '');
  const [postCaption, setPostCaption] = useState('');
  const [sendingPost, setSendingPost] = useState(false);

  const isConfigured = Boolean(botToken.trim() && chatId.trim());

  useEffect(() => {
    setBotToken(telegram.botToken || '');
    setChatId(telegram.chatId || '');
    setDefaultPhoto(telegram.defaultPhoto || '');
    setAttachPhoto(telegram.attachPhoto !== undefined ? Boolean(telegram.attachPhoto) : true);
    setToggles(telegram.toggles || {});
    setTemplates(telegram.templates || {});
  }, [telegram.botToken, telegram.chatId, telegram.defaultPhoto, telegram.attachPhoto, telegram.toggles, telegram.templates]);

  // Sahifa ochilganda Telegram bot ma'lumotlari va joriy profil rasmini yuklash
  useEffect(() => {
    if (!telegram.botToken?.trim()) return;
    let active = true;
    fetchTelegramBotInfo(telegram.botToken).then((res) => {
      if (!active || !res.ok) return;
      setBotProfile(res.bot);
      if (res.avatarUrl) setLiveAvatarUrl(res.avatarUrl);
    });
    return () => {
      active = false;
    };
  }, [telegram.botToken]);

  const handleSave = (e) => {
    e.preventDefault();
    const saveRes = dispatchMutation(
      dispatch,
      saveTelegramConfig({
        botToken,
        chatId,
        defaultPhoto,
        attachPhoto,
        toggles,
        templates,
      })
    );
    if (!saveRes.ok) return;
    dispatch(addToast({ message: 'Telegram bot sozlamalari va rasm saqlandi', type: 'success' }));
  };

  const handleUploadDefaultPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await saveUploadedImage(file, 720);
    if (res.ok) {
      setDefaultPhoto(res.ref);
      if (!postPhoto) setPostPhoto(res.ref);
      dispatch(addToast({ message: 'Bot rasmi yuklandi (Saqlash tugmasini bosing)', type: 'info' }));
    } else {
      dispatch(addToast({ message: res.error || "Rasmni yuklab bo'lmadi", type: 'error' }));
    }
    e.target.value = '';
  };

  const handleUploadPostPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await saveUploadedImage(file, 720);
    if (res.ok) {
      setPostPhoto(res.ref);
    } else {
      dispatch(addToast({ message: res.error || "Rasmni yuklab bo'lmadi", type: 'error' }));
    }
    e.target.value = '';
  };

  const handleCheckBot = async () => {
    setCheckingBot(true);
    const res = await fetchTelegramBotInfo(botToken);
    setCheckingBot(false);
    if (res.ok) {
      setBotProfile(res.bot);
      setLiveAvatarUrl(res.avatarUrl || '');
      dispatch(
        addToast({
          message: `Bot ulandi: @${res.bot.username} (${res.bot.first_name})`,
          type: 'success',
        })
      );
    } else {
      dispatch(addToast({ message: res.error || "Botni tekshirib bo'lmadi", type: 'warning' }));
    }
  };

  const handleUploadAvatarFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const blob = await compressImageFileToBlob(file, 720, 0.85);
      const dataUrl = await blobToDataUrl(blob);
      setAvatarDraft(dataUrl);
    } catch {
      dispatch(addToast({ message: "Rasmni o'qib bo'lmadi", type: 'error' }));
    }
    e.target.value = '';
  };

  const handleSetBotProfileAvatar = async () => {
    setUpdatingAvatar(true);
    const res = await setTelegramBotProfilePhoto({
      token: botToken,
      photoSource: avatarDraft,
    });
    if (res.ok) {
      const refreshed = await fetchTelegramBotInfo(botToken);
      if (refreshed.ok) {
        setBotProfile(refreshed.bot);
        setLiveAvatarUrl(refreshed.avatarUrl || avatarDraft);
      }
      dispatch(
        addToast({
          message: 'Telegram bot profil rasmi muvaffaqiyatli yangilandi!',
          type: 'success',
        })
      );
    } else {
      dispatch(addToast({ message: res.error || "Profil rasmini o'rnatib bo'lmadi", type: 'error' }));
    }
    setUpdatingAvatar(false);
  };

  const handleRemoveBotProfileAvatar = async () => {
    setUpdatingAvatar(true);
    const res = await removeTelegramBotProfilePhoto(botToken);
    if (res.ok) {
      setLiveAvatarUrl('');
      dispatch(addToast({ message: 'Bot profil rasmi olib tashlandi', type: 'info' }));
    } else {
      dispatch(addToast({ message: res.error || "O'chirishda xatolik", type: 'warning' }));
    }
    setUpdatingAvatar(false);
  };

  const handleTestMessage = async () => {
    const saveRes = dispatchMutation(
      dispatch,
      saveTelegramConfig({
        botToken,
        chatId,
        defaultPhoto,
        attachPhoto,
        toggles,
        templates,
      })
    );
    if (!saveRes.ok) return;
    setSendingTest(true);
    const res = await dispatch(
      dispatchTelegramNotification({
        eventKey: 'test',
        eventLabel: 'Test xabar',
        customText:
          '<b>GARDENKIDS tizimi</b>\nTelegram bot muvaffaqiyatli ulandi! Endi barcha xabarnomalar shu chatga rasm bilan keladi.',
      })
    );
    setSendingTest(false);
    if (res.ok) {
      dispatch(addToast({ message: 'Test xabari Telegramga muvaffaqiyatli yuborildi!', type: 'success' }));
    } else {
      dispatch(addToast({ message: res.error || 'Xabar yuborishda xatolik', type: 'warning' }));
    }
  };

  const handleSendCustomPhotoPost = async (e) => {
    e.preventDefault();
    if (!postPhoto.trim() && !postCaption.trim()) {
      dispatch(addToast({ message: 'Rasm yoki xabar matnini kiriting', type: 'warning' }));
      return;
    }
    const saveRes = dispatchMutation(
      dispatch,
      saveTelegramConfig({
        botToken,
        chatId,
        defaultPhoto,
        attachPhoto,
        toggles,
        templates,
      })
    );
    if (!saveRes.ok) return;
    setSendingPost(true);
    const res = await dispatch(
      dispatchTelegramNotification({
        eventKey: 'custom',
        eventLabel: 'Rasmli xabar',
        photo: postPhoto,
        customText: postCaption || '<b>GARDENKIDS</b> — bog‘chamizdan yangi lavha!',
      })
    );
    setSendingPost(false);
    if (res.ok) {
      dispatch(addToast({ message: 'Rasmli xabar Telegramga yuborildi!', type: 'success' }));
      setPostCaption('');
    } else {
      dispatch(addToast({ message: res.error || 'Yuborishda xatolik', type: 'warning' }));
    }
  };

  const toggleItems = [
    { key: 'onApplication', label: 'Yangi ariza kelganda', hint: '{ota_ona}, {telefon}, {bola}, {yosh}, {guruh}, {izoh}' },
    { key: 'onPayment', label: "To'lov qabul qilinganda", hint: '{bola}, {oy}, {summa}, {turi}, {sana}' },
    { key: 'onDebtorReminder', label: 'Qarzdorlarga eslatma yuborilganda', hint: '{ota_ona}, {bola}, {qarz}, {telefon}' },
    { key: 'onAbsent', label: 'Bola bog‘chaga kelmaganda', hint: '{ota_ona}, {bola}, {sana}' },
  ];

  const historyColumns = [
    {
      key: 'sentAt',
      label: 'Vaqt',
      render: (row) => <span style={{ whiteSpace: 'nowrap' }}>{formatDateTime(row.sentAt)}</span>,
    },
    {
      key: 'eventLabel',
      label: 'Hodisa',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className="badge badge-blue">{row.eventLabel}</span>
          {row.hasPhoto && <span className="badge badge-yellow">Rasmli</span>}
        </div>
      ),
    },
    {
      key: 'recipient',
      label: 'Kimga / Mavzu',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {row.photo && (
            <img
              src={row.photo}
              alt="Yuborilgan rasm"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
            />
          )}
          <strong>{row.recipient}</strong>
        </div>
      ),
    },
    {
      key: 'message',
      label: 'Xabar matni',
      render: (row) => (
        <span style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
          {String(row.message).replace(/<[^>]+>/g, '').slice(0, 110)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Holat',
      render: (row) => (
        <div>
          <span
            className={`badge ${
              row.status === 'Yuborildi'
                ? 'badge-green'
                : row.status === 'Sozlanmagan'
                ? 'badge-yellow'
                : 'badge-red'
            }`}
          >
            {row.status}
          </span>
          {row.error && (
            <div style={{ fontSize: '0.74rem', color: 'var(--accent-red)', marginTop: 3 }}>
              {row.error}
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Telegram Bot"
        subtitle="Avtomatik xabarnomalar, bot rasmi, rasmli post yuborish va shablonlar"
      />

      {!isConfigured && (
        <div
          className="card"
          style={{
            padding: '14px 18px',
            marginBottom: 20,
            borderColor: 'var(--accent-yellow)',
            backgroundColor: 'var(--accent-yellow-soft)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <AlertTriangle size={20} style={{ color: 'var(--accent-yellow)', flexShrink: 0 }} />
          <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>
            Bot Token yoki Chat ID kiritilmagan! Xabarnomalar ishlashi uchun quyidagi maydonlarni to&apos;ldirib saqlang.
          </span>
        </div>
      )}

      {/* Telegram bot profili (avatori) boshqaruvi */}
      <div className="card" style={{ padding: 22, marginBottom: 20 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <img
              src={liveAvatarUrl || avatarDraft || '/bot-avatar.jpg'}
              alt="Telegram bot profil rasmi"
              onError={(e) => {
                e.currentTarget.src = getFallbackAvatar('GK');
              }}
              style={{
                width: 78,
                height: 78,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid var(--accent-yellow)',
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <UserCircle2 size={18} style={{ color: 'var(--accent-yellow)' }} />
                <h3 style={{ fontWeight: 900 }}>
                  {botProfile?.first_name || 'GARDENKIDS'}
                </h3>
                {botProfile?.username && (
                  <span className="badge badge-blue">@{botProfile.username}</span>
                )}
              </div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                Telegramdagi bot profil rasmini (avatarini) shu yerdan darhol yangilashingiz mumkin.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              <span>Yangi rasm tanlash</span>
              <input type="file" accept="image/*" hidden onChange={handleUploadAvatarFile} />
            </label>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={updatingAvatar || !botToken.trim()}
              onClick={handleSetBotProfileAvatar}
            >
              <CheckCircle2 size={15} />
              <span>{updatingAvatar ? 'Yuklanmoqda...' : "Bot profiliga qo'yish"}</span>
            </button>
            {liveAvatarUrl && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={updatingAvatar}
                onClick={handleRemoveBotProfileAvatar}
              >
                <Trash2 size={15} />
                <span>Olib tashlash</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 24 }}>
        {/* Bot ulanish sozlamalari va Bot rasmi */}
        <div className="charts-grid">
          <div className="card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Bot size={21} style={{ color: 'var(--accent-blue)' }} />
                <h3 style={{ fontWeight: 800 }}>Bot ulanish sozlamalari</h3>
              </div>
              {botProfile && (
                <span className="badge badge-green">
                  <CheckCircle2 size={13} /> @{botProfile.username}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <FormField label="Bot Token" hint="@BotFather orqali olingan token (faqat shu brauzerda saqlanadi)">
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type={showBotToken ? 'text' : 'password'}
                    autoComplete="off"
                    className="form-control"
                    placeholder="123456789:AA..."
                    value={botToken}
                    onChange={(e) => setBotToken(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowBotToken((v) => !v)}
                    aria-label={showBotToken ? 'Tokenni yashirish' : "Tokenni ko'rsatish"}
                    title={showBotToken ? 'Tokenni yashirish' : "Tokenni ko'rsatish"}
                  >
                    {showBotToken ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </FormField>

              <FormField label="Chat ID (User ID / Guruh ID)" hint="Xabarlar boradigan Telegram ID">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Masalan: 123456789"
                  value={chatId}
                  onChange={(e) => setChatId(e.target.value)}
                />
              </FormField>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
              <button type="submit" className="btn btn-primary">
                <Save size={17} />
                <span>Saqlash</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={checkingBot}
                onClick={handleCheckBot}
              >
                <Bot size={16} />
                <span>{checkingBot ? 'Tekshirilmoqda...' : 'Botni tekshirish'}</span>
              </button>
              <button
                type="button"
                className="btn btn-info"
                disabled={sendingTest}
                onClick={handleTestMessage}
              >
                <Send size={17} />
                <span>{sendingTest ? 'Yuborilmoqda...' : 'Test xabar yuborish'}</span>
              </button>
            </div>
          </div>

          {/* Bot rasmi / Standart bildirishnoma rasmi */}
          <div className="card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ImageIcon size={20} style={{ color: 'var(--accent-yellow)' }} />
                <h3 style={{ fontWeight: 800 }}>Bot xabarlari rasmi</h3>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${attachPhoto ? 'btn-success' : 'btn-secondary'}`}
                onClick={() => setAttachPhoto((v) => !v)}
              >
                {attachPhoto ? 'Rasm biriktirish: Yoqilgan' : "Rasm biriktirish: O'chirilgan"}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <FormField label="Rasm havolasi (URL) yoki kompyuterdan yuklash">
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="https://..."
                    value={defaultPhoto}
                    onChange={(e) => setDefaultPhoto(e.target.value)}
                  />
                  <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={15} />
                    <span>Yuklash</span>
                    <input type="file" accept="image/*" hidden onChange={handleUploadDefaultPhoto} />
                  </label>
                  {defaultPhoto && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      title="Rasmni tozalash"
                      onClick={() => setDefaultPhoto('')}
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              </FormField>

              {defaultPhoto ? (
                <StoredImage
                  src={defaultPhoto}
                  fallback={getFallbackAvatar('TG')}
                  alt="Telegram bot rasmi"
                  style={{
                    width: '100%',
                    height: 150,
                    objectFit: 'cover',
                    borderRadius: 14,
                    border: '1px solid var(--border-color)',
                  }}
                />
              ) : (
                <div
                  style={{
                    height: 120,
                    borderRadius: 14,
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px dashed var(--border-strong)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.88rem',
                  }}
                >
                  Rasm tanlanmagan (faqat matn yuboriladi)
                </div>
              )}

              {gallery.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6, fontWeight: 700 }}>
                    Galereyadan tez tanlash:
                  </div>
                  <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
                    {gallery.slice(0, 6).map((g) => (
                      <StoredImage
                        key={g.id}
                        src={g.url}
                        fallback={getFallbackAvatar(g.title)}
                        alt={g.title}
                        title={g.title}
                        onClick={() => setDefaultPhoto(g.url)}
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 10,
                          objectFit: 'cover',
                          cursor: 'pointer',
                          border:
                            defaultPhoto === g.url
                              ? '2px solid var(--accent-yellow)'
                              : '1px solid var(--border-color)',
                          flexShrink: 0,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hodisalar togglelari va shablonlar */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 16 }}>Hodisalar va xabar shablonlari</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {toggleItems.map((item) => (
              <div
                key={item.key}
                style={{
                  padding: 16,
                  borderRadius: 16,
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 12 }}>
                  <div>
                    <strong style={{ fontSize: '0.96rem' }}>{item.label}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      O&apos;zgaruvchilar: {item.hint}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${toggles[item.key] ? 'btn-success' : 'btn-secondary'}`}
                    onClick={() =>
                      setToggles((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                    }
                  >
                    {toggles[item.key] ? 'Yoqilgan' : "O'chirilgan"}
                  </button>
                </div>
                <textarea
                  rows={3}
                  className="form-control"
                  value={templates[item.key] || ''}
                  onChange={(e) =>
                    setTemplates((prev) => ({ ...prev, [item.key]: e.target.value }))
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* Telegramga qo'lda rasmli xabar / post yuborish */}
      <div className="card" style={{ padding: 22, marginBottom: 24 }}>
        <h3 style={{ fontWeight: 800, marginBottom: 14 }}>Telegramga rasmli xabar (post) yuborish</h3>
        <form onSubmit={handleSendCustomPhotoPost} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-grid">
            <FormField label="Yuboriladigan rasm (URL yoki fayl)">
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="https://..."
                  value={postPhoto}
                  onChange={(e) => setPostPhoto(e.target.value)}
                />
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={15} />
                  <span>Fayl</span>
                  <input type="file" accept="image/*" hidden onChange={handleUploadPostPhoto} />
                </label>
              </div>
            </FormField>

            <FormField label="Rasm ostidagi matn (izoh)">
              <input
                type="text"
                className="form-control"
                placeholder="Masalan: Bugungi mashg'ulotlardan lavha!"
                value={postCaption}
                onChange={(e) => setPostCaption(e.target.value)}
              />
            </FormField>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            {postPhoto ? (
              <StoredImage
                src={postPhoto}
                fallback={getFallbackAvatar('TG')}
                alt="Post rasmi"
                style={{ width: 96, height: 64, borderRadius: 12, objectFit: 'cover' }}
              />
            ) : (
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Rasm tanlanmasa faqat matn yuboriladi
              </span>
            )}
            <button type="submit" className="btn btn-primary" disabled={sendingPost}>
              <Send size={17} />
              <span>{sendingPost ? 'Yuborilmoqda...' : 'Rasmli xabar yuborish'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Yuborilgan xabarlar tarixi */}
      <DataTable
        columns={historyColumns}
        data={telegram.history || []}
        searchPlaceholder="Xabarlar tarixidan qidirish..."
        searchKeys={['eventLabel', 'recipient', 'message', 'status']}
        emptyTitle="Yuborilgan xabarlar tarixi bo'sh"
        emptyDescription="Test xabar yuboring yoki tizimda ariza/to'lov yarating."
        actions={
          (telegram.history || []).length > 0 && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                const res = dispatchMutation(dispatch, clearTelegramHistory());
                if (res.ok) {
                  dispatch(addToast({ message: 'Xabarlar tarixi tozalandi', type: 'info' }));
                }
              }}
            >
              <Trash2 size={15} />
              <span>Tarixni tozalash</span>
            </button>
          )
        }
      />
    </div>
  );
}
