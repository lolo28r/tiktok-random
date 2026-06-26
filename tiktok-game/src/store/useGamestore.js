import { useState, useEffect } from 'react';

const DEFAULT_STATE = {
    players: [],
    forfeits: [],
    currentTikTok: null,
    usedTikToks: [],
};

function loadState() {
    try {
        const saved = localStorage.getItem('tiktok-game');
        return saved ? JSON.parse(saved) : DEFAULT_STATE;
    } catch {
        return DEFAULT_STATE;
    }
}

export function useGameStore() {
    const [state, setState] = useState(loadState);

    useEffect(() => {
        localStorage.setItem('tiktok-game', JSON.stringify(state));
    }, [state]);

    const addPlayer = (name) => {
        const player = { id: crypto.randomUUID(), name, tiktoks: [] };
        setState(s => ({ ...s, players: [...s.players, player] }));
    };

    const removePlayer = (id) => {
        setState(s => ({ ...s, players: s.players.filter(p => p.id !== id) }));
    };

    const addTikTok = (playerId, tiktok) => {
        setState(s => ({
            ...s,
            players: s.players.map(p =>
                p.id === playerId
                    ? { ...p, tiktoks: [...p.tiktoks, tiktok] }
                    : p
            )
        }));
    };

    const removeTikTok = (playerId, url) => {
        setState(s => ({
            ...s,
            players: s.players.map(p =>
                p.id === playerId
                    ? { ...p, tiktoks: p.tiktoks.filter(t => t.url !== url) }
                    : p
            )
        }));
    };

    const addForfeit = (label) => {
        setState(s => ({ ...s, forfeits: [...s.forfeits, label] }));
    };

    const removeForfeit = (label) => {
        setState(s => ({ ...s, forfeits: s.forfeits.filter(f => f !== label) }));
    };

    const getRandomTikTok = () => {
        const allTikToks = state.players.flatMap(p => p.tiktoks);
        const available = allTikToks.filter(t => !state.usedTikToks.includes(t.url));

        const pool = available.length === 0 ? allTikToks : available;
        const random = pool[Math.floor(Math.random() * pool.length)];

        if (!random) return;

        setState(s => {
            const usedTikToks = available.length === 0
                ? [random.url]
                : [...s.usedTikToks, random.url];
            return { ...s, currentTikTok: random, usedTikToks };
        });
    };

    const resetGame = () => {
        setState(s => ({ ...s, currentTikTok: null, usedTikToks: [] }));
    };

    const hardReset = () => setState(DEFAULT_STATE);

    return {
        ...state,
        addPlayer,
        removePlayer,
        addTikTok,
        removeTikTok,
        addForfeit,
        removeForfeit,
        getRandomTikTok,
        resetGame,
        hardReset,
    };
}