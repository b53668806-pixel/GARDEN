import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSelector } from 'react-redux';
import { ChevronLeft, ChevronRight, X, Image as ImageIcon } from 'lucide-react';
import ScrollReveal from '../../components/ScrollReveal';
import EmptyState from '../../components/EmptyState';
import StoredImage from '../../components/StoredImage';
import { getFallbackAvatar } from '../../utils/formatters';

// Galereya sahifasi: admin paneldan boshqariladigan rasmlar va katta ko'rinish (Lightbox)
export default function GalleryPage() {
  const gallery = useSelector((state) => state.gallery.items);
  const [selectedCategory, setSelectedCategory] = useState('Barchasi');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(gallery.map((g) => g.category).filter(Boolean)));
    return ['Barchasi', ...cats];
  }, [gallery]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'Barchasi') return gallery;
    return gallery.filter((g) => g.category === selectedCategory);
  }, [gallery, selectedCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i + 1) % filtered.length);
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i - 1 + filtered.length) % filtered.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filtered.length]);

  const activeItem = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div className="section-pad">
      <div className="container">
        <ScrollReveal>
          <div style={{ marginBottom: 28 }}>
            <span className="badge badge-yellow" style={{ marginBottom: 10 }}>Foto galereya</span>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 900 }}>Bog&apos;chamiz hayotidan lavhalar</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
              Mashg&apos;ulotlar, bayramlar va quvnoq o&apos;yinlardan unutilmas lahzalar.
            </p>
          </div>
        </ScrollReveal>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setLightboxIndex(null);
              }}
              className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title="Galereyada rasmlar yo'q"
            description="Admin panelning Galereya bo'limidan yangi rasmlar qo'shishingiz mumkin."
          />
        ) : (
          <div className="grid-3">
            {filtered.map((item, idx) => (
              <div
                key={item.id}
                className="gallery-card"
                onClick={() => setLightboxIndex(idx)}
              >
                <StoredImage
                  src={item.url}
                  fallback={getFallbackAvatar(item.title)}
                  alt={item.title}
                />
                <div style={{ padding: 16 }}>
                  <span className="badge badge-blue" style={{ marginBottom: 8 }}>{item.category}</span>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>{item.title}</h3>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Katta ko'rinish (Lightbox) */}
      {activeItem &&
        createPortal(
          <div
            className="modal-backdrop"
            style={{ zIndex: 1500 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIndex(null);
            }}
          >
            <div
              style={{
                position: 'relative',
                maxWidth: 920,
                width: '100%',
                backgroundColor: 'var(--bg-card)',
                borderRadius: 'var(--radius-xl)',
                padding: 18,
                border: '1px solid var(--border-strong)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <div>
                  <span className="badge badge-yellow">{activeItem.category}</span>
                  <h3 style={{ fontWeight: 800, marginTop: 4 }}>{activeItem.title}</h3>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Yopish"
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ position: 'relative' }}>
                <StoredImage
                  src={activeItem.url}
                  fallback={getFallbackAvatar(activeItem.title)}
                  alt={activeItem.title}
                  style={{
                    width: '100%',
                    maxHeight: '68vh',
                    objectFit: 'contain',
                    borderRadius: 16,
                    backgroundColor: 'var(--bg-primary)',
                  }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 14,
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length)}
                >
                  <ChevronLeft size={18} />
                  Oldingi
                </button>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                  {lightboxIndex + 1} / {filtered.length}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % filtered.length)}
                >
                  Keyingi
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
