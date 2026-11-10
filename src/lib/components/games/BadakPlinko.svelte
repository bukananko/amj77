<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { slot, BET_AMOUNTS } from '#lib/slot/slotEngine.svelte.js';
	import { sound } from '#lib/audio/soundEngine.js';
	import BadakMascot from '#lib/components/mascot/BadakMascot.svelte';
	import {
		ArrowLeft,
		Volume2,
		VolumeX,
		CircleDot,
		Plus,
		Minus,
		Sparkles
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	// Canvas & Physics State
	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D | null = null;
	let animId: number | null = null;

	const ROWS = 9;
	const BUCKET_MULTIPLIERS = [29, 8, 2, 0.5, 0.2, 0.5, 2, 8, 29];

	interface Peg {
		x: number;
		y: number;
		r: number;
	}

	interface Ball {
		id: number;
		x: number;
		y: number;
		vx: number;
		vy: number;
		r: number;
		bet: number;
	}

	interface PegRipple {
		x: number;
		y: number;
		r: number;
		alpha: number;
	}

	let pegs: Peg[] = [];
	let balls: Ball[] = [];
	let ripples: PegRipple[] = [];
	let activeBallCount = $state(0);
	let lastBucketHit = $state<number | null>(null);

	// Win modal state
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let wonMultiplier = $state(0);

	function formatIDR(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}

	function handlePrevBet() {
		if (slot.betIndex > 0) slot.setBetIndex(slot.betIndex - 1);
	}

	function handleNextBet() {
		if (slot.betIndex < BET_AMOUNTS.length - 1) slot.setBetIndex(slot.betIndex + 1);
	}

	onMount(() => {
		if (canvas) {
			ctx = canvas.getContext('2d');
			resizeCanvas();
			initPegs();
			animatePhysics();
		}
		window.addEventListener('resize', () => {
			resizeCanvas();
			initPegs();
		});
	});

	onDestroy(() => {
		if (animId) cancelAnimationFrame(animId);
	});

	function resizeCanvas() {
		if (!canvas) return;
		canvas.width = Math.min(canvas.parentElement?.clientWidth ?? 500, 520);
		canvas.height = 420;
	}

	function initPegs() {
		if (!canvas) return;
		pegs = [];
		const w = canvas.width;
		const startY = 50;
		const rowHeight = 32;

		for (let row = 0; row < ROWS; row++) {
			const count = row + 3;
			const spacing = w / (count + 1);
			for (let col = 1; col <= count; col++) {
				pegs.push({
					x: col * spacing,
					y: startY + row * rowHeight,
					r: 4
				});
			}
		}
	}

	function dropBall() {
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();

		const startX = (canvas?.width ?? 400) / 2 + (Math.random() * 16 - 8);
		balls.push({
			id: Math.random(),
			x: startX,
			y: 15,
			vx: (Math.random() - 0.5) * 1.5,
			vy: 1.5,
			r: 7,
			bet: slot.currentBet
		});

		activeBallCount = balls.length;
	}

	function animatePhysics() {
		if (!ctx || !canvas) return;
		const w = canvas.width;
		const h = canvas.height;

		ctx.clearRect(0, 0, w, h);

		// 1. Draw Pegs and Expanding Shockwave Ripples
		for (const p of pegs) {
			ctx.fillStyle = '#fde047';
			ctx.beginPath();
			ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
			ctx.fill();
			ctx.shadowColor = '#eab308';
			ctx.shadowBlur = 4;
		}
		ctx.shadowBlur = 0;

		// Draw & update collision shockwave ripples
		for (let rIdx = ripples.length - 1; rIdx >= 0; rIdx--) {
			const rip = ripples[rIdx];
			ctx.strokeStyle = `rgba(253, 224, 71, ${rip.alpha})`;
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
			ctx.stroke();

			rip.r += 1.4;
			rip.alpha -= 0.08;
			if (rip.alpha <= 0) {
				ripples.splice(rIdx, 1);
			}
		}

		// 2. Update & Draw Balls
		const gravity = 0.22;
		const bounce = 0.55;

		for (let i = balls.length - 1; i >= 0; i--) {
			const b = balls[i];
			b.vy += gravity;
			b.x += b.vx;
			b.y += b.vy;

			// Left/Right wall bounce
			if (b.x < b.r) {
				b.x = b.r;
				b.vx = -b.vx * bounce;
			} else if (b.x > w - b.r) {
				b.x = w - b.r;
				b.vx = -b.vx * bounce;
			}

			// Peg Collisions
			for (let pIdx = 0; pIdx < pegs.length; pIdx++) {
				const p = pegs[pIdx];
				const dx = b.x - p.x;
				const dy = b.y - p.y;
				const dist = Math.hypot(dx, dy);

				if (dist < b.r + p.r) {
					// Bounce
					const angle = Math.atan2(dy, dx);
					const speed = Math.hypot(b.vx, b.vy) * bounce;
					b.vx = Math.cos(angle) * speed + (Math.random() - 0.5) * 0.8;
					b.vy = Math.sin(angle) * speed;

					b.x = p.x + Math.cos(angle) * (b.r + p.r + 0.5);
					b.y = p.y + Math.sin(angle) * (b.r + p.r + 0.5);

					ripples.push({ x: p.x, y: p.y, r: p.r + 2, alpha: 0.95 });
					sound.playPlinkoPeg(Math.floor(p.y / 40));
					break;
				}
			}

			// Check if landed at bottom buckets
			const bucketY = h - 45;
			if (b.y >= bucketY) {
				// Determine which bucket it fell into
				const bucketCount = BUCKET_MULTIPLIERS.length;
				const bucketWidth = w / bucketCount;
				const bucketIndex = Math.min(
					Math.max(Math.floor(b.x / bucketWidth), 0),
					bucketCount - 1
				);

				const mult = BUCKET_MULTIPLIERS[bucketIndex];
				const payout = Math.floor(b.bet * mult);

				slot.balance += payout;
				lastBucketHit = bucketIndex;

				if (mult >= 2.0) {
					// High win -> show Win Modal
					wonMultiplier = mult;
					wonAmount = payout;
					sound.playWin(mult >= 8 ? 3 : 2);
					showWinModal = true;
				} else {
					sound.playCoin();
				}

				balls.splice(i, 1);
				activeBallCount = balls.length;
				continue;
			}

			// Draw Golden Ball
			ctx.fillStyle = '#f59e0b';
			ctx.beginPath();
			ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
			ctx.fill();

			ctx.strokeStyle = '#fde047';
			ctx.lineWidth = 2;
			ctx.stroke();
		}

		animId = requestAnimationFrame(animatePhysics);
	}

	function dismissWinModal() {
		showWinModal = false;
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#0f0a04] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-amber-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-all cursor-pointer"
		>
			<ArrowLeft class="w-4 h-4" />
			<span>Lobby AMJ77</span>
		</button>

		<div class="flex flex-col items-center">
			<div class="flex items-center gap-1.5">
				<CircleDot class="w-4 h-4 text-amber-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-orange-400">
					BADAK PLINKO PEGS
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • RTP 97.9%</span>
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

			<div class="flex flex-col items-end px-3 py-1 bg-amber-950/40 border border-amber-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-amber-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-2 sm:p-4 max-w-5xl mx-auto w-full gap-5">
		<!-- Left: Badak Mascot & Stats -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : activeBallCount > 0 ? 'strike' : 'idle'}
					multiplier={Math.floor(wonMultiplier)}
				/>
			</div>

			<div class="flex flex-col items-center px-4 py-2 bg-slate-900/90 border border-amber-500/40 rounded-2xl w-full">
				<span class="text-[10px] uppercase font-bold text-slate-400">Jackpot Tertinggi</span>
				<span class="text-xl font-black text-amber-300 font-mono">29.00x</span>
			</div>
		</div>

		<!-- Center: Plinko Pegboard Canvas -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-lg">
			<div class="relative w-full rounded-3xl bg-gradient-to-b from-amber-950/50 via-slate-950 to-amber-950/70 border-2 border-amber-500/50 shadow-[0_0_35px_rgba(234,179,8,0.25)] p-2 sm:p-4 flex flex-col items-center">
				<canvas bind:this={canvas} class="w-full rounded-2xl bg-[#090602]/90 border border-amber-500/20"></canvas>

				<!-- Bottom Multiplier Buckets -->
				<div class="grid grid-cols-9 gap-1 w-full mt-2 select-none">
					{#each BUCKET_MULTIPLIERS as mult, idx}
						<div class="flex flex-col items-center justify-center py-2 rounded-lg font-black text-[10px] sm:text-xs transition-all {
							lastBucketHit === idx
								? 'bg-yellow-400 text-black shadow-[0_0_12px_#fde047] scale-110'
								: mult >= 8
									? 'bg-red-950/80 text-red-300 border border-red-500/50'
									: mult >= 2
										? 'bg-amber-950/80 text-amber-300 border border-amber-500/50'
										: 'bg-slate-900/80 text-slate-400 border border-slate-800'
						}">
							<span>{mult}x</span>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</main>

	<!-- Dedicated Win Modal (User MUST click anywhere to continue, does NOT auto-close) -->
	{#if showWinModal}
		<div
			role="button"
			tabindex="0"
			onclick={dismissWinModal}
			onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') dismissWinModal(); }}
			class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md cursor-pointer animate-in fade-in select-none"
		>
			<div class="relative flex flex-col items-center text-center p-6 max-w-md mx-auto w-full">
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-4">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-amber-400 to-yellow-500 animate-pulse">
						🎯 PLINKO JACKPOT! 🎯
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-amber-200 font-bold">
						Bola Emas Mendarat di Pengali {wonMultiplier}x
					</p>

					<div class="mt-4 px-8 py-4 bg-amber-950/90 border-2 border-yellow-300 rounded-3xl shadow-[0_0_35px_rgba(234,179,8,0.8)]">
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
	<footer class="relative z-20 bg-slate-950/95 border-t border-amber-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 cursor-pointer"
				>
					<Minus class="w-4 h-4" />
				</button>

				<div class="flex flex-col items-center px-4 py-1.5 bg-slate-900/90 border border-amber-500/30 rounded-xl min-w-[120px]">
					<span class="text-[9px] uppercase font-bold text-slate-400">Taruhan</span>
					<span class="text-xs sm:text-sm font-black text-yellow-300 font-mono">
						{formatIDR(slot.currentBet)}
					</span>
				</div>

				<button
					onclick={handleNextBet}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 cursor-pointer"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<!-- Main Action Button: Drop Ball -->
			<button
				onclick={dropBall}
				class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.6)] transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2"
			>
				<Sparkles class="w-5 h-5 text-black" />
				<span>JATUHKAN BOLA EMAS</span>
			</button>
		</div>
	</footer>
</div>
