import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { epkApi, uploadsApi, paymentsApi } from '../api/client';
import {
  LogOut, Globe, EyeOff, Upload, Trash2,
  CheckCircle2, Loader2, ExternalLink, CreditCard
} from 'lucide-react';

const TABS = ['Profile', 'Music', 'Press & Shows', 'Photos', 'Subscription'];
const PLATFORMS = ['instagram', 'tiktok', 'youtube', 'spotify', 'boomplay', 'audiomack'];
const PLATFORM_COLORS = {
  spotify: '#1DB954', boomplay: '#FF6B35', audiomack: '#FFA200',
  youtube: '#FF0000', tiktok: '#00FFB2', instagram: '#E1306C',
};

export default function Dashboard() {
  const { user, logout, refreshUser } = useAuth();
  const [epk, setEpk]         = useState(null);
  const [plans, setPlans]     = useState(null);
  const [tab, setTab]         = useState('Profile');
  const [saving, setSaving]   = useState(false);
  const [flash, setFlash]     = useState('');
  const [publishing, setPublishing] = useState(false);
  const [uploading, setUploading]   = useState(false);
  const fileRef   = useRef();
  const saveTimer = useRef();

  useEffect(() => {
    epkApi.get().then(setEpk).catch(console.error);
    paymentsApi.plans().then(setPlans).catch(console.error);
  }, []);

  const toast = (msg) => { setFlash(msg); setTimeout(() => setFlash(''), 3500); };

  // Debounced auto-save
  const update = (path, val) => {
    setEpk(prev => {
      const keys = path.split('.');
      if (keys.length === 1) return { ...prev, [path]: val };
      return { ...prev, [keys[0]]: { ...(prev[keys[0]] || {}), [keys[1]]: val } };
    });
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      try {
        const current = await epkApi.get();
        const merged  = { ...current };
        const keys    = path.split('.');
        if (keys.length === 1) merged[path] = val;
        else merged[keys[0]] = { ...(current[keys[0]] || {}), [keys[1]]: val };
        await epkApi.update(merged);
      } catch (e) { console.error(e); }
      setSaving(false);
    }, 1000);
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      await epkApi.update(epk);
      toast('Saved!');
    } catch (e) { toast(e.message); }
    setSaving(false);
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      await saveAll();
      const res = await epkApi.publish();
      setEpk(prev => ({ ...prev, is_published: true, slug: res.slug }));
      toast(`Live at /epk/${res.slug}`);
    } catch (e) { toast(e.message); }
    setPublishing(false);
  };

  const handleUnpublish = async () => {
    try {
      await epkApi.unpublish();
      setEpk(prev => ({ ...prev, is_published: false }));
      toast('EPK unpublished');
    } catch (e) { toast(e.message); }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url, path } = await uploadsApi.photo(file);
      const photos = [...(epk.photos || []), { url, path, caption: '' }];
      setEpk(prev => ({ ...prev, photos }));
      await epkApi.update({ photos });
      toast('Photo uploaded!');
    } catch (e) { toast(e.message); }
    setUploading(false);
    e.target.value = '';
  };

  const removePhoto = async (idx) => {
    const photo  = epk.photos[idx];
    const photos = epk.photos.filter((_, i) => i !== idx);
    setEpk(prev => ({ ...prev, photos }));
    await epkApi.update({ photos });
    if (photo.path) {
      uploadsApi.deletePhoto(photo.path).catch(console.error);
    }
  };

  const addListItem = (field, blank) => {
    setEpk(prev => ({ ...prev, [field]: [...(prev[field] || []), blank] }));
  };

  const updateListItem = (field, idx, key, val) => {
    setEpk(prev => {
      const arr = [...(prev[field] || [])];
      arr[idx] = { ...arr[idx], [key]: val };
      return { ...prev, [field]: arr };
    });
  };

  const removeListItem = (field, idx) => {
    setEpk(prev => ({ ...prev, [field]: (prev[field] || []).filter((_, i) => i !== idx) }));
  };

  const handleCheckout = async (plan) => {
    try {
      const res = await paymentsApi.checkout(plan);
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = res.payfast_url;
      Object.entries(res.payment_data).forEach(([k, v]) => {
        const i = document.createElement('input');
        i.type = 'hidden'; i.name = k; i.value = v;
        form.appendChild(i);
      });
      document.body.appendChild(form);
      form.submit();
    } catch (e) { toast(e.message); }
  };

  if (!epk) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="animate-spin text-[#F5C518]" size={32} />
    </div>
  );

  const pubUrl = `${window.location.origin}/epk/${epk.slug}`;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0A0A0A' }}>
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 sticky top-0 z-40"
        style={{ background: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(8px)' }}>
        <div className="flex items-center gap-3">
           <img src="/logo.png" alt="Mzansi EPK" className="h-24" />
          <span className="text-white/40 text-xs font-mono">Dashboard</span>
        </div>
        <div className="flex items-center gap-3">
          {saving && <span className="text-white/30 text-xs font-mono flex items-center gap-1"><Loader2 size={10} className="animate-spin" /> Saving…</span>}
          {flash && <span className="text-[#00FFB2] text-xs font-mono">{flash}</span>}
          <span className="hidden sm:block text-white/40 text-xs font-mono">{user?.artist_name}</span>
          <span className="text-xs font-mono px-2 py-1 rounded-sm"
            style={{ background: user?.plan === 'free' ? 'rgba(255,255,255,0.05)' : 'rgba(245,197,24,0.12)', color: user?.plan === 'free' ? '#ffffff40' : '#F5C518' }}>
            {user?.plan?.toUpperCase()}
          </span>
          <button onClick={logout} className="text-white/30 hover:text-white transition-colors"><LogOut size={15} /></button>
        </div>
      </header>

      <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">

        {/* Publish banner */}
        <div className="card p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8"
          style={epk.is_published ? { borderColor: 'rgba(0,255,178,0.25)', background: 'rgba(0,255,178,0.03)' } : {}}>
          <div className="flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${epk.is_published ? 'bg-[#00FFB2]' : 'bg-white/15'}`} />
            <div>
              <p className="text-white text-sm font-semibold">
                {epk.is_published ? 'Your EPK is Live' : 'Your EPK is Private'}
              </p>
              {epk.is_published && epk.slug ? (
                <a href={pubUrl} target="_blank" rel="noreferrer"
                  className="text-[#00FFB2] text-xs font-mono flex items-center gap-1 hover:underline">
                  {pubUrl} <ExternalLink size={10} />
                </a>
              ) : (
                <p className="text-white/30 text-xs font-mono">
                  {user?.plan === 'free' ? 'Upgrade to Pro to publish publicly' : 'Publish to get your public link'}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {epk.is_published ? (
              <>
                <a href={pubUrl} target="_blank" rel="noreferrer" className="btn-outline text-xs flex items-center gap-1">
                  <ExternalLink size={11} /> View Live
                </a>
                <button onClick={handleUnpublish} className="btn-outline text-xs flex items-center gap-1">
                  <EyeOff size={11} /> Unpublish
                </button>
              </>
            ) : (
              <>
                <a href={`/epk/preview/${epk.id}`} target="_blank" rel="noreferrer" className="btn-outline text-xs flex items-center gap-1">
                  <ExternalLink size={11} /> Preview
                </a>
                {user?.plan === 'free' ? (
                  <button onClick={() => setTab('Subscription')} className="btn-gold text-xs flex items-center gap-1 px-4 py-2">
                    <CreditCard size={11} /> Upgrade to Publish
                  </button>
                ) : (
                  <button onClick={handlePublish} disabled={publishing}
                    className="btn-gold text-xs flex items-center gap-1 px-4 py-2">
                    {publishing ? <Loader2 size={11} className="animate-spin" /> : <Globe size={11} />}
                    Publish EPK
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0 border-b border-white/5 mb-8 overflow-x-auto">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-xs font-mono uppercase tracking-widest whitespace-nowrap transition-all ${tab === t ? 'tab-active' : 'tab-inactive'}`}>
              {t}
            </button>
          ))}
        </div>

        {/* ── PROFILE TAB ─────────────────────────────────────────── */}
        {tab === 'Profile' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Artist / Stage Name', field: 'name', type: 'text' },
                { label: 'Location', field: 'location', type: 'text', placeholder: 'e.g. Soweto, Johannesburg' },
                { label: 'Booking Email', field: 'email', type: 'email' },
                { label: 'Phone Number', field: 'phone', type: 'tel', placeholder: '+27 82 000 0000' },
                { label: 'WhatsApp (with country code)', field: 'whatsapp', type: 'text', placeholder: '27820000000' },
                { label: 'Website', field: 'website', type: 'text', placeholder: 'www.yoursite.co.za' },
              ].map(({ label, field, type, placeholder }) => (
                <div key={field}>
                  <label className="text-white/40 text-xs font-mono uppercase tracking-widest block mb-2">{label}</label>
                  <input type={type} value={epk[field] || ''} placeholder={placeholder || ''}
                    onChange={e => update(field, e.target.value)} className="input-field" />
                </div>
              ))}
            </div>

            <div>
              <label className="text-white/40 text-xs font-mono uppercase tracking-widest block mb-2">Tagline</label>
              <input type="text" value={epk.tagline || ''} placeholder="One line that defines your sound"
                onChange={e => update('tagline', e.target.value)} className="input-field" />
            </div>

            <div>
              <label className="text-white/40 text-xs font-mono uppercase tracking-widest block mb-2">Bio</label>
              <textarea value={epk.bio || ''} rows={8}
                placeholder="Tell your story — where you're from, your sound, your achievements…"
                onChange={e => update('bio', e.target.value)}
                className="input-field resize-none" />
            </div>

            <div>
              <label className="text-white/40 text-xs font-mono uppercase tracking-widest block mb-2">
                Genres <span className="text-white/20 normal-case">(comma separated)</span>
              </label>
              <input type="text" value={(epk.genres || []).join(', ')}
                placeholder="Amapiano, Hip-Hop, Gqom"
                onChange={e => update('genres', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                className="input-field" />
            </div>

            <div>
              <label className="text-white/40 text-xs font-mono uppercase tracking-widest block mb-3">
                Social & Streaming
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PLATFORMS.map(p => (
                  <div key={p} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PLATFORM_COLORS[p] }} />
                    <input type="text" placeholder={`${p.charAt(0).toUpperCase() + p.slice(1)} handle or URL`}
                      value={(epk.social || {})[p] || ''}
                      onChange={e => update(`social.${p}`, e.target.value)}
                      className="input-field flex-1 text-xs" />
                  </div>
                ))}
              </div>
            </div>

            {/* Streaming stats */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-white/40 text-xs font-mono uppercase tracking-widest">Streaming Stats</label>
                <button onClick={() => addListItem('stats', { platform: '', value: '', label: 'Monthly Listeners', color: '#F5C518' })}
                  className="btn-outline text-xs px-3 py-1.5">+ Add Stat</button>
              </div>
              <div className="space-y-2">
                {(epk.stats || []).map((stat, i) => (
                  <div key={i} className="card p-3 flex flex-wrap gap-2 items-center">
                    <input placeholder="Platform (e.g. Boomplay)" value={stat.platform}
                      onChange={e => updateListItem('stats', i, 'platform', e.target.value)}
                      className="input-field flex-1 min-w-32 text-xs" />
                    <input placeholder="Value (e.g. 850K)" value={stat.value}
                      onChange={e => updateListItem('stats', i, 'value', e.target.value)}
                      className="input-field w-28 text-xs" />
                    <input placeholder="Label" value={stat.label}
                      onChange={e => updateListItem('stats', i, 'label', e.target.value)}
                      className="input-field flex-1 min-w-32 text-xs" />
                    <input type="color" value={stat.color} title="Colour"
                      onChange={e => updateListItem('stats', i, 'color', e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer bg-transparent border border-white/10" />
                    <button onClick={() => removeListItem('stats', i)} className="text-[#FF4D1C] hover:opacity-70">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button onClick={saveAll} disabled={saving} className="btn-gold px-8 py-2.5">
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        {/* ── MUSIC TAB ───────────────────────────────────────────── */}
        {tab === 'Music' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-white font-semibold text-sm">Tracks</h3>
              <button onClick={() => addListItem('tracks', { title: '', featuring: '', duration: '', streams: '', year: new Date().getFullYear().toString(), url: '' })}
                className="btn-outline text-xs px-3 py-1.5">+ Add Track</button>
            </div>
            <div className="space-y-3">
              {(epk.tracks || []).length === 0 && (
                <div className="card p-8 text-center text-white/20 text-sm font-mono">No tracks yet — add your first</div>
              )}
              {(epk.tracks || []).map((t, i) => (
                <div key={i} className="card p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-white/30 text-xs font-mono">Track {i + 1}</span>
                    <button onClick={() => removeListItem('tracks', i)} className="text-[#FF4D1C] hover:opacity-70"><Trash2 size={13} /></button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { key: 'title', placeholder: 'Track title', span: 'col-span-2 sm:col-span-1' },
                      { key: 'featuring', placeholder: 'Featuring (optional)' },
                      { key: 'duration', placeholder: 'Duration (e.g. 4:32)' },
                      { key: 'streams', placeholder: 'Streams (e.g. 500K)' },
                      { key: 'year', placeholder: 'Year' },
                      { key: 'url', placeholder: 'Link (Spotify/Boomplay)' },
                    ].map(({ key, placeholder, span }) => (
                      <input key={key} placeholder={placeholder} value={t[key] || ''}
                        onChange={e => updateListItem('tracks', i, key, e.target.value)}
                        className={`input-field text-xs ${span || ''}`} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end mt-5">
              <button onClick={saveAll} disabled={saving} className="btn-gold px-8 py-2.5">
                {saving ? 'Saving…' : 'Save Tracks'}
              </button>
            </div>
          </div>
        )}

        {/* ── PRESS & SHOWS TAB ───────────────────────────────────── */}
        {tab === 'Press & Shows' && (
          <div className="space-y-10">
            {/* Press quotes */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold text-sm">Press Quotes</h3>
                <button onClick={() => addListItem('press', { outlet: '', quote: '', date: '' })}
                  className="btn-outline text-xs px-3 py-1.5">+ Add Quote</button>
              </div>
              <div className="space-y-3">
                {(epk.press || []).length === 0 && (
                  <div className="card p-8 text-center text-white/20 text-sm font-mono">No press quotes yet</div>
                )}
                {(epk.press || []).map((p, i) => (
                  <div key={i} className="card p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-white/30 text-xs font-mono">Quote {i + 1}</span>
                      <button onClick={() => removeListItem('press', i)} className="text-[#FF4D1C] hover:opacity-70"><Trash2 size={13} /></button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input placeholder="Outlet (e.g. Drum Magazine)" value={p.outlet}
                        onChange={e => updateListItem('press', i, 'outlet', e.target.value)}
                        className="input-field text-xs" />
                      <input placeholder="Date (e.g. March 2024)" value={p.date}
                        onChange={e => updateListItem('press', i, 'date', e.target.value)}
                        className="input-field text-xs" />
                    </div>
                    <textarea placeholder="The quote…" value={p.quote} rows={2}
                      onChange={e => updateListItem('press', i, 'quote', e.target.value)}
                      className="input-field text-xs resize-none w-full" />
                  </div>
                ))}
              </div>
            </div>

            {/* Shows */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold text-sm">Shows & Appearances</h3>
                <button onClick={() => addListItem('shows', { name: '', date: '', venue: '' })}
                  className="btn-outline text-xs px-3 py-1.5">+ Add Show</button>
              </div>
              <div className="space-y-3">
                {(epk.shows || []).length === 0 && (
                  <div className="card p-8 text-center text-white/20 text-sm font-mono">No shows listed yet</div>
                )}
                {(epk.shows || []).map((s, i) => (
                  <div key={i} className="card p-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-white/30 text-xs font-mono">Show {i + 1}</span>
                      <button onClick={() => removeListItem('shows', i)} className="text-[#FF4D1C] hover:opacity-70"><Trash2 size={13} /></button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input placeholder="Event name" value={s.name}
                        onChange={e => updateListItem('shows', i, 'name', e.target.value)}
                        className="input-field text-xs" />
                      <input placeholder="Date (e.g. Dec 2024)" value={s.date}
                        onChange={e => updateListItem('shows', i, 'date', e.target.value)}
                        className="input-field text-xs" />
                      <input placeholder="Venue" value={s.venue}
                        onChange={e => updateListItem('shows', i, 'venue', e.target.value)}
                        className="input-field text-xs" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button onClick={saveAll} disabled={saving} className="btn-gold px-8 py-2.5">
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        )}

        {/* ── PHOTOS TAB ──────────────────────────────────────────── */}
        {tab === 'Photos' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-white font-semibold text-sm">Press Photos</h3>
                <p className="text-white/30 text-xs font-mono mt-0.5">JPEG, PNG or WebP · max 5MB each</p>
              </div>
              <button onClick={() => fileRef.current?.click()} disabled={uploading}
                className="btn-gold text-xs flex items-center gap-1.5 px-4 py-2.5">
                {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                {uploading ? 'Uploading…' : 'Upload Photo'}
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </div>

            {(epk.photos || []).length === 0 ? (
              <div className="card p-16 text-center">
                <Upload size={24} className="text-white/10 mx-auto mb-3" />
                <p className="text-white/20 text-sm font-mono">No photos yet</p>
                <p className="text-white/10 text-xs mt-1 font-body">Upload your press photos above</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(epk.photos || []).map((p, i) => (
                  <div key={i} className="relative group rounded-sm overflow-hidden" style={{ height: 180 }}>
                    <img src={p.url} alt={p.caption || `Photo ${i + 1}`}
                      className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-3">
                      <input value={p.caption || ''} placeholder="Caption…"
                        onChange={e => {
                          const photos = [...epk.photos];
                          photos[i] = { ...photos[i], caption: e.target.value };
                          setEpk(prev => ({ ...prev, photos }));
                        }}
                        className="input-field text-xs w-full text-center"
                        onClick={e => e.stopPropagation()} />
                      <button onClick={() => removePhoto(i)}
                        className="flex items-center gap-1 text-[#FF4D1C] text-xs font-mono border border-[#FF4D1C]/30 px-3 py-1 rounded-sm hover:bg-[#FF4D1C]/10">
                        <Trash2 size={11} /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── SUBSCRIPTION TAB ────────────────────────────────────── */}
        {tab === 'Subscription' && plans && (
          <div>
            <div className="mb-8">
              <div className="section-tag mb-2">Current Plan</div>
              <h2 className="font-display text-white text-3xl">{user?.plan?.toUpperCase()}</h2>
              {user?.plan !== 'free' && (
                <button onClick={async () => { await paymentsApi.cancel(); await refreshUser(); toast('Cancelled — now on Free plan'); }}
                  className="text-xs text-white/30 hover:text-[#FF4D1C] font-mono mt-2 underline">
                  Cancel subscription
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Object.entries(plans).map(([key, plan]) => {
                const isCurrent = user?.plan === key;
                return (
                  <div key={key} className="card p-6 flex flex-col"
                    style={isCurrent ? { borderColor: 'rgba(245,197,24,0.35)', background: 'rgba(245,197,24,0.03)' } : {}}>
                    <div className="mb-4">
                      <div className="font-display text-white text-2xl">{plan.name}</div>
                      <div className="text-[#F5C518] font-mono text-lg mt-0.5">{plan.amount}</div>
                    </div>
                    <ul className="space-y-2 flex-1 mb-5">
                      {plan.features.map(f => (
                        <li key={f} className="flex items-start gap-2 text-xs text-white/45 font-body">
                          <CheckCircle2 size={12} className="text-[#00FFB2] flex-shrink-0 mt-0.5" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    {isCurrent ? (
                      <div className="text-center text-[#F5C518] text-xs font-mono py-2">✓ Current Plan</div>
                    ) : key !== 'free' ? (
                      <button onClick={() => handleCheckout(key)}
                        className="btn-gold w-full py-2.5 flex items-center justify-center gap-1.5 text-xs">
                        <CreditCard size={12} /> Upgrade — {plan.amount}
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
            <p className="text-white/20 text-xs font-mono mt-5">
              Payments via PayFast · Billed in ZAR · Cancel anytime
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
