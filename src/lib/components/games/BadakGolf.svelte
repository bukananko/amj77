<script lang="ts">
	import { onMount } from 'svelte';
	import { slot, BET_AMOUNTS } from '#lib/slot/slotEngine.svelte.js';
	import { sound } from '#lib/audio/soundEngine.js';
	import BadakMascot from '#lib/components/mascot/BadakMascot.svelte';
	import {
		ArrowLeft,
		ArrowRight,
		Volume2,
		VolumeX,
		Plus,
		Minus,
		Trophy,
		Flag,
		Zap
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	interface RectObstacle {
		x: number;
		y: number;
		w: number;
		h: number;
		kind: 'wall' | 'lava' | 'sand';
	}

	interface GolfCourse {
		name: string;
		holeX: number;
		holeY: number;
		teeX: number;
		teeY: number;
		obstacles: RectObstacle[];
	}

	const COURSES: GolfCourse[] = [
		{
			name: 'GERBANG LAVA AMJ',
			teeX: 160,
			teeY: 365,
			holeX: 160,
			holeY: 60,
			obstacles: [
				{ x: 95, y: 195, w: 130, h: 18, kind: 'wall' },
				{ x: 20, y: 120, w: 65, h: 48, kind: 'lava' },
				{ x: 235, y: 120, w: 65, h: 48, kind: 'lava' }
			]
		},
		{
			name: 'ZIG-ZAG PANTUL EMAS',
			teeX: 70,
			teeY: 365,
			holeX: 250,
			holeY: 65,
			obstacles: [
				{ x: 20, y: 240, w: 170, h: 18, kind: 'wall' },
				{ x: 130, y: 135, w: 170, h: 18, kind: 'wall' },
				{ x: 210, y: 265, w: 75, h: 55, kind: 'sand' }
			]
		},
		{
			name: 'PULAU PASIR BADAK',
			teeX: 160,
			teeY: 365,
			holeX: 90,
			holeY: 65,
			obstacles: [
				{ x: 145, y: 165, w: 30, h: 85, kind: 'wall' },
				{ x: 190, y: 65, w: 95, h: 58, kind: 'lava' },
				{ x: 40, y: 160, w: 75, h: 52, kind: 'sand' }
			]
		}
	];

	const STROKE_MULTIPLIERS: Record<number, number> = {
		1: 15.0,
		2: 4.2,
		3: 1.8
	};
	const MAX_STROKES = 3;

	let courseIdx = $state(0);
	let course = $derived(COURSES[courseIdx]);

	let isPlaying = $state(false);
	let strokesUsed = $state(0);
	let ballX = $state(160);
	let ballY = $state(365);
	let vx = $state(0);
	let vy = $state(0);
	let isBallMoving = $state(false);

	let aimDeg = $state(0); // -65..+65 degrees relative to straight UP
	let powerPct = $state(60); // 10..100 oscillating
	let powerDir: 1 | -1 = 1;

	let statusBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let wonMultiplier = $state(0);
	let winTitle = $state('');

	let animFrame: number | null = null;

	function loadCourse(index: number) {
		courseIdx = index;
		const c = COURSES[index];
		ballX = c.teeX;
		ballY = c.teeY;
		vx = 0;
		vy = 0;
		aimDeg = 0;
		isBallMoving = false;
	}

	onMount(() => {
		loadCourse(0);

		let lastTime = performance.now();
		const loop = (now: number) => {
			const dt = Math.min(32, now - lastTime) / 16.67;
			lastTime = now;

			// Oscillate power gauge while waiting to putt
			if (isPlaying && !isBallMoving) {
				powerPct += 1.65 * powerDir * dt;
				if (powerPct >= 100) {
					powerPct = 100;
					powerDir = -1;
				} else if (powerPct <= 15) {
					powerPct = 15;
					powerDir = 1;
				}
			}

			// Step 2D ball physics
			if (isBallMoving) {
				stepPhysics(dt);
			}

			animFrame = requestAnimationFrame(loop);
		};
		animFrame = requestAnimationFrame(loop);

		const onKey = (e: KeyboardEvent) => {
			if (showWinModal) return;
			if (!isPlaying || isBallMoving) return;
			if (e.key === 'ArrowLeft') adjustAim(-6);
			else if (e.key === 'ArrowRight') adjustAim(6);
			else if (e.key === ' ') {
				e.preventDefault();
				hitBall();
			}
		};
		window.addEventListener('keydown', onKey);

		return () => {
			if (animFrame) cancelAnimationFrame(animFrame);
			window.removeEventListener('keydown', onKey);
		};
	});

	function stepPhysics(dt: number) {
		const BALL_R = 8;
		const W = 320;
		const H = 420;
		const c = course;

		ballX += vx * dt;
		ballY += vy * dt;

		// Outer rail bounces (padding 12)
		if (ballX - BALL_R < 12) {
			ballX = 12 + BALL_R;
			vx = Math.abs(vx) * 0.85;
			sound.playPlinkoPeg(1);
		} else if (ballX + BALL_R > W - 12) {
			ballX = W - 12 - BALL_R;
			vx = -Math.abs(vx) * 0.85;
			sound.playPlinkoPeg(1);
		}

		if (ballY - BALL_R < 12) {
			ballY = 12 + BALL_R;
			vy = Math.abs(vy) * 0.85;
			sound.playPlinkoPeg(1);
		} else if (ballY + BALL_R > H - 12) {
			ballY = H - 12 - BALL_R;
			vy = -Math.abs(vy) * 0.85;
			sound.playPlinkoPeg(1);
		}

		let inSand = false;

		// Obstacle checks
		for (const obs of c.obstacles) {
			const closestX = Math.max(obs.x, Math.min(ballX, obs.x + obs.w));
			const closestY = Math.max(obs.y, Math.min(ballY, obs.y + obs.h));
			const dx = ballX - closestX;
			const dy = ballY - closestY;
			const distSq = dx * dx + dy * dy;

			if (distSq < BALL_R * BALL_R) {
				if (obs.kind === 'lava') {
					// Burnt in Lava! Round fails
					isBallMoving = false;
					isPlaying = false;
					vx = 0;
					vy = 0;
					sound.playExplosion();
					isScreenShaking = true;
					setTimeout(() => (isScreenShaking = false), 450);
					statusBadge = '🌋 BOLA MASUK LAHAR PANAS! ZONK!';
					return;
				} else if (obs.kind === 'sand') {
					inSand = true;
				} else if (obs.kind === 'wall') {
					sound.playPlinkoPeg(3);
					if (Math.abs(dx) > Math.abs(dy)) {
						vx = -vx * 0.85;
						ballX += dx > 0 ? 3 : -3;
					} else {
						vy = -vy * 0.85;
						ballY += dy > 0 ? 3 : -3;
					}
				}
			}
		}

		// Cup capture check!
		const hdx = c.holeX - ballX;
		const hdy = c.holeY - ballY;
		const holeDist = Math.hypot(hdx, hdy);
		const speed = Math.hypot(vx, vy);

		if (holeDist < 15 && speed < 11.5) {
			// Sunk into cup!
			isBallMoving = false;
			isPlaying = false;
			ballX = c.holeX;
			ballY = c.holeY;
			vx = 0;
			vy = 0;

			const mult = STROKE_MULTIPLIERS[strokesUsed] ?? 1.8;
			const payout = Math.floor(slot.currentBet * mult);
			slot.balance += payout;

			sound.playGoal();
			if (strokesUsed === 1) {
				sound.playSensational();
				sound.playHornStrike();
				winTitle = '🏆 HOLE IN ONE SEMPURNA! 🏆';
			} else if (strokesUsed === 2) {
				sound.playSensational();
				winTitle = '🦅 EAGLE! MASUK 2 PUKULAN!';
			} else {
				winTitle = '⛳ BIRDIE! BERHASIL MASUK!';
			}

			wonAmount = payout;
			wonMultiplier = mult;
			showWinModal = true;
			return;
		}

		// Friction decay
		const friction = inSand ? 0.905 : 0.984;
		vx *= Math.pow(friction, dt);
		vy *= Math.pow(friction, dt);

		// Stop threshold
		if (Math.hypot(vx, vy) < 0.18) {
			vx = 0;
			vy = 0;
			isBallMoving = false;

			if (strokesUsed >= MAX_STROKES) {
				isPlaying = false;
				sound.playDrop();
				statusBadge = '💨 KESEMPATAN 3 PUKULAN HABIS!';
			} else {
				statusBadge = `🏌️ SISA ${MAX_STROKES - strokesUsed} PUKULAN — BIDIK LAGI!`;
			}
		}
	}

	function formatIDR(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}

	function handlePrevBet() {
		if (isPlaying || isBallMoving) return;
		if (slot.betIndex > 0) slot.setBetIndex(slot.betIndex - 1);
	}

	function handleNextBet() {
		if (isPlaying || isBallMoving) return;
		if (slot.betIndex < BET_AMOUNTS.length - 1) slot.setBetIndex(slot.betIndex + 1);
	}

	function adjustAim(delta: number) {
		if (!isPlaying || isBallMoving) return;
		sound.playClick();
		aimDeg = Math.max(-72, Math.min(72, aimDeg + delta));
	}

	function startGolfRound() {
		if (isPlaying || isBallMoving) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo demo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();

		const nextIdx = (courseIdx + 1) % COURSES.length;
		loadCourse(nextIdx);
		strokesUsed = 0;
		isPlaying = true;
		statusBadge = `⛳ HOLE ${nextIdx + 1}: ${COURSES[nextIdx].name}`;
		setTimeout(() => {
			if (statusBadge?.startsWith('⛳ HOLE')) statusBadge = null;
		}, 1600);
	}

	function hitBall() {
		if (!isPlaying || isBallMoving || showWinModal) return;
		strokesUsed += 1;
		sound.playGolfPutt();

		const rad = (aimDeg * Math.PI) / 180;
		const launchSpeed = 2.6 + (powerPct / 100) * 8.6;
		vx = Math.sin(rad) * launchSpeed;
		vy = -Math.cos(rad) * launchSpeed;
		isBallMoving = true;
		statusBadge = null;
	}

	function dismissWinModal() {
		showWinModal = false;
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#03140b] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-lime-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-lime-300 bg-lime-500/10 hover:bg-lime-500/20 border border-lime-500/30 rounded-lg transition-all cursor-pointer shrink-0"
		>
			<ArrowLeft class="w-4 h-4" />
			<span class="hidden sm:inline">Lobby AMJ77</span>
			<span class="sm:hidden">Lobby</span>
		</button>

		<div class="flex flex-col items-center text-center px-2">
			<div class="flex items-center gap-1.5">
				<Flag class="w-4 h-4 text-lime-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-lime-300 via-emerald-200 to-yellow-300">
					BADAK NEON MINI GOLF
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ SPORTS • HOLE IN ONE 15X</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-lime-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-lime-950/40 border border-lime-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-lime-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left Column: Badak Mascot & Stroke Payout Tiers -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : statusBadge?.includes('LAHAR') ? 'snort' : isBallMoving ? 'strike' : 'idle'}
					multiplier={wonMultiplier || 15}
				/>
			</div>

			<div class="flex flex-col gap-1.5 p-3 bg-slate-900/90 border border-lime-500/40 rounded-2xl w-full">
				<span class="text-[10px] font-black uppercase text-center text-lime-300 tracking-wider mb-0.5">Skor Hadiah Pukulan</span>
				<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono font-black {strokesUsed === 1 && isPlaying ? 'bg-amber-500 text-slate-950' : 'bg-slate-800/80 text-amber-300'}">
					<span>🏆 1x Hole-In-One</span>
					<span>15.0x</span>
				</div>
				<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono font-black {strokesUsed === 2 && isPlaying ? 'bg-lime-500 text-slate-950' : 'bg-slate-800/80 text-lime-300'}">
					<span>🦅 2x Eagle</span>
					<span>4.2x</span>
				</div>
				<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono font-black {strokesUsed === 3 && isPlaying ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800/80 text-emerald-300'}">
					<span>⛳ 3x Birdie</span>
					<span>1.8x</span>
				</div>
			</div>
		</div>

		<!-- Center: 2D Physics Mini Golf Green Course -->
		<div class="relative flex flex-col items-center w-full max-w-[350px] {isScreenShaking ? 'animate-screen-rumble' : ''}">
			{#if statusBadge}
				<div class="mb-2 animate-float-up px-4 py-1 rounded-full bg-slate-950/95 border border-lime-400 text-xs font-black text-lime-300 shadow-lg text-center whitespace-nowrap">
					{statusBadge}
				</div>
			{/if}

			<!-- SVG Putting Green -->
			<div class="relative w-full aspect-[320/420] rounded-3xl bg-gradient-to-b from-[#082c1a] via-[#0c3d24] to-[#072918] border-4 border-lime-500/60 shadow-[0_0_45px_rgba(132,204,22,0.3)] overflow-hidden">
				<svg viewBox="0 0 320 420" class="w-full h-full">
					<!-- Subtle Putting Grid Lines -->
					<g stroke="rgba(163,230,53,0.12)" stroke-width="1">
						<line x1="80" y1="0" x2="80" y2="420" />
						<line x1="160" y1="0" x2="160" y2="420" />
						<line x1="240" y1="0" x2="240" y2="420" />
						<line x1="0" y1="105" x2="320" y2="105" />
						<line x1="0" y1="210" x2="320" y2="210" />
						<line x1="0" y1="315" x2="320" y2="315" />
					</g>

					<!-- Course Rail Frame -->
					<rect x="8" y="8" width="304" height="404" rx="18" fill="none" stroke="#84cc16" stroke-width="3" opacity="0.5" />

					<!-- Obstacles (Walls, Lava Hazards, Sand Bunkers) -->
					{#each course.obstacles as obs}
						{#if obs.kind === 'wall'}
							<rect x={obs.x} y={obs.y} width={obs.w} height={obs.h} rx="5" fill="#1e293b" stroke="#facc15" stroke-width="2" />
						{:else if obs.kind === 'lava'}
							<rect x={obs.x} y={obs.y} width={obs.w} height={obs.h} rx="12" fill="#7f1d1d" stroke="#ef4444" stroke-width="2" opacity="0.85" />
							<text x={obs.x + obs.w / 2} y={obs.y + obs.h / 2 + 5} text-anchor="middle" font-size="16">🌋</text>
						{:else}
							<rect x={obs.x} y={obs.y} width={obs.w} height={obs.h} rx="14" fill="#ca8a04" stroke="#fde047" stroke-width="1.5" opacity="0.45" />
							<text x={obs.x + obs.w / 2} y={obs.y + obs.h / 2 + 4} text-anchor="middle" font-size="10" fill="#fef08a" font-weight="bold">PASIR</text>
						{/if}
					{/each}

					<!-- Golden Cup Hole & Flag -->
					<circle cx={course.holeX} cy={course.holeY} r="14" fill="#020617" stroke="#facc15" stroke-width="2.5" />
					<circle cx={course.holeX} cy={course.holeY} r="18" fill="none" stroke="#facc15" stroke-width="1" stroke-dasharray="3 3" opacity="0.7" />
					<line x1={course.holeX} y1={course.holeY} x2={course.holeX} y2={course.holeY - 26} stroke="#ffffff" stroke-width="2" />
					<polygon points="{course.holeX},{course.holeY - 26} {course.holeX + 18},{course.holeY - 20} {course.holeX},{course.holeY - 14}" fill="#ef4444" />

					<!-- Dotted Aiming Trajectory Guide -->
					{#if isPlaying && !isBallMoving}
						{@const rad = (aimDeg * Math.PI) / 180}
						<line
							x1={ballX}
							y1={ballY}
							x2={ballX + Math.sin(rad) * 115}
							y2={ballY - Math.cos(rad) * 115}
							stroke="#fde047"
							stroke-width="2.5"
							stroke-dasharray="6 5"
							opacity="0.9"
						/>
					{/if}

					<!-- Golf Ball -->
					<circle cx={ballX} cy={ballY} r="8" fill="#ffffff" stroke="#84cc16" stroke-width="1.5" class="filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
					<circle cx={ballX - 2} cy={ballY - 2} r="2.5" fill="#e2e8f0" />
				</svg>
			</div>

			<!-- Aiming Direction & Oscillating Power Gauge -->
			<div class="w-full mt-3 space-y-2">
				<!-- Oscillating Power Gauge -->
				<div class="bg-slate-900/90 border border-slate-800 rounded-xl p-2">
					<div class="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1">
						<span>KEKUATAN PUKULAN</span>
						<span class="text-lime-300 font-mono">{Math.round(powerPct)}%</span>
					</div>
					<div class="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-700">
						<div
							style="width: {powerPct}%;"
							class="h-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-rose-500 transition-none"
						></div>
					</div>
				</div>

				<!-- Aim Left / Hit / Aim Right -->
				<div class="grid grid-cols-3 gap-2">
					<button
						onclick={() => adjustAim(-8)}
						disabled={!isPlaying || isBallMoving}
						class="py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-lime-400 text-xs font-black text-white flex items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
					>
						<ArrowLeft class="w-3.5 h-3.5 text-lime-400" />
						<span>KIRI</span>
					</button>

					<button
						onclick={hitBall}
						disabled={!isPlaying || isBallMoving}
						class="py-2.5 rounded-xl bg-gradient-to-r from-lime-500 via-emerald-400 to-yellow-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1 shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
					>
						<Zap class="w-3.5 h-3.5 fill-black" />
						<span>PUKUL!</span>
					</button>

					<button
						onclick={() => adjustAim(8)}
						disabled={!isPlaying || isBallMoving}
						class="py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-lime-400 text-xs font-black text-white flex items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
					>
						<span>KANAN</span>
						<ArrowRight class="w-3.5 h-3.5 text-lime-400" />
					</button>
				</div>
			</div>
		</div>
	</main>

	<!-- Dedicated Win Modal (Mandatory User Click) -->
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-lime-500 via-emerald-400 to-yellow-400 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-110 mb-3">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-lime-300 via-emerald-300 to-yellow-300 animate-pulse">
						{winTitle}
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-lime-300 font-bold">
						{strokesUsed} Pukulan • Pengali {wonMultiplier}x
					</p>

					<div class="mt-4 px-8 py-4 bg-lime-950/90 border-2 border-lime-400 rounded-3xl shadow-[0_0_35px_rgba(132,204,22,0.8)]">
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
	<footer class="relative z-20 bg-slate-950/95 border-t border-lime-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={isPlaying || isBallMoving}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 disabled:opacity-30 cursor-pointer hover:scale-105 active:scale-95 transition-all"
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
					disabled={isPlaying || isBallMoving}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 disabled:opacity-30 cursor-pointer hover:scale-105 active:scale-95 transition-all"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			{#if !isPlaying}
				<button
					onclick={startGolfRound}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-lime-500 via-emerald-400 to-yellow-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(132,204,22,0.5)] flex items-center justify-center gap-2 hover:scale-103 active:scale-95 transition-all cursor-pointer"
				>
					<Flag class="w-5 h-5" />
					<span>MULAI HOLE GOLF</span>
				</button>
			{:else}
				<button
					onclick={hitBall}
					disabled={isBallMoving}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-lime-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(245,158,11,0.6)] flex items-center justify-center gap-2 hover:scale-103 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
				>
					<Trophy class="w-5 h-5" />
					<span>{isBallMoving ? 'BOLA BERGULIR...' : `PUKUL BOLA (${strokesUsed}/${MAX_STROKES})`}</span>
				</button>
			{/if}
		</div>
	</footer>
</div>
