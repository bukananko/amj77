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
		Skull,
		Shield
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	const FLOOR_MULTIPLIERS = [1.45, 2.15, 3.2, 4.8, 7.2, 10.8, 16.2, 25.0];
	const TOTAL_FLOORS = 8;

	interface FloorState {
		floorIndex: number;
		trapIndex: number; // 0, 1, or 2
		chosenIndex: number | null;
		revealed: boolean;
	}

	let floors = $state<FloorState[]>([]);
	let currentFloor = $state(0);
	let isPlaying = $state(false);
	let isGameOver = $state(false);
	let currentMultiplier = $state(1.0);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let floatingBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);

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

	function initTower() {
		const newFloors: FloorState[] = [];
		for (let i = 0; i < TOTAL_FLOORS; i++) {
			newFloors.push({
				floorIndex: i,
				trapIndex: Math.floor(Math.random() * 3),
				chosenIndex: null,
				revealed: false
			});
		}
		floors = newFloors;
		currentFloor = 0;
		currentMultiplier = 1.0;
		isGameOver = false;
	}

	initTower();

	function startClimb() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();

		initTower();
		isPlaying = true;
		showWinModal = false;
		floatingBadge = '🧗 PILIH BATU AMAN DI LANTAI 1!';
		setTimeout(() => {
			if (floatingBadge?.startsWith('🧗 PILIH')) floatingBadge = null;
		}, 1500);
	}

	function pickStone(floorIdx: number, stoneIdx: number) {
		if (!isPlaying || isGameOver || floorIdx !== currentFloor) return;

		const floor = floors[floorIdx];
		floor.chosenIndex = stoneIdx;
		floor.revealed = true;

		if (stoneIdx === floor.trapIndex) {
			// Hit Trap!
			isGameOver = true;
			isPlaying = false;
			isScreenShaking = true;
			sound.playExplosion();
			setTimeout(() => {
				isScreenShaking = false;
			}, 400);

			floatingBadge = '💥 JEBAKAN RUNTUH! COBA LAGI!';
			setTimeout(() => {
				floatingBadge = null;
			}, 1800);
		} else {
			// Safe Step!
			currentMultiplier = FLOOR_MULTIPLIERS[floorIdx];
			sound.playClimbStep(floorIdx);

			floatingBadge = `✨ LANTAI ${floorIdx + 1} TEMBUS! (${currentMultiplier.toFixed(2)}x)`;
			setTimeout(() => {
				floatingBadge = null;
			}, 900);

			if (floorIdx === TOTAL_FLOORS - 1) {
				// Reached Peak! Auto Win 25x
				setTimeout(() => {
					cashOut();
				}, 450);
			} else {
				currentFloor++;
			}
		}
	}

	function cashOut() {
		if (!isPlaying || currentFloor === 0) return;
		isPlaying = false;
		wonAmount = Math.floor(slot.currentBet * currentMultiplier);
		slot.balance += wonAmount;

		sound.playCashOut();
		if (currentFloor >= 5) {
			sound.playSensational();
		}
		showWinModal = true;
	}

	function dismissWinModal() {
		showWinModal = false;
		initTower();
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#110904] text-slate-100 select-none overflow-y-auto">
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
				<Flame class="w-4 h-4 text-amber-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-200 to-yellow-300">
					BADAK SAFARI TOWER
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • TOWER STEP CLIMB</span>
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
		<!-- Left: Badak Mascot & Tower Level Multiplier Ladder -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : isGameOver ? 'snort' : isPlaying && currentFloor > 0 ? 'strike' : isPlaying ? 'spin' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<!-- Multiplier Ladder -->
			<div class="flex flex-col gap-1 p-3 bg-slate-900/90 border border-amber-500/40 rounded-2xl w-full">
				<div class="flex items-center justify-between text-[10px] uppercase font-bold text-slate-400 px-1 mb-1">
					<span>Lantai Menara</span>
					<span>Pengali</span>
				</div>
				<div class="flex flex-col-reverse gap-1">
					{#each FLOOR_MULTIPLIERS as mult, idx}
						<div class="flex items-center justify-between px-2.5 py-1 rounded-lg text-xs font-mono font-black transition-all {
							currentFloor === idx && isPlaying
								? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-black shadow-md scale-105 animate-pulse'
								: currentFloor > idx
									? 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-300'
									: 'bg-slate-800 text-slate-400'
						}">
							<span class="text-[10px] font-sans">
								{#if idx === 7}
									👑 PUNCAK
								{:else}
									Lt. {idx + 1}
								{/if}
							</span>
							<span>{mult.toFixed(2)}x</span>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- Center: Tower Structure (8 Floors x 3 Stones) -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-md {isScreenShaking ? 'animate-screen-rumble' : ''}">
			<!-- Floating Badge Overlay -->
			{#if floatingBadge}
				<div class="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
					<div class="animate-float-up px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-[0_0_25px_rgba(245,158,11,1)] border-2 border-white flex items-center gap-1.5">
						<Sparkles class="w-4 h-4 text-black animate-spin" />
						<span>{floatingBadge}</span>
					</div>
				</div>
			{/if}

			<div class="p-3 sm:p-4 rounded-3xl bg-gradient-to-b from-amber-950/80 via-[#221005] to-amber-950/80 border-2 border-amber-500/50 shadow-[0_0_35px_rgba(245,158,11,0.3)] w-full">
				<!-- Status Bar -->
				<div class="flex items-center justify-between px-3 py-2 mb-3 bg-slate-950/90 rounded-xl border border-amber-500/30">
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Posisi:</span>
						<span class="font-black text-amber-400 font-mono">
							{#if !isPlaying}
								Lobi Menara
							{:else}
								Lantai {currentFloor + 1} / 8
							{/if}
						</span>
					</div>
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Nilai Tarik:</span>
						<span class="font-black text-yellow-300 font-mono text-sm">
							{formatIDR(slot.currentBet * currentMultiplier)}
						</span>
					</div>
				</div>

				<!-- 8 Floors Stack (Rendered from top floor 7 down to 0) -->
				<div class="flex flex-col-reverse gap-2 bg-slate-950/90 p-2 sm:p-3 rounded-2xl border border-amber-500/20">
					{#each floors as floor, fIdx}
						<div class="flex items-center gap-2 p-1 rounded-xl transition-all {
							currentFloor === fIdx && isPlaying
								? 'bg-amber-500/15 border border-amber-400/50 shadow-[0_0_15px_rgba(245,158,11,0.3)] scale-[1.02]'
								: 'bg-slate-900/40 border border-transparent'
						}">
							<!-- Floor Badge -->
							<span class="w-7 text-[10px] font-black font-mono text-center {
								currentFloor === fIdx && isPlaying ? 'text-yellow-300' : 'text-slate-500'
							}">
								L{fIdx + 1}
							</span>

							<!-- 3 Stone Blocks -->
							<div class="grid grid-cols-3 gap-2 flex-1">
								{#each [0, 1, 2] as stoneIdx}
									{@const isChosen = floor.chosenIndex === stoneIdx}
									{@const isTrap = floor.trapIndex === stoneIdx}
									{@const isInteractive = isPlaying && !isGameOver && currentFloor === fIdx}

									<button
										onclick={() => pickStone(fIdx, stoneIdx)}
										disabled={!isInteractive}
										class="py-2.5 rounded-xl font-black text-xs transition-all duration-200 flex items-center justify-center relative overflow-hidden select-none {
											isInteractive
												? 'bg-gradient-to-b from-amber-700 via-amber-800 to-amber-950 border-2 border-amber-400 hover:border-yellow-200 hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(245,158,11,0.4)] cursor-pointer'
												: floor.revealed
													? isTrap
														? 'bg-red-950 border-2 border-red-500/80 text-red-300 shadow-[0_0_15px_#ef4444] animate-screen-rumble'
														: isChosen
															? 'bg-gradient-to-r from-emerald-600 to-green-500 border-2 border-emerald-300 text-black shadow-[0_0_20px_#10b981] animate-win-pop'
															: 'bg-slate-900/60 border border-slate-800 opacity-30'
													: 'bg-slate-900/80 border border-slate-800/80 text-slate-600 opacity-60 cursor-not-allowed'
										}"
									>
										{#if floor.revealed}
											{#if isTrap}
												<div class="flex items-center gap-1 animate-bounce">
													<Skull class="w-4 h-4 text-red-400" />
													<span class="text-[9px]">TRAP!</span>
												</div>
											{:else if isChosen}
												<div class="flex items-center gap-1">
													<span class="text-base">🦏</span>
													<span class="text-[9px] font-black">LOLOS</span>
												</div>
											{:else}
												<span class="text-xs opacity-40">🪨</span>
											{/if}
										{:else if isInteractive}
											<div class="flex items-center gap-1">
												<span class="text-xs">🗿</span>
												<span class="text-[10px] text-amber-200">PILIH</span>
											</div>
										{:else}
											<span class="text-xs text-slate-600">🪨</span>
										{/if}
									</button>
								{/each}
							</div>
						</div>
					{/each}
				</div>

				<div class="mt-2.5 text-center text-[10px] text-amber-300 font-bold">
					💡 Pilih 1 dari 3 batu per lantai. 2 Batu Selamat (🦏) & 1 Batu Jebakan (💀)! Cashout kapan pun!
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-4">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-300 to-orange-400 animate-pulse">
						🧗 TOWER VICTORY! 🧗
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-amber-300 font-bold">
						Berhasil Lolos Lantai {currentFloor} • Pengali {currentMultiplier.toFixed(2)}x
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
					disabled={isPlaying}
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
					disabled={isPlaying}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 disabled:opacity-30 cursor-pointer"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<!-- Main Action Button: Start or Cash Out -->
			{#if isPlaying && currentFloor > 0}
				<button
					onclick={cashOut}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-emerald-500 via-green-400 to-emerald-500 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.8)] animate-pulse transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2"
				>
					<Zap class="w-5 h-5 fill-black" />
					<span>AMBIL ({formatIDR(slot.currentBet * currentMultiplier)})</span>
				</button>
			{:else}
				<button
					onclick={startClimb}
					disabled={isPlaying}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-amber-600 via-orange-500 to-amber-600 hover:from-amber-500 hover:to-orange-400 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.6)] transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-40"
				>
					<Sparkles class="w-5 h-5" />
					<span>MULAI DAKI MENARA</span>
				</button>
			{/if}
		</div>
	</footer>
</div>
