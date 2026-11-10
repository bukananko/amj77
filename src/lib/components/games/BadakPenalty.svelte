<script lang="ts">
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
		Target,
		Shield
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	type GoalZone = 'TL' | 'TR' | 'BL' | 'BR' | 'C';

	interface ZoneConfig {
		id: GoalZone;
		label: string;
		x: number; // percentage
		y: number; // percentage
	}

	const ZONES: ZoneConfig[] = [
		{ id: 'TL', label: '↖️ Kiri Atas', x: 22, y: 25 },
		{ id: 'TR', label: '↗️ Kanan Atas', x: 78, y: 25 },
		{ id: 'C', label: '🎯 Tengah', x: 50, y: 48 },
		{ id: 'BL', label: '↙️ Kiri Bawah', x: 22, y: 75 },
		{ id: 'BR', label: '↘️ Kanan Bawah', x: 78, y: 75 }
	];

	const KICK_MULTIPLIERS = [1.92, 3.84, 7.68, 15.36, 30.72];
	const MAX_KICKS = 5;

	let isPlaying = $state(false);
	let goalsScored = $state(0);
	let currentMultiplier = $state(1.0);
	let isKicking = $state(false);
	let goalieDiveZone = $state<GoalZone | null>(null);
	let ballTargetZone = $state<GoalZone | null>(null);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let floatingBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);
	let netBulge = $state(false);
	let lastSaved = $state(false);

	function formatIDR(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}

	function handlePrevBet() {
		if (isPlaying) return;
		if (slot.betIndex > 0) slot.setBetIndex(slot.betIndex - 1);
	}

	function handleNextBet() {
		if (isPlaying) return;
		if (slot.betIndex < BET_AMOUNTS.length - 1) slot.setBetIndex(slot.betIndex + 1);
	}

	function startMatch() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();
		sound.playWhistle();

		isPlaying = true;
		goalsScored = 0;
		currentMultiplier = 1.0;
		goalieDiveZone = null;
		ballTargetZone = null;
		lastSaved = false;
		showWinModal = false;

		floatingBadge = '⚽ PILIH SUDUT GAWANG UNTUK MENENDANG!';
		setTimeout(() => {
			if (floatingBadge?.startsWith('⚽ PILIH')) floatingBadge = null;
		}, 1500);
	}

	function shootBall(targetZone: GoalZone) {
		if (!isPlaying || isKicking) return;

		isKicking = true;
		ballTargetZone = targetZone;
		sound.playKick();

		// Goalie picks a random dive zone
		const randomDive = ZONES[Math.floor(Math.random() * ZONES.length)].id;
		goalieDiveZone = randomDive;

		const isSaved = randomDive === targetZone;
		lastSaved = isSaved;

		setTimeout(() => {
			if (!isSaved) {
				// GOAL!
				netBulge = true;
				sound.playGoal();
				goalsScored++;
				currentMultiplier = KICK_MULTIPLIERS[goalsScored - 1];

				floatingBadge = `⚽ GOOOL! PENALTI ${goalsScored} MASUK (${currentMultiplier}x)!`;

				setTimeout(() => {
					netBulge = false;
				}, 500);

				if (goalsScored >= MAX_KICKS) {
					// 5 Goals Streak Champion!
					setTimeout(() => {
						cashOut();
					}, 500);
				}
			} else {
				// SAVED by Goalkeeper Badak!
				isScreenShaking = true;
				sound.playWhistle();
				sound.playExplosion();

				setTimeout(() => {
					isScreenShaking = false;
				}, 400);

				floatingBadge = '🧤 DITEPIK KIPER BADAK! Ronde Berakhir.';
				isPlaying = false;
			}

			isKicking = false;
		}, 550);
	}

	function cashOut() {
		if (!isPlaying || goalsScored === 0) return;
		isPlaying = false;
		wonAmount = Math.floor(slot.currentBet * currentMultiplier);
		slot.balance += wonAmount;

		sound.playCashOut();
		if (goalsScored >= 3) {
			sound.playSensational();
		}
		showWinModal = true;
	}

	function dismissWinModal() {
		showWinModal = false;
		goalieDiveZone = null;
		ballTargetZone = null;
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#051409] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-emerald-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg transition-all cursor-pointer"
		>
			<ArrowLeft class="w-4 h-4" />
			<span>Lobby AMJ77</span>
		</button>

		<div class="flex flex-col items-center">
			<div class="flex items-center gap-1.5">
				<Trophy class="w-4 h-4 text-emerald-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-lime-200 to-amber-300">
					BADAK PENALTY SHOOTOUT
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ SPORTS • GOALKEEPER DUEL</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-emerald-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-emerald-950/40 border border-emerald-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-emerald-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left: Badak Mascot & Goal Multiplier Ladder -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : isPlaying && goalsScored > 0 ? 'strike' : lastSaved ? 'snort' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<!-- Goal Multiplier Ladder -->
			<div class="flex flex-col gap-1.5 p-3 bg-slate-900/90 border border-emerald-500/40 rounded-2xl w-full">
				<div class="flex items-center justify-between text-[10px] uppercase font-bold text-slate-400 px-1">
					<span>Gol Penalti</span>
					<span>Pengali</span>
				</div>
				<div class="grid grid-cols-5 gap-1 text-center font-mono text-[11px] font-black">
					{#each KICK_MULTIPLIERS as mult, idx}
						<div class="py-1 rounded-lg transition-all {
							goalsScored === idx + 1 && isPlaying
								? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-black shadow-md scale-105 animate-pulse'
								: goalsScored > idx + 1
									? 'bg-emerald-950 border border-emerald-500/40 text-emerald-400'
									: 'bg-slate-800 text-slate-400'
						}">
							{mult.toFixed(1)}x
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- Center: Soccer Pitch & Goal Post Stage -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-lg {isScreenShaking ? 'animate-screen-rumble' : ''}">
			<!-- Floating Badge Overlay -->
			{#if floatingBadge}
				<div class="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
					<div class="animate-float-up px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 via-lime-400 to-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-[0_0_25px_rgba(16,185,129,1)] border-2 border-white flex items-center gap-1.5">
						<Sparkles class="w-4 h-4 text-black animate-spin" />
						<span>{floatingBadge}</span>
					</div>
				</div>
			{/if}

			<div class="p-3 sm:p-4 rounded-3xl bg-gradient-to-b from-emerald-950/80 via-[#0a2213] to-emerald-950/80 border-2 border-emerald-500/50 shadow-[0_0_35px_rgba(16,185,129,0.3)] w-full flex flex-col items-center">
				<!-- Status Bar -->
				<div class="flex items-center justify-between px-3 py-2 mb-3 bg-slate-950/90 rounded-xl border border-emerald-500/30 w-full">
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Skor Gol:</span>
						<span class="font-black text-emerald-400 font-mono text-sm">{goalsScored} / 5 Gol</span>
					</div>
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Nilai Menang:</span>
						<span class="font-black text-yellow-300 font-mono text-sm">
							{formatIDR(slot.currentBet * currentMultiplier)}
						</span>
					</div>
				</div>

				<!-- Goal Post Frame Arena -->
				<div class="relative w-full aspect-[4/3] rounded-2xl bg-gradient-to-b from-sky-950/40 via-emerald-950/80 to-emerald-900 border-4 border-slate-200 overflow-hidden shadow-inner flex items-center justify-center">
					<!-- Soccer Goal Net Grid Lines -->
					<div class="absolute inset-x-6 inset-t-4 bottom-0 border-x-4 border-t-4 border-white/90 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-40 {netBulge ? 'scale-105 duration-150' : 'transition-transform'}"></div>

					<!-- Goalkeeper Badak in Goal Post -->
					<div
						class="absolute z-20 transition-all duration-300 filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)] {
							!goalieDiveZone
								? 'bottom-8 left-1/2 -translate-x-1/2 scale-100'
								: goalieDiveZone === 'TL'
									? 'top-8 left-12 -rotate-25 scale-110'
									: goalieDiveZone === 'TR'
										? 'top-8 right-12 rotate-25 scale-110'
										: goalieDiveZone === 'BL'
											? 'bottom-6 left-12 -rotate-15 scale-105'
											: goalieDiveZone === 'BR'
												? 'bottom-6 right-12 rotate-15 scale-105'
												: 'bottom-12 left-1/2 -translate-x-1/2 scale-110'
						}"
					>
						<div class="flex flex-col items-center">
							<span class="text-4xl sm:text-5xl">🦏</span>
							<div class="px-2 py-0.5 rounded-full bg-yellow-400 text-black font-black text-[9px] -mt-2">
								🧤 KIPER
							</div>
						</div>
					</div>

					<!-- Soccer Ball Indicator -->
					<div
						class="absolute z-30 transition-all duration-300 {
							!isKicking && !ballTargetZone
								? 'bottom-3 left-1/2 -translate-x-1/2 scale-100'
								: ballTargetZone === 'TL'
									? 'top-10 left-16 scale-75'
									: ballTargetZone === 'TR'
										? 'top-10 right-16 scale-75'
										: ballTargetZone === 'BL'
											? 'bottom-10 left-16 scale-75'
											: ballTargetZone === 'BR'
												? 'bottom-10 right-16 scale-75'
												: 'bottom-20 left-1/2 -translate-x-1/2 scale-75'
						}"
					>
						<span class="text-3xl {isKicking ? 'animate-spin' : ''}">⚽</span>
					</div>

					<!-- 5 Target Buttons Overlay -->
					{#each ZONES as zone}
						<button
							onclick={() => shootBall(zone.id)}
							disabled={!isPlaying || isKicking}
							style="left: {zone.x}%; top: {zone.y}%;"
							class="absolute -translate-x-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full border-2 border-dashed border-yellow-300 bg-yellow-400/20 hover:bg-yellow-400/50 hover:scale-125 active:scale-95 transition-all cursor-pointer flex items-center justify-center disabled:opacity-0 disabled:pointer-events-none group"
							title={zone.label}
						>
							<Target class="w-6 h-6 text-yellow-300 group-hover:text-white animate-pulse" />
						</button>
					{/each}
				</div>

				<div class="mt-3 text-center text-[10px] text-emerald-300 font-bold">
					💡 Pilih salah satu target sasaran di dalam gawang untuk menendang bola melewati Kiper Badak!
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-emerald-500 via-lime-400 to-yellow-400 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-4">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-lime-300 to-emerald-400 animate-pulse">
						⚽ PENALTY CHAMPION! ⚽
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-emerald-300 font-bold">
						{goalsScored} Gol Beruntun • Pengali {currentMultiplier.toFixed(2)}x
					</p>

					<div class="mt-4 px-8 py-4 bg-emerald-950/90 border-2 border-emerald-400 rounded-3xl shadow-[0_0_35px_rgba(16,185,129,0.8)]">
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
	<footer class="relative z-20 bg-slate-950/95 border-t border-emerald-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={isPlaying}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-500 flex items-center justify-center text-emerald-400 disabled:opacity-30 cursor-pointer"
				>
					<Minus class="w-4 h-4" />
				</button>

				<div class="flex flex-col items-center px-4 py-1.5 bg-slate-900/90 border border-emerald-500/30 rounded-xl min-w-[120px]">
					<span class="text-[9px] uppercase font-bold text-slate-400">Taruhan</span>
					<span class="text-xs sm:text-sm font-black text-yellow-300 font-mono">
						{formatIDR(slot.currentBet)}
					</span>
				</div>

				<button
					onclick={handleNextBet}
					disabled={isPlaying}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-500 flex items-center justify-center text-emerald-400 disabled:opacity-30 cursor-pointer"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<!-- Main Action Button: Start or Cash Out -->
			{#if isPlaying && goalsScored > 0}
				<button
					onclick={cashOut}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-emerald-500 via-green-400 to-emerald-500 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.8)] animate-pulse transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2"
				>
					<Zap class="w-5 h-5 fill-black" />
					<span>AMBIL ({formatIDR(slot.currentBet * currentMultiplier)})</span>
				</button>
			{:else}
				<button
					onclick={startMatch}
					disabled={isPlaying}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-emerald-600 via-lime-500 to-emerald-600 hover:from-emerald-500 hover:to-lime-400 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.6)] transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-40"
				>
					<Sparkles class="w-5 h-5" />
					<span>MULAI ADU PENALTI</span>
				</button>
			{/if}
		</div>
	</footer>
</div>
