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
		ArrowUp,
		Shield
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	interface Lane {
		id: number;
		title: string;
		emoji: string;
		multiplier: number;
		obstacleEmoji: string;
		speed: number;
		offset: number;
		color: string;
	}

	const LANES: Lane[] = [
		{ id: 1, title: 'Jalur Skuter Cyber', emoji: '🛴', multiplier: 1.35, obstacleEmoji: '🛴', speed: 1.2, offset: 0, color: 'from-slate-900 to-slate-800' },
		{ id: 2, title: 'Jalur Mobil Balap Neon', emoji: '🏎️', multiplier: 1.95, obstacleEmoji: '🏎️', speed: 2.0, offset: 25, color: 'from-indigo-950 to-slate-900' },
		{ id: 3, title: 'Sungai Lava Purba', emoji: '🌋', multiplier: 3.0, obstacleEmoji: '🔥', speed: 1.5, offset: 50, color: 'from-orange-950 to-red-950' },
		{ id: 4, title: 'Jalur Truk Berat Cyber', emoji: '🚛', multiplier: 5.2, obstacleEmoji: '🚛', speed: 1.8, offset: 15, color: 'from-slate-900 to-zinc-900' },
		{ id: 5, title: 'Rel Kereta Maglev Badak', emoji: '🚄', multiplier: 9.5, obstacleEmoji: '🚄', speed: 2.8, offset: 70, color: 'from-cyan-950 to-blue-950' },
		{ id: 6, title: 'Padang Rumput Emas', emoji: '👑', multiplier: 20.0, obstacleEmoji: '💎', speed: 0, offset: 0, color: 'from-amber-950 to-yellow-950' }
	];

	let lanes = $state<Lane[]>(JSON.parse(JSON.stringify(LANES)));
	let currentLane = $state(0); // 0 = start grass, 1 to 6
	let isPlaying = $state(false);
	let isHopping = $state(false);
	let currentMultiplier = $state(1.0);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let floatingBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);
	let animId: number | null = null;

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

	onMount(() => {
		function updateObstacles() {
			lanes = lanes.map((lane) => ({
				...lane,
				offset: (lane.offset + lane.speed * 0.4) % 100
			}));
			animId = requestAnimationFrame(updateObstacles);
		}
		animId = requestAnimationFrame(updateObstacles);
	});

	onDestroy(() => {
		if (animId) cancelAnimationFrame(animId);
	});

	function startRun() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();
		sound.playWhistle();

		isPlaying = true;
		currentLane = 0;
		currentMultiplier = 1.0;
		showWinModal = false;

		floatingBadge = '🦏 TEKAN "LOMPAT MAJU" UNTUK MENYEBERANG!';
		setTimeout(() => {
			if (floatingBadge?.startsWith('🦏 TEKAN')) floatingBadge = null;
		}, 1500);
	}

	function hopForward() {
		if (!isPlaying || isHopping) return;

		isHopping = true;
		sound.playHop();

		const nextLaneIndex = currentLane + 1;
		const targetLane = lanes[nextLaneIndex - 1];

		// Check survival chance
		// Lane 1-2: 85% safe, Lane 3-4: 78% safe, Lane 5-6: 72% safe
		const survivalChance = nextLaneIndex <= 2 ? 0.85 : nextLaneIndex <= 4 ? 0.78 : 0.72;
		const isSafe = Math.random() < survivalChance;

		setTimeout(() => {
			isHopping = false;

			if (isSafe) {
				// Landed safely on next lane!
				currentLane = nextLaneIndex;
				currentMultiplier = targetLane.multiplier;
				sound.playGem(currentLane);

				floatingBadge = `✨ LOLOS ${targetLane.title.toUpperCase()} (${currentMultiplier}x)!`;
				setTimeout(() => {
					floatingBadge = null;
				}, 1000);

				if (currentLane === 6) {
					// Reached Finish Haven!
					setTimeout(() => {
						cashOut();
					}, 400);
				}
			} else {
				// Hit by obstacle!
				sound.playExplosion();
				sound.playHornBeep();
				isScreenShaking = true;
				setTimeout(() => {
					isScreenShaking = false;
				}, 400);

				floatingBadge = `💥 TERTABRAK DI ${targetLane.title.toUpperCase()}! Putaran Berakhir.`;
				isPlaying = false;
				setTimeout(() => {
					floatingBadge = null;
				}, 1800);
			}
		}, 220);
	}

	function cashOut() {
		if (!isPlaying || currentLane === 0) return;
		isPlaying = false;
		wonAmount = Math.floor(slot.currentBet * currentMultiplier);
		slot.balance += wonAmount;

		sound.playCashOut();
		if (currentLane >= 4) {
			sound.playSensational();
		}
		showWinModal = true;
	}

	function dismissWinModal() {
		showWinModal = false;
		sound.playClick();
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#0b0512] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-purple-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-lg transition-all cursor-pointer"
		>
			<ArrowLeft class="w-4 h-4" />
			<span>Lobby AMJ77</span>
		</button>

		<div class="flex flex-col items-center">
			<div class="flex items-center gap-1.5">
				<Sparkles class="w-4 h-4 text-purple-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-violet-200 to-amber-300">
					BADAK HIGHWAY CROSS
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • CROSSY ROAD ARCADE</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-purple-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-purple-950/40 border border-purple-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-purple-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left: Badak Mascot & Lane Ladder -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : isPlaying && currentLane > 0 ? 'strike' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<!-- Multiplier Ladder -->
			<div class="flex flex-col gap-1 p-3 bg-slate-900/90 border border-purple-500/40 rounded-2xl w-full">
				<div class="flex items-center justify-between text-[10px] uppercase font-bold text-slate-400 px-1 mb-1">
					<span>Jalur Menyeberang</span>
					<span>Pengali</span>
				</div>
				<div class="flex flex-col-reverse gap-1">
					{#each LANES as lane, idx}
						<div class="flex items-center justify-between px-2.5 py-1 rounded-lg text-xs font-mono font-black transition-all {
							currentLane === idx + 1 && isPlaying
								? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-black shadow-md scale-105 animate-pulse'
								: currentLane > idx + 1
									? 'bg-emerald-950 border border-emerald-500/40 text-emerald-300'
									: 'bg-slate-800 text-slate-400'
						}">
							<span class="text-[10px] font-sans truncate max-w-[120px]">
								{lane.emoji} {lane.title}
							</span>
							<span>{lane.multiplier.toFixed(2)}x</span>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- Center: Highway Lanes Stage -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-md {isScreenShaking ? 'animate-screen-rumble' : ''}">
			<!-- Floating Badge Overlay -->
			{#if floatingBadge}
				<div class="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
					<div class="animate-float-up px-4 py-2 rounded-2xl bg-gradient-to-r from-purple-500 via-fuchsia-400 to-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-[0_0_25px_rgba(168,85,247,1)] border-2 border-white flex items-center gap-1.5">
						<Sparkles class="w-4 h-4 text-black animate-spin" />
						<span>{floatingBadge}</span>
					</div>
				</div>
			{/if}

			<div class="p-3 sm:p-4 rounded-3xl bg-gradient-to-b from-purple-950/80 via-[#180a26] to-purple-950/80 border-2 border-purple-500/50 shadow-[0_0_35px_rgba(168,85,247,0.3)] w-full flex flex-col items-center">
				<!-- Status Bar -->
				<div class="flex items-center justify-between px-3 py-2 mb-3 bg-slate-950/90 rounded-xl border border-purple-500/30 w-full">
					<div class="flex items-center gap-1.5 text-xs">
						<span class="text-slate-400">Posisi:</span>
						<span class="font-black text-purple-300 font-mono">
							{#if currentLane === 0}
								Area Awal (Aman)
							{:else}
								Jalur {currentLane} / 6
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

				<!-- Highway Track (Rendered top to bottom: Lane 6 down to Lane 0) -->
				<div class="w-full flex flex-col-reverse gap-1.5 bg-slate-950/90 p-2 rounded-2xl border border-purple-500/20">
					<!-- Start Grass Area (Lane 0) -->
					<div class="relative h-11 rounded-xl bg-gradient-to-r from-emerald-950 via-green-900 to-emerald-950 border border-emerald-500/40 flex items-center px-3 overflow-hidden">
						<span class="text-[9px] font-black uppercase text-emerald-300 tracking-wider">🌿 AREA AWAL</span>
						{#if currentLane === 0}
							<div class="absolute left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 {isHopping ? 'animate-bounce' : ''}">
								<span class="text-2xl">🦏</span>
								<span class="text-[9px] bg-yellow-400 text-black px-1 rounded font-black">BADAK</span>
							</div>
						{/if}
					</div>

					<!-- Lanes 1 to 6 -->
					{#each lanes as lane, idx}
						<div class="relative h-11 rounded-xl bg-gradient-to-r {lane.color} border border-purple-900/60 flex items-center px-2 overflow-hidden {
							currentLane === idx + 1 ? 'ring-2 ring-yellow-400/80 shadow-[0_0_12px_rgba(250,204,21,0.5)]' : ''
						}">
							<!-- Lane Info Tag -->
							<div class="flex items-center gap-1 text-[9px] font-bold text-slate-400 z-0">
								<span>{lane.emoji}</span>
								<span class="font-mono text-yellow-300 font-black">{lane.multiplier}x</span>
							</div>

							<!-- Moving Traffic Obstacles -->
							{#if lane.speed > 0}
								<div
									style="left: {lane.offset}%;"
									class="absolute z-10 text-xl pointer-events-none transition-[left] duration-75"
								>
									{lane.obstacleEmoji}
								</div>
								<div
									style="left: {(lane.offset + 50) % 100}%;"
									class="absolute z-10 text-xl pointer-events-none transition-[left] duration-75"
								>
									{lane.obstacleEmoji}
								</div>
							{:else}
								<!-- Golden Grassland Finish Haven -->
								<div class="absolute right-4 text-xl animate-pulse">
									🏆💎👑
								</div>
							{/if}

							<!-- Badak Position if on this lane -->
							{#if currentLane === idx + 1}
								<div class="absolute left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 {isHopping ? 'animate-bounce' : ''}">
									<span class="text-2xl">🦏</span>
									<span class="text-[9px] bg-yellow-400 text-black px-1 rounded font-black">AMAN</span>
								</div>
							{/if}
						</div>
					{/each}
				</div>

				<div class="mt-3 text-center text-[10px] text-purple-300 font-bold">
					💡 Tekan Lompat Maju untuk menyeberangi jalur jalan tol cyber. Hindari rintangan dan cashout kapan saja!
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-400 to-yellow-400 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-125 mb-4">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-purple-300 to-amber-300 animate-pulse">
						🛣️ HIGHWAY ESCAPE! 🛣️
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-purple-300 font-bold">
						Berhasil Menyeberang Jalur {currentLane} • Pengali {currentMultiplier.toFixed(2)}x
					</p>

					<div class="mt-4 px-8 py-4 bg-purple-950/90 border-2 border-purple-400 rounded-3xl shadow-[0_0_35px_rgba(168,85,247,0.8)]">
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
	<footer class="relative z-20 bg-slate-950/95 border-t border-purple-500/20 px-3 py-3 backdrop-blur-md">
		<div class="max-w-4xl mx-auto flex items-center justify-between gap-3">
			<div class="flex items-center gap-1.5">
				<button
					onclick={handlePrevBet}
					disabled={isPlaying}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-purple-500 flex items-center justify-center text-purple-400 disabled:opacity-30 cursor-pointer"
				>
					<Minus class="w-4 h-4" />
				</button>

				<div class="flex flex-col items-center px-4 py-1.5 bg-slate-900/90 border border-purple-500/30 rounded-xl min-w-[120px]">
					<span class="text-[9px] uppercase font-bold text-slate-400">Taruhan</span>
					<span class="text-xs sm:text-sm font-black text-yellow-300 font-mono">
						{formatIDR(slot.currentBet)}
					</span>
				</div>

				<button
					onclick={handleNextBet}
					disabled={isPlaying}
					class="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 hover:border-purple-500 flex items-center justify-center text-purple-400 disabled:opacity-30 cursor-pointer"
				>
					<Plus class="w-4 h-4" />
				</button>
			</div>

			<!-- Main Action Button: Start or Hop & Cash Out -->
			{#if isPlaying}
				<div class="flex-1 flex items-center gap-2 max-w-md">
					<button
						onclick={hopForward}
						disabled={isHopping}
						class="flex-1 py-3.5 px-4 rounded-2xl font-black text-xs sm:text-sm bg-gradient-to-r from-purple-600 via-fuchsia-500 to-purple-600 hover:from-purple-500 hover:to-fuchsia-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.6)] transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-1.5"
					>
						<ArrowUp class="w-5 h-5" />
						<span>LOMPAT MAJU</span>
					</button>

					{#if currentLane > 0}
						<button
							onclick={cashOut}
							class="py-3.5 px-5 rounded-2xl font-black text-xs sm:text-sm bg-gradient-to-r from-emerald-500 via-green-400 to-emerald-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.8)] animate-pulse transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-1"
						>
							<Zap class="w-4 h-4 fill-black" />
							<span>TARIK ({formatIDR(slot.currentBet * currentMultiplier)})</span>
						</button>
					{/if}
				</div>
			{:else}
				<button
					onclick={startRun}
					class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-purple-600 via-violet-500 to-purple-600 hover:from-purple-500 hover:to-violet-400 text-white shadow-[0_0_25px_rgba(168,85,247,0.6)] transition-all cursor-pointer hover:scale-103 active:scale-95 flex items-center justify-center gap-2"
				>
					<Sparkles class="w-5 h-5" />
					<span>MULAI MENYEBERANG</span>
				</button>
			{/if}
		</div>
	</footer>
</div>
