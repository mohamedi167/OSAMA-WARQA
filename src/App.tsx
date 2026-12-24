import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { MoreVertical, Volume2, VolumeX } from 'lucide-react';
import { AdminDrawer } from './components/AdminDrawer';
import { EnvelopeOverlay } from './components/EnvelopeOverlay';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InvitationPage } from './components/InvitationPage';
import { GoldDefs } from './components/Ornaments';
import { WeddingAudioEngine } from './lib/audio';
import {
  auth,
  db,
  handleFirestoreError,
  INVITATION_DOC_PATH,
  INVITATION_ID,
  OperationType,
  testConnection,
} from './lib/firebase';
import { DEFAULT_INVITATION, type InvitationData } from './types/invitation';

function WeddingApp() {
  const [invitation, setInvitation] = useState<InvitationData>(DEFAULT_INVITATION);
  const [isOpened, setIsOpened] = useState(false);
  const [envelopeKey, setEnvelopeKey] = useState(0);
  const [adminOpen, setAdminOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [hasAudioStarted, setHasAudioStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<WeddingAudioEngine | null>(null);
  if (!audioRef.current) {
    audioRef.current = new WeddingAudioEngine();
  }

  useEffect(() => {
    void testConnection();
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => {
      unsubAuth();
      audioRef.current?.stopAll();
    };
  }, []);

  // Real-time guest sync on singleton invitation document
  useEffect(() => {
    const unsubDoc = onSnapshot(
      doc(db, 'settings', INVITATION_ID),
      (snap) => {
        if (snap.exists()) {
          const remote = snap.data() as Partial<InvitationData>;
          const merged: InvitationData = {
            ...DEFAULT_INVITATION,
            ...remote,
            songUrl: remote.songUrl?.trim() || DEFAULT_INVITATION.songUrl,
            songTitle: remote.songUrl?.trim()
              ? (remote.songTitle || DEFAULT_INVITATION.songTitle)
              : DEFAULT_INVITATION.songTitle,
          };
          setInvitation(merged);
          audioRef.current?.setSource(merged.songUrl || '');
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, INVITATION_DOC_PATH);
      },
    );
    return () => unsubDoc();
  }, []);

  useEffect(() => {
    document.title = `دعوة فرح ${invitation.groomName} و${invitation.brideName}`;
  }, [invitation.groomName, invitation.brideName]);

  const handleEnvelopeStartOpen = () => {
    setHasAudioStarted(true);
    setIsMuted(false);
    audioRef.current?.setSource(invitation.songUrl || '');
    void audioRef.current?.startWithFadeIn();
  };

  const handleToggleAudio = () => {
    if (!audioRef.current) return;
    if (!hasAudioStarted) {
      setHasAudioStarted(true);
      setIsMuted(false);
      audioRef.current.setSource(invitation.songUrl || '');
      void audioRef.current.startWithFadeIn();
      return;
    }
    const nextMuted = audioRef.current.toggleMute();
    setIsMuted(nextMuted);
  };

  const handleReplayEnvelope = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setEnvelopeKey((k) => k + 1);
    setIsOpened(false);
  };

  return (
    <div dir="rtl" className="relative min-h-dvh w-full bg-[#6D0F24]">
      <GoldDefs />

      {/* Quiet discreet 3-dots Admin Entry Button — ALWAYS visible above envelope & invitation */}
      <button
        type="button"
        onClick={() => setAdminOpen(true)}
        aria-label="لوحة تحكم الأدمن"
        title="تعديل الدعوة"
        className="fixed top-3 left-3 z-50 w-11 h-11 rounded-full flex items-center justify-center text-[#D4AF37]/65 hover:text-[#FFF0BA] hover:bg-[#3A0511]/45 transition-colors cursor-pointer"
      >
        <MoreVertical className="w-5 h-5" />
      </button>

      {/* Small fixed Mute / Unmute Audio Control */}
      <button
        type="button"
        onClick={handleToggleAudio}
        aria-label={isMuted || !hasAudioStarted ? 'تشغيل الصوت' : 'كتم الصوت'}
        title={isMuted || !hasAudioStarted ? 'تشغيل الصوت' : 'كتم الصوت'}
        className="fixed bottom-4 left-4 z-50 w-11 h-11 rounded-full flex items-center justify-center bg-[#3A0511]/65 backdrop-blur-xs border border-[#D4AF37]/40 text-[#F2D985] hover:bg-[#520819]/85 hover:border-[#F2D985] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-colors cursor-pointer"
      >
        {isMuted || !hasAudioStarted ? (
          <VolumeX className="w-5 h-5" />
        ) : (
          <Volume2 className="w-5 h-5" />
        )}
      </button>

      {/* Main Wedding Invitation Page */}
      <InvitationPage
        data={invitation}
        onReplayEnvelope={handleReplayEnvelope}
      />

      {/* Full-Screen 3D Closed Burgundy Envelope */}
      {!isOpened && (
        <EnvelopeOverlay
          key={envelopeKey}
          data={invitation}
          onStartOpen={handleEnvelopeStartOpen}
          onCompleteOpen={() => setIsOpened(true)}
        />
      )}

      {/* Admin Control Panel Drawer */}
      <AdminDrawer
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        user={user}
        currentData={invitation}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WeddingApp />
    </ErrorBoundary>
  );
}
