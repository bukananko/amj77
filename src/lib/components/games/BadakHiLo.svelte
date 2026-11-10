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
		ArrowUp,
		ArrowDown,
		Equal,
		Trophy
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	type Suit = 'spades' | 'hearts' | 'clubs' | 'diamonds';
	interface PlayingCard {
		rank: number; // 1 (A) to 13 (K)
		rankLabel: string;
		suit: Suit;
		suitSymbol: string;
		isRed: boolean;
	}

	const SUITS: { suit: Suit; symbol: string; isRed: boolean }[] = [
		{ suit: 'spades', symbol: '♠', isRed: false },
		{ suit: 'hearts', symbol: '♥', isRed: true },
		{ suit: 'clubs', symbol: '♣', isRed: false },
		{ suit: 'diamonds', symbol: '♦', isRed: true }
	];

	const RANK_LABELS: Record<number, string> = {
		1: 'A',
		2: '2',
		3: '3',
		4: '4',
		5: '5',
		6: '6',
		7: '7',
		8: '8',
		9: '9',
		10: '10',
		11: 'J',
		12: 'Q',
		13: 'K'
	};

	const STREAK_MULTIPLIERS = [1.0, 1.45, 2.2, 3.4, 5.2, 8.2, 13.5, 22.0, 35.0, 50.0];

	let currentCard = $state<PlayingCard>(generateRandomCard());
	let previousCard = $state<PlayingCard | null>(null);
	let isPlaying = $state(false);
	let streak = $state(0);
	let currentMultiplier = $state(1.0);
	let cardHistory = $state<PlayingCard[]>([]);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let floatingBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);
	let cardFlipping = $state(false);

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

	function generateRandomCard(): PlayingCard {
		const rank = Math.floor(Math.random() * 13) + 1;
		const s = SUITS[Math.floor(Math.random() * SUITS.length)];
		return {
			rank,
			rankLabel: RANK_LABELS[rank],
			suit: s.suit,
			suitSymbol: s.symbol,
			isRed: s.isRed
		};
	}

	function startRound() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();
		sound.playCardFlip();

		currentCard = generateRandomCard();
		previousCard = null;
		streak = 0;
		currentMultiplier = 1.0;
		cardHistory = [currentCard];
		isPlaying = true;
		showWinModal = false;
		floatingBadge = '🃏 TEBAK LEBIH TINGGI (HI) ATAU RENDAH (LO)!';
		setTimeout(() => {
			if (floatingBadge?.startsWith('🃏 TEBAK')) floatingBadge = null;
		}, 1500);
	}

	function guess(type: 'HI' | 'LO' | 'SAME') {
		if (!isPlaying || cardFlipping) return;

		cardFlipping = true;
		sound.playCardFlip();

		const next = generateRandomCard();
		const old = currentCard;

		let won = false;
		let multBonus = 0;

		if (type === 'HI') {
			won = next.rank > old.rank;
		} else if (type === 'LO') {
			won = next.rank < old.rank;
		} else if (type === 'SAME') {
			won = next.rank === old.rank;
			if (won) multBonus = 8.0; // Huge bonus for guessing exact tie!
		}

		previousCard = old;
		currentCard = next;
		cardHistory = [next, ...cardHistory.slice(0, 5)];

		setTimeout(() => {
			cardFlipping = false;

			if (won) {
				streak++;
				sound.playGem(streak);

				const baseMult = STREAK_MULTIPLIERS[Math.min(streak, STREAK_MULTIPLIERS.length - 1)];
				currentMultiplier = +(baseMult + multBonus).toFixed(2);

				floatingBadge = `✨ BENAR! STREAK ${streak}x (${currentMultiplier}x)`;
				setTimeout(() => {
					floatingBadge = null;
				}, 1000);

				if (streak >= 9) {
					// Max streak achieved!
					cashOut();
				}
			} else {
				// Lost guess
				isScreenShaking = true;
				sound.playExplosion();
				setTimeout(() => {
					isScreenShaking = false;
				}, 400);

				floatingBadge = '❌ SALAH TEBAK! Putaran Berakhir.';
				isPlaying = false;
				setTimeout(() => {
					floatingBadge = null;
				}, 1800);
			}
		}, 260);
	}

	function cashOut() {
		if (!isPlaying || streak === 0) return;
		isPlaying = false;
		wonAmount = Math.floor(slot.currentBet * currentMultiplier);
		slot.balance += wonAmount;

		sound.playCashOut();
		if (streak >= 5) {
			sound.playSensational();
		}
		showWinModal = true;
	}

	function dismissWinModal() {
		showWinModal = false;
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#061217] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-cyan-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg transition-all cursor-pointer"
		>
			<ArrowLeft class="w-4 h-4" />
			<span>Lobby AMJ77</span>
		</button>

		<div class="flex flex-col items-center">
			<div class="flex items-center gap-1.5">
				<Sparkles class="w-4 h-4 text-cyan-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-teal-200 to-amber-300">
					BADAK HI-LO CARD DUEL
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • CARD STREAK PREDICTION</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-cyan-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-cyan-950/40 border border-cyan-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-cyan-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left: Badak Mascot & Streak Ladder -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : isPlaying && streak > 0 ? 'strike' : isPlaying ? 'spin' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<!-- Streak Multiplier Meter -->
			<div class="flex flex-col gap-1.5 p-3 bg-slate-900/90 border border-cyan-500/40 rounded-2xl w-full">
				<div class="flex items-center justify-between text-[10px] uppercase font-bold text-slate-400 px-1">
					<span>Rentetan Streak</span>
					<span>Pengali</span>
				</div>
				<div class="grid grid-cols-5 gap-1 text-center font-mono text-[11px] font-black">
					{#each STREAK_MULTIPLIERS.slice(1) as mult, idx}
						<div class="py-1 rounded-lg transition-all {
							streak === idx + 1 && isPlaying
								? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-black shadow-md scale-105 animate-pulse'
								: streak > idx + 1
									? 'bg-emerald-950 border border-emerald-500/40 text-emerald-400'
									: 'bg-slate-800 text-slate-400'
						}">
							{mult.toFixed(1)}x
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- Center: Card Table & Betting Stage -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-md {isScreenShaking ? 'animate-screen-rumble' : ''}">
			<!-- Floating Badge Overlay -->
			{#if floatingBadge}
				<div class="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
					<div class="animate-float-up px-4 py-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-[0_0_25px_rgba(6,182,212,1)] border-2 border-white flex items-center gap-1.5">
						<Sparkles class="w-4 h-4 text-black animate-spin" />
						<span>{floatingBadge}</span>
					</div>
				</div>
			{/if}

			<div class="p-4 sm:p-5 rounded-3xl bg-gradient-to-b from-cyan-950/80 via-[#0a232c] to-cyan-950/80 border-2 border-cyan-500/50 shadow-[0_0_35px_rgba(6,182,212,0.3)] w-full flex flex-col items-center">
				<!-- Status Bar -->
				<div class="flex items-center justify-between px-3 py-2 mb-4 bg-slate-950/90 rounded-xl border border-cyan-500/30 w-full">
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Streak:</span>
						<span class="font-black text-cyan-400 font-mono text-sm">{streak} Beruntun</span>
					</div>
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Nilai Menang:</span>
						<span class="font-black text-yellow-300 font-mono text-sm">
							{formatIDR(slot.currentBet * currentMultiplier)}
						</span>
					</div>
				</div>

				<!-- Big Central Playing Card -->
				<div class="relative w-44 h-64 sm:w-48 sm:h-72 my-2 flex items-center justify-center">
					<div
						class="w-full h-full rounded-2xl bg-white shadow-[0_10px_35px_rgba(0,0,0,0.6)] border-4 border-slate-200 flex flex-col justify-between p-3 relative select-none {cardFlipping ? 'animate-flip-in' : ''}"
					>
						<!-- Top Left Corner -->
						<div class="flex flex-col items-center leading-none {currentCard.isRed ? 'text-red-600' : 'text-slate-950'}">
							<span class="text-xl sm:text-2xl font-black font-serif">{currentCard.rankLabel}</span>
							<span class="text-base sm:text-lg">{currentCard.suitSymbol}</span>
						</div>

						<!-- Center Giant Emblem -->
						<div class="flex flex-col items-center justify-center my-auto {currentCard.isRed ? 'text-red-600' : 'text-slate-950'}">
							<span class="text-5xl sm:text-6xl">{currentCard.suitSymbol}</span>
							<span class="text-xs font-black uppercase text-slate-500 mt-1">BADAK AMJ DECK</span>
						</div>

						<!-- Bottom Right Corner (Inverted) -->
						<div class="flex flex-col items-center leading-none rotate-180 {currentCard.isRed ? 'text-red-600' : 'text-slate-950'}">
							<span class="text-xl sm:text-2xl font-black font-serif">{currentCard.rankLabel}</span>
							<span class="text-base sm:text-lg">{currentCard.suitSymbol}</span>
						</div>
					</div>
				</div>

				<!-- Guess Action Buttons (HI, SAME, LO) -->
				<div class="grid grid-cols-3 gap-2 sm:gap-3 w-full mt-4">
					<button
						onclick={() => guess('HI')}
						disabled={!isPlaying || cardFlipping}
						class="py-3 px-2 rounded-xl font-black text-xs sm:text-sm bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-40 flex flex-col items-center justify-center gap-1"
					>
						<ArrowUp class="w-5 h-5" />
						<span>LEBIH TINGGI</span>
					</button>

					<button
						onclick={() => guess('SAME')}
						disabled={!isPlaying || cardFlipping}
						class="py-3 px-2 rounded-xl font-black text-xs sm:text-sm bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 hover:from-amber-500 hover:to-yellow-400 text-slate-950 shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-40 flex flex-col items-center justify-center gap-1"
					>
						<Equal class="w-5 h-5 text-black" />
						<span>KEMBAR (12x)</span>
					</button>

					<button
						onclick={() => guess('LO')}
						disabled={!isPlaying || cardFlipping}
						class="py-3 px-2 rounded-xl font-black text-xs sm:text-sm bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-40 flex flex-col items-center justify-center gap-1"
					>
						<ArrowDown class="w-5 h-5" />
						<span>LEBIH RENDAH</span>
					</button>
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-400 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-4">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-teal-300 to-yellow-300 animate-pulse">
						🃏 HI-LO STREAK WIN! 🃏
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-cyan-300 font-bold">
						{streak} Tebakan Benar Beruntun • Pengali {currentMultiplier.toFixed(2)}x
					</p>

					<div class="mt-4 px-8 py-4 bg-cyan-950/90 border-2 border-cyan-400 rounded-3xl shadow-[0_0_35px_rgba(6,182,212,0.8)]">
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
	<footer class="relative z-20 bg-slate-950/95 border-t border-cyan-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={isPlaying}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500 flex items-center justify-center text-cyan-400 disabled:opacity-30 cursor-pointer"
				>
					<Minus class="w-4 h-4" />
				</button>

				<div class="flex flex-col items-center px-4 py-1.5 bg-slate-900/90 border border-cyan-500/30 rounded-xl min-w-[120px]">
					<span class="text-[9px] uppercase font-bold text-slate-400">Taruhan</span>
					<span class="text-xs sm:text-sm font-black text-yellow-300 font-mono">
						{formatIDR(slot.currentBet)}
					</span>
				</div>

				<button
					onclick={handleNextBet}
					disabled={isPlaying}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500 flex items-center justify-center text-cyan-400 disabled:opacity-30 cursor-pointer"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<!-- Main Action Button: Start or Cash Out -->
			{#if isPlaying && streak > 0}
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
					disabled={isPlaying}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-cyan-600 via-teal-500 to-cyan-600 hover:from-cyan-500 hover:to-teal-400 text-slate-950 shadow-[0_0_25px_rgba(6,182,212,0.6)] transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-40"
				>
					<Sparkles class="w-5 h-5" />
					<span>BAGIKAN KARTU PERTAMA</span>
				</button>
			{/if}
		</div>
	</footer>
</div>
