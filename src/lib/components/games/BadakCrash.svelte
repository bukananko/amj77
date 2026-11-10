<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { slot, BET_AMOUNTS } from '#lib/slot/slotEngine.svelte.js';
	import { sound } from '#lib/audio/soundEngine.js';
	import BadakMascot from '#lib/components/mascot/BadakMascot.svelte';
	import {
		ArrowLeft,
		Volume2,
		VolumeX,
		Rocket,
		Zap,
		Plus,
		Minus,
		Trophy,
		Sparkles,
		Flame
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	// Game States
	type CrashState = 'idle' | 'flying' | 'crashed' | 'won';
	let gameState = $state<CrashState>('idle');
	let multiplier = $state(1.0);
	let crashPoint = $state(2.5);
	let animationFrameId: number | null = null;
	let flightStartTime = 0;
	let wonAmount = $state(0);
	let wonMultiplier = $state(0);
	let showWinModal = $state(false);

	// Canvas for starfield & trajectory curve
	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D | null = null;
	let stars: { x: number; y: number; s: number; alpha: number }[] = [];

	// Reactive SVG Cyber Rocket coordinates (% inside stage) for guaranteed visibility
	let rocketProgress = $derived(
		gameState === 'idle' ? 0 : Math.min(1, 1 - Math.exp(-(multiplier - 1) * 0.45))
	);
	let rocketX = $derived(11 + rocketProgress * 71);
	let rocketY = $derived(82 - Math.pow(rocketProgress, 0.85) * 64);
	let rocketAngle = $derived(
		gameState === 'idle' ? -38 : gameState === 'crashed' ? 22 : -40 + rocketProgress * 12
	);

	function formatIDR(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}

	function handlePrevBet() {
		if (gameState === 'flying') return;
		if (slot.betIndex > 0) slot.setBetIndex(slot.betIndex - 1);
	}

	function handleNextBet() {
		if (gameState === 'flying') return;
		if (slot.betIndex < BET_AMOUNTS.length - 1) slot.setBetIndex(slot.betIndex + 1);
	}

	onMount(() => {
		if (canvas) {
			ctx = canvas.getContext('2d');
			resizeCanvas();
			initStars();
			renderCanvas();
		}
		const handleResize = () => {
			resizeCanvas();
			renderCanvas();
		};
		window.addEventListener('resize', handleResize);
		return () => {
			window.removeEventListener('resize', handleResize);
		};
	});

	onDestroy(() => {
		if (animationFrameId) cancelAnimationFrame(animationFrameId);
	});

	function resizeCanvas() {
		if (!canvas) return;
		canvas.width = canvas.parentElement?.clientWidth ?? 600;
		canvas.height = canvas.parentElement?.clientHeight ?? 380;
	}

	function initStars() {
		stars = [];
		for (let i = 0; i < 70; i++) {
			stars.push({
				x: Math.random() * (canvas?.width ?? 600),
				y: Math.random() * (canvas?.height ?? 380),
				s: Math.random() * 2 + 1,
				alpha: Math.random() * 0.8 + 0.2
			});
		}
	}

	function generateCrashPoint(): number {
		// Weighted crash curve (house edge ~ 3%)
		const rand = Math.random();
		if (rand < 0.05) return 1.0; // instant crash
		if (rand < 0.5) return +(1.05 + Math.random() * 1.8).toFixed(2); // 1.05 - 2.85x
		if (rand < 0.8) return +(2.85 + Math.random() * 5.0).toFixed(2); // 2.85 - 7.85x
		if (rand < 0.95) return +(7.85 + Math.random() * 20.0).toFixed(2); // 7.85 - 27.85x
		return +(28.0 + Math.random() * 70.0).toFixed(2); // Up to 100x!
	}

	function startFlight() {
		if (gameState === 'flying') return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playSpin();

		gameState = 'flying';
		multiplier = 1.0;
		crashPoint = generateCrashPoint();
		flightStartTime = performance.now();
		showWinModal = false;

		animateFlight();
	}

	function cashOut() {
		if (gameState !== 'flying') return;
		if (animationFrameId) {
			cancelAnimationFrame(animationFrameId);
			animationFrameId = null;
		}
		gameState = 'won';
		wonMultiplier = multiplier;
		wonAmount = Math.floor(slot.currentBet * wonMultiplier);
		slot.balance += wonAmount;

		renderCanvas();
		sound.playCashOut();
		showWinModal = true;
	}

	function animateFlight() {
		if (gameState !== 'flying') return;

		const now = performance.now();
		const elapsedSeconds = (now - flightStartTime) / 1000;

		// Exponential rise curve
		multiplier = +(1.0 + Math.pow(elapsedSeconds * 0.65, 2.1)).toFixed(2);

		if (multiplier >= crashPoint) {
			// Crash!
			multiplier = crashPoint;
			gameState = 'crashed';
			renderCanvas();
			sound.playExplosion();
			return;
		}

		renderCanvas();
		animationFrameId = requestAnimationFrame(animateFlight);
	}

	function renderCanvas() {
		if (!ctx || !canvas) return;
		const w = canvas.width;
		const h = canvas.height;

		ctx.clearRect(0, 0, w, h);

		// 1. Draw Starfield
		for (const st of stars) {
			ctx.fillStyle = `rgba(255, 255, 255, ${st.alpha})`;
			ctx.beginPath();
			ctx.arc(st.x, st.y, st.s, 0, Math.PI * 2);
			ctx.fill();

			if (gameState === 'flying') {
				st.x -= Math.min(8, (multiplier - 1) * 0.8 + 0.6);
				st.y += Math.min(5, (multiplier - 1) * 0.4 + 0.35);
				if (st.x < 0) st.x = w;
				if (st.y > h) st.y = 0;
			}
		}

		// 2. Synchronized Launchpad Axes & Trajectory Curve matching SVG Rocket (xPct, yPct)
		const progress = gameState === 'idle' ? 0 : Math.min(1, 1 - Math.exp(-(multiplier - 1) * 0.45));
		const startX = w * 0.11;
		const startY = h * 0.82;
		const endX = w * (0.11 + progress * 0.71);
		const endY = h * (0.82 - Math.pow(progress, 0.85) * 0.64);

		// Subtle radar grid lines
		ctx.strokeStyle = 'rgba(139, 92, 246, 0.18)';
		ctx.lineWidth = 1;
		ctx.beginPath();
		ctx.moveTo(startX, 24);
		ctx.lineTo(startX, startY);
		ctx.lineTo(w - 24, startY);
		ctx.stroke();

		if (progress > 0.005) {
			// Shaded glow area under flight curve
			ctx.fillStyle =
				gameState === 'crashed' ? 'rgba(239, 68, 68, 0.16)' : 'rgba(56, 189, 248, 0.16)';
			ctx.beginPath();
			ctx.moveTo(startX, startY);
			ctx.quadraticCurveTo(startX + (endX - startX) * 0.55, startY, endX, endY);
			ctx.lineTo(endX, startY);
			ctx.closePath();
			ctx.fill();

			// Neon flight trail arc
			ctx.strokeStyle = gameState === 'crashed' ? '#ef4444' : '#22d3ee';
			ctx.lineWidth = 5;
			ctx.lineCap = 'round';
			ctx.beginPath();
			ctx.moveTo(startX, startY);
			ctx.quadraticCurveTo(startX + (endX - startX) * 0.55, startY, endX, endY);
			ctx.stroke();
		}

		// Crash shockwave rings
		if (gameState === 'crashed') {
			ctx.save();
			ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.arc(endX, endY, 44, 0, Math.PI * 2);
			ctx.stroke();
			ctx.restore();
		}
	}

	function dismissWinModal() {
		showWinModal = false;
		gameState = 'idle';
		multiplier = 1.0;
		renderCanvas();
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#070814] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-violet-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/30 rounded-lg transition-all cursor-pointer"
		>
			<ArrowLeft class="w-4 h-4" />
			<span>Lobby AMJ77</span>
		</button>

		<div class="flex flex-col items-center">
			<div class="flex items-center gap-1.5">
				<Rocket class="w-4 h-4 text-violet-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-300 via-violet-200 to-cyan-300">
					BADAK ROCKET CRASH
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • RTP 99.0%</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-amber-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-violet-950/40 border border-violet-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-violet-300/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-amber-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-6 max-w-6xl mx-auto w-full gap-5">
		<!-- Left: Badak Mascot & Quick Stats -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-3">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={gameState === 'won' ? 'celebrate' : gameState === 'flying' ? 'strike' : gameState === 'crashed' ? 'snort' : 'idle'}
					multiplier={Math.floor(multiplier)}
				/>
			</div>

			<div class="flex flex-col items-center px-4 py-2 bg-slate-900/90 border border-violet-500/40 rounded-2xl w-full">
				<span class="text-[10px] uppercase font-bold text-slate-400">Target Maksimal</span>
				<span class="text-xl font-black text-violet-300 font-mono">200.00x</span>
			</div>
		</div>

		<!-- Center: Crash Screen Arena -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-3xl {gameState === 'crashed' ? 'animate-screen-rumble' : ''}">
			<div class="relative w-full h-[360px] sm:h-[420px] rounded-3xl bg-gradient-to-b from-[#090a1a] via-[#10122e] to-[#060714] border-2 border-violet-500/50 shadow-[0_0_40px_rgba(139,92,246,0.3)] overflow-hidden p-4">
				<!-- Canvas Background Flight Path -->
				<canvas bind:this={canvas} class="absolute inset-0 w-full h-full pointer-events-none"></canvas>

				<!-- Dedicated High-Visibility Cyber Rocket SVG Following Trajectory Tip -->
				<div
					style="left: {rocketX}%; top: {rocketY}%; transform: translate(-50%, -50%) rotate({rocketAngle}deg);"
					class="absolute z-10 pointer-events-none transition-transform duration-75"
				>
					{#if gameState === 'crashed'}
						<div class="relative flex items-center justify-center">
							<div class="w-20 h-20 rounded-full bg-red-500/40 blur-md animate-ping"></div>
							<span class="absolute text-4xl sm:text-5xl drop-shadow-[0_0_20px_rgba(239,68,68,0.95)]">💥</span>
						</div>
					{:else}
						<div class="relative flex items-center justify-center">
							{#if gameState === 'flying'}
								<div class="absolute -left-8 w-14 h-7 rounded-full bg-gradient-to-l from-amber-300 via-orange-500 to-transparent blur-sm animate-pulse"></div>
							{/if}
							<svg viewBox="0 0 120 70" class="w-16 h-10 sm:w-22 sm:h-14 drop-shadow-[0_0_18px_rgba(34,211,238,0.9)]">
								<!-- Booster Thruster Flame -->
								{#if gameState === 'flying'}
									<polygon points="2,35 28,22 24,35 28,48" fill="#fde047" stroke="#f97316" stroke-width="2" />
								{:else}
									<polygon points="14,35 28,27 28,43" fill="#38bdf8" opacity="0.65" />
								{/if}
								<!-- Top & Bottom Cyber Stabilizer Fins -->
								<polygon points="30,20 50,20 22,5" fill="#7c3aed" stroke="#c084fc" stroke-width="2.5" />
								<polygon points="30,50 50,50 22,65" fill="#7c3aed" stroke="#c084fc" stroke-width="2.5" />
								<!-- Metallic Rocket Fuselage -->
								<ellipse cx="62" cy="35" rx="34" ry="17" fill="#0f172a" stroke="#facc15" stroke-width="3" />
								<!-- Golden Rhino Horn Nosecone -->
								<path d="M 88 22 Q 112 26 118 35 Q 112 44 88 48 Z" fill="#facc15" stroke="#fef08a" stroke-width="2" />
								<!-- Cyan Cockpit Viewport Window -->
								<circle cx="70" cy="35" r="8.5" fill="#0284c7" stroke="#67e8f9" stroke-width="2.5" />
								<circle cx="72" cy="33" r="3" fill="#e0f2fe" />
								<!-- Racing Stripe -->
								<rect x="38" y="32" width="18" height="6" rx="3" fill="#22d3ee" />
							</svg>
						</div>
					{/if}
				</div>

				<!-- Top-Left Unobstructed Multiplier HUD -->
				<div class="absolute top-4 left-4 z-20 select-none">
					{#if gameState === 'crashed'}
						<div class="px-4 py-2 rounded-2xl bg-red-950/90 border-2 border-red-500/80 shadow-[0_0_25px_rgba(239,68,68,0.7)]">
							<span class="text-2xl sm:text-4xl font-black text-red-400 font-mono block">
								CRASH {multiplier.toFixed(2)}x!
							</span>
							<p class="text-[11px] text-red-200 font-bold">Roket meledak! Coba putaran baru.</p>
						</div>
					{:else}
						<div class="px-4 py-2 rounded-2xl bg-slate-950/80 border border-violet-500/50 backdrop-blur-md shadow-xl">
							<span class="text-3xl sm:text-5xl font-black font-mono tracking-tight block {gameState === 'flying' ? 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-200 to-cyan-300' : 'text-slate-300'}">
								{multiplier.toFixed(2)}x
							</span>
							{#if gameState === 'flying'}
								<div class="mt-0.5 text-[10px] font-bold text-cyan-300 flex items-center gap-1 animate-pulse">
									<Flame class="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
									<span>MELUNCUR • CASHOUT KAPAN SAJA</span>
								</div>
							{:else}
								<span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Siap Meluncur</span>
							{/if}
						</div>
					{/if}
				</div>

				<!-- Top-Right Live Estimated Profit Banner (during flight) -->
				{#if gameState === 'flying'}
					<div class="absolute top-4 right-4 z-20 px-3.5 py-1.5 bg-emerald-950/90 border border-emerald-400/70 rounded-xl text-xs font-bold text-emerald-300 font-mono shadow-lg animate-pulse">
						{formatIDR(slot.currentBet * multiplier)}
					</div>
				{/if}
			</div>
		</div>
	</main>

	<!-- Dedicated Win Modal (User MUST click anywhere to continue, does not auto-close) -->
	{#if showWinModal}
		<div
			role="button"
			tabindex="0"
			onclick={dismissWinModal}
			onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') dismissWinModal(); }}
			class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md cursor-pointer animate-in fade-in select-none"
		>
			<div class="relative flex flex-col items-center text-center p-6 max-w-md mx-auto w-full">
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-amber-500 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-4">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-emerald-400 animate-pulse">
						🚀 CASHOUT BERHASIL! 🚀
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-emerald-300 font-bold">
						Keluar di Pengali {wonMultiplier.toFixed(2)}x
					</p>

					<div class="mt-4 px-8 py-4 bg-emerald-950/90 border-2 border-emerald-400 rounded-3xl shadow-[0_0_35px_rgba(16,185,129,0.8)]">
						<span class="text-3xl sm:text-5xl font-black text-emerald-300 font-mono">
							{formatIDR(wonAmount)}
						</span>
					</div>

					<div class="mt-8 px-6 py-2.5 bg-yellow-400/20 border border-yellow-300/60 rounded-full text-yellow-200 font-black text-xs sm:text-sm animate-bounce shadow-lg flex items-center gap-2">
						<span>👆</span>
						<span>KLIK DI MANA SAJA UNTUK MELANJUTKAN</span>
					</div>
				</div>
			</div>
		</div>
	{/if}

	<!-- Bottom Control Bar -->
	<footer class="relative z-20 bg-slate-950/95 border-t border-violet-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<!-- Bet Adjustment -->
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={gameState === 'flying'}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-violet-500 flex items-center justify-center text-violet-400 disabled:opacity-30 cursor-pointer"
				>
					<Minus class="w-4 h-4" />
				</button>

				<div class="flex flex-col items-center px-4 py-1.5 bg-slate-900/90 border border-violet-500/30 rounded-xl min-w-[120px]">
					<span class="text-[9px] uppercase font-bold text-slate-400">Taruhan</span>
					<span class="text-xs sm:text-sm font-black text-yellow-300 font-mono">
						{formatIDR(slot.currentBet)}
					</span>
				</div>

				<button
					onclick={handleNextBet}
					disabled={gameState === 'flying'}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-violet-500 flex items-center justify-center text-violet-400 disabled:opacity-30 cursor-pointer"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<!-- Main Action Button: Launch Rocket or Cash Out -->
			{#if gameState === 'flying'}
				<button
					onclick={cashOut}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-emerald-500 via-green-400 to-emerald-500 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.8)] animate-pulse transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2"
				>
					<Zap class="w-5 h-5 fill-black" />
					<span>CASH OUT ({formatIDR(slot.currentBet * multiplier)})</span>
				</button>
			{:else}
				<button
					onclick={startFlight}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-violet-600 via-fuchsia-500 to-violet-600 hover:from-violet-500 hover:to-fuchsia-400 text-white shadow-[0_0_25px_rgba(139,92,246,0.6)] transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2"
				>
					<Rocket class="w-5 h-5" />
					<span>LUNCURKAN ROKET</span>
				</button>
			{/if}
		</div>
	</footer>
</div>
