import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { epkApi } from '../api/client';
import { MapPin, ExternalLink, Play, Quote, Loader2 } from 'lucide-react';

const WA_ICON = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const GENRE_COLORS = {
  'Amapiano': { text: '#F5C518', border: '#F5C518' },
  'Hip-Hop':  { text: '#FF4D1C', border: '#FF4D1C' },
  'Gqom':     { text: '#00FFB2', border: '#00FFB2' },
  'Afrohouse':{ text: '#A78BFA', border: '#A78BFA' },
  'Maskandi': { text: '#FB923C', border: '#FB923C' },
  'Kwaito':   { text: '#60A5FA', border: '#60A5FA' },
};

function GenrePill({ genre }) {
  const c = GENRE_COLORS[genre] || { text: '#ffffff60', border: '#ffffff30' };
  return (
    <span className="genre-pill" style={{ color: c.text, borderColor: c.border }}>{genre}</span>
  );
}

export default function PublicEPK({ preview = false }) {
  const { slug, id }  = useParams();
  const [epk, setEpk]     = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (preview && id) {
      epkApi.getPreview(id)
        .then(setEpk)
        .catch(() => setNotFound(true));
    } else if (slug) {
      epkApi.getPublic(slug)
        .then(setEpk)
        .catch(() => setNotFound(true));
    }
  }, [slug, id, preview]);

  if (notFound) return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: '#0A0A0A' }}>
      <div className="font-display text-white/10" style={{ fontSize: 120 }}>404</div>
      <p className="text-white/30 text-sm font-mono mb-6">EPK not found or not published</p>
      <Link to="/" className="btn-gold px-6 py-2.5 text-xs">Back to Mzansi EPK</Link>
    </div>
  );

  if (!epk) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0A0A0A' }}>
      <Loader2 className="animate-spin text-[#F5C518]" size={32} />
    </div>
  );

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(`Hi ${epk.name}, I'd like to discuss a booking.`);
    window.open(`https://wa.me/${epk.whatsapp}?text=${msg}`, '_blank');
  };

  const handleShare = () => {
    if (navigator.share) navigator.share({ title: epk.name, url: window.location.href });
    else { navigator.clipboard.writeText(window.location.href); alert('Link copied!'); }
  };

  return (
    <div className="min-h-screen" style={{ background: '#0A0A0A' }}>

      {/* ── HERO ────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col justify-end overflow-hidden grid-bg">
        {/* Ambient blobs */}
        <div className="absolute top-0 left-0 w-96 h-96 rounded-full pointer-events-none opacity-20"
          style={{ background: 'radial-gradient(circle, #F5C518, transparent 70%)', filter: 'blur(90px)' }} />
        <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full pointer-events-none opacity-15"
          style={{ background: 'radial-gradient(circle, #FF4D1C, transparent 70%)', filter: 'blur(80px)' }} />

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 flex justify-between items-center px-6 py-5 z-20">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#F5C518]" />
            <span className="section-tag">Electronic Press Kit</span>
          </div>
          <button onClick={handleShare}
            className="btn-outline text-xs flex items-center gap-1.5">
            <ExternalLink size={11} /> Share
          </button>
        </div>

        {/* Artist name */}
        <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
          className="relative z-10 px-6 sm:px-10 pb-0 pt-28">
          <div className="section-tag mb-4">South African Artist</div>
          <h1 className="font-display text-white text-glow"
            style={{ fontSize: 'clamp(56px, 13vw, 150px)', lineHeight: 0.9, letterSpacing: '-1px' }}>
            {epk.name}
          </h1>

          <div className="flex flex-wrap items-center gap-3 mt-5 mb-4">
            {(epk.genres || []).map(g => <GenrePill key={g} genre={g} />)}
            {epk.location && (
              <span className="flex items-center gap-1 text-white/40 text-sm font-body">
                <MapPin size={12} /> {epk.location}
              </span>
            )}
          </div>

          {epk.tagline && (
            <p className="text-white/50 text-base sm:text-lg max-w-xl font-body mb-8">{epk.tagline}</p>
          )}

          <div className="flex flex-wrap gap-3 pb-10">
            {epk.whatsapp && (
              <button onClick={handleWhatsApp}
                className="wa-pulse flex items-center gap-2 px-5 py-3 rounded-sm text-sm font-semibold text-black"
                style={{ background: '#25D366' }}>
                <WA_ICON /> Book via WhatsApp
              </button>
            )}
            {epk.email && (
              <a href={`mailto:${epk.email}`}
                className="btn-outline flex items-center gap-2 text-sm"
                style={{ color: '#F5C518', borderColor: 'rgba(245,197,24,0.35)' }}>
                Email Booking
              </a>
            )}
          </div>
        </motion.div>

        {/* Ticker */}
        <div className="relative z-10 border-t border-white/8 py-3 overflow-hidden" style={{ background: 'rgba(17,17,17,0.9)' }}>
          <div className="marquee-inner">
            {[...Array(8)].map((_, i) => (
              <span key={i} className="flex items-center gap-6 pr-12 text-xs font-mono text-white/25 uppercase tracking-widest whitespace-nowrap">
                <span style={{ color: '#F5C518' }}>✦</span>
                {epk.name} · {(epk.genres || []).join(' · ')} · Available for Bookings
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── BIO ─────────────────────────────────────────────── */}
      {epk.bio && (
        <section className="py-24 px-6 sm:px-10 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
            <div className="md:col-span-2">
              <div className="section-tag mb-3">01 — Biography</div>
              <h2 className="font-display text-[#F5C518]" style={{ fontSize: 'clamp(44px,7vw,72px)', lineHeight: 0.95 }}>
                THE<br />STORY
              </h2>
              {/* Contact mini card */}
              <div className="mt-8 card p-4 space-y-3">
                <div className="section-tag mb-1">Contact</div>
                {epk.email && <div><span className="text-white/30 text-xs font-mono block">Email</span><a href={`mailto:${epk.email}`} className="text-[#F5C518] text-sm hover:underline">{epk.email}</a></div>}
                {epk.phone && <div><span className="text-white/30 text-xs font-mono block">Phone</span><span className="text-white text-sm">{epk.phone}</span></div>}
                {epk.website && <div><span className="text-white/30 text-xs font-mono block">Website</span><a href={`https://${epk.website.replace(/^https?:\/\//, '')}`} target="_blank" rel="noreferrer" className="text-white/60 text-sm hover:underline">{epk.website}</a></div>}
              </div>
            </div>
            <div className="md:col-span-3">
              <p className="text-white/70 text-base leading-relaxed font-body whitespace-pre-line">{epk.bio}</p>
            </div>
          </div>
        </section>
      )}

      {/* ── STATS ───────────────────────────────────────────── */}
      {(epk.stats || []).length > 0 && (
        <section className="py-20 px-6 sm:px-10 border-t border-white/5" style={{ background: '#111' }}>
          <div className="max-w-6xl mx-auto">
            <div className="section-tag mb-2">02 — Numbers</div>
            <h2 className="font-display text-white mb-10" style={{ fontSize: 'clamp(36px,6vw,60px)' }}>THE REACH</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {epk.stats.map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.07 }} className="stat-card">
                  <div className="w-2 h-2 rounded-full mb-3" style={{ background: s.color }} />
                  <div className="font-display text-white text-3xl">{s.value}</div>
                  <div className="text-white/35 text-xs font-mono mt-1">{s.label}</div>
                  <div className="text-xs font-semibold mt-2" style={{ color: s.color }}>{s.platform}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── TRACKS ──────────────────────────────────────────── */}
      {(epk.tracks || []).length > 0 && (
        <section className="py-24 px-6 sm:px-10 max-w-6xl mx-auto">
          <div className="section-tag mb-2">03 — Discography</div>
          <h2 className="font-display text-white mb-8" style={{ fontSize: 'clamp(36px,6vw,60px)' }}>
            FEATURED <span style={{ color: '#F5C518' }}>TRACKS</span>
          </h2>
          <div className="border border-white/8 rounded-sm overflow-hidden">
            <div className="flex px-4 py-2.5 border-b border-white/5 text-white/20 text-xs font-mono uppercase tracking-widest">
              <span className="w-8">#</span>
              <span className="flex-1">Title</span>
              <span className="hidden sm:block w-36">Featuring</span>
              <span className="w-20 text-right">Streams</span>
              <span className="w-16 text-right">Time</span>
            </div>
            {epk.tracks.map((t, i) => (
              <div key={i} className="track-row flex items-center px-4 py-3.5 group">
                <span className="w-8 text-white/25 text-xs font-mono group-hover:hidden">{String(i+1).padStart(2,'0')}</span>
                <span className="w-8 hidden group-hover:flex items-center">
                  <Play size={12} className="text-[#F5C518]" fill="#F5C518" />
                </span>
                <div className="flex-1 min-w-0">
                  <span className="text-white text-sm font-medium truncate block">{t.title}</span>
                  {t.year && <span className="text-white/25 text-xs font-mono">{t.year}</span>}
                </div>
                <span className="hidden sm:block w-36 text-white/35 text-xs font-mono truncate pr-2">{t.featuring || '—'}</span>
                <span className="w-20 text-right text-[#F5C518] text-xs font-mono">{t.streams || '—'}</span>
                <span className="w-16 text-right text-white/25 text-xs font-mono">{t.duration || '—'}</span>
              </div>
            ))}
          </div>

          {/* Streaming links */}
          {epk.social && (
            <div className="flex flex-wrap gap-2 mt-5">
              {[
                { key: 'spotify',   name: 'Spotify',   color: '#1DB954' },
                { key: 'boomplay',  name: 'Boomplay',  color: '#FF6B35' },
                { key: 'audiomack', name: 'Audiomack', color: '#FFA200' },
                { key: 'youtube',   name: 'YouTube',   color: '#FF0000' },
              ].filter(p => epk.social[p.key]).map(p => (
                <a key={p.key} href={epk.social[p.key]} target="_blank" rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-mono border transition-all hover:opacity-80"
                  style={{ borderColor: `${p.color}30`, color: p.color, background: `${p.color}10` }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: p.color }} />
                  Listen on {p.name}
                </a>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ── GALLERY ─────────────────────────────────────────── */}
      {(epk.photos || []).length > 0 && (
        <section className="py-20 px-6 sm:px-10 border-t border-white/5" style={{ background: '#111' }}>
          <div className="max-w-6xl mx-auto">
            <div className="section-tag mb-2">04 — Visuals</div>
            <h2 className="font-display text-white mb-8" style={{ fontSize: 'clamp(36px,6vw,60px)' }}>GALLERY</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {epk.photos.map((p, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                  className="overflow-hidden rounded-sm group" style={{ height: i === 0 ? 360 : 175, gridRow: i === 0 ? 'span 2' : 'auto' }}>
                  <img src={p.url} alt={p.caption || `Photo ${i+1}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy" />
                </motion.div>
              ))}
            </div>
            <p className="text-white/20 text-xs font-mono mt-4">High-res press photos available on request</p>
          </div>
        </section>
      )}

      {/* ── PRESS ───────────────────────────────────────────── */}
      {(epk.press || []).length > 0 && (
        <section className="py-24 px-6 sm:px-10 max-w-6xl mx-auto">
          <div className="section-tag mb-2">05 — Press</div>
          <h2 className="font-display text-white mb-10" style={{ fontSize: 'clamp(36px,6vw,60px)' }}>
            WHAT THEY <span style={{ color: '#FF4D1C', textShadow: '0 0 30px rgba(255,77,28,0.4)' }}>SAY</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {epk.press.map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="card p-6 flex flex-col justify-between">
                <div>
                  <Quote size={18} className="text-[#F5C518] mb-3 opacity-50" />
                  <p className="text-white/65 text-sm leading-relaxed font-body italic">"{p.quote}"</p>
                </div>
                <div className="flex items-center justify-between mt-5">
                  <span className="text-[#F5C518] font-semibold text-sm">{p.outlet}</span>
                  <span className="text-white/25 text-xs font-mono">{p.date}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ── SHOWS ───────────────────────────────────────────── */}
      {(epk.shows || []).length > 0 && (
        <section className="py-16 px-6 sm:px-10 border-t border-white/5 max-w-6xl mx-auto">
          <div className="section-tag mb-2">06 — Live</div>
          <h2 className="font-display text-white mb-8" style={{ fontSize: 'clamp(36px,6vw,60px)' }}>
            SHOWS & <span style={{ color: '#F5C518' }}>APPEARANCES</span>
          </h2>
          <div className="space-y-2">
            {epk.shows.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.07 }}
                className="card flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-2">
                <div className="flex items-center gap-4">
                  <div className="w-1 h-8 rounded-full flex-shrink-0" style={{ background: '#F5C518' }} />
                  <div>
                    <div className="text-white font-semibold text-sm">{s.name}</div>
                    <div className="text-white/35 text-xs font-mono">{s.venue}</div>
                  </div>
                </div>
                <span className="text-[#F5C518] text-xs font-mono ml-5 sm:ml-0">{s.date}</span>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ── BOOKING CTA ─────────────────────────────────────── */}
      <section className="py-24 px-6 sm:px-10 border-t border-white/5" style={{ background: '#111' }}>
        <div className="max-w-3xl mx-auto text-center">
          <div className="section-tag mb-3">07 — Bookings</div>
          <h2 className="font-display mb-3" style={{ fontSize: 'clamp(48px,10vw,100px)', lineHeight: 0.9, color: '#F5C518' }}>
            BOOK THE SHOW
          </h2>
          <p className="text-white/40 text-base max-w-lg mx-auto mb-8 font-body">
            Available for festivals, club nights, corporate events and international bookings.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {epk.whatsapp && (
              <button onClick={handleWhatsApp}
                className="wa-pulse flex items-center gap-2 px-6 py-3.5 rounded-sm text-sm font-semibold text-black"
                style={{ background: '#25D366' }}>
                <WA_ICON /> Send WhatsApp Inquiry
              </button>
            )}
            {epk.email && (
              <a href={`mailto:${epk.email}`}
                className="btn-outline px-6 py-3.5 text-sm"
                style={{ color: '#F5C518', borderColor: 'rgba(245,197,24,0.3)' }}>
                Email Booking
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5 text-center">
        <p className="text-white/15 text-xs font-mono">
          {epk.name} · Powered by{' '}
          <Link to="/" className="text-[#F5C518]/40 hover:text-[#F5C518]">Mzansi EPK</Link>
        </p>
      </footer>
    </div>
  );
}
