<script lang="ts">
	import { slot, BET_AMOUNTS } from '#lib/slot/slotEngine.svelte.js';
	import { sound } from '#lib/audio/soundEngine.js';
	import BadakMascot from '#lib/components/mascot/BadakMascot.svelte';
	import { motion } from '@humanspeak/svelte-motion';
	import {
		ArrowLeft,
		Volume2,
		VolumeX,
		Plus,
		Minus,
		Zap,
		Sparkles,
		Flame,
		Bomb
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	type CandyType =
		| 'HEART'
		| 'PURPLE'
		| 'GREEN'
		| 'BLUE'
		| 'WATERMELON'
		| 'GRAPE'
		| 'BANANA'
		| 'BOMB';

	interface CandyCell {
		id: string;
		type: CandyType;
		bombMult?: number;
		popping?: boolean;
	}

	const CANDY_TYPES: CandyType[] = [
		'HEART',
		'PURPLE',
		'GREEN',
		'BLUE',
		'WATERMELON',
		'GRAPE',
		'BANANA'
	];

	const BOMB_MULTIPLIERS = [2, 5, 10, 15, 25, 50, 100];

	let grid = $state<CandyCell[][]>([]); // 6 columns x 6 rows
	let isPlaying = $state(false);
	let movesRemaining = $state(5);
	let candiesPopped = $state(0);
	let bombMultipliers = $state<number[]>([]);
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

	function randomCandy(): CandyCell {
		const isBomb = Math.random() < 0.06;
		if (isBomb) {
			const bVal = BOMB_MULTIPLIERS[Math.floor(Math.random() * BOMB_MULTIPLIERS.length)];
			return {
				id: Math.random().toString(36).substring(2, 8),
				type: 'BOMB',
				bombMult: bVal
			};
		}

		const type = CANDY_TYPES[Math.floor(Math.random() * CANDY_TYPES.length)];
		return {
			id: Math.random().toString(36).substring(2, 8),
			type
		};
	}

	function initGrid(): CandyCell[][] {
		const cols: CandyCell[][] = [];
		for (let c = 0; c < 6; c++) {
			const col: CandyCell[] = [];
			for (let r = 0; r < 6; r++) {
				col.push(randomCandy());
			}
			cols.push(col);
		}
		return cols;
	}

	grid = initGrid();

	function startRound() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();

		grid = initGrid();
		isPlaying = true;
		movesRemaining = 5;
		candiesPopped = 0;
		bombMultipliers = [];
		currentMultiplier = 1.0;
		showWinModal = false;
	}

	function getConnectedCluster(startCol: number, startRow: number): { col: number; row: number }[] {
		const targetType = grid[startCol][startRow].type;
		if (targetType === 'BOMB') return [{ col: startCol, row: startRow }];

		const visited = new Set<string>();
		const cluster: { col: number; row: number }[] = [];
		const queue = [{ c: startCol, r: startRow }];

		while (queue.length > 0) {
			const curr = queue.pop()!;
			const key = `${curr.c},${curr.r}`;
			if (visited.has(key)) continue;
			visited.add(key);

			if (
				curr.c >= 0 &&
				curr.c < 6 &&
				curr.r >= 0 &&
				curr.r < 6 &&
				grid[curr.c][curr.r].type === targetType
			) {
				cluster.push({ col: curr.c, row: curr.r });

				// 4 directional neighbors
				queue.push({ c: curr.c + 1, r: curr.r });
				queue.push({ c: curr.c - 1, r: curr.r });
				queue.push({ c: curr.c, r: curr.r + 1 });
				queue.push({ c: curr.c, r: curr.r - 1 });
			}
		}

		return cluster;
	}

	async function tapCandy(colIdx: number, rowIdx: number) {
		if (!isPlaying || movesRemaining <= 0) return;

		const target = grid[colIdx][rowIdx];

		if (target.type === 'BOMB') {
			// Detonate 3x3 surrounding
			movesRemaining--;
			const bVal = target.bombMult ?? 5;
			bombMultipliers = [...bombMultipliers, bVal];
			sound.playHornStrike();
			sound.playExplosion();

			floatingBadge = `💣 BOM BADAK +${bVal}x!`;
			isScreenShaking = true;
			setTimeout(() => { isScreenShaking = false; }, 400);
			setTimeout(() => { floatingBadge = null; }, 900);

			// Mark 3x3 for pop
			const toPop: { col: number; row: number }[] = [];
			for (let dc = -1; dc <= 1; dc++) {
				for (let dr = -1; dr <= 1; dr++) {
					const c = colIdx + dc;
					const r = rowIdx + dr;
					if (c >= 0 && c < 6 && r >= 0 && r < 6) {
						toPop.push({ col: c, row: r });
					}
				}
			}

			await executePop(toPop);
			return;
		}

		// Regular candy cluster
		const cluster = getConnectedCluster(colIdx, rowIdx);
		if (cluster.length < 2) {
			sound.playClick();
			return; // Needs at least 2 connected
		}

		movesRemaining--;
		candiesPopped += cluster.length;
		sound.playWin(Math.min(cluster.length, 3));

		floatingBadge = `🍬 +${cluster.length} PERMEN PECAH!`;
		setTimeout(() => { floatingBadge = null; }, 800);

		await executePop(cluster);
	}

	async function executePop(cluster: { col: number; row: number }[]) {
		// Mark items popping for animation
		for (const p of cluster) {
			if (grid[p.col] && grid[p.col][p.row]) {
				grid[p.col][p.row].popping = true;
			}
		}

		// Short wait for pop burst animation
		await new Promise((resolve) => setTimeout(resolve, 220));

		const clusterSet = new Set(cluster.map((p) => `${p.col},${p.row}`));

		// Rebuild columns with surviving candies and drop new ones
		for (let c = 0; c < 6; c++) {
			const surviving = grid[c].filter((_, r) => !clusterSet.has(`${c},${r}`));
			const needed = 6 - surviving.length;
			const newCandies: CandyCell[] = [];
			for (let i = 0; i < needed; i++) {
				newCandies.push(randomCandy());
			}
			grid[c] = [...newCandies, ...surviving];
		}

		// Calculate updated multiplier
		let baseMult = 1.0;
		if (candiesPopped >= 40) baseMult = 30.0;
		else if (candiesPopped >= 25) baseMult = 15.0;
		else if (candiesPopped >= 15) baseMult = 6.0;
		else if (candiesPopped >= 8) baseMult = 3.0;
		else if (candiesPopped >= 3) baseMult = 1.5;

		const bombTotal = bombMultipliers.reduce((a, b) => a + b, 0);
		currentMultiplier = +(baseMult + bombTotal).toFixed(1);

		// If moves ran out, auto cashout
		if (movesRemaining <= 0) {
			setTimeout(() => {
				cashOut();
			}, 400);
		}
	}

	function cashOut() {
		if (!isPlaying) return;
		isPlaying = false;
		wonAmount = Math.floor(slot.currentBet * currentMultiplier);
		slot.balance += wonAmount;

		sound.playCashOut();
		showWinModal = true;
	}

	function dismissWinModal() {
		showWinModal = false;
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#140612] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-pink-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-pink-300 bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30 rounded-lg transition-all cursor-pointer"
		>
			<ArrowLeft class="w-4 h-4" />
			<span>Lobby AMJ77</span>
		</button>

		<div class="flex flex-col items-center">
			<div class="flex items-center gap-1.5">
				<Sparkles class="w-4 h-4 text-pink-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-rose-200 to-amber-300">
					BADAK BONANZA CANDY POP
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">PRAGMATIC AMJ • CLUSTER TAP BURST</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-pink-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-pink-950/40 border border-pink-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-pink-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left: Badak Mascot & Sugar Meter -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : isPlaying && bombMultipliers.length > 0 ? 'strike' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<!-- Sugar Rush Multiplier Display -->
			<div class="flex flex-col items-center p-3 bg-slate-900/90 border border-pink-500/40 rounded-2xl w-full">
				<span class="text-[10px] uppercase font-bold text-slate-400">Total Pengali Manis</span>
				<span class="text-2xl font-black text-pink-300 font-mono">{currentMultiplier.toFixed(1)}x</span>
				<div class="text-[10px] text-amber-300 font-bold mt-1">
					{candiesPopped} Permen Meledak
				</div>
			</div>
		</div>

		<!-- Center: 6x6 Candy Grid -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-md {isScreenShaking ? 'animate-screen-rumble' : ''}">
			<!-- Floating Sugar Badge Overlay -->
			{#if floatingBadge}
				<div class="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
					<div class="animate-float-up px-4 py-2 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-400 to-yellow-400 text-white font-black text-xs sm:text-sm shadow-[0_0_25px_rgba(244,63,94,1)] border-2 border-white flex items-center gap-1.5">
						<Sparkles class="w-4 h-4 text-yellow-200 animate-spin" />
						<span>{floatingBadge}</span>
					</div>
				</div>
			{/if}

			<div class="p-3 sm:p-4 rounded-3xl bg-gradient-to-b from-pink-950/80 via-[#1f091c] to-pink-950/80 border-2 border-pink-500/50 shadow-[0_0_35px_rgba(244,63,94,0.3)] w-full">
				<!-- Status Bar -->
				<div class="flex items-center justify-between px-3 py-2 mb-3 bg-slate-950/90 rounded-xl border border-pink-500/30">
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Sisa Langkah:</span>
						<span class="font-black text-pink-400 font-mono text-sm">{movesRemaining}x</span>
					</div>
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Nilai Menang:</span>
						<span class="font-black text-yellow-300 font-mono text-sm">
							{formatIDR(slot.currentBet * currentMultiplier)}
						</span>
					</div>
				</div>

				<!-- 6x6 Grid -->
				<div class="grid grid-cols-6 gap-1.5 sm:gap-2 bg-slate-950/90 p-2 sm:p-3 rounded-2xl border border-pink-500/20">
					{#each grid as col, colIdx}
						<div class="flex flex-col gap-1.5 sm:gap-2">
							{#each col as cell, rowIdx (cell.id)}
								<button
									onclick={() => tapCandy(colIdx, rowIdx)}
									disabled={!isPlaying || movesRemaining <= 0 || cell.popping}
									class="aspect-square rounded-xl sm:rounded-2xl transition-all hover:scale-105 active:scale-90 cursor-pointer flex items-center justify-center relative select-none {
										cell.popping
											? 'bg-rose-500/90 border-2 border-yellow-300 shadow-[0_0_25px_#f43f5e] z-30 animate-win-pop'
											: cell.type === 'BOMB'
												? 'bg-gradient-to-tr from-pink-600 to-rose-400 border-2 border-yellow-200 shadow-[0_0_12px_#f43f5e] animate-pulse'
												: 'bg-slate-900/90 hover:bg-pink-950/50 border border-slate-800 hover:border-pink-400/80 animate-tumble-drop'
									}"
								>
									{#if cell.type === 'BOMB'}
										<div class="flex flex-col items-center">
											<span class="text-xl sm:text-2xl">💣</span>
											<span class="text-[8px] font-black text-yellow-200 -mt-1 leading-none">{cell.bombMult}x</span>
										</div>
									{:else if cell.type === 'HEART'}
										<span class="text-2xl sm:text-3xl">💖</span>
									{:else if cell.type === 'PURPLE'}
										<span class="text-2xl sm:text-3xl">🍬</span>
									{:else if cell.type === 'GREEN'}
										<span class="text-2xl sm:text-3xl">🍏</span>
									{:else if cell.type === 'BLUE'}
										<span class="text-2xl sm:text-3xl">🔷</span>
									{:else if cell.type === 'WATERMELON'}
										<span class="text-2xl sm:text-3xl">🍉</span>
									{:else if cell.type === 'GRAPE'}
										<span class="text-2xl sm:text-3xl">🍇</span>
									{:else if cell.type === 'BANANA'}
										<span class="text-2xl sm:text-3xl">🍌</span>
									{/if}
								</button>
							{/each}
						</div>
					{/each}
				</div>

				<div class="mt-2.5 text-center text-[10px] text-pink-300 font-bold">
					💡 Tap kelompok 2+ permen yang sama untuk meledakkannya atau tap Bom untuk ledakan 3x3!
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-pink-500 via-rose-400 to-yellow-400 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-4">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-rose-300 to-yellow-300 animate-pulse">
						🍬 SUGAR BONANZA WIN! 🍬
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-pink-300 font-bold">
						{candiesPopped} Permen Meledak • Pengali {currentMultiplier.toFixed(1)}x
					</p>

					<div class="mt-4 px-8 py-4 bg-pink-950/90 border-2 border-pink-400 rounded-3xl shadow-[0_0_35px_rgba(244,63,94,0.8)]">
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
	<footer class="relative z-20 bg-slate-950/95 border-t border-pink-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={isPlaying}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-pink-500 flex items-center justify-center text-pink-400 disabled:opacity-30 cursor-pointer"
				>
					<Minus class="w-4 h-4" />
				</button>

				<div class="flex flex-col items-center px-4 py-1.5 bg-slate-900/90 border border-pink-500/30 rounded-xl min-w-[120px]">
					<span class="text-[9px] uppercase font-bold text-slate-400">Taruhan</span>
					<span class="text-xs sm:text-sm font-black text-yellow-300 font-mono">
						{formatIDR(slot.currentBet)}
					</span>
				</div>

				<button
					onclick={handleNextBet}
					disabled={isPlaying}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-pink-500 flex items-center justify-center text-pink-400 disabled:opacity-30 cursor-pointer"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<!-- Main Action Button: Start or Cash Out -->
			{#if isPlaying && (candiesPopped > 0 || bombMultipliers.length > 0)}
				<button
					onclick={cashOut}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-emerald-500 via-green-400 to-emerald-500 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.8)] animate-pulse transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2"
				>
					<Zap class="w-5 h-5 fill-black" />
					<span>AMBIL ({formatIDR(slot.currentBet * currentMultiplier)})</span>
				</button>
			{:else}
				<button
					onclick={startRound}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-pink-600 via-rose-500 to-pink-600 hover:from-pink-500 hover:to-rose-400 text-white shadow-[0_0_25px_rgba(244,63,94,0.6)] transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2"
				>
					<Sparkles class="w-5 h-5" />
					<span>MULAI BONANZA POP</span>
				</button>
			{/if}
		</div>
	</footer>
</div>
