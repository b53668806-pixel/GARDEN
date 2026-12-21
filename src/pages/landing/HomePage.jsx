import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShieldCheck,
  Utensils,
  GraduationCap,
  Palette,
  Users,
  Video,
  Clock,
  Check,
  Star,
  Send,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Heart,
} from 'lucide-react';
import ScrollReveal from '../../components/ScrollReveal';
import AnimatedCounter from '../../components/AnimatedCounter';
import FormField from '../../components/FormField';
import { dispatchMutation } from '../../app/persistMiddleware';
import { addApplication } from '../../features/applications/applicationsSlice';
import { dispatchTelegramNotification } from '../../features/telegram/telegramSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatPhoneInput, getTodayWeekdayKey, UZ_WEEKDAYS } from '../../utils/formatters';
import { isChildArchived } from '../../utils/finance';
import { validateForm } from '../../utils/validators';

// Bosh sahifa: Hero, raqamlar, afzalliklar, kunlik tartib, bugungi menyu, tariflar, sharhlar va ariza formasi
export default function HomePage() {
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.settings);
  const groups = useSelector((state) => state.groups.items);
  const allChildren = useSelector((state) => state.children.items);
  const children = allChildren.filter((c) => !isChildArchived(c));
  const staff = useSelector((state) => state.staff.items);
  const weekMenu = useSelector((state) => state.menu.weekMenu);

  const todayKey = getTodayWeekdayKey();
  const todayLabel = UZ_WEEKDAYS.find((d) => d.key === todayKey)?.label || 'Dushanba';
  const todayMenu = weekMenu[todayKey];

  const [form, setForm] = useState({
    parentName: '',
    phone: '',
    childName: '',
    childAge: '',
    groupId: groups[0]?.id || '',
    note: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const advantages = [
    {
      icon: ShieldCheck,
      color: 'var(--accent-green)',
      bg: 'var(--accent-green-soft)',
      title: 'Xavfsiz va himoyalangan hudud',
      desc: "24/7 kuzatuv kameralari, kirish nazorati va bolalar uchun xavfsiz ekologik jihozlar.",
    },
    {
      icon: Utensils,
      color: 'var(--accent-yellow)',
      bg: 'var(--accent-yellow-soft)',
      title: '4 mahal foydali ovqatlanish',
      desc: "Tabiiy mahsulotlardan tayyorlangan, shifokor va oshpaz nazoratidagi bolalar menyusi.",
    },
    {
      icon: GraduationCap,
      color: 'var(--accent-blue)',
      bg: 'var(--accent-blue-soft)',
      title: 'Tajribali pedagoglar',
      desc: "Har bir bola bilan mehr bilan ishlaydigan malakali tarbiyachi va o'qituvchilar jamoasi.",
    },
    {
      icon: Palette,
      color: 'var(--accent-purple)',
      bg: 'var(--accent-purple-soft)',
      title: 'Ijodiy va intellektual darslar',
      desc: "Ingliz tili, rasm, musiqa, mantiqiy o'yinlar va maktabga mukammal tayyorlov.",
    },
    {
      icon: Users,
      color: 'var(--accent-yellow)',
      bg: 'var(--accent-yellow-soft)',
      title: "Ixcham guruhlar (15–18 bola)",
      desc: "Har bir tarbiyalanuvchiga individual e'tibor qaratish uchun kichik guruh tizimi.",
    },
    {
      icon: Video,
      color: 'var(--accent-blue)',
      bg: 'var(--accent-blue-soft)',
      title: 'Ota-onalar bilan doimiy aloqa',
      desc: "Telegram orqali davomat, to'lovlar va kunlik mashg'ulotlar bo'yicha tezkor xabarlar.",
    },
  ];

  const schedule = [
    { time: '08:00 – 08:40', title: 'Qabul va ertalabki badantarbiya', desc: "Shifokor ko'rigi, quvnoq musiqa ostida yengil mashqlar." },
    { time: '08:45 – 09:15', title: 'Foydali nonushta', desc: 'Issiq sutli bo‘tqalar, mevalar va vitaminli choy.' },
    { time: '09:30 – 11:00', title: "Asosiy mashg'ulotlar", desc: "Ingliz tili, nutq o'stirish, matematika va ijodiy darslar." },
    { time: '11:10 – 12:15', title: "Ochiq havoda sayr va o'yinlar", desc: "Yashil hovlida harakatli o'yinlar va tabiatni o'rganish." },
    { time: '12:30 – 13:15', title: 'Issiq tushlik', desc: 'Birinchi va ikkinchi taomlar, yangi sabzavotli salatlar.' },
    { time: '13:15 – 15:15', title: 'Kunduzgi shirin uyqu', desc: "Tinch va qulay xonalarda sog'lom dam olish vaqti." },
    { time: '15:30 – 16:00', title: 'Tushlik oldi (Poldnik)', desc: 'Tvorogli pishiriqlar, yogurt va mavsumiy mevalar.' },
    { time: '16:15 – 18:30', title: "To'garaklar va uyga kuzatish", desc: "Musiqa, rasm, shaxmat to'garaklari va ota-onalarga topshirish." },
  ];

  const testimonials = [
    {
      name: 'Kamola Sobirova',
      role: 'Yasmina (3 yosh) onasi',
      text: "Qizim bog'chaga har kuni xursand bo'lib boradi. Tarbiyachilar juda mehribon, ovqatlari ham doim yangi va mazali tayyorlanadi.",
    },
    {
      name: 'Farrux Mahmudov',
      role: 'Azizbek (5 yosh) otasi',
      text: "Bilimdon guruhida maktabga tayyorlov juda kuchli. O'g'lim 6 oy ichida o'qish va inglizcha so'zlarni bemalol ayta boshladi.",
    },
    {
      name: 'Saida Usmonova',
      role: 'Madinabonu (4 yosh) onasi',
      text: "Menga ayniqsa tozalik va xavfsizlik yoqadi. To'lovlar va davomat haqida Telegram orqali xabar kelib turishi juda qulay.",
    },
  ];

  const handlePlanSelect = (planName) => {
    setForm((prev) => ({
      ...prev,
      note: `Tanlangan tarif: ${planName}`,
    }));
    const el = document.getElementById('ariza');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;
    const validationErrors = validateForm(form, {
      parentName: { required: true, requiredMessage: 'Ota-ona ismini kiriting' },
      phone: { required: true, phone: true },
      childName: { required: true, requiredMessage: 'Bola ismini kiriting' },
      childAge: { required: true, positive: true, min: 1, max: 7 },
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      setErrors({});
      const selectedGroup = groups.find((g) => g.id === form.groupId);

      const saveRes = dispatchMutation(
        dispatch,
        addApplication({
          ...form,
          source: 'ariza',
        })
      );
      if (!saveRes.ok) return;

      setSubmitted(true);
      dispatch(addToast({ message: "Arizangiz muvaffaqiyatli yuborildi! Tez orada bog'lanamiz.", type: 'success' }));

      await dispatch(
        dispatchTelegramNotification({
          eventKey: 'onApplication',
          eventLabel: 'Yangi ariza',
          variables: {
            ota_ona: form.parentName,
            telefon: form.phone,
            bola: form.childName,
            yosh: form.childAge,
            guruh: selectedGroup?.name || 'Tanlanmagan',
            izoh: form.note || '—',
          },
        })
      );

      setForm({
        parentName: '',
        phone: '',
        childName: '',
        childAge: '',
        groupId: groups[0]?.id || '',
        note: '',
      });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero bo'limi */}
      <section className="section-pad" style={{ paddingTop: 48 }}>
        <div className="container hero-grid">
          <div>
            <div className="badge badge-yellow" style={{ marginBottom: 18 }}>
              <Sparkles size={14} />
              <span>Qabul davom etmoqda — 2 yoshdan 6 yoshgacha</span>
            </div>
            <h1
              style={{
                fontSize: 'clamp(2rem, 4.2vw, 3.25rem)',
                fontWeight: 900,
                lineHeight: 1.15,
                marginBottom: 18,
              }}
            >
              {settings.heroTitle}
            </h1>
            <p
              style={{
                fontSize: '1.08rem',
                color: 'var(--text-secondary)',
                marginBottom: 28,
                maxWidth: 560,
              }}
            >
              {settings.heroSubtitle}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <a href="#ariza" className="btn btn-primary btn-lg">
                <span>Ariza qoldirish</span>
                <ArrowRight size={18} />
              </a>
              <Link to="/about" className="btn btn-secondary btn-lg">
                Biz haqimizda
              </Link>
            </div>
          </div>

          <div className="card" style={{ padding: 20, borderRadius: 'var(--radius-xl)' }}>
            <img
              src="https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80"
              alt="GARDENKIDS bolalar bog'chasi"
              style={{
                width: '100%',
                height: 310,
                objectFit: 'cover',
                borderRadius: 'var(--radius-lg)',
                marginBottom: 16,
              }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              <div
                style={{
                  padding: '12px 10px',
                  borderRadius: 14,
                  backgroundColor: 'var(--accent-yellow-soft)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontWeight: 900, fontSize: '1.15rem', color: 'var(--accent-yellow)' }}>
                  08:00
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                  Qabul boshlanishi
                </div>
              </div>
              <div
                style={{
                  padding: '12px 10px',
                  borderRadius: 14,
                  backgroundColor: 'var(--accent-green-soft)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontWeight: 900, fontSize: '1.15rem', color: 'var(--accent-green)' }}>
                  4 mahal
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                  Issiq ovqat
                </div>
              </div>
              <div
                style={{
                  padding: '12px 10px',
                  borderRadius: 14,
                  backgroundColor: 'var(--accent-blue-soft)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontWeight: 900, fontSize: '1.15rem', color: 'var(--accent-blue)' }}>
                  100%
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                  Xavfsiz hudud
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Raqamlar bloki (animatsiyali sanagich) */}
      <section style={{ padding: '24px 0' }}>
        <div className="container">
          <div className="grid-4">
            {[
              { value: Math.max(children.length * 10, 120), suffix: '+', label: 'Baxtli bolajonlar', color: 'var(--accent-yellow)' },
              { value: Math.max(staff.length, 6), suffix: '+', label: 'Malakali pedagoglar', color: 'var(--accent-blue)' },
              { value: 7, suffix: ' yil', label: 'Tajriba va ishonch', color: 'var(--accent-green)' },
              { value: groups.length || 3, suffix: ' ta', label: 'Yosh guruhlari', color: 'var(--accent-purple)' },
            ].map((stat, i) => (
              <ScrollReveal key={stat.label} delay={i * 80}>
                <div className="card" style={{ padding: 24, textAlign: 'center' }}>
                  <div style={{ fontSize: '2.2rem', fontWeight: 900, color: stat.color }}>
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {stat.label}
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Afzalliklar kartochkalari */}
      <section className="section-pad">
        <div className="container">
          <ScrollReveal>
            <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 40px' }}>
              <span className="badge badge-blue" style={{ marginBottom: 10 }}>Nega aynan biz?</span>
              <h2 style={{ fontSize: '2rem', fontWeight: 900 }}>GARDENKIDS afzalliklari</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
                Bolaning har tomonlama sog&apos;lom va bilimli ulg&apos;ayishi uchun barcha sharoitlar yaratilgan.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid-3">
            {advantages.map((adv, i) => {
              const Icon = adv.icon;
              return (
                <ScrollReveal key={adv.title} delay={i * 70}>
                  <div className="card card-hover" style={{ padding: 24, height: '100%' }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 16,
                        backgroundColor: adv.bg,
                        color: adv.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 16,
                      }}
                    >
                      <Icon size={25} />
                    </div>
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 800, marginBottom: 8 }}>
                      {adv.title}
                    </h3>
                    <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{adv.desc}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bugungi menyu (Admin paneldagi menyudan sinxronlanadi) */}
      {settings.showMenuOnLanding && todayMenu && (
        <section className="section-pad" style={{ paddingTop: 10 }}>
          <div className="container">
            <ScrollReveal>
              <div className="card" style={{ padding: 28, borderRadius: 'var(--radius-xl)' }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginBottom: 22,
                  }}
                >
                  <div>
                    <span className="badge badge-green" style={{ marginBottom: 8 }}>
                      <Utensils size={13} />
                      Bugungi taomnoma
                    </span>
                    <h2 style={{ fontSize: '1.65rem', fontWeight: 900 }}>
                      {todayLabel} kuni menyusi
                    </h2>
                  </div>
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                    Har kuni yangi va vitaminlarga boy taomlar
                  </span>
                </div>

                <div className="grid-4">
                  {[
                    { key: 'nonushta', title: 'Nonushta', time: '08:45', color: 'var(--accent-yellow)' },
                    { key: 'tushlik', title: 'Tushlik', time: '12:30', color: 'var(--accent-green)' },
                    { key: 'poldnik', title: 'Tushlik oldi', time: '15:30', color: 'var(--accent-blue)' },
                    { key: 'kechki', title: 'Kechki ovqat', time: '17:30', color: 'var(--accent-purple)' },
                  ].map((meal) => (
                    <div
                      key={meal.key}
                      style={{
                        padding: 18,
                        borderRadius: 16,
                        backgroundColor: 'var(--bg-elevated)',
                        border: '1px solid var(--border-color)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <strong style={{ color: meal.color }}>{meal.title}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                          {meal.time}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {todayMenu[meal.key]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* Kunlik tartib (vaqt chizig'i) */}
      <section className="section-pad">
        <div className="container">
          <ScrollReveal>
            <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 38px' }}>
              <span className="badge badge-yellow" style={{ marginBottom: 10 }}>
                <Clock size={13} /> Kun tartibi
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 900 }}>Bog&apos;chamizdagi bir kun</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
                Bolalarning yosh xususiyatlariga moslashtirilgan sog&apos;lom va qiziqarli kun jadvali.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid-2">
            {schedule.map((item, idx) => (
              <ScrollReveal key={item.time} delay={idx * 50}>
                <div
                  className="card"
                  style={{
                    padding: 18,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      padding: '8px 12px',
                      borderRadius: 12,
                      backgroundColor: idx % 2 === 0 ? 'var(--accent-yellow-soft)' : 'var(--accent-blue-soft)',
                      color: idx % 2 === 0 ? 'var(--accent-yellow)' : 'var(--accent-blue)',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.time}
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 800, fontSize: '1.02rem' }}>{item.title}</h4>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Tariflar / narxlar bloki */}
      <section className="section-pad" style={{ paddingTop: 20 }}>
        <div className="container">
          <ScrollReveal>
            <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 40px' }}>
              <span className="badge badge-green" style={{ marginBottom: 10 }}>Tariflar</span>
              <h2 style={{ fontSize: '2rem', fontWeight: 900 }}>Qulay oylik to&apos;lov rejalari</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
                Bir oiladan ikki va undan ortiq farzand uchun maxsus chegirmalar mavjud.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid-3">
            {(settings.pricingPlans || []).map((plan, idx) => (
              <ScrollReveal key={plan.id} delay={idx * 80}>
                <div
                  className="card"
                  style={{
                    padding: 28,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderColor: plan.highlighted ? 'var(--accent-yellow)' : 'var(--border-color)',
                    borderWidth: plan.highlighted ? 2 : 1,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 900 }}>{plan.name}</h3>
                    {plan.highlighted && <span className="badge badge-yellow">Ommabop</span>}
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                    {plan.description}
                  </p>
                  <div style={{ margin: '20px 0', display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ fontSize: '1.9rem', fontWeight: 900, color: 'var(--accent-yellow)' }}>
                      {plan.price} so&apos;m
                    </span>
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      / {plan.period}
                    </span>
                  </div>
                  <ul
                    style={{
                      listStyle: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      marginBottom: 24,
                      flex: 1,
                    }}
                  >
                    {(plan.features || []).map((f) => (
                      <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: '0.9rem' }}>
                        <Check size={16} style={{ color: 'var(--accent-green)', flexShrink: 0 }} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className={`btn ${plan.highlighted ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ width: '100%' }}
                    onClick={() => handlePlanSelect(plan.name)}
                  >
                    Ushbu tarifni tanlash
                  </button>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Ota-onalar sharhlari */}
      <section className="section-pad">
        <div className="container">
          <ScrollReveal>
            <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 38px' }}>
              <span className="badge badge-purple" style={{ marginBottom: 10 }}>
                <Heart size={13} /> Fikrlar
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 900 }}>Ota-onalar sharhlari</h2>
            </div>
          </ScrollReveal>

          <div className="grid-3">
            {testimonials.map((t, i) => (
              <ScrollReveal key={t.name} delay={i * 75}>
                <div className="card" style={{ padding: 24, height: '100%' }}>
                  <div style={{ display: 'flex', gap: 4, color: 'var(--accent-yellow)', marginBottom: 12 }}>
                    {Array.from({ length: 5 }).map((_, sIdx) => (
                      <Star key={sIdx} size={16} fill="currentColor" />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
                    &ldquo;{t.text}&rdquo;
                  </p>
                  <div style={{ fontWeight: 800 }}>{t.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{t.role}</div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Ariza qoldirish formasi */}
      <section id="ariza" className="section-pad" style={{ paddingTop: 20 }}>
        <div className="container">
          <ScrollReveal>
            <div
              className="card"
              style={{
                padding: '36px 28px',
                borderRadius: 'var(--radius-xl)',
                maxWidth: 860,
                margin: '0 auto',
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: 28 }}>
                <span className="badge badge-yellow" style={{ marginBottom: 8 }}>Onlayn yozilish</span>
                <h2 style={{ fontSize: '1.85rem', fontWeight: 900 }}>Bog&apos;chaga ariza qoldiring</h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
                  Ma&apos;lumotlarni to&apos;ldiring — ma&apos;muriyatimiz tez orada siz bilan bog&apos;lanib, ekskursiya vaqti va joy mavjudligini ma&apos;lum qiladi.
                </p>
              </div>

              {submitted && (
                <div
                  style={{
                    padding: '14px 18px',
                    borderRadius: 14,
                    backgroundColor: 'var(--accent-green-soft)',
                    color: 'var(--accent-green)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 20,
                    fontWeight: 700,
                  }}
                >
                  <CheckCircle2 size={20} />
                  <span>
                    Arizangiz qabul qilindi! Admin panelga yuborildi va tez orada sizga qo&apos;ng&apos;iroq qilamiz.
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <FormField label="Ota-ona ismi" required error={errors.parentName}>
                    <input
                      type="text"
                      className={`form-control ${errors.parentName ? 'form-control-error' : ''}`}
                      placeholder="Masalan: Jasur Alimov"
                      value={form.parentName}
                      onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                    />
                  </FormField>

                  <FormField label="Telefon raqami" required error={errors.phone}>
                    <input
                      type="tel"
                      className={`form-control ${errors.phone ? 'form-control-error' : ''}`}
                      placeholder="+998 90 123 45 67"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: formatPhoneInput(e.target.value) })}
                    />
                  </FormField>

                  <FormField label="Bola ismi" required error={errors.childName}>
                    <input
                      type="text"
                      className={`form-control ${errors.childName ? 'form-control-error' : ''}`}
                      placeholder="Masalan: Amirbek"
                      value={form.childName}
                      onChange={(e) => setForm({ ...form, childName: e.target.value })}
                    />
                  </FormField>

                  <FormField label="Bola yoshi" required error={errors.childAge}>
                    <input
                      type="number"
                      min="1"
                      max="7"
                      className={`form-control ${errors.childAge ? 'form-control-error' : ''}`}
                      placeholder="Masalan: 3"
                      value={form.childAge}
                      onChange={(e) => setForm({ ...form, childAge: e.target.value })}
                    />
                  </FormField>
                </div>

                <div style={{ marginTop: 16 }}>
                  <FormField label="Kerakli guruh">
                    <select
                      className="form-control"
                      value={form.groupId}
                      onChange={(e) => setForm({ ...form, groupId: e.target.value })}
                    >
                      {groups.length === 0 ? (
                        <option value="">Hozircha guruhlar mavjud emas</option>
                      ) : (
                        groups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name} ({g.ageRange})
                          </option>
                        ))
                      )}
                    </select>
                  </FormField>
                </div>

                <div style={{ marginTop: 16 }}>
                  <FormField label="Qo'shimcha izoh">
                    <textarea
                      rows={3}
                      className="form-control"
                      placeholder="Savollaringiz yoki bolaning o'ziga xos xususiyatlari haqida yozing..."
                      value={form.note}
                      onChange={(e) => setForm({ ...form, note: e.target.value })}
                    />
                  </FormField>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', marginTop: 22 }}
                  disabled={submitting}
                >
                  <Send size={18} />
                  <span>{submitting ? 'Yuborilmoqda...' : 'Arizani yuborish'}</span>
                </button>
              </form>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
