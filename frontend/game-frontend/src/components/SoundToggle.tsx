"use client";

import { Volume2, VolumeX } from 'lucide-react';
import { useState, useEffect } from 'react';
import soundManager from '@/lib/SoundManager';

export default function SoundToggle() {
    const [isMuted, setIsMuted] = useState(false);

    useEffect(() => {
        setIsMuted(soundManager.getMuted());
    }, []);

    const toggleSound = () => {
        const newMuted = soundManager.toggleMute();
        setIsMuted(newMuted);
        // Play a test sound when unmuting
        if (!newMuted) {
            soundManager.play('click', 0.5);
        }
    };

    return (
        <button
            onClick={toggleSound}
            className="fixed bottom-4 left-4 z-50 p-3 bg-black/60 backdrop-blur border border-white/20 rounded-full hover:bg-white/10 transition-all group"
            title={isMuted ? "Unmute Sound" : "Mute Sound"}
        >
            {isMuted ? (
                <VolumeX size={20} className="text-gray-400 group-hover:text-white transition-colors" />
            ) : (
                <Volume2 size={20} className="text-blue-400 group-hover:text-blue-300 transition-colors" />
            )}
        </button>
    );
}
