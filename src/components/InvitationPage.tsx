import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarPlus,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  RotateCcw,
} from 'lucide-react';
import {
  BURGUNDY_PAPER_BG,
  buildGoogleCalendarHref,
  buildWhatsAppHref,
  downloadIcsFile,
  extractMapEmbedUrl,
  formatArabicDate,
  formatArabicTime,
  parseEventDate,
  sanitizeSafeHttpsUrl,
  type InvitationData,
} from '../types/invitation';
import { CornerFlourish, GoldDivider, GoldPetals } from './Ornaments';

interface InvitationPageProps {
  data: InvitationData;
  onReplayEnvelope: () => void;
}

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function getCountdown(eventDateTime: string): CountdownState {
  const target = parseEventDate(eventDateTime).getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

function toArabicDigits(value: number, pad = 2): string {
  const str = pad > 0 ? String(value).padStart(pad, '0') : String(value);
  return str;
}

const fadeSection = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.22 },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
};

export function InvitationPage({ data, onReplayEnvelope }: InvitationPageProps) {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    getCountdown(data.eventDateTime),
  );
  const [calendarSaved, setCalendarSaved] = useState(false);

  useEffect(() => {
    setCountdown(getCountdown(data.eventDateTime));
    const timer = window.setInterval(() => {
      setCountdown(getCountdown(data.eventDateTime));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data.eventDateTime]);

  const displayDate = data.eventDateLabel?.trim() || formatArabicDate(data.eventDateTime);
  const displayTime = data.eventTimeLabel?.trim() || formatArabicTime(data.eventDateTime);
  const safeMapsUrl = sanitizeSafeHttpsUrl(data.mapsUrl);
  const mapEmbedUrl = extractMapEmbedUrl(data);
  const whatsAppHref = buildWhatsAppHref(data);
  const googleCalHref = buildGoogleCalendarHref(data);

  const handleAddCalendar = () => {
    downloadIcsFile(data);
    setCalendarSaved(true);
    window.setTimeout(() => setCalendarSaved(false), 3000);
  };

  return (
    <main className="relative min-h-dvh w-full bg-[#6D0F24] text-[#F6E7BD] overflow-x-hidden">
      {/* Full-bleed handmade burgundy cotton paper canvas */}
      <div
        className="fixed inset-0 bg-cover bg-center pointer-events-none"
        style={{ backgroundImage: `url(${BURGUNDY_PAPER_BG})` }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 paper-grain pointer-events-none"
        aria-hidden="true"
      />

      {/* Ambient gently falling gold rose petals */}
      <GoldPetals count={10} className="fixed inset-0 z-10" />

      {/* Outer subtle gold hairline frame on wider viewports */}
      <div
        className="pointer-events-none fixed inset-3 sm:inset-5 border border-[#D4AF37]/20 z-10 hidden sm:block"
        aria-hidden="true"
      />

      {/* Invitation editorial suite */}
      <div className="relative z-20 mx-auto w-full max-w-2xl px-6 sm:px-10 pt-14 pb-20 sm:pt-20 sm:pb-24">
        {/* Decorative top corners framing the suite */}
        <CornerFlourish className="pointer-events-none absolute top-5 right-3 sm:right-2 w-14 h-14 sm:w-20 sm:h-20 opacity-65" />
        <CornerFlourish className="pointer-events-none absolute top-5 left-3 sm:left-2 w-14 h-14 sm:w-20 sm:h-20 -scale-x-100 opacity-65" />

        {/* 1. Couple Names Hero ("شهد & زياد") */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className="relative min-h-[78dvh] sm:min-h-[70dvh] flex flex-col items-center justify-center text-center py-10"
        >
          <p className="text-sm sm:text-base text-[#F2D985]/85 tracking-wide mb-5">
            بكل الحب والفرح نتشرف بدعوتكم لحضور حفل زفاف
          </p>

          <h1
            className="font-ruqaa text-[clamp(3.6rem,16vw,6.2rem)] leading-[1.35] gold-foil-text py-2 px-2 drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
            style={{ textWrap: 'balance' }}
          >
            {data.groomName}
            <span className="block sm:inline font-amiri text-[clamp(2.2rem,8vw,3.4rem)] text-[#D4AF37] mx-3 my-1 sm:my-0 leading-none">
              &amp;
            </span>
            {data.brideName}
          </h1>

          <GoldDivider className="mt-8 mb-6" />

          <p className="text-base sm:text-lg text-[#F6E7BD]/90">
            {displayDate}
            <span className="mx-2 text-[#D4AF37]" aria-hidden="true">
              ·
            </span>
            {displayTime}
          </p>

          {/* Subtle scroll invitation hint */}
          <motion.div
            animate={{ y: [0, 7, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="mt-14 text-xs text-[#D4AF37]/75 flex flex-col items-center gap-2"
            aria-hidden="true"
          >
            <span>اسحب للأسفل</span>
            <span className="w-px h-8 bg-gradient-to-b from-[#D4AF37]/75 to-transparent" />
          </motion.div>
        </motion.section>

        {/* 2. Date, Time, Countdown & Add to Calendar */}
        <motion.section
          {...fadeSection}
          className="py-14 sm:py-16 text-center border-t border-[#D4AF37]/20"
        >
          <p className="text-sm text-[#D4AF37] tracking-wide mb-3">موعد ليلة العمر</p>
          <h2 className="font-ruqaa text-3xl sm:text-4xl text-[#F2D985] mb-2">
            {displayDate}
          </h2>
          <p className="text-lg sm:text-xl text-[#F6E7BD]/90 mb-9">{displayTime}</p>

          {/* Live Countdown Timer */}
          {countdown.isPast ? (
            <p className="text-xl text-[#F2D985] py-4 mb-8">
              لقد حان موعد الفرحة، أهلاً بكم جميعاً ♥
            </p>
          ) : (
            <div
              className="grid grid-cols-4 gap-2 sm:gap-4 max-w-md mx-auto mb-10 border-y border-[#D4AF37]/25 py-6"
              aria-label="العد التنازلي لموعد الفرح"
            >
              {[
                { label: 'يوم', value: toArabicDigits(countdown.days, 0) },
                { label: 'ساعة', value: toArabicDigits(countdown.hours) },
                { label: 'دقيقة', value: toArabicDigits(countdown.minutes) },
                { label: 'ثانية', value: toArabicDigits(countdown.seconds) },
              ].map((item, idx) => (
                <div
                  key={item.label}
                  className={`flex flex-col items-center ${
                    idx !== 0 ? 'border-r border-[#D4AF37]/20' : ''
                  }`}
                >
                  <span className="font-amiri text-3xl sm:text-4xl font-bold text-[#F2D985] tabular-nums leading-tight">
                    {item.value}
                  </span>
                  <span className="text-xs sm:text-sm text-[#F6E7BD]/78 mt-1">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleAddCalendar}
              className="gold-button min-h-[48px] px-7 py-3 rounded-full text-base font-bold inline-flex items-center justify-center gap-2.5 cursor-pointer transition-transform active:scale-[0.98] whitespace-nowrap"
            >
              <CalendarPlus className="w-5 h-5" />
              <span>{calendarSaved ? 'تم تحميل ملف التقويم' : 'أضف للتقويم'}</span>
            </button>
            <a
              href={googleCalHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2.5 rounded-full text-sm text-[#F2D985] border border-[#D4AF37]/40 hover:border-[#F2D985] hover:bg-[#D4AF37]/10 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>تقويم جوجل</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </motion.section>

        {/* 3. Quranic Verse */}
        <motion.section
          {...fadeSection}
          className="py-14 sm:py-16 text-center border-t border-[#D4AF37]/20"
        >
          <p className="text-sm text-[#D4AF37]/85 mb-5">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
          <blockquote className="text-2xl sm:text-[1.75rem] leading-[2.05] text-[#FFF0C2] max-w-xl mx-auto px-1">
            ﴿ {data.verseText} ﴾
          </blockquote>
          {data.verseReference && (
            <p className="text-sm sm:text-base text-[#D4AF37] mt-5">
              {data.verseReference}
            </p>
          )}
        </motion.section>

        {/* 4. Blessing */}
        <motion.section
          {...fadeSection}
          className="py-12 sm:py-14 text-center border-t border-[#D4AF37]/20"
        >
          <GoldDivider className="mb-8" />
          <p className="text-xl sm:text-2xl leading-[1.9] text-[#F2D985] max-w-lg mx-auto">
            {data.blessingText}
          </p>
          <GoldDivider className="mt-8" />
        </motion.section>

        {/* 5. Love Message */}
        <motion.section
          {...fadeSection}
          className="py-14 sm:py-16 text-center border-t border-[#D4AF37]/20"
        >
          <p className="font-ruqaa text-2xl sm:text-4xl leading-[1.95] text-[#F6E7BD] max-w-xl mx-auto">
            &ldquo;{data.loveNote}&rdquo;
          </p>
        </motion.section>

        {/* 6. Venue, Address, Map & Open Location */}
        <motion.section
          {...fadeSection}
          className="py-14 sm:py-16 text-center border-t border-[#D4AF37]/20"
        >
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#D4AF37]/45 text-[#F2D985] mb-4">
            <MapPin className="w-5 h-5" />
          </div>
          <p className="text-sm text-[#D4AF37] mb-2">مكان الحفل</p>
          <h2 className="font-ruqaa text-3xl sm:text-4xl text-[#F2D985] mb-3">
            {data.venueName}
          </h2>
          <p className="text-base sm:text-lg text-[#F6E7BD]/90 leading-relaxed max-w-md mx-auto mb-8">
            {data.venueAddress}
          </p>

          {/* Framed Map Preview */}
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] rounded-xl overflow-hidden border border-[#D4AF37]/40 bg-[#4A0817] shadow-[0_18px_45px_rgba(0,0,0,0.45)] mb-7">
            <iframe
              title={`خريطة ${data.venueName}`}
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0 opacity-95"
            />
          </div>

          {safeMapsUrl && (
            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gold-button min-h-[48px] px-8 py-3 rounded-full text-base font-bold inline-flex items-center justify-center gap-2.5 transition-transform active:scale-[0.98] whitespace-nowrap"
            >
              <MapPin className="w-5 h-5" />
              <span>افتح اللوكيشن</span>
            </a>
          )}
        </motion.section>

        {/* 7. WhatsApp RSVP */}
        <motion.section
          {...fadeSection}
          className="py-14 sm:py-16 text-center border-t border-[#D4AF37]/20"
        >
          <p className="text-sm text-[#D4AF37] mb-3">تأكيد الحضور</p>
          <h2 className="text-xl sm:text-2xl text-[#F6E7BD] mb-7 max-w-md mx-auto leading-relaxed">
            يسعدنا جداً تأكيد حضوركم لتكتمل فرحتنا بكم
          </h2>

          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[52px] px-9 py-3.5 rounded-full text-base sm:text-lg font-bold bg-[#1F5E3B] hover:bg-[#257146] text-[#FFF8E2] border border-[#D4AF37]/55 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.6)] inline-flex items-center justify-center gap-3 transition-all active:scale-[0.98] whitespace-nowrap"
          >
            <MessageCircle className="w-5 h-5" />
            <span>أكد حضورك</span>
          </a>
        </motion.section>

        {/* 8. Closing Gratitude */}
        <motion.footer
          {...fadeSection}
          className="relative pt-14 pb-10 text-center border-t border-[#D4AF37]/20"
        >
          <GoldDivider className="mb-8" />
          <p className="text-lg sm:text-xl leading-[2] text-[#F6E7BD]/95 max-w-md mx-auto mb-5">
            {data.closingText}
          </p>
          <p className="font-ruqaa text-3xl sm:text-4xl gold-foil-text inline-flex items-center gap-2.5">
            <span>{data.closingSignature || `${data.groomName} و${data.brideName}`}</span>
            <Heart className="w-6 h-6 fill-[#D4AF37] text-[#D4AF37]" aria-label="حب" />
          </p>

          <div className="mt-12">
            <button
              type="button"
              onClick={onReplayEnvelope}
              className="min-h-[44px] px-4 text-sm text-[#D4AF37]/80 hover:text-[#FFF0BA] inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة فتح الظرف</span>
            </button>
          </div>
        </motion.footer>

        {/* Bottom corner flourishes */}
        <CornerFlourish className="pointer-events-none absolute bottom-6 right-3 sm:right-2 w-14 h-14 sm:w-20 sm:h-20 -scale-y-100 opacity-60" />
        <CornerFlourish className="pointer-events-none absolute bottom-6 left-3 sm:left-2 w-14 h-14 sm:w-20 sm:h-20 -scale-100 opacity-60" />
      </div>
    </main>
  );
}
