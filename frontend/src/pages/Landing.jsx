import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

const features = [
  { icon: '📲', title: 'WhatsApp-First Booking', desc: 'Your EPK shares natively on WhatsApp — how SA bookings actually happen.' },
  { icon: '🌍', title: 'African Streaming Stats', desc: 'Boomplay, Audiomack, Mdundo alongside Spotify. Not just Western platforms.' },
  { icon: '💰', title: 'Priced in ZAR', desc: 'R149/mo — not $19.95 USD. Paid via PayFast with EFT, cards & SnapScan.' },
  { icon: '🎵', title: 'SA Genre Templates', desc: 'Amapiano, Gqom, Hip-Hop, Maskandi, Afrohouse visual aesthetics built in.' },
  { icon: '📡', title: 'Mobile & Data-Light', desc: 'Built for SA\'s 98% mobile users and expensive data reality.' },
  { icon: '🏆', title: 'SA Industry Database', desc: 'Metro FM, YFM, Afropunk JHB, Cape Town Jazz Fest — all preloaded.' },
];

const plans = [
  { name: 'Free', price: 'R0', period: '/mo', cta: 'Start Free', variant: 'outline', features: ['1 EPK (private)', 'Full editor', 'WhatsApp link'] },
  { name: 'Pro', price: 'R149', period: '/mo', cta: 'Get Pro', variant: 'gold', badge: 'Most Popular', features: ['Published public EPK', 'Custom URL slug', 'All streaming stats', 'Photo gallery', 'SA directory listing'] },
  { name: 'Studio', price: 'R349', period: '/mo', cta: 'Get Studio', variant: 'outline', features: ['Everything in Pro', 'PDF export', 'Unlimited photos', 'Custom domain', 'Priority support'] },
];

export default function Landing() {
  const nav = useNavigate();

  return (
    <div className="min-h-screen" style={{ background: '#0A0A0A' }}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 sm:px-10 py-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="Mzansi EPK" className="h-24" />
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => nav('/login')} className="btn-outline text-xs">Log In</button>
          <button onClick={() => nav('/register')} className="btn-gold text-xs">Get Started Free</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="grid-bg relative py-28 px-6 sm:px-10 text-center overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #F5C518, transparent 70%)', filter: 'blur(80px)' }} />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #FF4D1C, transparent 70%)', filter: 'blur(80px)' }} />

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="relative z-10">
          <div className="section-tag mb-5 block">Built for South African Musicians</div>
          <h1 className="font-display text-white text-glow mb-4" style={{ fontSize: 'clamp(48px, 10vw, 110px)', lineHeight: 0.95 }}>
            YOUR EPK.<br /><span style={{ color: '#F5C518' }}>YOUR SOUND.</span><br />YOUR PLATFORM.
          </h1>
          <p className="text-white/50 text-base sm:text-lg max-w-xl mx-auto mt-6 mb-10 font-body">
            The first Electronic Press Kit platform built for amapiano, gqom, hip-hop and afrohouse artists.
            WhatsApp-native, ZAR-priced, Africa-first.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button onClick={() => nav('/register')} className="btn-gold px-8 py-3 text-sm">
              Create Your Free EPK
            </button>
            <button onClick={() => nav('/login')} className="btn-outline px-8 py-3 text-sm">
              Log In
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8 text-xs font-mono text-white/25">
            <span>✓ Free to start</span>
            <span>✓ No credit card</span>
            <span>✓ Cancel anytime</span>
          </div>
        </motion.div>
      </section>

      {/* Genre tags marquee */}
      <div className="border-y border-white/5 py-3 overflow-hidden" style={{ background: '#111' }}>
        <div className="marquee-inner">
          {[...Array(6)].map((_, i) => (
            <span key={i} className="flex items-center gap-5 pr-10 text-xs font-mono text-white/20 uppercase tracking-widest whitespace-nowrap">
              <span className="text-[#F5C518]">✦</span>
              Amapiano &nbsp;·&nbsp; Gqom &nbsp;·&nbsp; Hip-Hop &nbsp;·&nbsp; Afrohouse &nbsp;·&nbsp; Maskandi &nbsp;·&nbsp; SA Gospel &nbsp;·&nbsp; Kwaito &nbsp;·&nbsp; Afrobeats
            </span>
          ))}
        </div>
      </div>

      {/* Features */}
      <section className="py-24 px-6 sm:px-10 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="section-tag mb-3">Why Mzansi EPK</div>
          <h2 className="font-display text-white" style={{ fontSize: 'clamp(32px,6vw,60px)' }}>
            BUILT FOR THE<br /><span style={{ color: '#F5C518' }}>SA MUSIC INDUSTRY</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="card p-6">
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="text-white font-semibold mb-2 text-sm">{f.title}</h3>
              <p className="text-white/40 text-sm font-body leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-6 sm:px-10 border-t border-white/5" style={{ background: '#111' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <div className="section-tag mb-3">Pricing</div>
            <h2 className="font-display text-white" style={{ fontSize: 'clamp(32px,6vw,60px)' }}>
              PRICED FOR<br /><span style={{ color: '#F5C518' }}>SA ARTISTS</span>
            </h2>
            <p className="text-white/40 text-sm mt-4 font-body">No USD. No PayPal. Just ZAR via PayFast.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {plans.map((p, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="card p-6 flex flex-col relative"
                style={p.badge ? { borderColor: 'rgba(245,197,24,0.3)', background: 'rgba(245,197,24,0.03)' } : {}}>
                {p.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[9px] font-mono bg-[#F5C518] text-black px-3 py-1 rounded-full uppercase tracking-widest">
                    {p.badge}
                  </span>
                )}
                <div className="mb-5">
                  <div className="font-display text-white text-2xl">{p.name}</div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="font-display text-[#F5C518] text-4xl">{p.price}</span>
                    <span className="text-white/30 text-sm font-mono">{p.period}</span>
                  </div>
                </div>
                <ul className="space-y-2 flex-1 mb-6">
                  {p.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-sm text-white/50 font-body">
                      <CheckCircle2 size={13} className="text-[#00FFB2] flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => nav('/register')}
                  className={p.variant === 'gold' ? 'btn-gold w-full py-3' : 'btn-outline w-full py-3'}>
                  {p.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 sm:px-10 border-t border-white/5 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <img src="/logo.png" alt="Mzansi EPK" className="h-16" />
        </div>
        <p className="text-white/20 text-xs font-mono">Electronic Press Kits for South African Musicians · {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
