"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Type, Skull } from 'lucide-react';

const WORDS = ["NEURAL", "CYBER", "MATRIX", "SYSTEM", "BREACH", "VECTOR", "SYNTAX", "BINARY", "PROTOCOL", "FIREWALL"];

export default function Hangman() {
    const router = useRouter();
    const [word, setWord] = useState("");
    const [guessed, setGuessed] = useState<string[]>([]);
    const [mistakes, setMistakes] = useState(0);
    const [won, setWon] = useState(false);
    const [lost, setLost] = useState(false);

    React.useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        setWord(WORDS[Math.floor(Math.random() * WORDS.length)]);
        setGuessed([]);
        setMistakes(0);
        setWon(false);
        setLost(false);
    };

    const guess = (char: string) => {
        if (won || lost || guessed.includes(char)) return;

        const newGuessed = [...guessed, char];
        setGuessed(newGuessed);

        if (!word.includes(char)) {
            const newMistakes = mistakes + 1;
            setMistakes(newMistakes);
            if (newMistakes >= 6) setLost(true);
        } else {
            const isWon = word.split('').every(c => newGuessed.includes(c));
            if (isWon) setWon(true);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-fuchsia-950 p-8 relative">
            <button onClick={() => router.back()} className="absolute top-8 left-8 text-white/50 hover:text-white z-50">
                <ArrowLeft />
            </button>
            <h1 className="text-4xl font-black text-fuchsia-400 mb-8 flex items-center gap-2"><Type /> CIPHER GUESS</h1>

            <div className="flex gap-12 mb-12 items-center">
                {/* HANGMAN DRAWING */}
                <div className="w-32 h-40 border-l-4 border-b-4 border-white relative">
                    <div className="absolute top-0 left-0 w-24 h-1 bg-white"></div>
                    <div className="absolute top-0 right-8 h-8 w-1 bg-white"></div>

                    {/* Head */}
                    {mistakes >= 1 && <div className="absolute top-8 right-4 w-8 h-8 rounded-full border-2 border-white"></div>}
                    {/* Body */}
                    {mistakes >= 2 && <div className="absolute top-16 right-8 w-1 h-12 bg-white"></div>}
                    {/* Arms */}
                    {mistakes >= 3 && <div className="absolute top-20 right-8 w-8 h-1 bg-white rotate-[-30deg] origin-left"></div>}
                    {mistakes >= 4 && <div className="absolute top-20 right-8 w-8 h-1 bg-white rotate-[210deg] origin-left"></div>}
                    {/* Legs */}
                    {mistakes >= 5 && <div className="absolute top-28 right-8 w-8 h-1 bg-white rotate-[45deg] origin-left"></div>}
                    {mistakes >= 6 && <div className="absolute top-28 right-8 w-8 h-1 bg-white rotate-[135deg] origin-left"></div>}
                </div>

                {/* WORD */}
                <div className="flex gap-2">
                    {word.split('').map((char, i) => (
                        <div key={i} className="w-10 h-12 border-b-4 border-fuchsia-500 flex items-center justify-center text-3xl font-mono text-white">
                            {guessed.includes(char) || lost ? char : ''}
                        </div>
                    ))}
                </div>
            </div>

            {/* KEYBOARD */}
            <div className="flex flex-wrap gap-2 max-w-xl justify-center">
                {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('').map(char => (
                    <button
                        key={char}
                        onClick={() => guess(char)}
                        disabled={guessed.includes(char) || won || lost}
                        className={`
                            w-10 h-10 rounded font-bold transition-all
                            ${guessed.includes(char)
                                ? (word.includes(char) ? 'bg-green-500 text-black' : 'bg-red-500/50 text-white/50')
                                : 'bg-fuchsia-800 hover:bg-fuchsia-600 text-white'}
                        `}
                    >
                        {char}
                    </button>
                ))}
            </div>

            {(won || lost) && (
                <div className="mt-8 text-center animate-bounce">
                    <h2 className={`text-4xl font-black mb-4 ${won ? 'text-green-400' : 'text-red-500'}`}>
                        {won ? 'DECRYPTION SUCCESSFUL' : 'CONNECTION TERMINATED'}
                    </h2>
                    <button onClick={initGame} className="bg-white text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 mx-auto hover:bg-gray-200">
                        <RefreshCw /> REBOOT SYSTEM
                    </button>
                </div>
            )}
        </div>
    );
}
