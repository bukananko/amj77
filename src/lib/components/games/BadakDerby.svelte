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
		Flag
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	interface Racer {
		id: number;
		name: string;
		badge: string;
		color: string;
		borderColor: string;
		textColor: string;
		odds: number;
		pos: number; // 0 to 100
		speed: number;
	}

	const INITIAL_RACERS: Racer[] = [
		{ id: 1, name: 'Badak Petir', badge: '⚡', color: 'from-red-600 to-rose-500', borderColor: 'border-red-400', textColor: 'text-red-300', odds: 2.2, pos: 0, speed: 0 },
		{ id: 2, name: 'Badak Sultan', badge: '👑', color: 'from-amber-500 to-yellow-400', borderColor: 'border-yellow-300', textColor: 'text-yellow-300', odds: 3.5, pos: 0, speed: 0 },
		{ id: 3, name: 'Badak Zamrud', badge: '🌿', color: 'from-emerald-600 to-teal-500', borderColor: 'border-emerald-400', textColor: 'text-emerald-300', odds: 5.0, pos: 0, speed: 0 },
		{ id: 4, name: 'Badak Cyber', badge: '🤖', color: 'from-cyan-600 to-blue-500', borderColor: 'border-cyan-400', textColor: 'text-cyan-300', odds: 8.5, pos: 0, speed: 0 }
	];

	let racers = $state<Racer[]>(JSON.parse(JSON.stringify(INITIAL_RACERS)));
	let selectedRacerId = $state<number>(1);
	let isRacing = $state(false);
	let raceWinner = $state<Racer | null>(null);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let floatingBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);
	let animId: number | null = null;
	let gallopInterval: number | null = null;

	function formatIDR(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}

	function handlePrevBet() {
		if (isRacing) return;
		if (slot.betIndex > 0) slot.setBetIndex(slot.betIndex - 1);
	}

	function handleNextBet() {
		if (isRacing) return;
		if (slot.betIndex < BET_AMOUNTS.length - 1) slot.setBetIndex(slot.betIndex + 1);
	}

	onDestroy(() => {
		if (animId) cancelAnimationFrame(animId);
		if (gallopInterval) clearInterval(gallopInterval);
	});

	function startRace() {
		if (isRacing) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();
		sound.playWhistle();

		// Reset positions
		racers = racers.map((r) => ({
			...r,
			pos: 0,
			speed: 0.15 + Math.random() * 0.1
		}));

		isRacing = true;
		raceWinner = null;
		showWinModal = false;
		floatingBadge = '🏁 BALAPAN DIMULAI! AYO LARII!';

		// Gallop sound loop
		gallopInterval = window.setInterval(() => {
			if (isRacing) {
				sound.playGallop();
			}
		}, 140);

		function loop() {
			// Advance runners
			racers = racers.map((r) => {
				// Random stamina acceleration bursts
				const surge = Math.random() < 0.08 ? Math.random() * 0.35 + 0.1 : 0;
				const currentSpeed = Math.max(0.2, r.speed + (Math.random() - 0.48) * 0.08 + surge);
				const nextPos = r.pos + currentSpeed;

				return {
					...r,
					speed: Math.min(currentSpeed, 0.9),
					pos: Math.min(nextPos, 100)
				};
			});

			const finishedRunner = racers.find((r) => r.pos >= 100);

			if (finishedRunner) {
				// Race finished!
				isRacing = false;
				raceWinner = finishedRunner;
				if (gallopInterval) clearInterval(gallopInterval);

				const picked = racers.find((r) => r.id === selectedRacerId);
				const hasWon = finishedRunner.id === selectedRacerId;

				if (hasWon) {
					// Player Won!
					wonAmount = Math.floor(slot.currentBet * (picked?.odds ?? 1));
					slot.balance += wonAmount;
					sound.playGoal();
					sound.playWin((picked?.odds ?? 1) >= 5 ? 3 : 2);
					floatingBadge = `🏆 ${finishedRunner.name} JUARA 1! (${picked?.odds ?? 1}x)`;

					setTimeout(() => {
						showWinModal = true;
					}, 500);
				} else {
					// Player Lost
					sound.playDrop();
					isScreenShaking = true;
					setTimeout(() => {
						isScreenShaking = false;
					}, 350);
					floatingBadge = `🏁 ${finishedRunner.name} Menang! Runner Anda Kalah.`;
				}
			} else {
				animId = requestAnimationFrame(loop);
			}
		}

		animId = requestAnimationFrame(loop);
	}

	function dismissWinModal() {
		showWinModal = false;
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#140b03] text-slate-100 select-none overflow-y-auto">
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
				<Flag class="w-4 h-4 text-amber-400 animate-bounce" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-orange-400">
					BADAK SAFARI DERBY
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • SAFARI RUNNER DERBY</span>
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
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left: Badak Mascot & Bet Selection List -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-72 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : isRacing ? 'spin' : 'idle'}
					multiplier={raceWinner?.id === selectedRacerId ? Math.floor(raceWinner.odds) : 0}
				/>
			</div>

			<!-- Runner Selection Cards -->
			<div class="flex flex-col gap-1.5 p-2.5 bg-slate-900/90 border border-amber-500/40 rounded-2xl w-full">
				<span class="text-[10px] uppercase font-bold text-slate-400 text-center">Pilih Jagoan Badak Anda</span>
				<div class="grid grid-cols-2 gap-1.5">
					{#each racers as racer}
						<button
							onclick={() => {
								if (!isRacing) {
									selectedRacerId = racer.id;
									sound.playClick();
								}
							}}
							disabled={isRacing}
							class="p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between {
								selectedRacerId === racer.id
									? 'bg-gradient-to-r ' + racer.color + ' text-slate-950 border-white shadow-[0_0_15px_rgba(255,255,255,0.4)] scale-103 font-black'
									: 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-slate-500'
							}"
						>
							<div class="flex items-center justify-between text-xs">
								<span>{racer.badge} {racer.name}</span>
								{#if selectedRacerId === racer.id}
									<span class="text-[9px] bg-black/40 text-yellow-300 px-1 rounded">PILIHAN</span>
								{/if}
							</div>
							<div class="mt-1 text-sm font-mono font-black {selectedRacerId === racer.id ? 'text-black' : racer.textColor}">
								{racer.odds.toFixed(2)}x
							</div>
						</button>
					{/each}
				</div>
			</div>
		</div>

		<!-- Center: Safari Race Track Stage -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-2xl {isScreenShaking ? 'animate-screen-rumble' : ''}">
			<!-- Floating Badge Overlay -->
			{#if floatingBadge}
				<div class="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
					<div class="animate-float-up px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-[0_0_25px_rgba(245,158,11,1)] border-2 border-white flex items-center gap-1.5">
						<Sparkles class="w-4 h-4 text-black animate-spin" />
						<span>{floatingBadge}</span>
					</div>
				</div>
			{/if}

			<div class="p-3 sm:p-4 rounded-3xl bg-gradient-to-b from-amber-950/80 via-[#261507] to-amber-950/80 border-2 border-amber-500/50 shadow-[0_0_35px_rgba(245,158,11,0.3)] w-full flex flex-col items-center">
				<!-- Status Bar -->
				<div class="flex items-center justify-between px-3 py-2 mb-3 bg-slate-950/90 rounded-xl border border-amber-500/30 w-full">
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Jagoan Anda:</span>
						<span class="font-black text-amber-300 font-mono">
							{racers.find((r) => r.id === selectedRacerId)?.name} ({racers.find((r) => r.id === selectedRacerId)?.odds.toFixed(2)}x)
						</span>
					</div>
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Potensi Menang:</span>
						<span class="font-black text-yellow-300 font-mono text-sm">
							{formatIDR(slot.currentBet * (racers.find((r) => r.id === selectedRacerId)?.odds ?? 1))}
						</span>
					</div>
				</div>

				<!-- Track Arena (4 Lanes) -->
				<div class="relative w-full rounded-2xl bg-[#170e06] border-2 border-amber-600/40 p-2 sm:p-3 overflow-hidden shadow-inner flex flex-col gap-2">
					<!-- Finish Line Checker Pattern at 92% -->
					<div class="absolute right-7 top-0 bottom-0 w-4 bg-[repeating-linear-gradient(45deg,#fff,#fff_4px,#000_4px,#000_8px)] opacity-60 z-10 border-x border-amber-400"></div>

					<!-- 4 Runner Lanes -->
					{#each racers as racer, idx}
						<div class="relative h-14 sm:h-16 rounded-xl bg-slate-950/80 border border-amber-950/60 flex items-center px-2 overflow-hidden {
							selectedRacerId === racer.id ? 'ring-2 ring-yellow-400/60' : ''
						}">
							<!-- Lane Number -->
							<span class="absolute left-2 text-[10px] font-mono font-black text-slate-600 z-0">
								LANE {idx + 1}
							</span>

							<!-- Dust trail behind runner -->
							{#if isRacing && racer.pos > 3}
								<div
									style="left: calc({racer.pos * 0.82}% - 15px);"
									class="absolute z-10 flex gap-1 pointer-events-none"
								>
									<span class="w-2 h-2 rounded-full bg-amber-600/40 blur-xs animate-ping"></span>
									<span class="w-3 h-3 rounded-full bg-yellow-600/30 blur-xs animate-pulse"></span>
								</div>
							{/if}

							<!-- Moving Badak Runner -->
							<div
								style="left: calc({racer.pos * 0.82}%);"
								class="absolute z-20 flex items-center gap-1.5 transition-[left] duration-75 select-none"
							>
								<div class="relative flex items-center justify-center p-1 rounded-xl bg-gradient-to-r {racer.color} shadow-lg {
									isRacing ? 'animate-bounce' : ''
								}">
									<span class="text-2xl sm:text-3xl">🦏</span>
									<span class="absolute -top-1 -right-1 text-xs">{racer.badge}</span>
								</div>

								<div class="flex flex-col text-[10px] leading-tight font-black font-mono">
									<span class="{racer.textColor}">{racer.name}</span>
									<span class="text-[8px] text-slate-400">{Math.floor(racer.pos)}m</span>
								</div>
							</div>
						</div>
					{/each}
				</div>

				<div class="mt-3 text-center text-[10px] text-amber-300 font-bold">
					💡 Pilih jagoan Badak Anda, tekan Mulai Balapan, dan raih kemenangan saat pelari Anda mencapai garis finish pertama!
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
			onkeydown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') dismissWinModal();
			}}
			class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md cursor-pointer animate-in fade-in select-none"
		>
			<div class="relative flex flex-col items-center text-center p-6 max-w-md mx-auto w-full">
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-4">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-300 to-orange-400 animate-pulse">
						🏁 DERBY CHAMPION! 🏁
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-amber-300 font-bold">
						{raceWinner?.name} Juara 1 • Pengali {raceWinner?.odds.toFixed(2)}x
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

	<!-- Bottom Control Bar -->
	<footer class="relative z-20 bg-slate-950/95 border-t border-amber-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={isRacing}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 disabled:opacity-30 cursor-pointer"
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
					disabled={isRacing}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 disabled:opacity-30 cursor-pointer"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<!-- Main Action Button -->
			<button
				onclick={startRace}
				disabled={isRacing}
				class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 hover:from-amber-500 hover:to-yellow-400 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.6)] transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-40"
			>
				<Sparkles class="w-5 h-5 text-black" />
				<span>{isRacing ? 'BALAPAN SEDANG BERLANGSUNG...' : 'MULAI BALAPAN SEKARANG'}</span>
			</button>
		</div>
	</footer>
</div>
