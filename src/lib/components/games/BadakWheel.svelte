<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { slot, BET_AMOUNTS } from '#lib/slot/slotEngine.svelte.js';
	import { sound } from '#lib/audio/soundEngine.js';
	import BadakMascot from '#lib/components/mascot/BadakMascot.svelte';
	import {
		ArrowLeft,
		Volume2,
		VolumeX,
		Plus,
		Minus,
		Zap,
		Sparkles,
		Flame,
		Trophy,
		RotateCw
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	interface Sector {
		multiplier: number;
		label: string;
		color: string;
		textColor: string;
		isJackpot?: boolean;
	}

	const SECTORS: Sector[] = [
		{ multiplier: 200, label: '🦏 200x', color: '#f59e0b', textColor: '#000000', isJackpot: true },
		{ multiplier: 1.5, label: '1.5x', color: '#334155', textColor: '#ffffff' },
		{ multiplier: 5, label: '5.0x', color: '#10b981', textColor: '#000000' },
		{ multiplier: 2, label: '2.0x', color: '#0ea5e9', textColor: '#000000' },
		{ multiplier: 10, label: '10x', color: '#06b6d4', textColor: '#000000' },
		{ multiplier: 0, label: '💀 ZONK', color: '#dc2626', textColor: '#ffffff' },
		{ multiplier: 3, label: '3.0x', color: '#8b5cf6', textColor: '#ffffff' },
		{ multiplier: 20, label: '20x', color: '#e11d48', textColor: '#ffffff' },
		{ multiplier: 1.2, label: '1.2x', color: '#475569', textColor: '#ffffff' },
		{ multiplier: 5, label: '5.0x', color: '#059669', textColor: '#ffffff' },
		{ multiplier: 50, label: '⭐ 50x', color: '#7c3aed', textColor: '#ffffff' },
		{ multiplier: 2, label: '2.0x', color: '#0284c7', textColor: '#ffffff' },
		{ multiplier: 15, label: '15x', color: '#ea580c', textColor: '#ffffff' },
		{ multiplier: 3, label: '3.0x', color: '#6d28d9', textColor: '#ffffff' },
		{ multiplier: 0, label: '💀 ZONK', color: '#b91c1c', textColor: '#ffffff' },
		{ multiplier: 8, label: '8.0x', color: '#d97706', textColor: '#000000' }
	];

	const SECTOR_ANGLE = (2 * Math.PI) / SECTORS.length;

	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D | null = null;
	let isSpinning = $state(false);
	let currentRotation = $state(0);
	let lastTickSector = -1;
	let hornBounce = $state(false);
	let wonSector = $state<Sector | null>(null);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let floatingBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);
	let isLightning = $state(false);
	let animId: number | null = null;

	function formatIDR(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}

	function handlePrevBet() {
		if (isSpinning) return;
		if (slot.betIndex > 0) slot.setBetIndex(slot.betIndex - 1);
	}

	function handleNextBet() {
		if (isSpinning) return;
		if (slot.betIndex < BET_AMOUNTS.length - 1) slot.setBetIndex(slot.betIndex + 1);
	}

	onMount(() => {
		if (canvas) {
			ctx = canvas.getContext('2d');
			resizeCanvas();
			drawWheel(currentRotation);
		}
		window.addEventListener('resize', resizeCanvas);
	});

	onDestroy(() => {
		if (animId) cancelAnimationFrame(animId);
		if (typeof window !== 'undefined') {
			window.removeEventListener('resize', resizeCanvas);
		}
	});

	function resizeCanvas() {
		if (!canvas) return;
		const size = Math.min(canvas.parentElement?.clientWidth ?? 420, 420);
		canvas.width = size;
		canvas.height = size;
		drawWheel(currentRotation);
	}

	function drawWheel(angle: number) {
		if (!ctx || !canvas) return;
		const w = canvas.width;
		const h = canvas.height;
		const cx = w / 2;
		const cy = h / 2;
		const radius = cx - 18;

		ctx.clearRect(0, 0, w, h);

		// 1. Draw Outer Golden Rim with Neon Dots
		ctx.save();
		ctx.beginPath();
		ctx.arc(cx, cy, radius + 12, 0, Math.PI * 2);
		ctx.fillStyle = '#1e1b4b';
		ctx.fill();
		ctx.lineWidth = 6;
		ctx.strokeStyle = '#f59e0b';
		ctx.stroke();

		// Rim Lights
		const dotCount = 32;
		for (let i = 0; i < dotCount; i++) {
			const dotAngle = (i * 2 * Math.PI) / dotCount + angle * 0.5;
			const dx = cx + (radius + 6) * Math.cos(dotAngle);
			const dy = cy + (radius + 6) * Math.sin(dotAngle);
			ctx.beginPath();
			ctx.arc(dx, dy, 3, 0, Math.PI * 2);
			ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ec4899';
			ctx.shadowColor = '#fde047';
			ctx.shadowBlur = 6;
			ctx.fill();
		}
		ctx.shadowBlur = 0;
		ctx.restore();

		// 2. Draw Wheel Sectors
		ctx.save();
		ctx.translate(cx, cy);
		ctx.rotate(angle);

		for (let i = 0; i < SECTORS.length; i++) {
			const sec = SECTORS[i];
			const startAngle = i * SECTOR_ANGLE;
			const endAngle = startAngle + SECTOR_ANGLE;

			ctx.beginPath();
			ctx.moveTo(0, 0);
			ctx.arc(0, 0, radius, startAngle, endAngle);
			ctx.closePath();

			ctx.fillStyle = sec.color;
			ctx.fill();
			ctx.lineWidth = 1.5;
			ctx.strokeStyle = '#fde047';
			ctx.stroke();

			// Sector Label
			ctx.save();
			ctx.rotate(startAngle + SECTOR_ANGLE / 2);
			ctx.textAlign = 'right';
			ctx.textBaseline = 'middle';
			ctx.fillStyle = sec.textColor;
			ctx.font = sec.isJackpot ? 'bold 13px sans-serif' : 'bold 12px sans-serif';
			ctx.shadowColor = 'rgba(0,0,0,0.8)';
			ctx.shadowBlur = 4;
			ctx.fillText(sec.label, radius - 14, 0);
			ctx.restore();

			// Perimeter Pegs
			const pegX = radius * Math.cos(startAngle);
			const pegY = radius * Math.sin(startAngle);
			ctx.beginPath();
			ctx.arc(pegX, pegY, 3, 0, Math.PI * 2);
			ctx.fillStyle = '#ffffff';
			ctx.fill();
		}

		ctx.restore();

		// 3. Center Hub with Badak Emblem
		ctx.save();
		ctx.beginPath();
		ctx.arc(cx, cy, 32, 0, Math.PI * 2);
		ctx.fillStyle = '#0f172a';
		ctx.fill();
		ctx.lineWidth = 4;
		ctx.strokeStyle = '#f59e0b';
		ctx.stroke();

		ctx.font = '22px sans-serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText('🦏', cx, cy);
		ctx.restore();
	}

	function getWinningSector(finalRotation: number): Sector {
		// Top pointer is at -Math.PI / 2 (12 o'clock)
		const normalized = ((-Math.PI / 2 - finalRotation) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
		const sectorIdx = Math.floor(normalized / SECTOR_ANGLE) % SECTORS.length;
		return SECTORS[sectorIdx];
	}

	function spinWheel() {
		if (isSpinning) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();
		sound.playSpin();

		isSpinning = true;
		wonSector = null;
		showWinModal = false;
		floatingBadge = null;

		// Weighted target sector calculation
		const rand = Math.random();
		let targetSectorIdx = 0;
		if (rand < 0.015) targetSectorIdx = 0; // 200x Jackpot (1.5%)
		else if (rand < 0.05) targetSectorIdx = 10; // 50x (3.5%)
		else if (rand < 0.12) targetSectorIdx = 7; // 20x (7%)
		else if (rand < 0.22) targetSectorIdx = 12; // 15x (10%)
		else if (rand < 0.35) targetSectorIdx = 4; // 10x (13%)
		else if (rand < 0.50) targetSectorIdx = 15; // 8x (15%)
		else if (rand < 0.65) targetSectorIdx = 2; // 5x (15%)
		else if (rand < 0.85) targetSectorIdx = 3; // 2x (20%)
		else targetSectorIdx = 5; // Zonk / Low (15%)

		// Compute final angle so pointer lands in target sector
		const targetSectorCenter = targetSectorIdx * SECTOR_ANGLE + SECTOR_ANGLE / 2;
		const extraSpins = (5 + Math.floor(Math.random() * 3)) * 2 * Math.PI; // 5 to 7 full rotations
		const targetAngle = currentRotation + extraSpins + (-Math.PI / 2 - targetSectorCenter - (currentRotation % (2 * Math.PI)));

		const startAngle = currentRotation;
		const totalDelta = targetAngle - startAngle;
		const duration = 4800; // 4.8 seconds deceleration
		const startTime = performance.now();

		function animate(now: number) {
			const elapsed = now - startTime;
			const progress = Math.min(elapsed / duration, 1);

			// Cubic ease-out deceleration
			const easeProgress = 1 - Math.pow(1 - progress, 3);
			currentRotation = startAngle + totalDelta * easeProgress;

			// Check sector boundary crossing for clicking sound & horn bounce
			const currentSectorIdx = Math.floor((currentRotation / SECTOR_ANGLE) % SECTORS.length);
			if (currentSectorIdx !== lastTickSector) {
				lastTickSector = currentSectorIdx;
				sound.playWheelTick();
				hornBounce = true;
				setTimeout(() => {
					hornBounce = false;
				}, 60);
			}

			drawWheel(currentRotation);

			if (progress < 1) {
				animId = requestAnimationFrame(animate);
			} else {
				// Landed!
				isSpinning = false;
				const sector = getWinningSector(currentRotation);
				wonSector = sector;

				if (sector.multiplier > 0) {
					wonAmount = Math.floor(slot.currentBet * sector.multiplier);
					slot.balance += wonAmount;

					if (sector.isJackpot || sector.multiplier >= 50) {
						isLightning = true;
						isScreenShaking = true;
						sound.playHornStrike();
						sound.playSensational();
						setTimeout(() => {
							isLightning = false;
							isScreenShaking = false;
						}, 600);
					} else {
						sound.playWin(sector.multiplier >= 10 ? 3 : 2);
					}

					floatingBadge = `🎉 MENANG ${sector.multiplier}x (${formatIDR(wonAmount)})!`;

					if (sector.multiplier >= 2.0) {
						setTimeout(() => {
							showWinModal = true;
						}, 600);
					}
				} else {
					// ZONK
					sound.playDrop();
					floatingBadge = '💀 ZONK! Coba putar lagi!';
				}
			}
		}

		animId = requestAnimationFrame(animate);
	}

	function dismissWinModal() {
		showWinModal = false;
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#0b0514] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-purple-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-lg transition-all cursor-pointer"
		>
			<ArrowLeft class="w-4 h-4" />
			<span>Lobby AMJ77</span>
		</button>

		<div class="flex flex-col items-center">
			<div class="flex items-center gap-1.5">
				<RotateCw class="w-4 h-4 text-purple-400 animate-spin" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-fuchsia-200 to-amber-300">
					RODA CULA KEBERUNTUNGAN
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • MEGA WHEEL OF FORTUNE</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-purple-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-purple-950/40 border border-purple-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-purple-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left: Badak Mascot & Top Prize List -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : isLightning ? 'strike' : isSpinning ? 'spin' : 'idle'}
					multiplier={wonSector?.multiplier ?? 0}
				/>
			</div>

			<!-- Multiplier Info Box -->
			<div class="flex flex-col gap-1.5 p-3 bg-slate-900/90 border border-purple-500/40 rounded-2xl w-full">
				<span class="text-[10px] uppercase font-bold text-slate-400 text-center">Hadiah Utama Roda</span>
				<div class="grid grid-cols-2 gap-1.5 text-center font-mono text-xs font-black">
					<div class="p-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-md flex items-center justify-center gap-1">
						<span>🦏</span>
						<span>200x JACKPOT</span>
					</div>
					<div class="p-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white shadow-md">
						⭐ 50.0x
					</div>
					<div class="p-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-pink-500 text-white">
						💎 20.0x
					</div>
					<div class="p-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-teal-500 text-black">
						⚡ 10.0x
					</div>
				</div>
			</div>
		</div>

		<!-- Center: Circular Wheel Stage -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-md {isScreenShaking ? 'animate-screen-rumble' : ''}">
			<!-- Floating Badge Overlay -->
			{#if floatingBadge}
				<div class="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
					<div class="animate-float-up px-4 py-2 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-400 to-yellow-400 text-slate-950 font-black text-xs sm:text-sm shadow-[0_0_25px_rgba(217,70,239,1)] border-2 border-white flex items-center gap-1.5">
						<Sparkles class="w-4 h-4 text-black animate-spin" />
						<span>{floatingBadge}</span>
					</div>
				</div>
			{/if}

			<div class="relative p-4 rounded-3xl bg-gradient-to-b from-purple-950/80 via-[#19092b] to-purple-950/80 border-2 border-purple-500/50 shadow-[0_0_40px_rgba(168,85,247,0.3)] flex flex-col items-center">
				<!-- Top Badak Golden Horn Pointer with Physics Wobble -->
				<div class="relative z-30 -mb-5 flex flex-col items-center">
					<div class="w-8 h-10 transition-transform duration-75 {hornBounce ? '-translate-y-1 rotate-6 scale-110' : 'translate-y-0'} filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]">
						<svg viewBox="0 0 40 50" class="w-full h-full">
							<!-- Golden Horn Needle Pointing Downwards -->
							<polygon points="20,48 5,8 35,8" fill="#fde047" stroke="#b45309" stroke-width="2" />
							<polygon points="20,46 12,12 28,12" fill="#ffffff" opacity="0.6" />
							<circle cx="20" cy="12" r="5" fill="#f59e0b" />
						</svg>
					</div>
				</div>

				<!-- Wheel Canvas -->
				<div class="relative w-full aspect-square max-w-[380px] flex items-center justify-center">
					<canvas bind:this={canvas} class="w-full h-full"></canvas>
				</div>

				{#if wonSector}
					<div class="mt-3 text-center">
						<span class="text-xs uppercase font-bold text-slate-400">Hasil Putaran:</span>
						<span class="ml-1.5 font-black font-mono text-sm {wonSector.multiplier > 0 ? 'text-yellow-300' : 'text-red-400'}">
							{wonSector.label} ({wonSector.multiplier}x)
						</span>
					</div>
				{/if}
			</div>
		</div>
	</main>

	<!-- Dedicated Win Modal (User MUST click anywhere to continue, does NOT auto-close) -->
	{#if showWinModal}
		<div
			role="button"
			tabindex="0"
			onclick={dismissWinModal}
			onkeydown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') dismissWinModal();
			}}
			class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md cursor-pointer animate-in fade-in select-none"
		>
			<div class="relative flex flex-col items-center text-center p-6 max-w-md mx-auto w-full">
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-400 to-yellow-400 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-4">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-fuchsia-300 to-amber-300 animate-pulse">
						🎡 WHEEL OF FORTUNE! 🎡
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-purple-300 font-bold">
						{wonSector?.label} • Pengali {wonSector?.multiplier}x
					</p>

					<div class="mt-4 px-8 py-4 bg-purple-950/90 border-2 border-purple-400 rounded-3xl shadow-[0_0_35px_rgba(168,85,247,0.8)]">
						<span class="text-3xl sm:text-5xl font-black text-yellow-300 font-mono">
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
	<footer class="relative z-20 bg-slate-950/95 border-t border-purple-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={isSpinning}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-purple-500 flex items-center justify-center text-purple-400 disabled:opacity-30 cursor-pointer"
				>
					<Minus class="w-4 h-4" />
				</button>

				<div class="flex flex-col items-center px-4 py-1.5 bg-slate-900/90 border border-purple-500/30 rounded-xl min-w-[120px]">
					<span class="text-[9px] uppercase font-bold text-slate-400">Taruhan</span>
					<span class="text-xs sm:text-sm font-black text-yellow-300 font-mono">
						{formatIDR(slot.currentBet)}
					</span>
				</div>

				<button
					onclick={handleNextBet}
					disabled={isSpinning}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-purple-500 flex items-center justify-center text-purple-400 disabled:opacity-30 cursor-pointer"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<!-- Main Spin Button -->
			<button
				onclick={spinWheel}
				disabled={isSpinning}
				class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-purple-600 via-fuchsia-500 to-purple-600 hover:from-purple-500 hover:to-fuchsia-400 text-white shadow-[0_0_25px_rgba(168,85,247,0.6)] transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-40"
			>
				<RotateCw class="w-5 h-5 {isSpinning ? 'animate-spin' : ''}" />
				<span>{isSpinning ? 'MEMUTAR RODA...' : 'PUTAR RODA SEKARANG'}</span>
			</button>
		</div>
	</footer>
</div>
