<script lang="ts">
	import { onMount } from 'svelte';
	import { slot, BET_AMOUNTS } from '#lib/slot/slotEngine.svelte.js';
	import { sound } from '#lib/audio/soundEngine.js';
	import BadakMascot from '#lib/components/mascot/BadakMascot.svelte';
	import {
		ArrowLeft,
		ArrowRight,
		ArrowDownToLine,
		Volume2,
		VolumeX,
		Plus,
		Minus,
		Trophy,
		Sparkles,
		Grab
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	interface ClawPrize {
		id: number;
		emoji: string;
		name: string;
		mult: number;
		holdChance: number;
		x: number; // % 15..88
		y: number; // % 68..84
		wobbleOffset: number;
		sizeClass: string;
	}

	const PRIZE_TEMPLATES = [
		{ emoji: '🦏', name: 'Patung Badak Emas', mult: 50.0, holdChance: 0.24, sizeClass: 'text-4xl drop-shadow-[0_0_14px_#fde047]' },
		{ emoji: '👑', name: 'Mahkota Sultan', mult: 15.0, holdChance: 0.38, sizeClass: 'text-3xl sm:text-4xl drop-shadow-[0_0_10px_#facc15]' },
		{ emoji: '💎', name: 'Berlian Cula', mult: 6.0, holdChance: 0.55, sizeClass: 'text-3xl drop-shadow-[0_0_10px_#38bdf8]' },
		{ emoji: '💍', name: 'Cincin Zamrud', mult: 3.0, holdChance: 0.72, sizeClass: 'text-3xl' },
		{ emoji: '🪙', name: 'Kantung Koin Emas', mult: 1.8, holdChance: 0.9, sizeClass: 'text-3xl' },
		{ emoji: '🥾', name: 'Sepatu Boot Tua', mult: 0.2, holdChance: 0.95, sizeClass: 'text-2xl opacity-80' }
	];

	type ClawPhase = 'aiming' | 'dropping' | 'grabbing' | 'lifting' | 'delivering';

	let phase = $state<ClawPhase>('aiming');
	let clawX = $state(50); // % horizontal
	let clawDropY = $state(14); // % cable drop height
	let clawOpen = $state(true);
	let grabbedPrize = $state<ClawPrize | null>(null);
	let prizes = $state<ClawPrize[]>([]);
	let nextPrizeId = 1;

	let statusBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let wonMultiplier = $state(0);
	let wonPrizeName = $state('');

	function generatePrizes(): ClawPrize[] {
		const slotsX = [24, 35, 47, 58, 70, 81];
		const pool: ClawPrize[] = [];
		// Guarantee an exciting assortment including 1 golden rhino + 1 crown + mid/low prizes
		const chosenTemplates = [
			PRIZE_TEMPLATES[0],
			PRIZE_TEMPLATES[1],
			PRIZE_TEMPLATES[2],
			PRIZE_TEMPLATES[3],
			PRIZE_TEMPLATES[4],
			Math.random() < 0.5 ? PRIZE_TEMPLATES[5] : PRIZE_TEMPLATES[3]
		];
		// Shuffle positions
		for (let i = chosenTemplates.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[chosenTemplates[i], chosenTemplates[j]] = [chosenTemplates[j], chosenTemplates[i]];
		}

		for (let i = 0; i < slotsX.length; i++) {
			const tmpl = chosenTemplates[i];
			pool.push({
				id: nextPrizeId++,
				emoji: tmpl.emoji,
				name: tmpl.name,
				mult: tmpl.mult,
				holdChance: tmpl.holdChance,
				x: slotsX[i] + (Math.random() * 4 - 2),
				y: 74 + (i % 2 === 0 ? 4 : -2),
				wobbleOffset: Math.random() * 6,
				sizeClass: tmpl.sizeClass
			});
		}
		return pool;
	}

	let animFrame: number | null = null;

	onMount(() => {
		prizes = generatePrizes();
		let t = 0;
		const tick = () => {
			t += 0.04;
			if (phase === 'aiming') {
				// Gentle hypnotic prize bobbing
				prizes = prizes.map((p) => ({
					...p,
					y: 75 + Math.sin(t + p.wobbleOffset) * 2
				}));
			}
			animFrame = requestAnimationFrame(tick);
		};
		animFrame = requestAnimationFrame(tick);

		const onKey = (e: KeyboardEvent) => {
			if (phase !== 'aiming' || showWinModal) return;
			if (e.key === 'ArrowLeft') moveClaw(-7);
			else if (e.key === 'ArrowRight') moveClaw(7);
			else if (e.key === ' ' || e.key === 'Enter') {
				e.preventDefault();
				dropClaw();
			}
		};
		window.addEventListener('keydown', onKey);

		return () => {
			if (animFrame) cancelAnimationFrame(animFrame);
			window.removeEventListener('keydown', onKey);
		};
	});

	function formatIDR(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}

	function handlePrevBet() {
		if (phase !== 'aiming') return;
		if (slot.betIndex > 0) slot.setBetIndex(slot.betIndex - 1);
	}

	function handleNextBet() {
		if (phase !== 'aiming') return;
		if (slot.betIndex < BET_AMOUNTS.length - 1) slot.setBetIndex(slot.betIndex + 1);
	}

	function moveClaw(delta: number) {
		if (phase !== 'aiming') return;
		sound.playClawWhir();
		clawX = Math.max(20, Math.min(84, clawX + delta));
	}

	function dropClaw() {
		if (phase !== 'aiming') return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo demo.');
			return;
		}

		slot.balance -= slot.currentBet;
		phase = 'dropping';
		clawOpen = true;
		grabbedPrize = null;
		statusBadge = null;
		sound.playClawWhir();

		// Find nearest prize within claw width (+/- 8%)
		let nearest: ClawPrize | null = null;
		let minDist = 9;
		for (const p of prizes) {
			const dist = Math.abs(p.x - clawX);
			if (dist < minDist) {
				minDist = dist;
				nearest = p;
			}
		}

		// Step 1: Drop cable smoothly to y=70%
		const dropTimer = setInterval(() => {
			clawDropY += 4.5;
			if (clawDropY >= 68) {
				clearInterval(dropTimer);
				phase = 'grabbing';
				clawOpen = false;
				sound.playClick();

				if (nearest) {
					grabbedPrize = { ...nearest };
					prizes = prizes.filter((p) => p.id !== nearest!.id);
				}

				setTimeout(() => liftClaw(), 320);
			}
		}, 28);
	}

	function liftClaw() {
		phase = 'lifting';
		sound.playClawWhir();

		const willSlip = grabbedPrize ? Math.random() > grabbedPrize.holdChance : false;
		let slipped = false;

		const liftTimer = setInterval(() => {
			clawDropY -= 3.8;

			if (willSlip && !slipped && clawDropY <= 44 && grabbedPrize) {
				slipped = true;
				// Prize drops back into pit!
				const droppedItem = { ...grabbedPrize, x: clawX, y: 76 };
				grabbedPrize = null;
				prizes = [...prizes, droppedItem];
				sound.playDrop();
				statusBadge = '😱 NYARIS! CAPITAN MELESET!';
			}

			if (clawDropY <= 14) {
				clearInterval(liftTimer);
				clawDropY = 14;
				deliverToChute();
			}
		}, 30);
	}

	function deliverToChute() {
		if (!grabbedPrize) {
			// Nothing held
			phase = 'aiming';
			clawOpen = true;
			if (!statusBadge) statusBadge = '💨 TIDAK ADA HADIAH TERCAPIT — COBA LAGI!';
			sound.playDrop();
			setTimeout(() => {
				if (statusBadge?.startsWith('💨') || statusBadge?.startsWith('😱')) statusBadge = null;
			}, 1600);
			return;
		}

		phase = 'delivering';
		sound.playClawWhir();

		const slideTimer = setInterval(() => {
			clawX -= 3.5;
			if (clawX <= 11) {
				clearInterval(slideTimer);
				clawX = 11;
				clawOpen = true;

				const wonPrize = grabbedPrize!;
				grabbedPrize = null;
				const payout = Math.floor(slot.currentBet * wonPrize.mult);
				slot.balance += payout;

				if (wonPrize.mult >= 6) {
					sound.playHornStrike();
					sound.playSensational();
					isScreenShaking = true;
					setTimeout(() => (isScreenShaking = false), 450);
				} else if (wonPrize.mult >= 1) {
					sound.playWin(2);
				} else {
					sound.playDrop();
				}

				if (wonPrize.mult >= 1) {
					wonAmount = payout;
					wonMultiplier = wonPrize.mult;
					wonPrizeName = wonPrize.name;
					showWinModal = true;
				} else {
					statusBadge = `🥾 DAPAT ${wonPrize.name.toUpperCase()} (${formatIDR(payout)})`;
					setTimeout(() => (statusBadge = null), 1600);
				}

				// Refill pit if <= 3 items left
				if (prizes.length <= 3) {
					prizes = generatePrizes();
				}

				// Return crane to center after short pause
				setTimeout(() => {
					clawX = 50;
					phase = 'aiming';
				}, 500);
			}
		}, 28);
	}

	function dismissWinModal() {
		showWinModal = false;
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#0d040c] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-rose-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg transition-all cursor-pointer shrink-0"
		>
			<ArrowLeft class="w-4 h-4" />
			<span class="hidden sm:inline">Lobby AMJ77</span>
			<span class="sm:hidden">Lobby</span>
		</button>

		<div class="flex flex-col items-center text-center px-2">
			<div class="flex items-center gap-1.5">
				<Grab class="w-4 h-4 text-rose-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-amber-200 to-yellow-400">
					MESIN CAPIT BADAK SULTAN
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ARCADE • UFO CLAW CATCHER 50X</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-rose-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-rose-950/40 border border-rose-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-rose-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left Column: Badak Mascot & Prize Table -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : phase === 'grabbing' || phase === 'lifting' ? 'strike' : statusBadge?.startsWith('😱') ? 'snort' : 'idle'}
					multiplier={wonMultiplier || 50}
				/>
			</div>

			<div class="flex flex-col gap-1.5 p-3 bg-slate-900/90 border border-rose-500/40 rounded-2xl w-full text-xs">
				<span class="text-[10px] font-black uppercase text-center text-rose-300 tracking-wider mb-0.5">Nilai Hadiah Capit</span>
				{#each PRIZE_TEMPLATES as p}
					<div class="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-950/80 border border-slate-800/80">
						<span class="flex items-center gap-1.5 text-[11px] font-bold text-slate-200">
							<span>{p.emoji}</span>
							<span>{p.name}</span>
						</span>
						<span class="font-mono font-black text-amber-300 text-[11px]">{p.mult}x</span>
					</div>
				{/each}
			</div>
		</div>

		<!-- Center: Interactive UFO Claw Cabinet -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-xl {isScreenShaking ? 'animate-screen-rumble' : ''}">
			{#if statusBadge}
				<div class="absolute top-14 z-40 animate-float-up px-4 py-2 rounded-full bg-slate-950/95 border-2 border-amber-400 text-xs sm:text-sm font-black text-amber-300 shadow-2xl whitespace-nowrap">
					{statusBadge}
				</div>
			{/if}

			<div class="relative w-full h-[370px] sm:h-[420px] rounded-3xl bg-gradient-to-b from-[#1e0a1a] via-[#120610] to-[#080207] border-4 border-amber-500/60 shadow-[0_0_50px_rgba(244,63,94,0.3)] overflow-hidden flex flex-col justify-between">
				<!-- Cabinet Neon Header Strip -->
				<div class="h-8 bg-gradient-to-r from-rose-700 via-amber-500 to-rose-700 flex items-center justify-center border-b-2 border-yellow-300/60 shadow-lg z-20">
					<span class="text-[11px] font-black tracking-widest text-slate-950 uppercase flex items-center gap-1.5">
						<Sparkles class="w-3.5 h-3.5" />
						AMJ77 SULTAN CLAW MACHINE
						<Sparkles class="w-3.5 h-3.5" />
					</span>
				</div>

				<!-- Top Rail Bar -->
				<div class="absolute top-10 inset-x-4 h-2 bg-slate-700 rounded-full border border-slate-500 z-10"></div>

				<!-- Hydraulic Crane & Steel Cable + Pincers -->
				<div
					style="left: {clawX}%; top: 40px;"
					class="absolute -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none transition-all duration-75"
				>
					<!-- Motor Trolley Carriage -->
					<div class="w-10 h-6 rounded-lg bg-gradient-to-b from-amber-400 to-amber-600 border-2 border-yellow-200 shadow-lg flex items-center justify-center">
						<div class="w-2 h-2 rounded-full bg-cyan-300 animate-ping"></div>
					</div>

					<!-- Extending Cable -->
					<div
						style="height: {Math.max(12, (clawDropY - 14) * 3.6)}px;"
						class="w-1 bg-gradient-to-b from-slate-300 to-slate-500 shadow"
					></div>

					<!-- Mechanical Golden Pincer Head -->
					<div class="relative flex flex-col items-center">
						<div class="w-7 h-5 rounded-md bg-gradient-to-b from-amber-300 to-amber-600 border border-yellow-100 shadow-md"></div>
						<!-- Left & Right Claws -->
						<div class="flex items-start justify-between w-14 -mt-1">
							<div
								class="w-5 h-9 border-l-4 border-b-4 border-yellow-300 rounded-bl-full transition-transform duration-200 origin-top {
									clawOpen ? 'rotate-[28deg]' : '-rotate-[6deg]'
								}"
							></div>
							<div
								class="w-5 h-9 border-r-4 border-b-4 border-yellow-300 rounded-br-full transition-transform duration-200 origin-top {
									clawOpen ? '-rotate-[28deg]' : 'rotate-[6deg]'
								}"
							></div>
						</div>

						<!-- Currently Grabbed Prize Hanging in Claw -->
						{#if grabbedPrize}
							<div class="-mt-5 animate-bounce z-30">
								<span class={grabbedPrize.sizeClass}>{grabbedPrize.emoji}</span>
							</div>
						{/if}
					</div>
				</div>

				<!-- Prize Chute (Bottom Left Drop Box) -->
				<div class="absolute left-0 bottom-0 w-[72px] sm:w-20 h-28 bg-slate-950/90 border-t-4 border-r-4 border-amber-500/70 rounded-tr-2xl flex flex-col items-center justify-center z-10 p-1">
					<span class="text-[8px] font-black text-amber-300 text-center uppercase tracking-wider leading-tight">
						KOTAK HADIAH
					</span>
					<span class="text-xl mt-1 animate-bounce">🎁</span>
				</div>

				<!-- Prize Pit Floor -->
				<div class="relative mt-auto h-32 w-full bg-gradient-to-t from-amber-950/60 via-slate-900/40 to-transparent border-t border-amber-500/20">
					{#each prizes as p (p.id)}
						<div
							style="left: {p.x}%; top: {p.y - 54}%;"
							class="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none transition-transform"
						>
							<span class={p.sizeClass}>{p.emoji}</span>
							<span class="text-[9px] font-black px-1.5 py-0.2 rounded bg-slate-950/85 border border-amber-400/50 text-amber-300 -mt-1 font-mono">
								{p.mult}x
							</span>
						</div>
					{/each}
				</div>
			</div>

			<!-- Precision Directional Steering Strip -->
			<div class="w-full mt-3 grid grid-cols-3 gap-2">
				<button
					onclick={() => moveClaw(-8)}
					disabled={phase !== 'aiming'}
					class="py-3 rounded-2xl bg-slate-900 border-2 border-slate-700 hover:border-amber-400 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
				>
					<ArrowLeft class="w-4 h-4 text-amber-400" />
					<span>GESER KIRI</span>
				</button>

				<button
					onclick={dropClaw}
					disabled={phase !== 'aiming'}
					class="py-3 rounded-2xl bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(244,63,94,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
				>
					<ArrowDownToLine class="w-4 h-4" />
					<span>CAPIT!</span>
				</button>

				<button
					onclick={() => moveClaw(8)}
					disabled={phase !== 'aiming'}
					class="py-3 rounded-2xl bg-slate-900 border-2 border-slate-700 hover:border-amber-400 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
				>
					<span>GESER KANAN</span>
					<ArrowRight class="w-4 h-4 text-amber-400" />
				</button>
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-500 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-110 mb-3">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-300 to-rose-400 animate-pulse">
						🎁 BERHASIL DICAPIT! 🎁
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-amber-300 font-bold">
						{wonPrizeName} • Pengali {wonMultiplier}x
					</p>

					<div class="mt-4 px-8 py-4 bg-amber-950/90 border-2 border-amber-400 rounded-3xl shadow-[0_0_35px_rgba(245,158,11,0.8)]">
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

	<!-- Bottom Bet Footer -->
	<footer class="relative z-20 bg-slate-950/95 border-t border-rose-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={phase !== 'aiming'}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 disabled:opacity-30 cursor-pointer hover:scale-105 active:scale-95 transition-all"
				>
					<Minus class="w-4 h-4" />
				</button>

				<div class="flex flex-col items-center px-4 py-1.5 bg-slate-900/90 border border-amber-500/30 rounded-xl min-w-[120px]">
					<span class="text-[9px] uppercase font-bold text-slate-400">Koin / Capit</span>
					<span class="text-xs sm:text-sm font-black text-yellow-300 font-mono">
						{formatIDR(slot.currentBet)}
					</span>
				</div>

				<button
					onclick={handleNextBet}
					disabled={phase !== 'aiming'}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 disabled:opacity-30 cursor-pointer hover:scale-105 active:scale-95 transition-all"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<button
				onclick={dropClaw}
				disabled={phase !== 'aiming'}
				class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(244,63,94,0.55)] flex items-center justify-center gap-2 hover:scale-103 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
			>
				<Grab class="w-5 h-5" />
				<span>{phase === 'aiming' ? 'TURUNKAN CAPIT' : 'CAPIT BERGERAK...'}</span>
			</button>
		</div>
	</footer>
</div>
