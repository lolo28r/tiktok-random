import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/useGameStore';

export default function Game() {
    const navigate = useNavigate();
    const { players, forfeits, getRandomTikTok, currentTikTok, tiktokHistory, resetGame } = useGameStore();

    const [phase, setPhase] = useState('watch');
    const [crackedPlayer, setCrackedPlayer] = useState(null);
    const [forfeit, setForfeit] = useState(null);
    const [spinning, setSpinning] = useState(false);
    const [tiktokCount, setTiktokCount] = useState(1);
    const totalTiktoks = players.reduce((acc, p) => acc + (p.tiktoks?.length || 0), 0);

    useEffect(() => {
        if (!currentTikTok) getRandomTikTok();
    }, []);

    const handleCracked = (player) => {
        setCrackedPlayer(player);
        setPhase('cracked');
    };

    const spinForfeit = () => {
        setSpinning(true);
        setTimeout(() => {
            const random = forfeits[Math.floor(Math.random() * forfeits.length)];
            setForfeit(random);
            setSpinning(false);
            setPhase('forfeit');
        }, 1500);
    };

    const nextTikTok = () => {
        getRandomTikTok();
        setPhase('watch');
        setCrackedPlayer(null);
        setForfeit(null);
        setTiktokCount(c => c + 1);
    };

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#0d0d0d',
            color: '#e5e2e1',
            fontFamily: 'Inter, sans-serif',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>

            {/* ── HEADER ── */}
            <header style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
                height: 64,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0 24px',
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.12)',
            }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: '#e4b5ff', textShadow: '0 0 12px rgba(228,181,255,0.4)', letterSpacing: '-0.01em' }}>
                    FORFEIT
                </span>
                <span style={{ fontSize: 16, fontWeight: 700, color: '#e4b5ff' }}>
                    {tiktokCount}/{totalTiktoks || '?'}
                </span>
            </header>

            {/* ── MAIN : WATCH ── */}
            {phase === 'watch' && currentTikTok && (
                <>
                    <main style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        paddingTop: 64,
                        paddingBottom: 180,
                        padding: '80px 24px 200px',
                    }}>
                        <div style={{
                            width: '100%',
                            maxWidth: 340,
                            aspectRatio: '9/16',
                            maxHeight: '70vh',
                            borderRadius: 24,
                            overflow: 'hidden',
                            border: '1px solid rgba(255,255,255,0.15)',
                            background: 'rgba(255,255,255,0.05)',
                            backdropFilter: 'blur(20px)',
                            boxShadow: '0 0 40px rgba(228,181,255,0.1)',
                            position: 'relative',
                        }}>
                            <iframe
                                src={`https://www.tiktok.com/embed/v2/${extractTikTokId(currentTikTok.url)}`}
                                style={{ width: '100%', height: '100%', border: 'none' }}
                                allowFullScreen
                                allow="autoplay"
                            />
                        </div>
                    </main>

                    {/* ── BOTTOM BAR : WATCH ── */}
                    <div style={{
                        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 40,
                        background: 'rgba(255,255,255,0.05)',
                        backdropFilter: 'blur(20px)',
                        borderTop: '1px solid rgba(255,255,255,0.12)',
                        padding: '16px 24px 32px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 12,
                    }}>
                        <p style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.05em', margin: 0 }}>
                            QUI A CRAQUÉ ?
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                            {players.map(p => (
                                <button
                                    key={p.id}
                                    onClick={() => handleCracked(p)}
                                    style={{
                                        padding: '10px 18px',
                                        background: 'rgba(255,180,171,0.12)',
                                        border: '1px solid rgba(255,180,171,0.3)',
                                        borderRadius: 999,
                                        color: '#ffb4ab',
                                        fontSize: 14,
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        fontFamily: 'Inter',
                                        transition: 'all 0.15s',
                                    }}
                                >
                                    😂 {p.name}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={nextTikTok}
                            style={{
                                width: '100%',
                                height: 48,
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: 16,
                                color: 'rgba(255,255,255,0.5)',
                                fontSize: 13,
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontFamily: 'Inter',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 8,
                            }}
                        >
                            ⏭ Suivant (personne n'a ri)
                        </button>
                    </div>
                </>
            )}

            {/* ── OVERLAY : CRACKED ── */}
            {phase === 'cracked' && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 60,
                    background: 'rgba(13,13,13,0.95)',
                    backdropFilter: 'blur(24px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 24,
                    gap: 32,
                }}>
                    <div style={{ textAlign: 'center' }}>
                        <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', color: '#ffb4ab', marginBottom: 12 }}>A CRAQUÉ</p>
                        <h1 style={{ fontSize: 48, fontWeight: 900, color: '#e4b5ff', margin: 0, textShadow: '0 0 30px rgba(228,181,255,0.5)' }}>
                            {crackedPlayer?.name}
                        </h1>
                    </div>

                    {spinning ? (
                        <div style={{ fontSize: 64, animation: 'spin 0.3s linear infinite' }}>🎰</div>
                    ) : (
                        <button
                            onClick={spinForfeit}
                            style={{
                                width: '100%',
                                maxWidth: 320,
                                height: 64,
                                background: '#ffb4ab',
                                color: '#690005',
                                border: 'none',
                                borderRadius: 20,
                                fontSize: 18,
                                fontWeight: 800,
                                cursor: 'pointer',
                                fontFamily: 'Inter',
                                boxShadow: '0 0 30px rgba(255,180,171,0.4)',
                            }}
                        >
                            🎡 Tirer le gage
                        </button>
                    )}
                </div>
            )}

            {/* ── OVERLAY : FORFEIT ── */}
            {phase === 'forfeit' && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 60,
                    background: 'rgba(13,13,13,0.97)',
                    backdropFilter: 'blur(24px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 24,
                    gap: 32,
                }}>
                    <div style={{ textAlign: 'center' }}>
                        <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', color: '#ffb4ab', marginBottom: 8 }}>FORFAIT POUR</p>
                        <p style={{ fontSize: 20, fontWeight: 700, color: '#e4b5ff', margin: 0 }}>{crackedPlayer?.name}</p>
                    </div>

                    <div style={{
                        width: '100%',
                        maxWidth: 360,
                        background: 'rgba(255,255,255,0.05)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(228,181,255,0.25)',
                        borderRadius: 24,
                        padding: 32,
                        textAlign: 'center',
                        boxShadow: '0 0 40px rgba(228,181,255,0.1)',
                    }}>
                        <p style={{ fontSize: 22, fontWeight: 700, color: '#e5e2e1', margin: 0, lineHeight: 1.4 }}>
                            {forfeit}
                        </p>
                    </div>

                    <button
                        onClick={nextTikTok}
                        style={{
                            width: '100%',
                            maxWidth: 320,
                            height: 64,
                            background: '#e4b5ff',
                            color: '#4e0079',
                            border: 'none',
                            borderRadius: 20,
                            fontSize: 18,
                            fontWeight: 800,
                            cursor: 'pointer',
                            fontFamily: 'Inter',
                            boxShadow: '0 0 30px rgba(228,181,255,0.4)',
                        }}
                    >
                        Continuer ➡️
                    </button>
                </div>
            )}

            {/* ── BACK BUTTON ── */}
            <button
                onClick={() => { resetGame(); navigate('/setup'); }}
                style={{
                    position: 'fixed', top: 18, left: 24, zIndex: 100,
                    background: 'none', border: 'none',
                    color: 'rgba(255,255,255,0.3)',
                    fontSize: 12, cursor: 'pointer', fontFamily: 'Inter',
                }}
            >
                ↩
            </button>
        </div>
    );
}

function extractTikTokId(url) {
    const match = url.match(/video\/(\d+)/);
    return match ? match[1] : url;
}
