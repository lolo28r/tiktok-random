import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/useGameStore';

export default function Setup() {
    const navigate = useNavigate();

    const [playerInput, setPlayerInput] = useState('');
    const [forfeitInput, setForfeitInput] = useState('');
    const [tiktokInputs, setTiktokInputs] = useState({});
    const [loadingStates, setLoadingStates] = useState({});
    const [errorStates, setErrorStates] = useState({});

    const { players, forfeits, addPlayer, removePlayer, addTikTok, removeTikTok, addForfeit, removeForfeit, hardReset } = useGameStore();

    const handleAddPlayer = () => {
        if (playerInput.trim()) {
            addPlayer(playerInput.trim());
            setPlayerInput('');
        }
    };

    const handleAddForfeit = () => {
        if (forfeitInput.trim()) {
            addForfeit(forfeitInput.trim());
            setForfeitInput('');
        }
    };

    const fetchTikTokMeta = async (url) => {
        const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`;
        const proxies = [
            `https://corsproxy.io/?${encodeURIComponent(oembedUrl)}`,
            `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(oembedUrl)}`,
        ];
        for (const proxyUrl of proxies) {
            try {
                const res = await fetch(proxyUrl);
                if (!res.ok) continue;
                const parsed = await res.json();
                if (parsed.thumbnail_url) {
                    const idMatch = parsed.html?.match(/video\/(\d+)/);
                    if (idMatch) parsed.videoId = idMatch[1];
                    return parsed;
                }
            } catch { continue; }
        }
        return null;
    };

    const handleAddTikToks = async (playerId) => {
        const urls = (tiktokInputs[playerId] || '')
            .split('\n')
            .map(u => u.trim())
            .filter(u => u.length > 0);
        if (urls.length === 0) return;

        setLoadingStates(prev => ({ ...prev, [playerId]: true }));
        setErrorStates(prev => ({ ...prev, [playerId]: [] }));
        const errors = [];

        for (const url of urls) {
            if (!url.includes('tiktok.com')) {
                errors.push(`❌ Pas un lien TikTok : ${url}`);
                continue;
            }
            const meta = await fetchTikTokMeta(url);
            if (meta) {
                const resolvedUrl = meta.videoId
                    ? `https://www.tiktok.com/@x/video/${meta.videoId}`
                    : url;
                addTikTok(playerId, { url: resolvedUrl, title: meta.title || url, thumbnail: meta.thumbnail_url });
            } else {
                addTikTok(playerId, { url, title: url, thumbnail: null });
                errors.push(`⚠️ Ajouté sans aperçu : ${url}`);
            }
        }

        setLoadingStates(prev => ({ ...prev, [playerId]: false }));
        setErrorStates(prev => ({ ...prev, [playerId]: errors }));
        setTiktokInputs(prev => ({ ...prev, [playerId]: '' }));
    };

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#0d0d0d',
            color: '#e5e2e1',
            fontFamily: "'Inter', sans-serif",
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* Background blobs */}
            <div style={{
                position: 'fixed', top: '-10%', right: '-10%',
                width: '40%', height: '40%',
                background: 'rgba(228,181,255,0.08)',
                filter: 'blur(120px)', borderRadius: '50%',
                pointerEvents: 'none', zIndex: 0,
            }} />
            <div style={{
                position: 'fixed', bottom: '-10%', left: '-10%',
                width: '40%', height: '40%',
                background: 'rgba(228,181,255,0.04)',
                filter: 'blur(120px)', borderRadius: '50%',
                pointerEvents: 'none', zIndex: 0,
            }} />

            {/* Header */}
            <header style={{
                position: 'fixed', top: 0, left: 0, right: 0,
                height: 64, zIndex: 50,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0 24px',
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.15)',
            }}>
                <span style={{
                    fontSize: 22, fontWeight: 900,
                    color: '#e4b5ff',
                    textShadow: '0 0 10px rgba(228,181,255,0.4)',
                }}>
                    Forfeit Game
                </span>
                <button
                    onClick={() => {
                        if (window.confirm('Supprimer toute la partie ?')) hardReset();
                    }}
                    style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: 12,
                        color: '#ffb4ab',
                        padding: '6px 14px',
                        fontSize: 13,
                        cursor: 'pointer',
                        fontFamily: 'Inter',
                    }}
                >
                    🗑️ Reset
                </button>
            </header>

            {/* Main */}
            <main style={{
                paddingTop: 88, paddingBottom: 120,
                paddingLeft: 24, paddingRight: 24,
                maxWidth: 1280, margin: '0 auto',
                position: 'relative', zIndex: 1,
            }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
                    gap: 32,
                }}>

                    {/* LEFT PANEL — Joueurs */}
                    <section style={glassCard}>
                        <h2 style={panelTitle}>👥 Joueurs</h2>

                        {/* Add player */}
                        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                            <input
                                value={playerInput}
                                onChange={e => setPlayerInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleAddPlayer()}
                                placeholder="Nom du joueur"
                                style={inputStyle}
                            />
                            <button onClick={handleAddPlayer} style={addBtnStyle}>
                                + Ajouter
                            </button>
                        </div>

                        {/* Players list */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 520, overflowY: 'auto' }}>
                            {players.length === 0 && (
                                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14, textAlign: 'center', marginTop: 20 }}>
                                    Aucun joueur pour l'instant
                                </p>
                            )}
                            {players.map(p => (
                                <div key={p.id} style={playerCard}>
                                    {/* Player header */}
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{
                                                width: 36, height: 36, borderRadius: '50%',
                                                background: 'rgba(228,181,255,0.15)',
                                                border: '1px solid rgba(228,181,255,0.3)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: 16,
                                            }}>
                                                {p.name[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 700, fontSize: 15 }}>{p.name}</div>
                                                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>
                                                    {p.tiktoks.length} TikTok{p.tiktoks.length > 1 ? 's' : ''}
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => removePlayer(p.id)}
                                            style={deleteBtnStyle}
                                        >
                                            ✕
                                        </button>
                                    </div>

                                    {/* TikTok input */}
                                    <textarea
                                        value={tiktokInputs[p.id] || ''}
                                        onChange={e => setTiktokInputs(prev => ({ ...prev, [p.id]: e.target.value }))}
                                        placeholder={"Colle tes liens TikTok ici\n(un par ligne)"}
                                        rows={3}
                                        disabled={loadingStates[p.id]}
                                        style={{
                                            ...inputStyle,
                                            width: '100%',
                                            boxSizing: 'border-box',
                                            resize: 'vertical',
                                            fontSize: 13,
                                            marginBottom: 8,
                                        }}
                                    />
                                    <button
                                        onClick={() => handleAddTikToks(p.id)}
                                        disabled={loadingStates[p.id]}
                                        style={{
                                            ...addBtnStyle,
                                            width: '100%',
                                            opacity: loadingStates[p.id] ? 0.6 : 1,
                                            fontSize: 13,
                                        }}
                                    >
                                        {loadingStates[p.id] ? '⏳ Vérification...' : '+ Ajouter les liens'}
                                    </button>

                                    {/* Errors */}
                                    {errorStates[p.id]?.map((err, i) => (
                                        <div key={i} style={{
                                            fontSize: 12, marginTop: 4,
                                            color: err.startsWith('⚠️') ? '#ffd27d' : '#ffb4ab',
                                        }}>
                                            {err}
                                        </div>
                                    ))}

                                    {/* TikTok list */}
                                    {p.tiktoks.length > 0 && (
                                        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                            {p.tiktoks.map(t => (
                                                <div key={t.url} style={{
                                                    display: 'flex', alignItems: 'center', gap: 8,
                                                    padding: '6px 10px',
                                                    background: 'rgba(255,255,255,0.04)',
                                                    border: '1px solid rgba(255,255,255,0.08)',
                                                    borderRadius: 12,
                                                }}>
                                                    {t.thumbnail
                                                        ? <img src={t.thumbnail} alt="" style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
                                                        : <div style={{ width: 36, height: 36, background: '#222', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🎵</div>
                                                    }
                                                    <span style={{ fontSize: 12, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'rgba(255,255,255,0.7)' }}>
                                                        {t.title || t.url}
                                                    </span>
                                                    <button onClick={() => removeTikTok(p.id, t.url)} style={deleteBtnStyle}>✕</button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* RIGHT PANEL — Gages */}
                    <section style={{ ...glassCard, alignSelf: 'start' }}>
                        <h2 style={panelTitle}>⚡ Gages</h2>

                        {/* Add forfeit */}
                        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                            <input
                                value={forfeitInput}
                                onChange={e => setForfeitInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleAddForfeit()}
                                placeholder="Ex: Boire un verre"
                                style={inputStyle}
                            />
                            <button onClick={handleAddForfeit} style={addBtnStyle}>
                                +
                            </button>
                        </div>

                        {/* Forfeits tags */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {forfeits.length === 0 && (
                                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>
                                    Aucun gage configuré
                                </p>
                            )}
                            {forfeits.map((f, i) => (
                                <div key={`forfeit-${i}`} style={forfeitTag}>
                                    <span>{f}</span>
                                    <button
                                        onClick={() => removeForfeit(f)}
                                        style={{ background: 'none', border: 'none', color: '#e4b5ff', cursor: 'pointer', fontSize: 13, padding: 0, lineHeight: 1 }}
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.35)', fontSize: 12 }}>
                            {forfeits.length} gage{forfeits.length > 1 ? 's' : ''} configuré{forfeits.length > 1 ? 's' : ''}
                        </div>
                    </section>
                </div>
            </main>

            {/* Footer CTA */}
            <footer style={{
                position: 'fixed', bottom: 0, left: 0, right: 0,
                height: 90, zIndex: 50,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(20px)',
                borderTop: '1px solid rgba(255,255,255,0.15)',
                padding: '0 24px',
            }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <button
                        onClick={() => navigate('/game')}
                        disabled={players.length < 2}
                        style={{
                            height: 52,
                            padding: '0 48px',
                            borderRadius: 18,
                            border: 'none',
                            background: players.length < 2 ? 'rgba(228,181,255,0.2)' : '#e4b5ff',
                            color: players.length < 2 ? 'rgba(255,255,255,0.3)' : '#4e0079',
                            fontWeight: 800,
                            fontSize: 17,
                            cursor: players.length < 2 ? 'not-allowed' : 'pointer',
                            boxShadow: players.length >= 2 ? '0 0 25px rgba(228,181,255,0.4)' : 'none',
                            fontFamily: 'Inter',
                            transition: 'all 0.2s',
                        }}
                    >
                        🚀 Lancer la partie
                    </button>
                    {players.length < 2 && (
                        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
                            Il faut au moins 2 joueurs
                        </span>
                    )}
                </div>
            </footer>
        </div>
    );
}

// ─── Styles partagés ───────────────────────────────────────────────
const glassCard = {
    background: 'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 24,
    padding: 24,
};

const panelTitle = {
    fontSize: 20,
    fontWeight: 700,
    color: '#e4b5ff',
    marginBottom: 20,
    marginTop: 0,
    textShadow: '0 0 10px rgba(228,181,255,0.3)',
};

const inputStyle = {
    flex: 1,
    height: 44,
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: '0 14px',
    color: '#e5e2e1',
    fontSize: 14,
    fontFamily: 'Inter',
    outline: 'none',
};

const addBtnStyle = {
    height: 44,
    padding: '0 18px',
    background: '#e4b5ff',
    color: '#4e0079',
    border: 'none',
    borderRadius: 12,
    fontWeight: 700,
    fontSize: 14,
    cursor: 'pointer',
    fontFamily: 'Inter',
    boxShadow: '0 0 15px rgba(228,181,255,0.3)',
    whiteSpace: 'nowrap',
};

const deleteBtnStyle = {
    background: 'none',
    border: 'none',
    color: '#ffb4ab',
    cursor: 'pointer',
    fontSize: 13,
    padding: '4px 6px',
    borderRadius: 6,
    flexShrink: 0,
};

const playerCard = {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 14,
};

const forfeitTag = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '6px 14px',
    background: 'rgba(228,181,255,0.1)',
    border: '1px solid rgba(228,181,255,0.3)',
    borderRadius: 999,
    color: '#e4b5ff',
    fontSize: 13,
    fontWeight: 600,
    boxShadow: '0 0 12px rgba(228,181,255,0.15)',
};
