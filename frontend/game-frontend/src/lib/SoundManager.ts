/**
 * SoundManager - Centralized audio system for the game platform
 * Uses Web Audio API for low-latency sound effects
 */

class SoundManager {
    private audioContext: AudioContext | null = null;
    private sounds: Map<string, AudioBuffer> = new Map();
    private musicGain: GainNode | null = null;
    private sfxGain: GainNode | null = null;
    private isMuted: boolean = false;
    private musicVolume: number = 0.3;
    private sfxVolume: number = 0.5;

    constructor() {
        if (typeof window !== 'undefined') {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            this.musicGain = this.audioContext.createGain();
            this.sfxGain = this.audioContext.createGain();

            this.musicGain.connect(this.audioContext.destination);
            this.sfxGain.connect(this.audioContext.destination);

            this.musicGain.gain.value = this.musicVolume;
            this.sfxGain.gain.value = this.sfxVolume;

            // Load mute preference
            const savedMute = localStorage.getItem('soundMuted');
            if (savedMute === 'true') {
                this.isMuted = true;
                this.updateVolumes();
            }
        }
    }

    /**
     * Generate a procedural sound using Web Audio API
     */
    private generateSound(type: 'fleet' | 'explosion' | 'victory' | 'defeat' | 'click' | 'whoosh'): AudioBuffer | null {
        if (!this.audioContext) return null;

        const sampleRate = this.audioContext.sampleRate;
        let duration = 0.5;
        let buffer: AudioBuffer;

        switch (type) {
            case 'fleet':
                // Whoosh sound for fleet launch
                duration = 0.4;
                buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
                const fleetData = buffer.getChannelData(0);
                for (let i = 0; i < buffer.length; i++) {
                    const t = i / sampleRate;
                    const frequency = 200 + (1 - t / duration) * 400;
                    fleetData[i] = Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t * 5) * 0.3;
                }
                break;

            case 'explosion':
                // Explosion sound
                duration = 0.6;
                buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
                const explosionData = buffer.getChannelData(0);
                for (let i = 0; i < buffer.length; i++) {
                    const t = i / sampleRate;
                    explosionData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 8) * 0.4;
                }
                break;

            case 'victory':
                // Triumphant chord
                duration = 1.0;
                buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
                const victoryData = buffer.getChannelData(0);
                for (let i = 0; i < buffer.length; i++) {
                    const t = i / sampleRate;
                    const freq1 = 523.25; // C5
                    const freq2 = 659.25; // E5
                    const freq3 = 783.99; // G5
                    victoryData[i] = (
                        Math.sin(2 * Math.PI * freq1 * t) +
                        Math.sin(2 * Math.PI * freq2 * t) +
                        Math.sin(2 * Math.PI * freq3 * t)
                    ) * Math.exp(-t * 2) * 0.15;
                }
                break;

            case 'defeat':
                // Somber descending tone
                duration = 1.2;
                buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
                const defeatData = buffer.getChannelData(0);
                for (let i = 0; i < buffer.length; i++) {
                    const t = i / sampleRate;
                    const frequency = 300 - t * 100;
                    defeatData[i] = Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t * 1.5) * 0.2;
                }
                break;

            case 'click':
                // UI click beep
                duration = 0.1;
                buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
                const clickData = buffer.getChannelData(0);
                for (let i = 0; i < buffer.length; i++) {
                    const t = i / sampleRate;
                    clickData[i] = Math.sin(2 * Math.PI * 800 * t) * Math.exp(-t * 30) * 0.2;
                }
                break;

            case 'whoosh':
                // Generic whoosh
                duration = 0.3;
                buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
                const whooshData = buffer.getChannelData(0);
                for (let i = 0; i < buffer.length; i++) {
                    const t = i / sampleRate;
                    whooshData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 10) * 0.25;
                }
                break;

            default:
                return null;
        }

        return buffer;
    }

    /**
     * Initialize and cache all sounds
     */
    public init() {
        const soundTypes: Array<'fleet' | 'explosion' | 'victory' | 'defeat' | 'click' | 'whoosh'> = [
            'fleet', 'explosion', 'victory', 'defeat', 'click', 'whoosh'
        ];

        soundTypes.forEach(type => {
            const buffer = this.generateSound(type);
            if (buffer) {
                this.sounds.set(type, buffer);
            }
        });

        console.log('🔊 SoundManager initialized with', this.sounds.size, 'sounds');
    }

    /**
     * Play a sound effect
     */
    public play(soundName: string, volume: number = 1.0) {
        if (!this.audioContext || !this.sfxGain || this.isMuted) return;

        const buffer = this.sounds.get(soundName);
        if (!buffer) {
            console.warn(`Sound "${soundName}" not found`);
            return;
        }

        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();

        source.buffer = buffer;
        gainNode.gain.value = volume;

        source.connect(gainNode);
        gainNode.connect(this.sfxGain);

        source.start(0);
    }

    /**
     * Toggle mute
     */
    public toggleMute() {
        this.isMuted = !this.isMuted;
        localStorage.setItem('soundMuted', this.isMuted.toString());
        this.updateVolumes();
        return this.isMuted;
    }

    /**
     * Set music volume (0-1)
     */
    public setMusicVolume(volume: number) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        this.updateVolumes();
    }

    /**
     * Set SFX volume (0-1)
     */
    public setSFXVolume(volume: number) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
        this.updateVolumes();
    }

    private updateVolumes() {
        if (!this.musicGain || !this.sfxGain) return;

        if (this.isMuted) {
            this.musicGain.gain.value = 0;
            this.sfxGain.gain.value = 0;
        } else {
            this.musicGain.gain.value = this.musicVolume;
            this.sfxGain.gain.value = this.sfxVolume;
        }
    }

    /**
     * Convenience methods for common sounds
     */
    public playClick() { this.play('click', 0.2); }
    public playUI() { this.play('click', 0.15); }
    public playLaunch() { this.play('fleet', 0.3); }
    public playExplosion() { this.play('explosion', 0.4); }
    public playVictory() { this.play('victory', 0.6); }
    public playDefeat() { this.play('defeat', 0.6); }

    /**
     * Stop all sounds (placeholder for music control)
     */
    public stopMusic() {
        console.log('🔇 Stop Music call received');
    }

    public getMuted() {
        return this.isMuted;
    }
}

// Singleton instance
const soundManager = new SoundManager();

// Auto-initialize on first user interaction (required by browsers)
if (typeof window !== 'undefined') {
    const initOnInteraction = () => {
        soundManager.init();
        document.removeEventListener('click', initOnInteraction);
        document.removeEventListener('keydown', initOnInteraction);
    };

    document.addEventListener('click', initOnInteraction, { once: true });
    document.addEventListener('keydown', initOnInteraction, { once: true });
}

export default soundManager;
