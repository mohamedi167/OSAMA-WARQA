import type { Timestamp } from 'firebase/firestore';

export interface InvitationData {
  brideName: string;
  groomName: string;
  envelopePrompt: string;
  eventDateTime: string;
  eventDateLabel: string;
  eventTimeLabel: string;
  verseText: string;
  verseReference: string;
  blessingText: string;
  loveNote: string;
  venueName: string;
  venueAddress: string;
  mapsUrl: string;
  whatsappNumber: string;
  whatsappMessage: string;
  closingText: string;
  closingSignature: string;
  songUrl: string;
  songTitle: string;
  updatedAt?: Timestamp | string | null;
}

export const INVITATION_LIMITS = {
  brideName: 60,
  groomName: 60,
  envelopePrompt: 120,
  eventDateTime: 40,
  eventDateLabel: 100,
  eventTimeLabel: 60,
  verseText: 600,
  verseReference: 60,
  blessingText: 300,
  loveNote: 600,
  venueName: 140,
  venueAddress: 260,
  mapsUrl: 1000,
  whatsappNumber: 24,
  whatsappMessage: 300,
  closingText: 400,
  closingSignature: 100,
  songUrl: 1200,
  songTitle: 120,
} as const;

export const EVENT_DATETIME_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;
export const WHATSAPP_REGEX = /^[0-9+\-\s]*$/;

// Exact default content requested in the wedding invitation brief
export const DEFAULT_INVITATION: InvitationData = {
  brideName: 'ورقاء',
  groomName: 'أسامة',
  envelopePrompt: 'المس البصمة لفتح الدعوة',
  eventDateTime: '2027-02-14T20:00',
  eventDateLabel: 'الأحد ١٤ فبراير ٢٠٢٧',
  eventTimeLabel: 'الساعة ٨:٠٠ مساءً',
  verseText:
    'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
  verseReference: '[الروم: 21]',
  blessingText: 'بارك الله لهما، وبارك عليهما، وجمع بينهما في خير',
  loveNote: 'من بين كل الناس، قلبي اختارك إنت، والنهارده بنبدأ حكايتنا سوا.',
  venueName: 'قاعة الأوركيد الملكية',
  venueAddress: 'القاهرة، التجمع الخامس، شارع التسعين الجنوبي',
  mapsUrl: 'https://maps.google.com/?q=Fifth+Settlement+Cairo+Egypt',
  whatsappNumber: '201068945034',
  whatsappMessage: 'أهلاً، يسعدني تأكيد حضوري لحفل زفاف أسامة وورقاء إن شاء الله ♥',
  closingText: 'شكراً لأنكم جزء من فرحتنا، وجودكم أجمل هدية.',
  closingSignature: 'أسامة وورقاء',
  songUrl: '/assets/aistudio/____65e3ff6b.mpeg',
  songTitle: 'أغنية الفرح',
};

export const BURGUNDY_PAPER_BG = import.meta.env.BASE_URL + 'src/assets/images/burgundy_paper_bg_1798065783041.jpg';
export const ENVELOPE_GOLD_LINING = import.meta.env.BASE_URL + 'src/assets/images/envelope_gold_lining_1798065784843.jpg';
export const GOLD_WAX_CREST = import.meta.env.BASE_URL + 'src/assets/images/gold_wax_crest_1798065786489.jpg';

export function parseEventDate(dateTimeStr: string): Date {
  const safe = EVENT_DATETIME_REGEX.test(dateTimeStr)
    ? dateTimeStr
    : DEFAULT_INVITATION.eventDateTime;
  const parsed = new Date(safe);
  return Number.isNaN(parsed.getTime()) ? new Date(DEFAULT_INVITATION.eventDateTime) : parsed;
}

export function formatArabicDate(dateTimeStr: string): string {
  const date = parseEventDate(dateTimeStr);
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return dateTimeStr.split('T')[0] || '';
  }
}

export function formatArabicTime(dateTimeStr: string): string {
  const date = parseEventDate(dateTimeStr);
  try {
    return `الساعة ${new Intl.DateTimeFormat('ar-EG', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date)}`;
  } catch {
    return dateTimeStr.split('T')[1] || '';
  }
}

export function buildWhatsAppHref(data: InvitationData): string {
  let cleanedDigits = (data.whatsappNumber || '').replace(/[^\d]/g, '');
  // Normalize Egyptian local mobile format (01xxxxxxxxx -> 201xxxxxxxxx)
  if (/^01\d{9}$/.test(cleanedDigits)) {
    cleanedDigits = `2${cleanedDigits}`;
  }
  const message =
    data.whatsappMessage?.trim() ||
    `أهلاً، يسعدني تأكيد حضوري لحفل زفاف ${data.groomName} و${data.brideName} ♥`;
  if (!cleanedDigits) {
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${cleanedDigits}?text=${encodeURIComponent(message)}`;
}

export function buildGoogleCalendarHref(data: InvitationData): string {
  const start = parseEventDate(data.eventDateTime);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const toGCal = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');
  const title = `حفل زفاف ${data.groomName} و${data.brideName}`;
  const details = `${data.blessingText}\n${data.loveNote}`;
  const location = `${data.venueName} - ${data.venueAddress}`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${toGCal(start)}/${toGCal(end)}`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadIcsFile(data: InvitationData): void {
  const start = parseEventDate(data.eventDateTime);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const toIcs = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');
  const escapeIcs = (value: string) =>
    value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invitation//AR//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:wedding-${Date.now()}@invitation`,
    `DTSTAMP:${toIcs(new Date())}`,
    `DTSTART:${toIcs(start)}`,
    `DTEND:${toIcs(end)}`,
    `SUMMARY:${escapeIcs(`حفل زفاف ${data.brideName} و${data.groomName}`)}`,
    `DESCRIPTION:${escapeIcs(`${data.blessingText}\n${data.loveNote}`)}`,
    `LOCATION:${escapeIcs(`${data.venueName} - ${data.venueAddress}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `wedding-${data.brideName}-${data.groomName}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function extractMapEmbedUrl(data: InvitationData): string {
  const raw = (data.mapsUrl || '').trim();
  // Try coordinates from common Google Maps URL formats (@lat,lng or ?q=lat,lng)
  const coordMatch = raw.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || raw.match(/[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (coordMatch) {
    return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&z=15&output=embed`;
  }
  const qMatch = raw.match(/[?&]q=([^&]+)/);
  if (qMatch && qMatch[1]) {
    try {
      const decoded = decodeURIComponent(qMatch[1].replace(/\+/g, ' '));
      return `https://maps.google.com/maps?q=${encodeURIComponent(decoded)}&z=14&output=embed`;
    } catch {
      // fall through
    }
  }
  const fallbackQuery = `${data.venueName} ${data.venueAddress}`.trim();
  return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackQuery)}&z=14&output=embed`;
}

export function sanitizeSafeHttpsUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://')) return trimmed;
  return '';
}

export function validateInvitationPayload(data: InvitationData): string | null {
  if (!data.brideName.trim()) return 'من فضلك اكتب اسم العروسة.';
  if (!data.groomName.trim()) return 'من فضلك اكتب اسم العريس.';
  if (!data.envelopePrompt.trim()) return 'من فضلك اكتب نص شاشة البداية.';
  if (!EVENT_DATETIME_REGEX.test(data.eventDateTime)) {
    return 'صيغة التاريخ والوقت غير صحيحة.';
  }
  if (!data.verseText.trim()) return 'من فضلك اكتب الآية الكريمة.';
  if (!data.blessingText.trim()) return 'من فضلك اكتب نص الدعاء.';
  if (!data.loveNote.trim()) return 'من فضلك اكتب كلام الحب.';
  if (!data.venueName.trim()) return 'من فضلك اكتب اسم القاعة.';
  if (!data.venueAddress.trim()) return 'من فضلك اكتب عنوان القاعة.';
  if (!data.closingText.trim()) return 'من فضلك اكتب رسالة الختام.';
  if (data.mapsUrl.trim() && !data.mapsUrl.trim().startsWith('https://')) {
    return 'لينك الخريطة لازم يبدأ بـ https://';
  }
  const trimmedSong = data.songUrl.trim();
  const isValidSongUrl =
    !trimmedSong ||
    trimmedSong.startsWith('https://') ||
    (/^\/assets\/[a-zA-Z0-9_\-./]+$/.test(trimmedSong) && !trimmedSong.includes('..'));
  if (!isValidSongUrl) {
    return 'لينك الأغنية لازم يبدأ بـ https:// أو يكون مسار ملف محلي داخل /assets/';
  }
  if (!WHATSAPP_REGEX.test(data.whatsappNumber)) {
    return 'رقم الواتساب لازم يحتوي على أرقام فقط (ويمكن + في البداية).';
  }
  return null;
}
