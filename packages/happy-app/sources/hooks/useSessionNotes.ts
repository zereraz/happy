import { useState, useEffect, useCallback, useRef } from 'react';
import { MMKV } from 'react-native-mmkv';

const mmkv = new MMKV();
const KEY_PREFIX = 'session-notes:';

export function useSessionNotes(sessionId: string | undefined): [string, (text: string) => void] {
    const [notes, setNotes] = useState('');
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (!sessionId) { setNotes(''); return; }
        setNotes(mmkv.getString(`${KEY_PREFIX}${sessionId}`) ?? '');
    }, [sessionId]);

    const update = useCallback((text: string) => {
        setNotes(text);
        if (!sessionId) return;
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            mmkv.set(`${KEY_PREFIX}${sessionId}`, text);
        }, 500);
    }, [sessionId]);

    return [notes, update];
}
