import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Lock,
  LogOut,
  Music,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  auth,
  checkIsAdminUser,
  db,
  handleFirestoreError,
  INVITATION_DOC_PATH,
  INVITATION_ID,
  OperationType,
  storage,
} from '../lib/firebase';
import {
  DEFAULT_INVITATION,
  formatArabicDate,
  formatArabicTime,
  INVITATION_LIMITS,
  validateInvitationPayload,
  type InvitationData,
} from '../types/invitation';

interface AdminDrawerProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  currentData: InvitationData;
}

export function AdminDrawer({
  open,
  onClose,
  user,
  currentData,
}: AdminDrawerProps) {
  const [draft, setDraft] = useState<InvitationData>(currentData);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showSetupHelp, setShowSetupHelp] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    if (open) {
      setDraft(currentData);
      setSaveMessage(null);
      setUploadError('');
      setAuthError('');
    }
  }, [open, currentData]);

  useEffect(() => {
    let active = true;
    if (!user) {
      setIsAdmin(false);
      return;
    }
    setCheckingRole(true);
    checkIsAdminUser(user)
      .then((allowed) => {
        if (active) setIsAdmin(allowed);
      })
      .catch(() => {
        if (active) setIsAdmin(false);
      })
      .finally(() => {
        if (active) setCheckingRole(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
      case 'auth/invalid-email':
        return 'صيغة البريد الإلكتروني غير صحيحة.';
      case 'auth/operation-not-allowed':
        return 'تسجيل الدخول بالإيميل والباسورد غير مفعّل بعد في Firebase Console. فعّله من Authentication → Sign-in method أو استخدم زر Google.';
      case 'auth/too-many-requests':
        return 'محاولات كثيرة متتالية، انتظر قليلاً ثم أعد المحاولة.';
      case 'auth/popup-closed-by-user':
        return 'تم إغلاق نافذة تسجيل الدخول.';
      default:
        return 'تعذّر تسجيل الدخول، تأكد من البيانات وإعدادات Firebase.';
    }
  };

  const handlePasswordLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!email.trim() || !password) {
      setAuthError('اكتب البريد الإلكتروني وكلمة المرور.');
      return;
    }
    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setPassword('');
    setSaveMessage(null);
  };

  const handleSongUpload = (file: File | undefined) => {
    if (!file) return;
    setUploadError('');
    if (!file.type.startsWith('audio/')) {
      setUploadError('من فضلك اختر ملف صوتي (MP3 أو M4A أو WAV).');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setUploadError('حجم الأغنية لازم يكون أقل من 15 ميجابايت.');
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3';
    const fileRef = ref(storage, `invitation/wedding-song-${Date.now()}.${ext}`);
    const task = uploadBytesResumable(fileRef, file, {
      contentType: file.type,
    });

    setUploadProgress(1);
    task.on(
      'state_changed',
      (snap) => {
        const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
        setUploadProgress(pct);
      },
      (err) => {
        setUploadProgress(null);
        if (err.code === 'storage/unauthorized') {
          setUploadError('غير مسموح بالرفع — تأكد من نشر قواعد storage.rules في Firebase Console.');
        } else {
          setUploadError('تعذّر رفع الأغنية إلى Firebase Storage. تأكد من تفعيل Storage أو ضع رابط صوت مباشر.');
        }
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          setDraft((prev) => ({
            ...prev,
            songUrl: url,
            songTitle: file.name.slice(0, INVITATION_LIMITS.songTitle),
          }));
          setUploadProgress(null);
          setSaveMessage({
            type: 'ok',
            text: 'تم رفع الأغنية! اضغط "حفظ" لتفعيلها لكل الضيوف.',
          });
        } catch {
          setUploadProgress(null);
          setUploadError('تم الرفع لكن تعذّر قراءة رابط الأغنية.');
        }
      },
    );
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    const validationErr = validateInvitationPayload(draft);
    if (validationErr) {
      setSaveMessage({ type: 'err', text: validationErr });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        brideName: draft.brideName.trim().slice(0, INVITATION_LIMITS.brideName),
        groomName: draft.groomName.trim().slice(0, INVITATION_LIMITS.groomName),
        envelopePrompt: draft.envelopePrompt.trim().slice(0, INVITATION_LIMITS.envelopePrompt),
        eventDateTime: draft.eventDateTime.trim().slice(0, INVITATION_LIMITS.eventDateTime),
        eventDateLabel: draft.eventDateLabel.trim().slice(0, INVITATION_LIMITS.eventDateLabel),
        eventTimeLabel: draft.eventTimeLabel.trim().slice(0, INVITATION_LIMITS.eventTimeLabel),
        verseText: draft.verseText.trim().slice(0, INVITATION_LIMITS.verseText),
        verseReference: draft.verseReference.trim().slice(0, INVITATION_LIMITS.verseReference),
        blessingText: draft.blessingText.trim().slice(0, INVITATION_LIMITS.blessingText),
        loveNote: draft.loveNote.trim().slice(0, INVITATION_LIMITS.loveNote),
        venueName: draft.venueName.trim().slice(0, INVITATION_LIMITS.venueName),
        venueAddress: draft.venueAddress.trim().slice(0, INVITATION_LIMITS.venueAddress),
        mapsUrl: draft.mapsUrl.trim().slice(0, INVITATION_LIMITS.mapsUrl),
        whatsappNumber: draft.whatsappNumber.trim().slice(0, INVITATION_LIMITS.whatsappNumber),
        whatsappMessage: draft.whatsappMessage.trim().slice(0, INVITATION_LIMITS.whatsappMessage),
        closingText: draft.closingText.trim().slice(0, INVITATION_LIMITS.closingText),
        closingSignature: draft.closingSignature.trim().slice(0, INVITATION_LIMITS.closingSignature),
        songUrl: draft.songUrl.trim().slice(0, INVITATION_LIMITS.songUrl),
        songTitle: draft.songTitle.trim().slice(0, INVITATION_LIMITS.songTitle),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'settings', INVITATION_ID), payload);
      setSaveMessage({ type: 'ok', text: 'تم الحفظ بنجاح! التعديلات ظهرت لكل الضيوف فوراً.' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.toLowerCase().includes('permission')) {
        setSaveMessage({
          type: 'err',
          text: 'هذا الحساب غير مصرح له بالتعديل. تأكد من إضافته في مجموعة admins داخل Firestore.',
        });
      } else {
        setSaveMessage({ type: 'err', text: 'حدث خطأ أثناء الحفظ، أعد المحاولة.' });
      }
      handleFirestoreError(error, OperationType.WRITE, INVITATION_DOC_PATH);
    } finally {
      setSaving(false);
    }
  };

  const updateField = <K extends keyof InvitationData>(key: K, value: InvitationData[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (saveMessage) setSaveMessage(null);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-start"
          role="dialog"
          aria-modal="true"
          aria-label="لوحة تحكم الأدمن"
          dir="rtl"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-xs"
          />

          {/* Bottom sheet on mobile / Side drawer on desktop */}
          <motion.div
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:w-[460px] max-h-[90dvh] sm:max-h-full bg-[#4A0817] border-t sm:border-t-0 sm:border-l border-[#D4AF37]/35 rounded-t-3xl sm:rounded-none shadow-2xl flex flex-col text-[#F6E7BD]"
          >
            {/* Mobile grab indicator */}
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <span className="w-11 h-1 rounded-full bg-[#D4AF37]/40" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#D4AF37]/25 shrink-0">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-[#D4AF37]" />
                <h2 className="text-lg font-bold text-[#F2D985]">إدارة الدعوة</h2>
              </div>
              <div className="flex items-center gap-2">
                {user && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="min-h-[40px] px-3 text-xs text-[#F6E7BD]/80 hover:text-[#FFF0BA] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>خروج</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق لوحة التحكم"
                  className="w-10 h-10 rounded-full hover:bg-[#D4AF37]/10 flex items-center justify-center text-[#F2D985] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {!user ? (
                <div className="space-y-5">
                  <p className="text-sm text-[#F6E7BD]/85 leading-relaxed">
                    سجّل دخول بحساب الأدمن من Firebase لتعديل أسماء العروسين والنصوص والتاريخ والقاعة والأغنية مباشرةً لكل الضيوف.
                  </p>

                  <form onSubmit={handlePasswordLogin} className="space-y-4">
                    <div>
                      <label htmlFor="admin-email" className="block text-sm text-[#F2D985] mb-1.5">
                        البريد الإلكتروني
                      </label>
                      <input
                        id="admin-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@example.com"
                        dir="ltr"
                        className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#3A0511] border border-[#D4AF37]/35 text-[#FFF2C9] placeholder-[#F6E7BD]/35 focus:border-[#F2D985] focus:outline-none text-left"
                      />
                    </div>
                    <div>
                      <label htmlFor="admin-password" className="block text-sm text-[#F2D985] mb-1.5">
                        كلمة المرور
                      </label>
                      <input
                        id="admin-password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        dir="ltr"
                        className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#3A0511] border border-[#D4AF37]/35 text-[#FFF2C9] placeholder-[#F6E7BD]/35 focus:border-[#F2D985] focus:outline-none text-left"
                      />
                    </div>

                    {authError && (
                      <p className="text-sm text-[#FFD2C8] bg-[#7A1818]/45 border border-[#E57373]/45 rounded-xl px-3.5 py-2.5 leading-relaxed">
                        {authError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="gold-button w-full min-h-[48px] rounded-full text-base font-bold cursor-pointer disabled:opacity-60"
                    >
                      {authLoading ? 'جارٍ تسجيل الدخول...' : 'دخول'}
                    </button>
                  </form>

                  <div className="flex items-center gap-3 text-xs text-[#F6E7BD]/55">
                    <div className="h-px flex-1 bg-[#D4AF37]/20" />
                    <span>أو</span>
                    <div className="h-px flex-1 bg-[#D4AF37]/20" />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={authLoading}
                    className="w-full min-h-[46px] rounded-full border border-[#D4AF37]/45 hover:bg-[#D4AF37]/10 text-[#F2D985] text-sm font-bold cursor-pointer transition-colors disabled:opacity-60"
                  >
                    تسجيل الدخول بحساب Google
                  </button>

                  {/* Collapsible setup guide */}
                  <div className="pt-2 border-t border-[#D4AF37]/20">
                    <button
                      type="button"
                      onClick={() => setShowSetupHelp((v) => !v)}
                      className="w-full flex items-center justify-between py-2 text-sm text-[#D4AF37] cursor-pointer"
                    >
                      <span>خطوات إعداد حساب الأدمن في Firebase</span>
                      {showSetupHelp ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {showSetupHelp && (
                      <ol className="text-xs text-[#F6E7BD]/85 space-y-2 leading-relaxed list-decimal pr-5 pt-2">
                        <li>من Firebase Console افتح <strong>Authentication ← Sign-in method</strong> وفعّل <strong>Email/Password</strong>.</li>
                        <li>افتح <strong>Users</strong> وأضف حساب الأدمن بإيميل وباسورد من اختيارك، وانسخ الـ <strong>UID</strong> الخاص به.</li>
                        <li>من <strong>Firestore Database</strong> أنشئ collection باسم <code>admins</code> وأضف مستنداً الـ ID بتاعه هو نفس الـ <strong>UID</strong> وفيه حقلي <code>email</code> و <code>role: &quot;admin&quot;</code>.</li>
                        <li>من <strong>Storage</strong> فعّل Firebase Storage وألصق قواعد <code>storage.rules</code> للسماح للأدمن برفع الأغنية فقط.</li>
                      </ol>
                    )}
                  </div>
                </div>
              ) : checkingRole ? (
                <div className="py-12 text-center text-sm text-[#F2D985]">
                  جارٍ التحقق من صلاحيات الأدمن...
                </div>
              ) : !isAdmin ? (
                <div className="space-y-4 py-6 text-center">
                  <p className="text-base text-[#FFD2C8] leading-relaxed">
                    تم تسجيل الدخول بحساب <span dir="ltr" className="font-bold">{user.email}</span> لكنه غير مضاف كأدمن.
                  </p>
                  <p className="text-xs text-[#F6E7BD]/75 leading-relaxed">
                    أضف مستنداً في Firestore داخل <code>admins/{user.uid}</code> بالحقليّن <code>email</code> و <code>role: &quot;admin&quot;</code> ليصبح هذا الحساب قادراً على التعديل.
                  </p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="gold-button px-6 min-h-[44px] rounded-full text-sm font-bold cursor-pointer"
                  >
                    تسجيل الخروج
                  </button>
                </div>
              ) : (
                <form id="admin-invitation-form" onSubmit={handleSave} className="space-y-5 pb-4">
                  {/* Couple Names */}
                  <div className="grid grid-cols-2 gap-3">
                    <Field
                      label="اسم العروسة"
                      value={draft.brideName}
                      maxLength={INVITATION_LIMITS.brideName}
                      onChange={(v) => updateField('brideName', v)}
                    />
                    <Field
                      label="اسم العريس"
                      value={draft.groomName}
                      maxLength={INVITATION_LIMITS.groomName}
                      onChange={(v) => updateField('groomName', v)}
                    />
                  </div>

                  <Field
                    label="نص تحت البصمة (شاشة البداية)"
                    value={draft.envelopePrompt}
                    maxLength={INVITATION_LIMITS.envelopePrompt}
                    onChange={(v) => updateField('envelopePrompt', v)}
                  />

                  {/* Event Date & Time */}
                  <div className="pt-3 border-t border-[#D4AF37]/20 space-y-3">
                    <h3 className="text-sm font-bold text-[#D4AF37]">التاريخ والساعة</h3>
                    <div>
                      <label htmlFor="event-dt" className="block text-xs text-[#F2D985] mb-1">
                        موعد الفرح (للعدّاد التنازلي والتقويم)
                      </label>
                      <input
                        id="event-dt"
                        type="datetime-local"
                        value={draft.eventDateTime}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            eventDateTime: nextVal,
                            eventDateLabel: nextVal ? formatArabicDate(nextVal) : prev.eventDateLabel,
                            eventTimeLabel: nextVal ? formatArabicTime(nextVal) : prev.eventTimeLabel,
                          }));
                          if (saveMessage) setSaveMessage(null);
                        }}
                        dir="ltr"
                        className="w-full min-h-[44px] px-3 rounded-xl bg-[#3A0511] border border-[#D4AF37]/35 text-[#FFF2C9] text-sm focus:border-[#F2D985] focus:outline-none text-left"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Field
                        label="نص التاريخ المعروض"
                        value={draft.eventDateLabel}
                        maxLength={INVITATION_LIMITS.eventDateLabel}
                        placeholder="الأحد ١٤ فبراير ٢٠٢٧"
                        onChange={(v) => updateField('eventDateLabel', v)}
                      />
                      <Field
                        label="نص الساعة المعروض"
                        value={draft.eventTimeLabel}
                        maxLength={INVITATION_LIMITS.eventTimeLabel}
                        placeholder="الساعة ٨:٠٠ مساءً"
                        onChange={(v) => updateField('eventTimeLabel', v)}
                      />
                    </div>
                  </div>

                  {/* Invitation Texts */}
                  <div className="pt-3 border-t border-[#D4AF37]/20 space-y-3">
                    <h3 className="text-sm font-bold text-[#D4AF37]">النصوص والآيات</h3>
                    <TextAreaField
                      label="الآية الكريمة"
                      value={draft.verseText}
                      maxLength={INVITATION_LIMITS.verseText}
                      rows={3}
                      onChange={(v) => updateField('verseText', v)}
                    />
                    <Field
                      label="مرجع الآية"
                      value={draft.verseReference}
                      maxLength={INVITATION_LIMITS.verseReference}
                      onChange={(v) => updateField('verseReference', v)}
                    />
                    <TextAreaField
                      label="الدعاء"
                      value={draft.blessingText}
                      maxLength={INVITATION_LIMITS.blessingText}
                      rows={2}
                      onChange={(v) => updateField('blessingText', v)}
                    />
                    <TextAreaField
                      label="كلام الحب"
                      value={draft.loveNote}
                      maxLength={INVITATION_LIMITS.loveNote}
                      rows={2}
                      onChange={(v) => updateField('loveNote', v)}
                    />
                  </div>

                  {/* Venue & Maps */}
                  <div className="pt-3 border-t border-[#D4AF37]/20 space-y-3">
                    <h3 className="text-sm font-bold text-[#D4AF37]">القاعة والموقع</h3>
                    <Field
                      label="اسم القاعة"
                      value={draft.venueName}
                      maxLength={INVITATION_LIMITS.venueName}
                      onChange={(v) => updateField('venueName', v)}
                    />
                    <Field
                      label="العنوان"
                      value={draft.venueAddress}
                      maxLength={INVITATION_LIMITS.venueAddress}
                      onChange={(v) => updateField('venueAddress', v)}
                    />
                    <Field
                      label="لينك جوجل ماب"
                      value={draft.mapsUrl}
                      maxLength={INVITATION_LIMITS.mapsUrl}
                      dir="ltr"
                      placeholder="https://maps.google.com/..."
                      onChange={(v) => updateField('mapsUrl', v)}
                    />
                  </div>

                  {/* WhatsApp RSVP */}
                  <div className="pt-3 border-t border-[#D4AF37]/20 space-y-3">
                    <h3 className="text-sm font-bold text-[#D4AF37]">تأكيد الحضور (واتساب)</h3>
                    <Field
                      label="رقم الواتساب (بكود الدولة بدون + أو بـ +)"
                      value={draft.whatsappNumber}
                      maxLength={INVITATION_LIMITS.whatsappNumber}
                      dir="ltr"
                      placeholder="201000000000"
                      onChange={(v) => updateField('whatsappNumber', v)}
                    />
                    <TextAreaField
                      label="الرسالة الجاهزة على واتساب"
                      value={draft.whatsappMessage}
                      maxLength={INVITATION_LIMITS.whatsappMessage}
                      rows={2}
                      onChange={(v) => updateField('whatsappMessage', v)}
                    />
                  </div>

                  {/* Closing */}
                  <div className="pt-3 border-t border-[#D4AF37]/20 space-y-3">
                    <h3 className="text-sm font-bold text-[#D4AF37]">الختام</h3>
                    <TextAreaField
                      label="رسالة الشكر"
                      value={draft.closingText}
                      maxLength={INVITATION_LIMITS.closingText}
                      rows={2}
                      onChange={(v) => updateField('closingText', v)}
                    />
                    <Field
                      label="التوقيع"
                      value={draft.closingSignature}
                      maxLength={INVITATION_LIMITS.closingSignature}
                      onChange={(v) => updateField('closingSignature', v)}
                    />
                  </div>

                  {/* Wedding Song Upload */}
                  <div className="pt-3 border-t border-[#D4AF37]/20 space-y-3">
                    <div className="flex items-center gap-2">
                      <Music className="w-4 h-4 text-[#D4AF37]" />
                      <h3 className="text-sm font-bold text-[#D4AF37]">أغنية الدعوة</h3>
                    </div>

                    {draft.songUrl && (
                      <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#3A0511] border border-[#D4AF37]/30">
                        <span className="text-xs text-[#F2D985] truncate">
                          {draft.songTitle || 'ملف أغنية مرفوع'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            updateField('songUrl', DEFAULT_INVITATION.songUrl);
                            updateField('songTitle', DEFAULT_INVITATION.songTitle);
                          }}
                          className="text-xs text-[#FFD2C8] hover:text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>استعادة</span>
                        </button>
                      </div>
                    )}

                    <label className="w-full min-h-[48px] px-4 rounded-xl border border-dashed border-[#D4AF37]/50 hover:border-[#F2D985] hover:bg-[#D4AF37]/10 flex items-center justify-center gap-2 text-sm text-[#F2D985] cursor-pointer transition-colors">
                      <Upload className="w-4 h-4" />
                      <span>
                        {uploadProgress !== null
                          ? `جارٍ رفع الأغنية... ${uploadProgress}%`
                          : 'رفع أغنية من الجهاز (MP3 / M4A)'}
                      </span>
                      <input
                        type="file"
                        accept="audio/*"
                        className="sr-only"
                        disabled={uploadProgress !== null}
                        onChange={(e) => {
                          handleSongUpload(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>

                    {uploadProgress !== null && (
                      <div className="w-full h-1.5 rounded-full bg-[#3A0511] overflow-hidden">
                        <div
                          className="h-full bg-[#D4AF37] transition-all duration-150"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    )}

                    {uploadError && (
                      <p className="text-xs text-[#FFD2C8] leading-relaxed">{uploadError}</p>
                    )}

                    <Field
                      label="أو ضع رابط مباشر للأغنية (HTTPS)"
                      value={draft.songUrl}
                      maxLength={INVITATION_LIMITS.songUrl}
                      dir="ltr"
                      placeholder="https://..."
                      onChange={(v) => updateField('songUrl', v)}
                    />
                  </div>
                </form>
              )}
            </div>

            {/* Sticky Save footer when logged in as admin */}
            {user && isAdmin && (
              <div className="shrink-0 px-5 py-3.5 border-t border-[#D4AF37]/25 bg-[#3E0613] space-y-2.5">
                {saveMessage && (
                  <p
                    className={`text-xs flex items-center gap-2 leading-relaxed ${
                      saveMessage.type === 'ok' ? 'text-[#C8F5D4]' : 'text-[#FFD2C8]'
                    }`}
                  >
                    {saveMessage.type === 'ok' && <Check className="w-4 h-4 shrink-0" />}
                    <span>{saveMessage.text}</span>
                  </p>
                )}
                <button
                  type="submit"
                  form="admin-invitation-form"
                  disabled={saving || uploadProgress !== null}
                  className="gold-button w-full min-h-[48px] rounded-full text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'جارٍ الحفظ...' : 'حفظ التعديلات'}</span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface FieldProps {
  label: string;
  value: string;
  maxLength: number;
  placeholder?: string;
  dir?: 'rtl' | 'ltr';
  onChange: (value: string) => void;
}

function Field({ label, value, maxLength, placeholder, dir = 'rtl', onChange }: FieldProps) {
  return (
    <div>
      <label className="block text-xs text-[#F2D985] mb-1">{label}</label>
      <input
        type="text"
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        dir={dir}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full min-h-[44px] px-3 rounded-xl bg-[#3A0511] border border-[#D4AF37]/35 text-[#FFF2C9] placeholder-[#F6E7BD]/30 text-sm focus:border-[#F2D985] focus:outline-none ${
          dir === 'ltr' ? 'text-left' : 'text-right'
        }`}
      />
    </div>
  );
}

interface TextAreaFieldProps {
  label: string;
  value: string;
  maxLength: number;
  rows?: number;
  onChange: (value: string) => void;
}

function TextAreaField({ label, value, maxLength, rows = 2, onChange }: TextAreaFieldProps) {
  return (
    <div>
      <label className="block text-xs text-[#F2D985] mb-1">{label}</label>
      <textarea
        value={value}
        maxLength={maxLength}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-3 rounded-xl bg-[#3A0511] border border-[#D4AF37]/35 text-[#FFF2C9] text-sm leading-relaxed focus:border-[#F2D985] focus:outline-none resize-y"
      />
    </div>
  );
}
