/**
 * Web Audio API Sound Synthesizer for AMJ77 & Badak AMJ
 * Completely procedural - zero external audio asset dependencies!
 */

class SoundEngine {
	private ctx: AudioContext | null = null;
	public isMuted: boolean = false;

	private getContext(): AudioContext | null {
		if (typeof window === 'undefined') return null;
		if (!this.ctx) {
			const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
			if (AudioCtx) {
				this.ctx = new AudioCtx();
			}
		}
		if (this.ctx && this.ctx.state === 'suspended') {
			this.ctx.resume().catch(() => {});
		}
		return this.ctx;
	}

	public toggleMute(): boolean {
		this.isMuted = !this.isMuted;
		return this.isMuted;
	}

	public playClick() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(800, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.04);

		gain.gain.setValueAtTime(0.12, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.05);
	}

	public playSpin() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'triangle';
		osc.frequency.setValueAtTime(220, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.08);

		gain.gain.setValueAtTime(0.18, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.09);
	}

	public playDrop() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(130, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.12);

		gain.gain.setValueAtTime(0.25, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.13);
	}

	public playWin(tier: number = 1) {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const baseFreqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
		const freqs = tier > 2 ? [659.25, 783.99, 1046.5, 1318.51, 1567.98] : baseFreqs;

		freqs.forEach((freq, idx) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();

			osc.type = 'sine';
			osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.06);

			gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.06);
			gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + idx * 0.06 + 0.02);
			gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.06 + 0.3);

			osc.connect(gain);
			gain.connect(ctx.destination);

			osc.start(ctx.currentTime + idx * 0.06);
			osc.stop(ctx.currentTime + idx * 0.06 + 0.35);
		});
	}

	public playCoin() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'triangle';
		osc.frequency.setValueAtTime(987.77, ctx.currentTime); // B5
		osc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.05); // E6

		gain.gain.setValueAtTime(0.12, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.22);
	}

	/**
	 * Badak Golden Horn strike / Thunder multiplier sound
	 */
	public playHornStrike() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		// 1. Sub boom (low rumble)
		const subOsc = ctx.createOscillator();
		const subGain = ctx.createGain();
		subOsc.type = 'sine';
		subOsc.frequency.setValueAtTime(180, ctx.currentTime);
		subOsc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.45);

		subGain.gain.setValueAtTime(0.35, ctx.currentTime);
		subGain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.45);

		subOsc.connect(subGain);
		subGain.connect(ctx.destination);
		subOsc.start();
		subOsc.stop(ctx.currentTime + 0.5);

		// 2. Thunder crackle noise
		const bufferSize = ctx.sampleRate * 0.3;
		const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < bufferSize; i++) {
			data[i] = Math.random() * 2 - 1;
		}

		const noise = ctx.createBufferSource();
		noise.buffer = buffer;

		const filter = ctx.createBiquadFilter();
		filter.type = 'bandpass';
		filter.frequency.setValueAtTime(1200, ctx.currentTime);
		filter.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.3);
		filter.Q.value = 3;

		const noiseGain = ctx.createGain();
		noiseGain.gain.setValueAtTime(0.25, ctx.currentTime);
		noiseGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

		noise.connect(filter);
		filter.connect(noiseGain);
		noiseGain.connect(ctx.destination);

		noise.start();
		noise.stop(ctx.currentTime + 0.32);

		// 3. Lightning zap ping
		const zapOsc = ctx.createOscillator();
		const zapGain = ctx.createGain();
		zapOsc.type = 'sawtooth';
		zapOsc.frequency.setValueAtTime(1800, ctx.currentTime);
		zapOsc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.25);

		zapGain.gain.setValueAtTime(0.18, ctx.currentTime);
		zapGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

		zapOsc.connect(zapGain);
		zapGain.connect(ctx.destination);
		zapOsc.start();
		zapOsc.stop(ctx.currentTime + 0.26);
	}

	/**
	 * Scatter Badge sound
	 */
	public playScatter(count: number = 1) {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const freqs = [784, 988, 1175, 1568]; // G5, B5, D6, G6
		const freq = freqs[Math.min(count - 1, freqs.length - 1)];

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(freq, ctx.currentTime);

		gain.gain.setValueAtTime(0.28, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.65);
	}

	/**
	 * Epic Sensational / Max Win Fanfare
	 */
	public playSensational() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const melody = [
			{ f: 523.25, d: 0.12 }, // C5
			{ f: 659.25, d: 0.12 }, // E5
			{ f: 783.99, d: 0.12 }, // G5
			{ f: 1046.5, d: 0.25 }, // C6
			{ f: 880.0, d: 0.12 },  // A5
			{ f: 1046.5, d: 0.12 }, // C6
			{ f: 1318.51, d: 0.6 }  // E6
		];

		let startTime = ctx.currentTime;
		melody.forEach((note) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();

			osc.type = 'triangle';
			osc.frequency.setValueAtTime(note.f, startTime);

			gain.gain.setValueAtTime(0.22, startTime);
			gain.gain.exponentialRampToValueAtTime(0.001, startTime + note.d * 1.5);

			osc.connect(gain);
			gain.connect(ctx.destination);

			osc.start(startTime);
			osc.stop(startTime + note.d * 1.6);

			startTime += note.d;
		});
	}

	public playExplosion() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		// Low sub boom
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = 'sawtooth';
		osc.frequency.setValueAtTime(150, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.4);

		gain.gain.setValueAtTime(0.4, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);

		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start();
		osc.stop(ctx.currentTime + 0.45);

		// Noise burst
		const bufferSize = ctx.sampleRate * 0.35;
		const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < bufferSize; i++) {
			data[i] = Math.random() * 2 - 1;
		}
		const noise = ctx.createBufferSource();
		noise.buffer = buffer;
		const filter = ctx.createBiquadFilter();
		filter.type = 'lowpass';
		filter.frequency.setValueAtTime(800, ctx.currentTime);
		filter.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.35);

		const noiseGain = ctx.createGain();
		noiseGain.gain.setValueAtTime(0.3, ctx.currentTime);
		noiseGain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.35);

		noise.connect(filter);
		filter.connect(noiseGain);
		noiseGain.connect(ctx.destination);
		noise.start();
		noise.stop(ctx.currentTime + 0.36);
	}

	public playGem(step: number = 1) {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const baseFreq = 600 + Math.min(step * 75, 1200);
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, ctx.currentTime + 0.12);

		gain.gain.setValueAtTime(0.2, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start();
		osc.stop(ctx.currentTime + 0.26);
	}

	public playPlinkoPeg(row: number = 0) {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		const freq = 500 + (row * 60) + Math.random() * 40;

		osc.type = 'triangle';
		osc.frequency.setValueAtTime(freq, ctx.currentTime);

		gain.gain.setValueAtTime(0.12, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start();
		osc.stop(ctx.currentTime + 0.09);
	}

	public playCashOut() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const freqs = [587.33, 739.99, 880.0, 1174.66]; // D5, F#5, A5, D6
		freqs.forEach((freq, idx) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();

			osc.type = 'sine';
			osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.07);

			gain.gain.setValueAtTime(0.2, ctx.currentTime + idx * 0.07);
			gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.07 + 0.3);

			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start(ctx.currentTime + idx * 0.07);
			osc.stop(ctx.currentTime + idx * 0.07 + 0.35);
		});
	}

	public playWheelTick() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'triangle';
		osc.frequency.setValueAtTime(1100, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.03);

		gain.gain.setValueAtTime(0.12, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.035);
	}

	public playClimbStep(floor: number) {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		const baseFreq = 440 + floor * 48;
		osc.type = 'sine';
		osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, ctx.currentTime + 0.09);

		gain.gain.setValueAtTime(0.22, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.13);
	}

	public playCardFlip() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		// Card snap / swish
		const bufferSize = ctx.sampleRate * 0.05;
		const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < bufferSize; i++) {
			data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
		}

		const noise = ctx.createBufferSource();
		noise.buffer = buffer;

		const filter = ctx.createBiquadFilter();
		filter.type = 'bandpass';
		filter.frequency.setValueAtTime(2400, ctx.currentTime);
		filter.Q.value = 2;

		const gain = ctx.createGain();
		gain.gain.setValueAtTime(0.25, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

		noise.connect(filter);
		filter.connect(gain);
		gain.connect(ctx.destination);

		noise.start();
		noise.stop(ctx.currentTime + 0.06);
	}

	public playKick() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		// Punchy kick thud
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(140, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.12);

		gain.gain.setValueAtTime(0.35, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.16);
	}

	public playGoal() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		// Goal fanfare
		const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
		notes.forEach((freq, idx) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();

			osc.type = 'triangle';
			osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);

			gain.gain.setValueAtTime(0.25, ctx.currentTime + idx * 0.08);
			gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.3);

			osc.connect(gain);
			gain.connect(ctx.destination);

			osc.start(ctx.currentTime + idx * 0.08);
			osc.stop(ctx.currentTime + idx * 0.08 + 0.32);
		});
	}

	public playWhistle() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc1 = ctx.createOscillator();
		const osc2 = ctx.createOscillator();
		const gain = ctx.createGain();

		osc1.type = 'sine';
		osc2.type = 'sine';
		osc1.frequency.setValueAtTime(2800, ctx.currentTime);
		osc2.frequency.setValueAtTime(2950, ctx.currentTime);

		gain.gain.setValueAtTime(0.15, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

		osc1.connect(gain);
		osc2.connect(gain);
		gain.connect(ctx.destination);

		osc1.start();
		osc2.start();
		osc1.stop(ctx.currentTime + 0.28);
		osc2.stop(ctx.currentTime + 0.28);
	}

	public playGallop() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		// Hoof clop
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'triangle';
		osc.frequency.setValueAtTime(260 + Math.random() * 40, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.04);

		gain.gain.setValueAtTime(0.18, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.05);
	}

	public playHop() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		// Springy hop
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(320, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 0.08);

		gain.gain.setValueAtTime(0.2, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.11);
	}

	public playHornBeep() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc1 = ctx.createOscillator();
		const osc2 = ctx.createOscillator();
		const gain = ctx.createGain();

		osc1.type = 'sawtooth';
		osc2.type = 'sawtooth';
		osc1.frequency.setValueAtTime(370, ctx.currentTime);
		osc2.frequency.setValueAtTime(440, ctx.currentTime);

		gain.gain.setValueAtTime(0.12, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

		osc1.connect(gain);
		osc2.connect(gain);
		gain.connect(ctx.destination);

		osc1.start();
		osc2.start();
		osc1.stop(ctx.currentTime + 0.16);
		osc2.stop(ctx.currentTime + 0.16);
	}

	public playClawWhir() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sawtooth';
		osc.frequency.setValueAtTime(140, ctx.currentTime);
		osc.frequency.linearRampToValueAtTime(220, ctx.currentTime + 0.15);

		gain.gain.setValueAtTime(0.08, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.17);
	}

	public playKnifeThrow() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(900, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + 0.08);

		gain.gain.setValueAtTime(0.16, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.1);
	}

	public playKnifeHit() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		// Solid wood/shield thud
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'triangle';
		osc.frequency.setValueAtTime(190, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.08);

		gain.gain.setValueAtTime(0.32, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.1);
	}

	public playKnifeClash() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		// Metallic ricochet ping
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'square';
		osc.frequency.setValueAtTime(1800, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(950, ctx.currentTime + 0.18);

		gain.gain.setValueAtTime(0.22, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.22);
	}

	public playLockClick() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		// Crisp metallic safe tumbler click
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'triangle';
		osc.frequency.setValueAtTime(1400, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + 0.05);

		gain.gain.setValueAtTime(0.24, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.07);
	}

	public playAlarm() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		for (let i = 0; i < 2; i++) {
			const t = ctx.currentTime + i * 0.14;
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();

			osc.type = 'sawtooth';
			osc.frequency.setValueAtTime(880, t);
			osc.frequency.setValueAtTime(520, t + 0.06);

			gain.gain.setValueAtTime(0.2, t);
			gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

			osc.connect(gain);
			gain.connect(ctx.destination);

			osc.start(t);
			osc.stop(t + 0.13);
		}
	}

	public playGolfPutt() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(280, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(95, ctx.currentTime + 0.07);

		gain.gain.setValueAtTime(0.28, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.09);
	}

	public playBlockDrop() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'triangle';
		osc.frequency.setValueAtTime(240, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.08);

		gain.gain.setValueAtTime(0.28, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.1);
	}

	public playPerfectStack(combo: number = 1) {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const base = 520 + Math.min(combo * 55, 600);
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(base, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(base * 1.4, ctx.currentTime + 0.12);

		gain.gain.setValueAtTime(0.22, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.16);
	}

	public playSubBoost() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(220, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(360, ctx.currentTime + 0.06);

		gain.gain.setValueAtTime(0.1, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.08);
	}

	public playTreasureCollect() {
		if (this.isMuted) return;
		const ctx = this.getContext();
		if (!ctx) return;

		[784, 1174.66].forEach((freq, idx) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();

			osc.type = 'triangle';
			osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.05);

			gain.gain.setValueAtTime(0.2, ctx.currentTime + idx * 0.05);
			gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.05 + 0.18);

			osc.connect(gain);
			gain.connect(ctx.destination);

			osc.start(ctx.currentTime + idx * 0.05);
			osc.stop(ctx.currentTime + idx * 0.05 + 0.2);
		});
	}
}

export const sound = new SoundEngine();
