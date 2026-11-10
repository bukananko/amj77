<script lang="ts">
	import { onMount } from 'svelte';
	import { slot, BET_AMOUNTS } from '#lib/slot/slotEngine.svelte.js';
	import { sound } from '#lib/audio/soundEngine.js';
	import BadakMascot from '#lib/components/mascot/BadakMascot.svelte';
	import {
		ArrowLeft,
		Volume2,
		VolumeX,
		Plus,
		Minus,
		Trophy,
		Layers,
		Zap
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	interface StackBlock {
		id: number;
		floor: number; // 0 = base, 1..8 = stacked
		left: number; // % 0..100
		width: number; // %
		colorClass: string;
	}

	const FLOOR_MULTS = [1.3, 1.9, 2.8, 4.2, 6.8, 11.5, 22.0, 45.0];
	const FLOOR_COLORS = [
		'from-emerald-500 to-teal-400 border-emerald-300',
		'from-teal-500 to-cyan-400 border-teal-300',
		'from-cyan-500 to-sky-400 border-cyan-300',
		'from-sky-500 to-blue-400 border-sky-300',
		'from-indigo-500 to-violet-400 border-indigo-300',
		'from-violet-500 to-purple-400 border-violet-300',
		'from-fuchsia-500 to-pink-400 border-fuchsia-300',
		'from-amber-400 via-yellow-300 to-orange-400 border-white'
	];

	let isPlaying = $state(false);
	let blocks = $state<StackBlock[]>([
		{ id: 0, floor: 0, left: 22, width: 56, colorClass: 'from-slate-600 to-slate-700 border-amber-400/70' }
	]);
	let activeLeft = $state(10);
	let activeWidth = $state(56);
	let activeDir: 1 | -1 = 1;
	let perfectCombo = $state(0);
	let fallingSlice = $state<{ left: number; width: number; floor: number; key: number } | null>(null);
	let nextId = 1;

	let statusBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let wonMultiplier = $state(0);

	// Current floor count (excluding foundation floor 0)
	let floorsStacked = $derived(blocks.length - 1);
	let currentMultiplier = $derived(
		floorsStacked > 0 ? FLOOR_MULTS[Math.min(floorsStacked - 1, FLOOR_MULTS.length - 1)] : 1.0
	);
	let currentProfit = $derived(Math.floor(slot.currentBet * currentMultiplier));

	let animFrame: number | null = null;

	onMount(() => {
		let lastTime = performance.now();
		const loop = (now: number) => {
			const dt = Math.min(32, now - lastTime) / 16.67;
			lastTime = now;

			if (isPlaying && floorsStacked < 8) {
				const speed = 0.85 + floorsStacked * 0.14;
				activeLeft += speed * activeDir * dt;
				const maxLeft = 100 - activeWidth;
				if (activeLeft >= maxLeft) {
					activeLeft = maxLeft;
					activeDir = -1;
				} else if (activeLeft <= 0) {
					activeLeft = 0;
					activeDir = 1;
				}
			}

			animFrame = requestAnimationFrame(loop);
		};
		animFrame = requestAnimationFrame(loop);

		const onKey = (e: KeyboardEvent) => {
			if (showWinModal) return;
			if (e.key === ' ' && isPlaying) {
				e.preventDefault();
				dropBlock();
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
		if (isPlaying) return;
		if (slot.betIndex > 0) slot.setBetIndex(slot.betIndex - 1);
	}

	function handleNextBet() {
		if (isPlaying) return;
		if (slot.betIndex < BET_AMOUNTS.length - 1) slot.setBetIndex(slot.betIndex + 1);
	}

	function startStackGame() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo demo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();

		blocks = [
			{ id: 0, floor: 0, left: 22, width: 56, colorClass: 'from-slate-600 to-slate-700 border-amber-400/70' }
		];
		activeWidth = 56;
		activeLeft = 0;
		activeDir = 1;
		perfectCombo = 0;
		fallingSlice = null;
		isPlaying = true;
		statusBadge = '📦 JATUHKAN BALOK TEPAT DI ATAS PONDASI!';
		setTimeout(() => {
			if (statusBadge?.startsWith('📦')) statusBadge = null;
		}, 1500);
	}

	function dropBlock() {
		if (!isPlaying || floorsStacked >= 8 || showWinModal) return;

		const prev = blocks[blocks.length - 1];
		const targetFloor = blocks.length; // 1..8
		const color = FLOOR_COLORS[(targetFloor - 1) % FLOOR_COLORS.length];

		const leftA = activeLeft;
		const rightA = activeLeft + activeWidth;
		const leftB = prev.left;
		const rightB = prev.left + prev.width;

		const overlapLeft = Math.max(leftA, leftB);
		const overlapRight = Math.min(rightA, rightB);
		const overlapWidth = overlapRight - overlapLeft;

		// Missed completely
		if (overlapWidth <= 1.2) {
			sound.playExplosion();
			isScreenShaking = true;
			setTimeout(() => (isScreenShaking = false), 450);

			fallingSlice = { left: leftA, width: activeWidth, floor: targetFloor, key: nextId++ };
			isPlaying = false;
			statusBadge = '💥 BALOK MELESET! MENARA RUNTUH!';
			return;
		}

		// Perfect check (alignment tolerance <= 2.6%)
		const isPerfect = Math.abs(leftA - leftB) <= 2.6;

		let placedLeft = overlapLeft;
		let placedWidth = overlapWidth;

		if (isPerfect) {
			placedLeft = leftB;
			placedWidth = prev.width;
			perfectCombo += 1;
			sound.playPerfectStack(perfectCombo);
			statusBadge = `✨ PAS SEMPURNA! (${FLOOR_MULTS[targetFloor - 1]}x)`;
		} else {
			perfectCombo = 0;
			sound.playBlockDrop();
			// Calculate trimmed overhang piece for gravity drop visual
			if (leftA < leftB) {
				fallingSlice = { left: leftA, width: leftB - leftA, floor: targetFloor, key: nextId++ };
			} else if (rightA > rightB) {
				fallingSlice = { left: rightB, width: rightA - rightB, floor: targetFloor, key: nextId++ };
			}
			statusBadge = `🏗️ LANTAI ${targetFloor} TERPASANG! (${FLOOR_MULTS[targetFloor - 1]}x)`;
		}

		blocks = [
			...blocks,
			{ id: nextId++, floor: targetFloor, left: placedLeft, width: placedWidth, colorClass: color }
		];

		// Prepare next moving block or win max floor
		if (blocks.length - 1 >= 8) {
			cashOut();
		} else {
			activeWidth = placedWidth;
			activeLeft = targetFloor % 2 === 0 ? 0 : 100 - placedWidth;
			activeDir = targetFloor % 2 === 0 ? 1 : -1;
		}
	}

	function cashOut() {
		if (!isPlaying || floorsStacked === 0) return;
		const payout = Math.floor(slot.currentBet * currentMultiplier);
		slot.balance += payout;
		isPlaying = false;

		if (floorsStacked >= 5) {
			sound.playSensational();
			sound.playHornStrike();
		} else {
			sound.playCashOut();
		}

		wonAmount = payout;
		wonMultiplier = currentMultiplier;
		showWinModal = true;
	}

	function dismissWinModal() {
		showWinModal = false;
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#0c0614] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-violet-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/30 rounded-lg transition-all cursor-pointer shrink-0"
		>
			<ArrowLeft class="w-4 h-4" />
			<span class="hidden sm:inline">Lobby AMJ77</span>
			<span class="sm:hidden">Lobby</span>
		</button>

		<div class="flex flex-col items-center text-center px-2">
			<div class="flex items-center gap-1.5">
				<Layers class="w-4 h-4 text-violet-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-violet-300 via-fuchsia-200 to-amber-300">
					BADAK CYBER STACKER
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • SKYSCRAPER 45X</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-violet-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-violet-950/40 border border-violet-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-violet-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left Column: Badak Mascot & 8-Floor Stack Ladder -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : statusBadge?.includes('RUNTUH') ? 'snort' : isPlaying && floorsStacked > 0 ? 'strike' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<div class="flex flex-col gap-1 p-3 bg-slate-900/90 border border-violet-500/40 rounded-2xl w-full">
				<div class="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase mb-0.5">
					<span>Tinggi Lantai</span>
					<span>Pengali</span>
				</div>
				<div class="flex flex-col-reverse gap-1">
					{#each FLOOR_MULTS as mult, idx}
						{@const floorNum = idx + 1}
						<div
							class="flex items-center justify-between px-2.5 py-1 rounded-lg text-xs font-mono font-black transition-all {
								floorsStacked === floorNum && isPlaying
									? 'bg-gradient-to-r from-violet-500 to-fuchsia-400 text-slate-950 scale-105 shadow-md'
									: floorsStacked > floorNum
										? 'bg-emerald-950/75 border border-emerald-500/40 text-emerald-300'
										: 'bg-slate-800/80 text-slate-400'
							}"
						>
							<span>{floorNum === 8 ? '👑 PUNCAK 8' : `🏢 Lantai ${floorNum}`}</span>
							<span>{mult}x</span>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- Center: Skyscraper Stacking Skyline Stage -->
		<div class="relative flex flex-col items-center w-full max-w-md {isScreenShaking ? 'animate-screen-rumble' : ''}">
			{#if statusBadge}
				<div class="mb-2 animate-float-up px-4 py-1.5 rounded-full bg-slate-950/95 border border-violet-400 text-xs font-black text-violet-200 shadow-xl text-center whitespace-nowrap">
					{statusBadge}
				</div>
			{/if}

			<div class="relative w-full h-[380px] sm:h-[420px] rounded-3xl bg-gradient-to-b from-[#130826] via-[#0b0417] to-[#05020a] border-4 border-violet-500/50 shadow-[0_0_45px_rgba(139,92,246,0.3)] overflow-hidden p-4 flex flex-col justify-end">
				<!-- Background Starry Grid -->
				<div class="absolute inset-0 opacity-20 bg-[radial-gradient(#c084fc_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>

				<!-- Top Status Tag -->
				<div class="absolute top-3 inset-x-4 flex items-center justify-between z-20 text-xs font-bold">
					<span class="px-2.5 py-1 rounded-full bg-slate-950/80 border border-violet-500/40 text-violet-300 font-mono">
						Lantai: {floorsStacked} / 8
					</span>
					<span class="px-2.5 py-1 rounded-full bg-slate-950/80 border border-amber-400/40 text-amber-300 font-mono">
						{currentMultiplier}x ({formatIDR(currentProfit)})
					</span>
				</div>

				<!-- Vertical Playfield for Stacked Blocks (Bottom = Floor 0) -->
				<div class="relative w-full h-[330px]">
					{#each blocks as blk (blk.id)}
						<div
							style="left: {blk.left}%; width: {blk.width}%; bottom: {blk.floor * 36}px;"
							class="absolute h-8 rounded-lg bg-gradient-to-r {blk.colorClass} border-2 shadow-[0_4px_15px_rgba(0,0,0,0.6)] flex items-center justify-center transition-all duration-150"
						>
							{#if blk.floor > 0}
								<span class="text-[10px] font-black text-slate-950 font-mono">
									{FLOOR_MULTS[blk.floor - 1]}x
								</span>
							{:else}
								<span class="text-[9px] font-black text-amber-300 tracking-widest">PONDASI AMJ</span>
							{/if}
						</div>
					{/each}

					<!-- Active Oscillating Block on Current Target Floor -->
					{#if isPlaying && floorsStacked < 8}
						{@const nextFloor = blocks.length}
						{@const color = FLOOR_COLORS[(nextFloor - 1) % FLOOR_COLORS.length]}
						<div
							style="left: {activeLeft}%; width: {activeWidth}%; bottom: {nextFloor * 36}px;"
							class="absolute h-8 rounded-lg bg-gradient-to-r {color} border-2 shadow-[0_0_20px_rgba(245,158,11,0.6)] flex items-center justify-center"
						>
							<span class="text-[10px] font-black text-slate-950">⬇ JATUHKAN</span>
						</div>
					{/if}

					<!-- Falling Sliced Off Piece Animation -->
					{#if fallingSlice}
						{#key fallingSlice.key}
							<div
								style="left: {fallingSlice.left}%; width: {fallingSlice.width}%; bottom: {fallingSlice.floor * 36}px;"
								class="absolute h-8 rounded-lg bg-red-500/70 border border-red-300 translate-y-24 opacity-0 transition-all duration-500 pointer-events-none"
							></div>
						{/key}
					{/if}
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-amber-400 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-110 mb-3">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-300 via-fuchsia-200 to-yellow-300 animate-pulse">
						🏢 PENCAKAR LANGIT AMJ! 🏢
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-violet-300 font-bold">
						Tercapai Lantai {floorsStacked} • Pengali {wonMultiplier}x
					</p>

					<div class="mt-4 px-8 py-4 bg-violet-950/90 border-2 border-violet-400 rounded-3xl shadow-[0_0_35px_rgba(139,92,246,0.8)]">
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
	<footer class="relative z-20 bg-slate-950/95 border-t border-violet-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={isPlaying}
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
					disabled={isPlaying}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 flex items-center justify-center text-amber-400 disabled:opacity-30 cursor-pointer hover:scale-105 active:scale-95 transition-all"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<div class="flex-1 flex items-center justify-end gap-2">
				{#if !isPlaying}
					<button
						onclick={startStackGame}
						class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-violet-500 via-fuchsia-400 to-amber-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(139,92,246,0.5)] flex items-center justify-center gap-2 hover:scale-103 active:scale-95 transition-all cursor-pointer"
					>
						<Layers class="w-5 h-5" />
						<span>MULAI SUSUN BALOK</span>
					</button>
				{:else}
					<button
						onclick={dropBlock}
						class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(245,158,11,0.65)] flex items-center justify-center gap-2 hover:scale-103 active:scale-95 transition-all cursor-pointer"
					>
						<Zap class="w-5 h-5 fill-black" />
						<span>JATUHKAN BALOK! ({floorsStacked + 1}/8)</span>
					</button>

					{#if floorsStacked > 0}
						<button
							onclick={cashOut}
							class="px-4 sm:px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-400 text-slate-950 font-black text-xs sm:text-sm uppercase shadow-[0_0_20px_rgba(16,185,129,0.7)] hover:scale-103 active:scale-95 transition-all cursor-pointer animate-pulse flex items-center gap-1.5"
						>
							<Trophy class="w-4 h-4" />
							<span>AMBIL {formatIDR(currentProfit)}</span>
						</button>
					{/if}
				{/if}
			</div>
		</div>
	</footer>
</div>
