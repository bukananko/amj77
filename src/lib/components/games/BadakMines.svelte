<script lang="ts">
	import { slot, BET_AMOUNTS } from '#lib/slot/slotEngine.svelte.js';
	import { sound } from '#lib/audio/soundEngine.js';
	import BadakMascot from '#lib/components/mascot/BadakMascot.svelte';
	import {
		ArrowLeft,
		Volume2,
		VolumeX,
		Bomb,
		Gem,
		Plus,
		Minus,
		Zap,
		RefreshCw
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	type TileContent = 'hidden' | 'gem' | 'mine';
	interface Tile {
		id: number;
		isMine: boolean;
		revealed: boolean;
		flipped: boolean;
	}

	let tiles = $state<Tile[]>([]);
	let mineCount = $state(3);
	let isPlaying = $state(false);
	let isGameOver = $state(false);
	let gemsFound = $state(0);
	let currentMultiplier = $state(1.0);
	let wonAmount = $state(0);
	let showWinModal = $state(false);

	const mineOptions = [1, 3, 5, 10];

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

	function initBoard() {
		tiles = Array.from({ length: 25 }, (_, i) => ({
			id: i,
			isMine: false,
			revealed: false,
			flipped: false
		}));
		gemsFound = 0;
		currentMultiplier = 1.0;
		isGameOver = false;
	}

	initBoard();

	function calculateMultiplier(gems: number, mines: number): number {
		if (gems === 0) return 1.0;
		// Standard Mines payout probability formula
		let mult = 0.98;
		for (let i = 0; i < gems; i++) {
			mult *= (25 - i) / (25 - mines - i);
		}
		return +mult.toFixed(2);
	}

	function startGame() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();

		initBoard();

		// Randomly place mines
		const mineIndices = new Set<number>();
		while (mineIndices.size < mineCount) {
			mineIndices.add(Math.floor(Math.random() * 25));
		}

		tiles = tiles.map((t) => ({
			...t,
			isMine: mineIndices.has(t.id),
			revealed: false,
			flipped: false
		}));

		isPlaying = true;
		showWinModal = false;
	}

	function clickTile(tile: Tile) {
		if (!isPlaying || tile.revealed || isGameOver) return;

		tile.revealed = true;
		tile.flipped = true;

		if (tile.isMine) {
			// Hit Mine! Explosion
			isGameOver = true;
			isPlaying = false;
			sound.playExplosion();

			// Reveal all other tiles
			tiles.forEach((t) => {
				t.revealed = true;
			});
		} else {
			// Found Gem!
			gemsFound++;
			currentMultiplier = calculateMultiplier(gemsFound, mineCount);
			sound.playGem(gemsFound);

			// Check if all gems found
			if (gemsFound === 25 - mineCount) {
				cashOut();
			}
		}
	}

	function cashOut() {
		if (!isPlaying || gemsFound === 0) return;
		isPlaying = false;
		wonAmount = Math.floor(slot.currentBet * currentMultiplier);
		slot.balance += wonAmount;

		sound.playCashOut();
		showWinModal = true;

		// Reveal remaining tiles peacefully
		tiles.forEach((t) => {
			t.revealed = true;
		});
	}

	function dismissWinModal() {
		showWinModal = false;
		initBoard();
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#07130b] text-slate-100 select-none overflow-y-auto">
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
				<Gem class="w-4 h-4 text-emerald-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-yellow-300">
					BADAK MINES 5X5
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • RTP 98.5%</span>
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
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-6 max-w-5xl mx-auto w-full gap-6">
		<!-- Left: Badak Mascot & Mines Config -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : isGameOver ? 'snort' : isPlaying && gemsFound > 0 ? 'strike' : isPlaying ? 'spin' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<!-- Mines Count Selector -->
			<div class="flex flex-col gap-1.5 p-3 bg-slate-900/90 border border-emerald-500/40 rounded-2xl w-full">
				<span class="text-[10px] uppercase font-bold text-slate-400 text-center">Jumlah Ranjau Dinamit</span>
				<div class="grid grid-cols-4 gap-1">
					{#each mineOptions as count}
						<button
							onclick={() => {
								if (!isPlaying) mineCount = count;
							}}
							disabled={isPlaying}
							class="py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer {
								mineCount === count
									? 'bg-emerald-500 text-black shadow-md scale-105'
									: 'bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40'
							}"
						>
							{count} 💣
						</button>
					{/each}
				</div>
			</div>
		</div>

		<!-- Center: 5x5 Mine Grid with 3D Flip Card Animation -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-md {isGameOver ? 'animate-screen-rumble' : ''}">
			<div class="p-3 sm:p-4 rounded-3xl bg-gradient-to-b from-emerald-950/80 via-slate-950 to-emerald-950/80 border-2 border-emerald-500/50 shadow-[0_0_35px_rgba(16,185,129,0.3)] w-full">
				<!-- Current Profit Bar -->
				<div class="flex items-center justify-between px-3 py-2 mb-3 bg-slate-950/90 rounded-xl border border-emerald-500/30">
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Permata:</span>
						<span class="font-black text-emerald-400 font-mono">{gemsFound} / {25 - mineCount}</span>
					</div>
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Pengali:</span>
						<span class="font-black text-yellow-300 font-mono text-sm">{currentMultiplier.toFixed(2)}x</span>
					</div>
				</div>

				<!-- 5x5 Grid -->
				<div class="grid grid-cols-5 gap-2 sm:gap-2.5 bg-slate-950/90 p-2 sm:p-3 rounded-2xl border border-slate-800">
					{#each tiles as tile (tile.id)}
						<button
							onclick={() => clickTile(tile)}
							disabled={!isPlaying || tile.revealed}
							class="aspect-square rounded-xl sm:rounded-2xl transition-all duration-300 cursor-pointer flex items-center justify-center relative overflow-hidden select-none {
								!tile.revealed
									? 'bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-slate-700 hover:border-emerald-400/80 hover:scale-105 active:scale-95 shadow-md'
									: tile.isMine
										? 'bg-red-950 border-2 border-red-500/80 shadow-[0_0_20px_#ef4444] animate-flip-in'
										: 'bg-emerald-950 border-2 border-emerald-400/80 shadow-[0_0_20px_#10b981] animate-flip-in'
							}"
						>
							{#if !tile.revealed}
								<div class="w-3 h-3 rounded-full bg-slate-600/60 shadow-inner"></div>
							{:else if tile.isMine}
								<div class="flex flex-col items-center animate-bounce">
									<Bomb class="w-6 h-6 sm:w-7 sm:h-7 text-red-400 fill-red-400 animate-pulse" />
								</div>
							{:else}
								<div class="flex flex-col items-center relative">
									<div class="absolute -inset-1.5 bg-emerald-400/25 blur-xs rounded-full animate-ping"></div>
									<Gem class="w-6 h-6 sm:w-7 sm:h-7 text-emerald-300 fill-emerald-400 drop-shadow-[0_0_12px_#34d399] relative z-10 animate-bounce" />
								</div>
							{/if}
						</button>
					{/each}
				</div>

				{#if isGameOver}
					<div class="mt-3 text-center text-xs font-black text-red-400 animate-bounce">
						💥 BOOM! ANDA MENGENAI RANJAU DINAMIT!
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
						💎 CASHOUT TAMBANG! 💎
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-emerald-300 font-bold">
						{gemsFound} Permata Cula Ditemukan ({currentMultiplier.toFixed(2)}x)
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
			{#if isPlaying && gemsFound > 0}
				<button
					onclick={cashOut}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-emerald-500 via-green-400 to-emerald-500 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.8)] animate-pulse transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2"
				>
					<Zap class="w-5 h-5 fill-black" />
					<span>AMBIL (Rp {Math.floor(slot.currentBet * currentMultiplier).toLocaleString('id-ID')})</span>
				</button>
			{:else}
				<button
					onclick={startGame}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-600 hover:from-emerald-500 hover:to-teal-400 text-white shadow-[0_0_25px_rgba(16,185,129,0.6)] transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2"
				>
					<Gem class="w-5 h-5" />
					<span>MULAI TAMBANG</span>
				</button>
			{/if}
		</div>
	</footer>
</div>
