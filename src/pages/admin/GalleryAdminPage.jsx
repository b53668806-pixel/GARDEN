import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Trash2, Edit2, Upload, Image as ImageIcon, Send } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { dispatchMutation } from '../../app/persistMiddleware';
import StoredImage from '../../components/StoredImage';
import { addGalleryItem, updateGalleryItem, deleteGalleryItem } from '../../features/gallery/gallerySlice';
import { dispatchTelegramNotification } from '../../features/telegram/telegramSlice';
import { addToast } from '../../features/ui/uiSlice';
import { getFallbackAvatar } from '../../utils/formatters';
import { saveUploadedImage } from '../../utils/imageStore';
import { validateForm } from '../../utils/validators';

const GALLERY_CATEGORIES = ["Mashg'ulotlar", "O'yin maydoni", 'Bayramlar', 'Ovqatlanish'];

// Admin galereya boshqaruvi (qo'shilgan rasmlar darhol landing /gallery sahifasida ko'rinadi)
export default function GalleryAdminPage() {
  const dispatch = useDispatch();
  const gallery = useSelector((state) => state.gallery.items);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: GALLERY_CATEGORIES[0],
    url: '',
  });
  const [errors, setErrors] = useState({});

  const openModal = (item = null) => {
    setEditingItem(item);
    setForm(
      item
        ? { title: item.title, category: item.category, url: item.url }
        : { title: '', category: GALLERY_CATEGORIES[0], url: '' }
    );
    setErrors({});
    setModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await saveUploadedImage(file, 720);
    if (res.ok) {
      setForm((prev) => ({ ...prev, url: res.ref }));
    } else {
      dispatch(addToast({ message: res.error || "Rasmni yuklab bo'lmadi", type: 'error' }));
    }
    e.target.value = '';
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      title: { required: true, requiredMessage: 'Rasm sarlavhasini kiriting' },
      url: { required: true, requiredMessage: 'Rasm havolasini kiriting yoki fayl yuklang' },
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    if (editingItem) {
      const saveRes = dispatchMutation(dispatch, updateGalleryItem({ ...form, id: editingItem.id }));
      if (!saveRes.ok) return;
      dispatch(addToast({ message: 'Rasm yangilandi', type: 'success' }));
    } else {
      const saveRes = dispatchMutation(dispatch, addGalleryItem(form));
      if (!saveRes.ok) return;
      dispatch(addToast({ message: "Yangi rasm galereyaga qo'shildi", type: 'success' }));
    }
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Galereya boshqaruvi"
        subtitle={`Jami ${gallery.length} ta rasm — bu yerdagi o'zgarishlar saytning Galereya sahifasida avtomatik chiqadi`}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={18} />
            <span>Rasm qo&apos;shish</span>
          </button>
        }
      />

      {gallery.length === 0 ? (
        <div className="card">
          <EmptyState icon={ImageIcon} title="Galereya bo'sh" description="Yangi rasm qo'shing." />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 18 }}>
          {gallery.map((item) => (
            <div key={item.id} className="card" style={{ overflow: 'hidden' }}>
              <StoredImage
                src={item.url}
                fallback={getFallbackAvatar(item.title)}
                alt={item.title}
                style={{ width: '100%', height: 190, objectFit: 'cover' }}
              />
              <div style={{ padding: 16 }}>
                <span className="badge badge-blue" style={{ marginBottom: 8 }}>{item.category}</span>
                <h4 style={{ fontWeight: 800, marginBottom: 12 }}>{item.title}</h4>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-info btn-sm"
                    title="Telegramga yuborish"
                    onClick={async () => {
                      const res = await dispatch(
                        dispatchTelegramNotification({
                          eventKey: 'custom',
                          eventLabel: 'Galereya rasmi',
                          photo: item.url,
                          customText: `<b>${item.title}</b>\nKategoriya: ${item.category}`,
                        })
                      );
                      if (res.ok) {
                        dispatch(addToast({ message: `"${item.title}" Telegramga yuborildi`, type: 'success' }));
                      } else {
                        dispatch(addToast({ message: res.error || "Telegramga yuborilmadi", type: 'warning' }));
                      }
                    }}
                  >
                    <Send size={14} />
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openModal(item)}>
                    <Edit2 size={14} />
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeletingItem(item)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Rasmni tahrirlash' : "Galereyaga rasm qo'shish"}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="submit" form="gallery-form" className="btn btn-primary">
              Saqlash
            </button>
          </>
        }
      >
        <form id="gallery-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField label="Sarlavha" required error={errors.title}>
            <input
              type="text"
              className="form-control"
              placeholder="Masalan: Ijodiy rasm darsi"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </FormField>

          <FormField label="Kategoriya">
            <select
              className="form-control"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </FormField>

          <FormField label="Rasm havolasi (URL) yoki yuklash" required error={errors.url}>
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                type="text"
                className="form-control"
                placeholder="https://images.unsplash.com/..."
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
              />
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>Fayl</span>
                <input type="file" accept="image/*" hidden onChange={handleFileUpload} />
              </label>
            </div>
          </FormField>

          {form.url && (
            <StoredImage
              src={form.url}
              fallback={getFallbackAvatar(form.title || 'GK')}
              alt="Ko'rib chiqish"
              style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 14 }}
            />
          )}
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title="Rasmni o'chirish"
        message={`"${deletingItem?.title}" rasmi galereyadan o'chirilsinmi?`}
        onConfirm={() => {
          const res = dispatchMutation(dispatch, deleteGalleryItem(deletingItem.id));
          if (res.ok) {
            dispatch(addToast({ message: "Rasm o'chirildi", type: 'info' }));
          }
        }}
      />
    </div>
  );
}
