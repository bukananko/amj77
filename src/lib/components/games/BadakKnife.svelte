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
		Swords,
		Zap,
		Sparkles
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	interface StuckItem {
		id: number;
		angle: number; // local wheel angle 0..360 (0=top, 90=right, 180=bottom)
		kind: 'knife' | 'bomb' | 'gem';
		emoji?: string;
		bonusMult?: number;
	}

	const LADDER_MULTIPLIERS = [1.0, 1.4, 2.2, 3.6, 6.5, 12.0, 25.0];
	const MAX_KNIVES = 6;

	let wheelRotation = $state(0);
	let spinSpeed = $state(2.2);
	let isPlaying = $state(false);
	let isThrowing = $state(false);
	let knifeFlightProgress = $state(0); // 0 bottom -> 1 impact
	let wheelRecoil = $state(false);

	let stuckKnives = $state<StuckItem[]>([]);
	let hazardBombs = $state<StuckItem[]>([]);
	let bonusGems = $state<StuckItem[]>([]);
	let bonusMultAccumulated = $state(0);
	let nextId = 1;

	let statusBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let wonMultiplier = $state(0);

	let knivesStuckCount = $derived(stuckKnives.length);
	let knivesRemaining = $derived(MAX_KNIVES - knivesStuckCount);
	let baseMult = $derived(LADDER_MULTIPLIERS[Math.min(knivesStuckCount, LADDER_MULTIPLIERS.length - 1)]);
	let currentMultiplier = $derived(knivesStuckCount > 0 ? Number((baseMult + bonusMultAccumulated).toFixed(2)) : 1.0);
	let currentProfit = $derived(Math.floor(slot.currentBet * currentMultiplier));

	let animFrame: number | null = null;

	function resetBoardProps() {
		stuckKnives = [];
		bonusMultAccumulated = 0;
		const baseBombOffset = Math.floor(Math.random() * 60);
		hazardBombs = [
			{ id: nextId++, angle: (40 + baseBombOffset) % 360, kind: 'bomb' },
			{ id: nextId++, angle: (220 + baseBombOffset) % 360, kind: 'bomb' }
		];
		bonusGems = [
			{ id: nextId++, angle: (130 + baseBombOffset) % 360, kind: 'gem', emoji: '💎', bonusMult: 3.0 },
			{ id: nextId++, angle: (310 + baseBombOffset) % 360, kind: 'gem', emoji: '👑', bonusMult: 7.0 }
		];
	}

	onMount(() => {
		resetBoardProps();

		let lastTime = performance.now();
		const loop = (now: number) => {
			const dt = Math.min(32, now - lastTime) / 16.67;
			lastTime = now;

			// Dynamic speed modulation for arcade tension
			const waveFactor = isPlaying && knivesStuckCount >= 3 ? Math.sin(now * 0.0025) * 0.9 : 0;
			const direction = isPlaying && knivesStuckCount >= 4 ? -1 : 1;
			wheelRotation = (wheelRotation + (spinSpeed + waveFactor) * direction * dt + 360) % 360;

			animFrame = requestAnimationFrame(loop);
		};
		animFrame = requestAnimationFrame(loop);

		const onKey = (e: KeyboardEvent) => {
			if (showWinModal) return;
			if (e.key === ' ' && isPlaying && !isThrowing) {
				e.preventDefault();
				throwKnife();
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

	function startRound() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo demo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();
		resetBoardProps();
		spinSpeed = 2.0 + Math.random() * 0.6;
		isPlaying = true;
		isThrowing = false;
		statusBadge = '🎯 FOKUS! LEMPAR KE CELAH KOSONG!';
		setTimeout(() => {
			if (statusBadge?.startsWith('🎯')) statusBadge = null;
		}, 1500);
	}

	function angularDiff(a: number, b: number): number {
		const d = Math.abs(a - b) % 360;
		return d > 180 ? 360 - d : d;
	}

	function throwKnife() {
		if (!isPlaying || isThrowing || showWinModal) return;
		isThrowing = true;
		knifeFlightProgress = 0;
		sound.playKnifeThrow();

		const flyTimer = setInterval(() => {
			knifeFlightProgress += 0.34;
			if (knifeFlightProgress >= 1) {
				clearInterval(flyTimer);
				knifeFlightProgress = 0;
				isThrowing = false;
				resolveImpact();
			}
		}, 24);
	}

	function resolveImpact() {
		// Bottom-most spot of circle corresponds to 180 deg clockwise minus current wheelRotation
		const localHitAngle = ((180 - wheelRotation) % 360 + 360) % 360;

		// Check collision with stuck knives (18 deg tolerance) or bombs (20 deg tolerance)
		const hitKnife = stuckKnives.some((k) => angularDiff(k.angle, localHitAngle) < 17);
		const hitBomb = hazardBombs.some((b) => angularDiff(b.angle, localHitAngle) < 20);

		if (hitKnife || hitBomb) {
			sound.playKnifeClash();
			sound.playExplosion();
			isScreenShaking = true;
			setTimeout(() => (isScreenShaking = false), 450);

			isPlaying = false;
			statusBadge = hitBomb ? '💣 TERKENA RANJAU RODA! HANGUS!' : '⚔️ BELATI BERTABRAKAN! ZONK!';
			return;
		}

		// Clean Stick!
		sound.playKnifeHit();
		wheelRecoil = true;
		setTimeout(() => (wheelRecoil = false), 110);

		stuckKnives = [...stuckKnives, { id: nextId++, angle: localHitAngle, kind: 'knife' }];

		// Check Bonus Gem Slice!
		const slicedGem = bonusGems.find((g) => angularDiff(g.angle, localHitAngle) < 23);
		if (slicedGem && slicedGem.bonusMult) {
			bonusMultAccumulated += slicedGem.bonusMult;
			bonusGems = bonusGems.filter((g) => g.id !== slicedGem.id);
			sound.playHornStrike();
			statusBadge = `${slicedGem.emoji} BONUS PERMATA +${slicedGem.bonusMult}x!`;
		} else {
			statusBadge = `🗡️ TANCAP SEMPURNA! (${stuckKnives.length}/${MAX_KNIVES})`;
		}

		if (stuckKnives.length >= MAX_KNIVES) {
			// Full Shield Clear Jackpot!
			cashOut();
		}
	}

	function cashOut() {
		if (!isPlaying || knivesStuckCount === 0 || isThrowing) return;
		const payout = Math.floor(slot.currentBet * currentMultiplier);
		slot.balance += payout;
		isPlaying = false;

		if (currentMultiplier >= 10) {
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

<div class="fixed inset-0 z-50 flex flex-col bg-[#04110f] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-teal-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/30 rounded-lg transition-all cursor-pointer shrink-0"
		>
			<ArrowLeft class="w-4 h-4" />
			<span class="hidden sm:inline">Lobby AMJ77</span>
			<span class="sm:hidden">Lobby</span>
		</button>

		<div class="flex flex-col items-center text-center px-2">
			<div class="flex items-center gap-1.5">
				<Swords class="w-4 h-4 text-teal-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-emerald-200 to-yellow-300">
					BADAK KNIFE HIT TARGET
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • SPINNING SHIELD 35X</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-teal-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-teal-950/40 border border-teal-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-teal-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left Column: Mascot & Dagger Ladder -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : statusBadge?.includes('ZONK') || statusBadge?.includes('HANGUS') ? 'snort' : isPlaying && knivesStuckCount > 0 ? 'strike' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<div class="flex flex-col gap-1 p-3 bg-slate-900/90 border border-teal-500/40 rounded-2xl w-full">
				<div class="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase mb-0.5">
					<span>Target Belati</span>
					<span>Pengali</span>
				</div>
				{#each [1, 2, 3, 4, 5, 6] as step}
					<div
						class="flex items-center justify-between px-2.5 py-1 rounded-lg text-xs font-mono font-black transition-all {
							knivesStuckCount === step && isPlaying
								? 'bg-gradient-to-r from-teal-500 to-emerald-400 text-slate-950 scale-105'
								: knivesStuckCount > step
									? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-300'
									: 'bg-slate-800/80 text-slate-400'
						}"
					>
						<span>🗡️ x{step} {step === 6 ? 'CLEAR' : ''}</span>
						<span>{LADDER_MULTIPLIERS[step]}x</span>
					</div>
				{/each}
				{#if bonusMultAccumulated > 0}
					<div class="mt-1 px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-400/50 text-center text-[11px] font-black text-amber-300">
						+ {bonusMultAccumulated}x Bonus Permata!
					</div>
				{/if}
			</div>
		</div>

		<!-- Center: Spinning Target Wheel & Throwing Stage -->
		<div class="relative flex flex-col items-center justify-between w-full max-w-md h-[410px] sm:h-[440px] rounded-3xl bg-gradient-to-b from-[#071f1b] via-[#04120f] to-[#020a08] border-2 border-teal-500/40 shadow-[0_0_45px_rgba(20,184,166,0.25)] p-4 overflow-hidden {isScreenShaking ? 'animate-screen-rumble' : ''}">
			<!-- Live Current Multiplier Display -->
			<div class="relative z-20 flex items-center justify-between w-full">
				<div class="flex items-center gap-1">
					{#each Array(MAX_KNIVES) as _, idx}
						<span class="text-base transition-opacity {idx < knivesRemaining ? 'opacity-100' : 'opacity-20 grayscale'}">
							🗡️
						</span>
					{/each}
				</div>

				<div class="px-3 py-1 rounded-full bg-slate-950/80 border border-teal-400/50 text-xs font-black font-mono text-teal-300">
					{currentMultiplier}x ({formatIDR(currentProfit)})
				</div>
			</div>

			{#if statusBadge}
				<div class="absolute top-12 left-1/2 -translate-x-1/2 z-30 animate-float-up px-4 py-1.5 rounded-full bg-slate-950/95 border border-amber-400 text-xs font-black text-amber-300 shadow-lg whitespace-nowrap">
					{statusBadge}
				</div>
			{/if}

			<!-- SPINNING SHIELD TARGET -->
			<div
				class="relative my-auto flex items-center justify-center transition-transform duration-75 {wheelRecoil ? '-translate-y-2 scale-98' : ''}"
			>
				<!-- Rotating Outer Container for Attached Knives/Bombs/Gems -->
				<div
					style="transform: rotate({wheelRotation}deg);"
					class="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full flex items-center justify-center"
				>
					<!-- Attached Bomb Hazards around Rim -->
					{#each hazardBombs as b (b.id)}
						<div
							style="transform: rotate({b.angle}deg) translateY(-88px);"
							class="absolute top-1/2 left-1/2 -ml-3.5 -mt-3.5 w-7 h-7 flex items-center justify-center pointer-events-none"
						>
							<span class="text-xl drop-shadow-[0_0_8px_rgba(239,68,68,0.9)]">💣</span>
						</div>
					{/each}

					<!-- Attached Bonus Gems around Rim -->
					{#each bonusGems as g (g.id)}
						<div
							style="transform: rotate({g.angle}deg) translateY(-90px);"
							class="absolute top-1/2 left-1/2 -ml-4 -mt-4 w-8 h-8 flex items-center justify-center pointer-events-none animate-pulse"
						>
							<span class="text-xl drop-shadow-[0_0_10px_rgba(250,204,21,0.9)]">{g.emoji}</span>
						</div>
					{/each}

					<!-- Stuck Golden Daggers Sticking Outward -->
					{#each stuckKnives as k (k.id)}
						<div
							style="transform: rotate({k.angle}deg) translateY(-94px);"
							class="absolute top-1/2 left-1/2 -ml-2 -mt-6 w-4 h-12 flex flex-col items-center pointer-events-none"
						>
							<div class="w-1.5 h-5 bg-gradient-to-b from-amber-300 to-amber-600 rounded-t-sm"></div>
							<div class="w-4 h-1 bg-yellow-300 rounded-full"></div>
							<div class="w-1.5 h-6 bg-gradient-to-b from-white to-slate-300 rounded-b-full"></div>
						</div>
					{/each}

					<!-- Sculpted Armored Badak Shield Centerpiece -->
					<div class="relative w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-gradient-to-br from-amber-600 via-yellow-500 to-amber-800 p-1.5 shadow-[0_0_35px_rgba(245,158,11,0.5)] flex items-center justify-center">
						<div class="w-full h-full rounded-full bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border-4 border-teal-400/70 flex flex-col items-center justify-center shadow-inner">
							<span class="text-4xl sm:text-5xl">🦏</span>
							<span class="text-[9px] font-black text-amber-300 tracking-widest mt-0.5">AMJ77</span>
						</div>
					</div>
				</div>
			</div>

			<!-- Active Flying Dagger Projectile + Ready Dagger Dock -->
			<div class="relative w-full h-14 flex items-center justify-center">
				{#if isThrowing}
					<div
						style="transform: translateY(-{knifeFlightProgress * 90}px);"
						class="w-4 h-12 flex flex-col items-center pointer-events-none"
					>
						<div class="w-1.5 h-6 bg-gradient-to-t from-white to-cyan-300 rounded-t-full shadow-[0_0_12px_#22d3ee]"></div>
						<div class="w-4 h-1 bg-yellow-300 rounded-full"></div>
						<div class="w-1.5 h-5 bg-amber-500 rounded-b-sm"></div>
					</div>
				{:else if isPlaying}
					<div class="flex flex-col items-center animate-pulse">
						<span class="text-2xl">🗡️</span>
						<span class="text-[9px] font-black text-teal-300 uppercase tracking-widest">TEKAN LEMPAR / SPASI</span>
					</div>
				{:else}
					<span class="text-xs text-slate-400 font-bold">Tekan MULAI RONDE di bawah!</span>
				{/if}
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-teal-500 via-emerald-400 to-yellow-400 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-110 mb-3">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-emerald-300 to-yellow-300 animate-pulse">
						🗡️ MASTER BELATI AMJ! 🗡️
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-teal-300 font-bold">
						{knivesStuckCount} Tancapan Sempurna • Total {wonMultiplier}x
					</p>

					<div class="mt-4 px-8 py-4 bg-teal-950/90 border-2 border-teal-400 rounded-3xl shadow-[0_0_35px_rgba(20,184,166,0.8)]">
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

	<!-- Bottom Action & Betting Footer -->
	<footer class="relative z-20 bg-slate-950/95 border-t border-teal-500/20 px-3 py-3 backdrop-blur-md">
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
						onclick={startRound}
						class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-teal-500 via-emerald-400 to-yellow-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(20,184,166,0.55)] flex items-center justify-center gap-2 hover:scale-103 active:scale-95 transition-all cursor-pointer"
					>
						<Swords class="w-5 h-5" />
						<span>MULAI LEMPAR BELATI</span>
					</button>
				{:else}
					<button
						onclick={throwKnife}
						disabled={isThrowing}
						class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(245,158,11,0.6)] flex items-center justify-center gap-2 hover:scale-103 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
					>
						<Zap class="w-5 h-5 fill-black" />
						<span>LEMPAR BELATI! ({knivesRemaining})</span>
					</button>

					{#if knivesStuckCount > 0}
						<button
							onclick={cashOut}
							disabled={isThrowing}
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
