<script lang="ts">
	import { slot, BET_AMOUNTS } from '../../slot/slotEngine.svelte';
	import { sound } from '../../audio/soundEngine';
	import BadakMascot from '../mascot/BadakMascot.svelte';
	import SlotSymbol from './SlotSymbol.svelte';
	import {
		Volume2,
		VolumeX,
		ArrowLeft,
		Zap,
		RotateCw,
		Plus,
		Minus,
		Sparkles,
		Flame,
		Trophy
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	let showAutoModal = $state(false);

	function formatIDR(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}

	function handleSpin() {
		if (slot.isSpinning) return;
		slot.spin();
	}

	function handleBuyFeature() {
		if (slot.isSpinning || slot.isFreeSpins) return;
		const cost = slot.currentBet * 100;
		if (slot.balance < cost) {
			alert('Saldo virtual tidak mencukupi untuk Beli Fitur! Silakan isi saldo.');
			return;
		}
		slot.buyFeature();
	}

	function handlePrevBet() {
		if (slot.isSpinning) return;
		if (slot.betIndex > 0) {
			slot.setBetIndex(slot.betIndex - 1);
		}
	}

	function handleNextBet() {
		if (slot.isSpinning) return;
		if (slot.betIndex < BET_AMOUNTS.length - 1) {
			slot.setBetIndex(slot.betIndex + 1);
		}
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-gradient-to-b {slot.currentGame.bgGradient} text-slate-100 select-none overflow-y-auto">
	<!-- Dynamic Background Neon Sparks -->
	<div class="fixed inset-0 pointer-events-none opacity-40 bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.15)_0%,rgba(15,23,42,0.8)_60%,#020617_100%)]"></div>

	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-amber-500/20 backdrop-blur-md">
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
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r {slot.currentGame.accentText}">
					{slot.currentGame.title.toUpperCase()}
				</h1>
			</div>
			<div class="flex items-center gap-2">
				<span class="text-[9px] text-slate-400 uppercase tracking-widest">{slot.currentGame.provider}</span>
				{#if slot.isFreeSpins}
					<span class="text-[10px] md:text-xs font-black text-amber-400 animate-pulse">
						• FREE SPINS: {slot.freeSpinsRemaining} SISA
					</span>
				{/if}
			</div>
		</div>

		<div class="flex items-center gap-2">
			<!-- Audio Toggle Button -->
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-amber-300 bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-lg transition-colors cursor-pointer"
				title={sound.isMuted ? 'Unmute' : 'Mute'}
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<!-- Balance Display -->
			<div class="flex flex-col items-end px-3 py-1 bg-amber-950/40 border border-amber-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-amber-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-amber-300">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena Area -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-2 sm:p-4 max-w-7xl mx-auto w-full gap-4">
		<!-- Left Side: Badak Mascot & Feature Buy -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-3 relative">
			<!-- Badak Mascot Component with Floating & Horn Aura -->
			<div class="scale-90 sm:scale-100 animate-mascot-float relative">
				<BadakMascot state={slot.mascotState} multiplier={slot.latestMultiplierHit} />
			</div>

			<!-- Free Spins Multiplier Meter -->
			{#if slot.isFreeSpins && !slot.currentGame.isMahjongCombo}
				<div class="flex flex-col items-center px-4 py-2 bg-gradient-to-b from-amber-900/60 to-purple-950/80 border-2 border-yellow-400 rounded-xl shadow-[0_0_20px_rgba(234,179,8,0.4)]">
					<span class="text-[10px] uppercase font-black text-yellow-300 tracking-wider">TOTAL MULTIPLIER</span>
					<span class="text-2xl md:text-3xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] animate-bounce">
						{slot.persistentMultiplier}x
					</span>
				</div>
			{/if}

			<!-- Buy Free Spins Button -->
			<div class="flex flex-col items-center">
				<button
					onclick={handleBuyFeature}
					disabled={slot.isSpinning || slot.isFreeSpins}
					class="relative group overflow-hidden px-4 py-2.5 rounded-xl font-black text-xs md:text-sm tracking-wider uppercase transition-all shadow-lg cursor-pointer {
						slot.isSpinning || slot.isFreeSpins
							? 'opacity-40 cursor-not-allowed bg-slate-800 text-slate-500'
							: 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.5)] active:scale-95'
					}"
				>
					<div class="flex items-center gap-1.5">
						<Sparkles class="w-4 h-4 text-black animate-spin" />
						<span>BELI SPIN GRATIS</span>
					</div>
					<div class="text-[10px] font-extrabold text-amber-950 opacity-90 mt-0.5">
						{formatIDR(slot.currentBet * 100)}
					</div>
				</button>
			</div>
		</div>

		<!-- Center: 6x5 Cascading Reels Board with Lightning & Shake -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-2xl {slot.isScreenShaking ? 'animate-screen-rumble' : ''}">
			<!-- Fullscreen/Board Lightning Arc Overlay from Mascot Horn to Reels -->
			{#if slot.isLightningShooting}
				<div class="absolute inset-0 pointer-events-none z-40 overflow-visible">
					<svg class="w-full h-full animate-lightning-arc filter drop-shadow-[0_0_20px_#fde047]" viewBox="0 0 400 300">
						<path 
							d="M -60 100 Q 100 80 200 150 T 420 180" 
							fill="none" 
							stroke="#fde047" 
							stroke-width="5" 
							stroke-linecap="round"
						/>
						<path 
							d="M -50 110 L 80 130 L 120 100 L 220 180 L 320 140 L 400 220" 
							fill="none" 
							stroke="#38bdf8" 
							stroke-width="3" 
							stroke-linecap="round"
						/>
						<circle cx="200" cy="150" r="40" fill="#facc15" opacity="0.3" class="animate-ping" />
					</svg>
				</div>
			{/if}

			<!-- Board Outer Cyber Frame -->
			<div class="relative p-2 md:p-3 rounded-2xl bg-gradient-to-b {slot.currentGame.frameBorder} shadow-[0_0_35px_rgba(234,179,8,0.3)] w-full">
				<!-- Mahjong Progressive Combo Bar (if Mahjong Ways 2) -->
				{#if slot.currentGame.isMahjongCombo}
					<div class="flex items-center justify-between px-3 py-1.5 mb-2 bg-emerald-950/90 rounded-lg border border-emerald-500/40">
						<span class="text-[10px] font-black uppercase text-emerald-300">COMBO MULTIPLIER:</span>
						<div class="flex items-center gap-1.5 sm:gap-2">
							{#each (slot.isFreeSpins ? [2, 4, 6, 10] : [1, 2, 3, 5]) as mult, idx}
								<span class="px-2 py-0.5 rounded text-xs font-black transition-all {
									slot.mahjongComboIndex >= idx 
										? 'bg-gradient-to-r from-yellow-300 to-amber-400 text-black shadow-[0_0_10px_#fde047] scale-110' 
										: 'bg-slate-900/80 text-emerald-300/60'
								}">
									{mult}x
								</span>
							{/each}
						</div>
					</div>
				{:else}
					<!-- Standard Tumble Win Display Bar -->
					<div class="flex items-center justify-between px-3 py-1.5 mb-2 bg-slate-950/90 rounded-lg border border-amber-500/40">
						<div class="flex items-center gap-2">
							<span class="text-[10px] font-bold uppercase text-amber-400">Total Pengali:</span>
							<span class="text-xs font-black text-yellow-300 font-mono">
								{slot.totalRoundMultiplier}x
							</span>
						</div>

						<div class="flex items-center gap-2">
							<span class="text-[10px] font-bold uppercase text-slate-400">Kemenangan Putaran:</span>
							<span class="text-sm font-black text-emerald-400 font-mono">
								{formatIDR(slot.roundTumbleWin)}
							</span>
						</div>
					</div>
				{/if}

				<!-- 6 Columns x 5 Rows Grid with Staggered Reel Spin Blur -->
				<div class="grid grid-cols-6 gap-1 md:gap-1.5 bg-[#0b0e17]/95 p-1.5 md:p-2 rounded-xl border border-amber-500/30 overflow-hidden relative">
					{#each slot.grid as col, colIdx}
						<div class="flex flex-col gap-1 md:gap-1.5 relative overflow-hidden">
							<!-- Column Spin Motion Blur Overlay -->
							{#if slot.spinningColumns[colIdx]}
								<div class="absolute inset-0 z-20 flex flex-col items-center justify-around bg-gradient-to-b from-amber-950/40 via-slate-900/80 to-amber-950/40 pointer-events-none animate-reel-roll">
									<div class="w-8 h-8 rounded-full bg-amber-400/40 blur-xs"></div>
									<div class="w-8 h-8 rounded-full bg-red-400/40 blur-xs"></div>
									<div class="w-8 h-8 rounded-full bg-cyan-400/40 blur-xs"></div>
									<div class="w-8 h-8 rounded-full bg-purple-400/40 blur-xs"></div>
									<div class="w-8 h-8 rounded-full bg-emerald-400/40 blur-xs"></div>
								</div>
							{/if}

							{#each col as cell, rowIdx (cell.id)}
								<div 
									class="aspect-square rounded-lg flex items-center justify-center relative overflow-hidden transition-all duration-300 {
										cell.isWinning 
											? 'bg-amber-500/40 border-2 border-yellow-300 shadow-[0_0_20px_#fde047] z-20 animate-win-pop' 
											: 'bg-slate-900/80 border border-slate-800 hover:border-amber-500/40'
									} {!slot.spinningColumns[colIdx] ? 'animate-tumble-drop' : ''}"
								>
									<SlotSymbol 
										type={cell.type} 
										multiplierValue={cell.multiplierValue} 
										isWinning={cell.isWinning} 
									/>
								</div>
							{/each}
						</div>
					{/each}
				</div>

				<!-- Round Win Message Popup -->
				{#if slot.totalRoundWin > 0 && !slot.isSpinning}
					<div class="absolute inset-x-4 bottom-6 z-30 flex items-center justify-center pointer-events-none animate-bounce">
						<div class="bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 text-slate-950 font-black px-5 py-2 rounded-full shadow-[0_0_30px_rgba(245,158,11,0.9)] border-2 border-white flex items-center gap-2">
							<Trophy class="w-5 h-5 text-black" />
							<span class="text-xs md:text-sm">TOTAL MENANG: {formatIDR(slot.totalRoundWin)}</span>
						</div>
					</div>
				{/if}
			</div>
		</div>
	</main>

	<!-- Win Celebration Overlay (User MUST click anywhere to continue, does NOT auto-close) -->
	{#if slot.winCelebrationType !== 'none'}
		<div 
			role="button"
			tabindex="0"
			onclick={() => { slot.dismissWin(); }}
			onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { slot.dismissWin(); } }}
			class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md cursor-pointer animate-in fade-in duration-300 select-none"
		>
			<div class="relative flex flex-col items-center text-center p-6 max-w-lg mx-auto w-full">
				<!-- Giant pulsing golden aura -->
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-5 filter drop-shadow-[0_0_25px_rgba(234,179,8,0.8)]">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-amber-500 animate-pulse drop-shadow-[0_4px_16px_rgba(245,158,11,1)]">
						{#if slot.winCelebrationType === 'sensational'}
							⚡ SENSATIONAL MAXWIN! ⚡
						{:else if slot.winCelebrationType === 'mega'}
							🎉 MEGA WIN! 🎉
						{:else if slot.winCelebrationType === 'big'}
							🔥 BIG WIN! 🔥
						{:else}
							✨ KEMENANGAN PUTARAN! ✨
						{/if}
					</h2>

					<p class="mt-2 text-xs sm:text-sm uppercase tracking-widest text-amber-200 font-bold">
						{slot.currentGame.title}
					</p>

					<!-- Win Amount Badge -->
					<div class="mt-4 px-8 py-4 bg-gradient-to-b from-amber-950/90 to-slate-950/90 border-2 border-yellow-300 rounded-3xl shadow-[0_0_35px_rgba(234,179,8,0.8)]">
						<span class="text-3xl sm:text-5xl font-black text-yellow-300 font-mono tracking-tight">
							{formatIDR(slot.totalRoundWin)}
						</span>
						{#if slot.totalRoundMultiplier > 1}
							<div class="mt-1 text-xs font-black text-amber-400">
								(Perkalian Pengali: {slot.totalRoundMultiplier}x)
							</div>
						{/if}
					</div>

					<!-- Click Anywhere Button / Indicator -->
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
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-2 md:gap-4">
			<!-- Bet Adjustment Controls -->
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={slot.isSpinning || slot.betIndex === 0}
					class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all"
				>
					<Minus class="w-4 h-4" />
				</button>

				<div class="flex flex-col items-center px-2 sm:px-4 py-1 bg-slate-900/90 border border-amber-500/30 rounded-lg min-w-[90px] sm:min-w-[120px]">
					<span class="text-[9px] uppercase font-bold text-slate-400">Taruhan</span>
					<span class="text-xs sm:text-sm font-black text-yellow-300">
						{formatIDR(slot.currentBet)}
					</span>
				</div>

				<button
					onclick={handleNextBet}
					disabled={slot.isSpinning || slot.betIndex === BET_AMOUNTS.length - 1}
					class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<!-- Speed & Auto Options -->
			<div class="flex items-center gap-1.5 sm:gap-2">
				<!-- Turbo Mode Toggle -->
				<button
					onclick={() => slot.toggleTurbo()}
					class="flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer {
						slot.turboMode
							? 'bg-amber-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.6)]'
							: 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
					}"
					title="Turbo Spin Mode"
				>
					<Zap class="w-3.5 h-3.5" />
					<span class="hidden sm:inline">TURBO</span>
				</button>

				<!-- Auto Spin Button -->
				<button
					onclick={() => {
						if (slot.autoSpinCount > 0) {
							slot.stopAutoSpin();
						} else {
							showAutoModal = !showAutoModal;
						}
						sound.playClick();
					}}
					class="flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer {
						slot.autoSpinCount > 0
							? 'bg-red-600 text-white animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.7)]'
							: 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
					}"
				>
					<RotateCw class="w-3.5 h-3.5 {slot.autoSpinCount > 0 ? 'animate-spin' : ''}" />
					<span>{slot.autoSpinCount > 0 ? `STOP (${slot.autoSpinCount})` : 'AUTO'}</span>
				</button>
			</div>

			<!-- Giant Spin Action Button -->
			<button
				onclick={handleSpin}
				disabled={slot.isSpinning}
				class="relative group w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center font-black text-black transition-all cursor-pointer {
					slot.isSpinning
						? 'opacity-60 cursor-not-allowed bg-slate-700'
						: 'bg-gradient-to-tr from-amber-600 via-yellow-400 to-amber-300 hover:scale-105 active:scale-95 shadow-[0_0_25px_rgba(234,179,8,0.7)]'
				}"
			>
				<RotateCw class="w-7 h-7 sm:w-8 sm:h-8 text-slate-950 {slot.isSpinning ? 'animate-spin' : ''}" />
				<span class="sr-only">PUTAR</span>
			</button>
		</div>
	</footer>

	<!-- Auto Spin Modal Selector -->
	{#if showAutoModal}
		<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
			<div class="bg-slate-900 border-2 border-amber-500/40 rounded-2xl p-5 max-w-xs w-full shadow-2xl">
				<h3 class="text-sm font-black text-amber-300 text-center mb-4">PILIH JUMLAH AUTO SPIN</h3>
				<div class="grid grid-cols-2 gap-2">
					{#each [10, 20, 50, 100] as count}
						<button
							onclick={() => {
								showAutoModal = false;
								slot.startAutoSpin(count);
							}}
							class="py-3 bg-slate-800 hover:bg-amber-500 hover:text-black text-slate-200 font-bold rounded-xl transition-all cursor-pointer border border-slate-700"
						>
							{count}x Putaran
						</button>
					{/each}
				</div>
				<button
					onclick={() => (showAutoModal = false)}
					class="w-full mt-3 py-2 text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
				>
					Batal
				</button>
			</div>
		</div>
	{/if}
</div>
