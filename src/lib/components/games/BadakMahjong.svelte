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
		Flame
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	interface MahjongTile {
		id: number;
		symbolId: string;
		label: string;
		chinese: string;
		isSpecial?: boolean;
		matched: boolean;
		recentlyMatched?: boolean;
	}

	const TILE_TYPES = [
		{ id: 'FACAI', label: 'Fa Cai', chinese: '發', color: 'text-emerald-700' },
		{ id: 'ZHONG', label: 'Zhong', chinese: '中', color: 'text-red-600' },
		{ id: 'BAIBAN', label: 'Bai Ban', chinese: '白', color: 'text-blue-600' },
		{ id: 'EIGHT_WAN', label: '8 Wan', chinese: '八萬', color: 'text-slate-800' },
		{ id: 'BARREL', label: 'Barrel', chinese: '筒', color: 'text-indigo-600' },
		{ id: 'BAMBOO', label: 'Bamboo', chinese: '索', color: 'text-teal-600' },
		{ id: 'DOTS', label: 'Dots', chinese: '餅', color: 'text-amber-700' },
		{ id: 'BADAK_INGOT', label: 'Badak Emas', chinese: '🦏', color: 'text-amber-500', isSpecial: true }
	];

	const MULTIPLIERS = [1.0, 1.5, 3.0, 6.0, 12.0, 20.0, 35.0, 50.0];

	let tiles = $state<MahjongTile[]>([]);
	let selectedTile = $state<MahjongTile | null>(null);
	let isPlaying = $state(false);
	let pairsMatched = $state(0);
	let currentMultiplier = $state(1.0);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let comboText = $state('');
	let floatingCombo = $state<string | null>(null);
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

	function startRound() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();

		// Create 8 pairs = 16 tiles
		const deck: MahjongTile[] = [];
		let uid = 0;
		for (const type of TILE_TYPES) {
			deck.push({
				id: uid++,
				symbolId: type.id,
				label: type.label,
				chinese: type.chinese,
				isSpecial: type.isSpecial,
				matched: false,
				recentlyMatched: false
			});
			deck.push({
				id: uid++,
				symbolId: type.id,
				label: type.label,
				chinese: type.chinese,
				isSpecial: type.isSpecial,
				matched: false,
				recentlyMatched: false
			});
		}

		// Shuffle deck
		for (let i = deck.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[deck[i], deck[j]] = [deck[j], deck[i]];
		}

		tiles = deck;
		selectedTile = null;
		pairsMatched = 0;
		currentMultiplier = 1.0;
		comboText = '';
		isPlaying = true;
		showWinModal = false;
	}

	function clickTile(tile: MahjongTile) {
		if (!isPlaying || tile.matched) return;

		sound.playClick();

		if (!selectedTile) {
			// First tile selected
			selectedTile = tile;
		} else if (selectedTile.id === tile.id) {
			// Deselect
			selectedTile = null;
		} else {
			// Second tile selected -> Check for match!
			if (selectedTile.symbolId === tile.symbolId) {
				// MATCH!
				const first = selectedTile;
				const second = tile;
				first.recentlyMatched = true;
				second.recentlyMatched = true;
				first.matched = true;
				second.matched = true;
				pairsMatched++;

				let multBonus = 0;
				if (tile.isSpecial) {
					multBonus = 10;
					comboText = '🔥 BONUS BADAK EMAS +10x!';
					floatingCombo = '⚡ BADAK EMAS +10x! ⚡';
					isScreenShaking = true;
					sound.playHornStrike();
					setTimeout(() => { isScreenShaking = false; }, 400);
				} else {
					comboText = `✨ KOMBO ${pairsMatched}x COCOK!`;
					floatingCombo = `✨ KOMBO ${pairsMatched}x COCOK!`;
					sound.playGem(pairsMatched);
				}

				setTimeout(() => {
					first.recentlyMatched = false;
					second.recentlyMatched = false;
				}, 350);

				setTimeout(() => {
					floatingCombo = null;
				}, 800);

				currentMultiplier = MULTIPLIERS[Math.min(pairsMatched, MULTIPLIERS.length - 1)] + multBonus;
				selectedTile = null;

				// Check if all pairs matched
				if (pairsMatched === 8) {
					setTimeout(() => {
						cashOut();
					}, 400);
				}
			} else {
				// Mismatch
				comboText = '❌ Ubin tidak cocok!';
				selectedTile = null;
			}
		}
	}

	function cashOut() {
		if (!isPlaying || pairsMatched === 0) return;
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

<div class="fixed inset-0 z-50 flex flex-col bg-[#05140d] text-slate-100 select-none overflow-y-auto">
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
				<Sparkles class="w-4 h-4 text-emerald-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300">
					MAHJONG BADAK CONNECT
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">PG BADAK • TILE PAIR RUSH</span>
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
		<!-- Left: Badak Mascot & Multiplier Tiers -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-3">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : isPlaying && pairsMatched > 0 ? 'strike' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<!-- Multiplier Combo Ladder -->
			<div class="flex flex-col gap-1 p-3 bg-slate-900/90 border border-emerald-500/40 rounded-2xl w-full">
				<span class="text-[10px] uppercase font-bold text-slate-400 text-center">Tangga Pengali Pasangan</span>
				<div class="grid grid-cols-4 gap-1 text-center font-mono text-[11px] font-black">
					{#each MULTIPLIERS as mult, idx}
						<div class="py-1 rounded-lg transition-all {
							pairsMatched >= idx && isPlaying
								? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-black shadow-md scale-105 animate-pulse'
								: 'bg-slate-800 text-slate-400'
						}">
							{mult}x
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- Center: Mahjong Green Felt Table -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-md {isScreenShaking ? 'animate-screen-rumble' : ''}">
			<!-- Floating Combo Badge Overlay -->
			{#if floatingCombo}
				<div class="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
					<div class="animate-float-up px-4 py-2 rounded-2xl bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 text-slate-950 font-black text-xs sm:text-sm shadow-[0_0_25px_rgba(245,158,11,1)] border-2 border-white flex items-center gap-1.5">
						<Sparkles class="w-4 h-4 text-black animate-spin" />
						<span>{floatingCombo}</span>
					</div>
				</div>
			{/if}

			<div class="p-3 sm:p-4 rounded-3xl bg-gradient-to-b from-emerald-950 via-[#072418] to-emerald-950 border-2 border-emerald-500/50 shadow-[0_0_35px_rgba(16,185,129,0.3)] w-full">
				<!-- Status Bar -->
				<div class="flex items-center justify-between px-3 py-2 mb-3 bg-slate-950/90 rounded-xl border border-emerald-500/30">
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Cocok:</span>
						<span class="font-black text-emerald-400 font-mono">{pairsMatched} / 8 Pasang</span>
					</div>
					{#if comboText}
						<span class="text-[11px] font-black text-yellow-300 animate-pulse">{comboText}</span>
					{/if}
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Pengali:</span>
						<span class="font-black text-yellow-300 font-mono text-sm">{currentMultiplier.toFixed(1)}x</span>
					</div>
				</div>

				<!-- 4x4 Mahjong Tiles Grid -->
				<div class="grid grid-cols-4 gap-2 sm:gap-2.5 bg-slate-950/90 p-2 sm:p-3 rounded-2xl border border-emerald-500/20">
					{#if !isPlaying && tiles.length === 0}
						<div class="col-span-4 h-64 flex flex-col items-center justify-center text-center p-4">
							<span class="text-4xl mb-2">🀄</span>
							<p class="text-xs text-slate-300 font-bold mb-1">Cocokkan 8 Pasang Ubin Mahjong!</p>
							<p class="text-[10px] text-slate-500 max-w-xs">
								Pasangkan ubin yang sama untuk meningkatkan multiplier kemenangan. Pasangan Badak Emas memberikan bonus instan 10x!
							</p>
						</div>
					{:else}
						{#each tiles as tile (tile.id)}
							<button
								onclick={() => clickTile(tile)}
								disabled={!isPlaying || (tile.matched && !tile.recentlyMatched)}
								class="aspect-[4/5] rounded-xl sm:rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center justify-center relative select-none {
									tile.recentlyMatched
										? 'bg-gradient-to-b from-yellow-300 via-amber-400 to-yellow-500 border-2 border-white shadow-[0_0_25px_#fde047] z-30 animate-win-pop'
										: tile.matched
											? 'opacity-0 scale-75 pointer-events-none'
											: selectedTile?.id === tile.id
												? 'bg-gradient-to-b from-yellow-200 to-amber-300 border-2 border-yellow-100 shadow-[0_0_15px_#fde047] scale-105'
												: tile.isSpecial
													? 'bg-stone-100 border-2 border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
													: 'bg-stone-100 hover:bg-stone-50 border-2 border-stone-400 shadow-md'
								}"
							>
								{#if !tile.matched || tile.recentlyMatched}
									{#if tile.isSpecial}
										<span class="text-2xl sm:text-3xl {tile.recentlyMatched ? 'animate-bounce' : ''}">🦏</span>
										<span class="text-[9px] font-black text-amber-700 leading-none mt-0.5">EMAS</span>
									{:else}
										<span class="text-2xl sm:text-3xl font-black {TILE_TYPES.find(t => t.id === tile.symbolId)?.color}">
											{tile.chinese}
										</span>
										<span class="text-[8px] font-bold text-stone-600 leading-none mt-0.5">
											{tile.label}
										</span>
									{/if}
								{/if}
							</button>
						{/each}
					{/if}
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-amber-500 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-4">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-emerald-400 animate-pulse">
						🀄 MAHJONG VICTORY! 🀄
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-emerald-300 font-bold">
						{pairsMatched} Pasang Ubin Cocok • Pengali {currentMultiplier.toFixed(1)}x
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
			{#if isPlaying && pairsMatched > 0}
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
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-600 hover:from-emerald-500 hover:to-teal-400 text-white shadow-[0_0_25px_rgba(16,185,129,0.6)] transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2"
				>
					<Sparkles class="w-5 h-5" />
					<span>MULAI COCOK UBIN</span>
				</button>
			{/if}
		</div>
	</footer>
</div>
