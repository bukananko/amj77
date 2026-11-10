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
		LockOpen,
		KeyRound
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	const RING_CONFIGS = [
		{ level: 1, label: 'PIN 1 (LUAR)', mult: 1.6, radius: 102, zoneDeg: 68, speed: 2.5 },
		{ level: 2, label: 'PIN 2 (TENGAH)', mult: 3.6, radius: 82, zoneDeg: 52, speed: 3.2 },
		{ level: 3, label: 'PIN 3 (DALAM)', mult: 10.0, radius: 62, zoneDeg: 40, speed: 3.9 },
		{ level: 4, label: 'BRANKAS INTI', mult: 40.0, radius: 42, zoneDeg: 30, speed: 4.6 }
	];

	let isPlaying = $state(false);
	let currentRingIdx = $state(0); // 0..3
	let unlockedPins = $state(0);
	let needleDeg = $state(0);
	let targetAngles = $state<number[]>([40, 190, 290, 110]);
	let needleDir = $state<1 | -1>(1);

	let statusBadge = $state<string | null>(null);
	let alarmFlash = $state(false);
	let vaultOpened = $state(false);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let wonMultiplier = $state(0);

	let activeConfig = $derived(RING_CONFIGS[Math.min(currentRingIdx, 3)]);
	let currentMultiplier = $derived(
		unlockedPins > 0 ? RING_CONFIGS[unlockedPins - 1].mult : 1.0
	);
	let currentProfit = $derived(Math.floor(slot.currentBet * currentMultiplier));

	let animFrame: number | null = null;

	onMount(() => {
		let lastTime = performance.now();
		const loop = (now: number) => {
			const dt = Math.min(32, now - lastTime) / 16.67;
			lastTime = now;

			if (isPlaying && !vaultOpened) {
				needleDeg = (needleDeg + activeConfig.speed * needleDir * dt + 360) % 360;
			}
			animFrame = requestAnimationFrame(loop);
		};
		animFrame = requestAnimationFrame(loop);

		const onKey = (e: KeyboardEvent) => {
			if (showWinModal) return;
			if (e.key === ' ' && isPlaying) {
				e.preventDefault();
				attemptUnlock();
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

	function startHeist() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo demo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();

		targetAngles = [
			Math.floor(Math.random() * 300) + 20,
			Math.floor(Math.random() * 300) + 20,
			Math.floor(Math.random() * 300) + 20,
			Math.floor(Math.random() * 300) + 20
		];

		currentRingIdx = 0;
		unlockedPins = 0;
		needleDeg = 0;
		needleDir = 1;
		vaultOpened = false;
		alarmFlash = false;
		isPlaying = true;
		statusBadge = '🔓 TEKAN KUNCI SAAT JARUM DI ZONA HIJAU!';
		setTimeout(() => {
			if (statusBadge?.startsWith('🔓')) statusBadge = null;
		}, 1600);
	}

	function attemptUnlock() {
		if (!isPlaying || vaultOpened || showWinModal) return;

		const cfg = activeConfig;
		const startDeg = targetAngles[currentRingIdx];
		const rel = ((needleDeg - startDeg) % 360 + 360) % 360;
		// Include slight 3-degree fairness tolerance on edges
		const hit = rel <= cfg.zoneDeg + 3 || rel >= 357;

		if (hit) {
			sound.playLockClick();
			unlockedPins = currentRingIdx + 1;
			needleDir = needleDir === 1 ? -1 : 1;

			if (unlockedPins >= 4) {
				// ALL 4 PINS UNLOCKED — JACKPOT BREACH!
				vaultOpened = true;
				cashOut();
			} else {
				currentRingIdx += 1;
				statusBadge = `✅ PIN ${unlockedPins} TERBUKA! (${RING_CONFIGS[unlockedPins - 1].mult}x)`;
			}
		} else {
			// Alarm tripped!
			sound.playAlarm();
			alarmFlash = true;
			isPlaying = false;
			statusBadge = '🚨 ALARM BERBUNYI! BRANKAS TERKUNCI!';
			setTimeout(() => {
				alarmFlash = false;
			}, 700);
		}
	}

	function cashOut() {
		if (!isPlaying || unlockedPins === 0) return;
		const payout = Math.floor(slot.currentBet * currentMultiplier);
		slot.balance += payout;
		isPlaying = false;

		if (unlockedPins >= 3) {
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

<div class="fixed inset-0 z-50 flex flex-col bg-[#060d14] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-sky-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 rounded-lg transition-all cursor-pointer shrink-0"
		>
			<ArrowLeft class="w-4 h-4" />
			<span class="hidden sm:inline">Lobby AMJ77</span>
			<span class="sm:hidden">Lobby</span>
		</button>

		<div class="flex flex-col items-center text-center px-2">
			<div class="flex items-center gap-1.5">
				<LockOpen class="w-4 h-4 text-sky-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-200 to-amber-300">
					BOBOL BRANKAS BADAK VIP
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • CYBER LOCKPICK 40X</span>
		</div>

		<div class="flex items-center gap-2">
			<button
				onclick={() => {
					sound.toggleMute();
					sound.playClick();
				}}
				class="p-2 text-slate-300 hover:text-sky-300 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer"
			>
				{#if sound.isMuted}
					<VolumeX class="w-4 h-4 text-red-400" />
				{:else}
					<Volume2 class="w-4 h-4 text-emerald-400" />
				{/if}
			</button>

			<div class="flex flex-col items-end px-3 py-1 bg-sky-950/40 border border-sky-500/40 rounded-lg">
				<span class="text-[9px] uppercase tracking-wider text-sky-400/80 font-bold">Saldo Virtual</span>
				<span class="text-xs md:text-sm font-black text-yellow-300 font-mono">
					{formatIDR(slot.balance)}
				</span>
			</div>
		</div>
	</header>

	<!-- Main Arena -->
	<main class="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-5 max-w-5xl mx-auto w-full gap-6">
		<!-- Left Column: Badak Mascot & Vault Pin Ladder -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : alarmFlash ? 'snort' : isPlaying && unlockedPins > 0 ? 'strike' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<div class="flex flex-col gap-1.5 p-3 bg-slate-900/90 border border-sky-500/40 rounded-2xl w-full">
				<span class="text-[10px] font-black uppercase text-center text-sky-300 tracking-wider mb-0.5">Tingkat Kunci Brankas</span>
				{#each RING_CONFIGS as cfg, idx}
					<div
						class="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono font-black transition-all {
							idx < unlockedPins
								? 'bg-emerald-950/80 border border-emerald-400/60 text-emerald-300'
								: idx === currentRingIdx && isPlaying
									? 'bg-sky-500 text-slate-950 scale-105 shadow-md animate-pulse'
									: 'bg-slate-800/80 text-slate-400'
						}"
					>
						<span>{idx < unlockedPins ? '🔓' : '🔒'} {cfg.label}</span>
						<span>{cfg.mult}x</span>
					</div>
				{/each}
			</div>
		</div>

		<!-- Center: 4-Ring Cyber Combination Dial -->
		<div class="relative flex flex-col items-center justify-center w-full max-w-md {alarmFlash ? 'animate-screen-rumble' : ''}">
			{#if statusBadge}
				<div class="mb-3 animate-float-up px-4 py-1.5 rounded-full bg-slate-950/95 border {alarmFlash ? 'border-red-500 text-red-300' : 'border-sky-400 text-sky-200'} text-xs sm:text-sm font-black shadow-xl text-center">
					{statusBadge}
				</div>
			{/if}

			<div
				class="relative w-72 h-72 sm:w-80 sm:h-80 rounded-3xl bg-gradient-to-b from-slate-900 via-[#0b1622] to-slate-950 border-4 {
					alarmFlash
						? 'border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.7)]'
						: vaultOpened
							? 'border-amber-400 shadow-[0_0_55px_rgba(245,158,11,0.75)]'
							: 'border-sky-500/50 shadow-[0_0_45px_rgba(14,165,233,0.25)]'
				} flex items-center justify-center p-4 transition-all"
			>
				<!-- SVG Concentric Lock Rings + Moving Radar Needle -->
				<svg viewBox="0 0 260 260" class="w-full h-full overflow-visible">
					{#each RING_CONFIGS as cfg, idx}
						{@const circ = 2 * Math.PI * cfg.radius}
						{@const arcLen = (cfg.zoneDeg / 360) * circ}
						{@const isUnlocked = idx < unlockedPins}
						{@const isActive = isPlaying && idx === currentRingIdx && !vaultOpened}

						<!-- Base Metallic Track -->
						<circle
							cx="130"
							cy="130"
							r={cfg.radius}
							fill="none"
							stroke={isUnlocked ? '#10b981' : isActive ? '#334155' : '#1e293b'}
							stroke-width="11"
							opacity={isUnlocked ? '0.9' : '0.85'}
						/>

						<!-- Target Sweet Spot Zone Arc (Active Ring) -->
						{#if isActive}
							<circle
								cx="130"
								cy="130"
								r={cfg.radius}
								fill="none"
								stroke="#22c55e"
								stroke-width="12"
								stroke-dasharray="{arcLen} {circ}"
								stroke-linecap="round"
								transform="rotate({targetAngles[idx] - 90} 130 130)"
								class="filter drop-shadow-[0_0_8px_#22c55e]"
							/>
						{/if}
					{/each}

					<!-- Central Armored Vault Hub -->
					<circle
						cx="130"
						cy="130"
						r="24"
						fill={vaultOpened ? '#facc15' : '#0f172a'}
						stroke={alarmFlash ? '#ef4444' : '#38bdf8'}
						stroke-width="3"
					/>
					<text
						x="130"
						y="135"
						text-anchor="middle"
						font-size="18"
					>
						{vaultOpened ? '💰' : alarmFlash ? '🚨' : '🔐'}
					</text>

					<!-- Sweeping Laser Lockpick Needle -->
					{#if isPlaying && !vaultOpened}
						<g transform="rotate({needleDeg} 130 130)">
							<line
								x1="130"
								y1="130"
								x2="130"
								y2={130 - activeConfig.radius - 10}
								stroke="#facc15"
								stroke-width="4"
								stroke-linecap="round"
								class="filter drop-shadow-[0_0_6px_#fde047]"
							/>
							<circle
								cx="130"
								cy={130 - activeConfig.radius}
								r="6"
								fill="#ffffff"
								stroke="#f59e0b"
								stroke-width="2.5"
							/>
						</g>
					{/if}
				</svg>
			</div>

			<div class="mt-3 text-center text-xs text-slate-400 font-bold">
				{#if isPlaying}
					<span>Profit Siap Tarik: <strong class="text-emerald-400 font-mono text-sm">{formatIDR(currentProfit)} ({currentMultiplier}x)</strong></span>
				{:else}
					<span>Tekan <strong class="text-sky-300">KUNCI PIN</strong> (atau <strong class="text-amber-300">Spasi</strong>) tepat di zona hijau!</span>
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-110 mb-3">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-200 to-yellow-300 animate-pulse">
						{vaultOpened ? '💰 BRANKAS JEBOL TOTAL! 💰' : '🔓 PERETAS BRANKAS! 🔓'}
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-sky-300 font-bold">
						{unlockedPins} / 4 Kunci Terbuka • Pengali {wonMultiplier}x
					</p>

					<div class="mt-4 px-8 py-4 bg-sky-950/90 border-2 border-sky-400 rounded-3xl shadow-[0_0_35px_rgba(14,165,233,0.8)]">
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
	<footer class="relative z-20 bg-slate-950/95 border-t border-sky-500/20 px-3 py-3 backdrop-blur-md">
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
						onclick={startHeist}
						class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(14,165,233,0.5)] flex items-center justify-center gap-2 hover:scale-103 active:scale-95 transition-all cursor-pointer"
					>
						<KeyRound class="w-5 h-5" />
						<span>MULAI BOBOL BRANKAS</span>
					</button>
				{:else}
					<button
						onclick={attemptUnlock}
						class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(245,158,11,0.65)] flex items-center justify-center gap-2 hover:scale-103 active:scale-95 transition-all cursor-pointer"
					>
						<LockOpen class="w-5 h-5" />
						<span>KUNCI PIN {currentRingIdx + 1}!</span>
					</button>

					{#if unlockedPins > 0}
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
