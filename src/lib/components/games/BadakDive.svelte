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
		Waves,
		ArrowUp
	} from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	type EntityKind = 'coin' | 'gem' | 'crown' | 'mine';

	interface AbyssEntity {
		id: number;
		kind: EntityKind;
		x: number; // % 0..110
		y: number; // % 8..92
		vx: number;
		emoji: string;
		value: number;
		label: string;
	}

	interface BubbleParticle {
		id: number;
		x: number;
		y: number;
		size: number;
		life: number;
	}

	interface FloatingTag {
		id: number;
		x: number;
		y: number;
		text: string;
		colorClass: string;
	}

	const MAX_MULT = 35.0;
	const SUB_X = 18; // % from left

	let isPlaying = $state(false);
	let isThrusting = $state(false);
	let subY = $state(50);
	let subVy = $state(0);
	let currentMultiplier = $state(1.0);
	let depthMeters = $state(0);
	let collectedCount = $state(0);

	let entities = $state<AbyssEntity[]>([]);
	let bubbles = $state<BubbleParticle[]>([]);
	let floatingTags = $state<FloatingTag[]>([]);

	let statusBadge = $state<string | null>(null);
	let isScreenShaking = $state(false);
	let showWinModal = $state(false);
	let wonAmount = $state(0);
	let wonMultiplier = $state(0);
	let wonDepth = $state(0);

	let currentProfit = $derived(Math.floor(slot.currentBet * currentMultiplier));
	let subPitchDeg = $derived(Math.max(-24, Math.min(24, subVy * 15)));

	let nextEntityId = 1;
	let spawnCooldown = 0;
	let bubbleCooldown = 0;
	let boostSoundAt = 0;
	let lastMineY = 50;
	let animFrame: number | null = null;

	onMount(() => {
		let lastTime = performance.now();

		const loop = (now: number) => {
			const dt = Math.min(32, now - lastTime) / 16.67;
			lastTime = now;

			if (isPlaying) {
				// Submarine vertical physics
				if (isThrusting) {
					subVy -= 0.115 * dt;
					if (now - boostSoundAt > 210) {
						boostSoundAt = now;
						sound.playSubBoost();
					}
				} else {
					subVy += 0.052 * dt;
				}

				subVy = Math.max(-1.45, Math.min(1.4, subVy));
				subY += subVy * dt;

				// Soft cushion at ocean ceiling & abyss floor
				if (subY < 9) {
					subY = 9;
					if (subVy < 0) subVy = 0.08;
				} else if (subY > 90) {
					subY = 90;
					if (subVy > 0) subVy = -0.08;
				}

				// Advance ocean depth
				depthMeters += 0.25 * dt;

				// Emit propeller bubbles
				bubbleCooldown -= dt;
				if (bubbleCooldown <= 0) {
					bubbleCooldown = isThrusting ? 3.5 : 7;
					const newBubble: BubbleParticle = {
						id: nextEntityId++,
						x: SUB_X - 5,
						y: subY + (Math.random() * 4 - 2),
						size: isThrusting ? 6 + Math.random() * 5 : 4 + Math.random() * 3,
						life: 1.0
					};
					bubbles = [...bubbles.slice(-18), newBubble];
				}

				// Move bubbles backward and fade
				bubbles = bubbles
					.map((b) => ({
						...b,
						x: b.x - 0.85 * dt,
						y: b.y - 0.28 * dt,
						life: b.life - 0.025 * dt
					}))
					.filter((b) => b.life > 0 && b.x > -5);

				// Spawn scrolling sea treasures & mines
				spawnCooldown -= dt;
				if (spawnCooldown <= 0) {
					const difficultyFactor = Math.min(0.65, depthMeters / 950);
					spawnCooldown = Math.max(24, 48 - difficultyFactor * 22);
					spawnEntity(difficultyFactor);
				}

				// Move entities & check collisions with submarine hitbox
				const remaining: AbyssEntity[] = [];
				let hitMine = false;
				let reachedCap = false;

				for (const ent of entities) {
					const nx = ent.x - ent.vx * dt;
					if (nx < -12) continue;

					const dx = nx - SUB_X;
					const dy = ent.y - subY;
					// Elliptical hitbox matching visual sub & item sizes in % space
					const hitThreshold = ent.kind === 'mine' ? 7.2 : 8.5;
					const dist = Math.hypot(dx * 0.85, dy);

					if (dist < hitThreshold) {
						if (ent.kind === 'mine') {
							hitMine = true;
							break;
						} else {
							collectedCount += 1;
							const nextMult = Math.min(
								MAX_MULT,
								Math.round((currentMultiplier + ent.value) * 10) / 10
							);
							currentMultiplier = nextMult;
							sound.playTreasureCollect();

							const tagColor =
								ent.kind === 'crown'
									? 'text-yellow-300 border-yellow-400'
									: ent.kind === 'gem'
										? 'text-fuchsia-300 border-fuchsia-400'
										: 'text-cyan-200 border-cyan-400';

							floatingTags = [
								...floatingTags.slice(-5),
								{
									id: nextEntityId++,
									x: SUB_X + 2,
									y: Math.max(12, subY - 6),
									text: `${ent.emoji} +${ent.value.toFixed(1)}x`,
									colorClass: tagColor
								}
							];

							if (nextMult >= MAX_MULT) {
								reachedCap = true;
								break;
							}
							continue;
						}
					}

					remaining.push({ ...ent, x: nx });
				}

				if (hitMine) {
					triggerMineExplosion();
				} else if (reachedCap) {
					entities = remaining;
					cashOut();
				} else {
					entities = remaining;
				}
			}

			animFrame = requestAnimationFrame(loop);
		};

		animFrame = requestAnimationFrame(loop);

		const onKeyDown = (e: KeyboardEvent) => {
			if (showWinModal || !isPlaying) return;
			if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
				e.preventDefault();
				isThrusting = true;
			}
		};

		const onKeyUp = (e: KeyboardEvent) => {
			if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
				isThrusting = false;
			}
		};

		const onWindowBlur = () => {
			isThrusting = false;
		};

		window.addEventListener('keydown', onKeyDown);
		window.addEventListener('keyup', onKeyUp);
		window.addEventListener('blur', onWindowBlur);

		return () => {
			if (animFrame) cancelAnimationFrame(animFrame);
			window.removeEventListener('keydown', onKeyDown);
			window.removeEventListener('keyup', onKeyUp);
			window.removeEventListener('blur', onWindowBlur);
		};
	});

	function spawnEntity(difficultyFactor: number) {
		const roll = Math.random();
		const baseSpeed = 0.62 + difficultyFactor * 0.55;

		let kind: EntityKind = 'coin';
		let emoji = '🪙';
		let value = 0.5;
		let label = '+0.5x';
		let y = 14 + Math.random() * 72;

		if (roll < 0.34) {
			kind = 'mine';
			emoji = '💣';
			value = 0;
			label = 'BAHAYA';
			// Avoid stacking two mines on the exact same vertical lane
			if (Math.abs(y - lastMineY) < 16) {
				y = y > 50 ? Math.max(14, y - 28) : Math.min(86, y + 28);
			}
			lastMineY = y;
		} else if (roll < 0.76) {
			kind = 'coin';
			emoji = '🪙';
			value = 0.5;
			label = '+0.5x';
		} else if (roll < 0.94) {
			kind = 'gem';
			emoji = '💎';
			value = 1.5;
			label = '+1.5x';
		} else {
			kind = 'crown';
			emoji = '👑';
			value = 5.0;
			label = '+5.0x';
		}

		entities = [
			...entities,
			{
				id: nextEntityId++,
				kind,
				x: 108,
				y,
				vx: baseSpeed + (kind === 'crown' ? 0.16 : Math.random() * 0.14),
				emoji,
				value,
				label
			}
		];
	}

	function triggerMineExplosion() {
		isPlaying = false;
		isThrusting = false;
		sound.playExplosion();
		isScreenShaking = true;
		setTimeout(() => (isScreenShaking = false), 450);
		statusBadge = '💥 RANJAU PALUNG MELEDAK! KAPAL RUSAK!';
	}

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

	function startDive() {
		if (isPlaying) return;
		if (slot.balance < slot.currentBet) {
			alert('Saldo virtual tidak mencukupi! Silakan isi saldo demo.');
			return;
		}

		slot.balance -= slot.currentBet;
		sound.playClick();
		sound.playSubBoost();

		subY = 50;
		subVy = 0;
		isThrusting = false;
		currentMultiplier = 1.0;
		depthMeters = 0;
		collectedCount = 0;
		entities = [];
		bubbles = [];
		floatingTags = [];
		spawnCooldown = 12;
		bubbleCooldown = 0;
		isPlaying = true;
		statusBadge = '🫧 TAHAN TOMBOL / SPASI UNTUK MENYELAM & KUMPULKAN HARTA!';
		setTimeout(() => {
			if (statusBadge?.startsWith('🫧')) statusBadge = null;
		}, 2000);
	}

	function cashOut() {
		if (!isPlaying || currentMultiplier <= 1.0) return;

		const finalMult = Math.min(MAX_MULT, currentMultiplier);
		const payout = Math.floor(slot.currentBet * finalMult);
		slot.balance += payout;

		isPlaying = false;
		isThrusting = false;

		if (finalMult >= 5.0) {
			sound.playSensational();
			sound.playHornStrike();
		} else {
			sound.playCashOut();
		}

		wonAmount = payout;
		wonMultiplier = finalMult;
		wonDepth = Math.floor(depthMeters);
		showWinModal = true;
	}

	function dismissWinModal() {
		showWinModal = false;
		sound.playClick();
	}

	function startThrust(e?: Event) {
		if (!isPlaying) return;
		e?.preventDefault();
		isThrusting = true;
	}

	function stopThrust() {
		isThrusting = false;
	}
</script>

<div class="fixed inset-0 z-50 flex flex-col bg-[#040c18] text-slate-100 select-none overflow-y-auto">
	<!-- Top Navigation Header -->
	<header class="relative z-20 flex items-center justify-between px-3 py-2.5 bg-slate-950/85 border-b border-cyan-500/30 backdrop-blur-md">
		<button
			onclick={() => {
				sound.playClick();
				onClose();
			}}
			class="flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-bold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg transition-all cursor-pointer shrink-0"
		>
			<ArrowLeft class="w-4 h-4" />
			<span class="hidden sm:inline">Lobby AMJ77</span>
			<span class="sm:hidden">Lobby</span>
		</button>

		<div class="flex flex-col items-center text-center px-2">
			<div class="flex items-center gap-1.5">
				<Waves class="w-4 h-4 text-cyan-400 animate-pulse" />
				<h1 class="text-sm md:text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-teal-200 to-amber-300">
					BADAK KAPAL SELAM PALUNG
				</h1>
			</div>
			<span class="text-[9px] text-slate-400 uppercase tracking-widest">AMJ ORIGINALS • MISI PALUNG 35X</span>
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
		<!-- Left Column: Badak Mascot & Treasure Legend -->
		<div class="flex flex-row lg:flex-col items-center justify-around lg:justify-center w-full lg:w-64 gap-4">
			<div class="scale-90 sm:scale-100 animate-mascot-float">
				<BadakMascot
					state={showWinModal ? 'celebrate' : statusBadge?.includes('MELEDAK') ? 'snort' : isPlaying && currentMultiplier > 1.0 ? 'strike' : 'idle'}
					multiplier={Math.floor(currentMultiplier)}
				/>
			</div>

			<div class="flex flex-col gap-1.5 p-3 bg-slate-900/90 border border-cyan-500/40 rounded-2xl w-full">
				<div class="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase mb-0.5">
					<span>Harta Palung</span>
					<span>Efek</span>
				</div>
				<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-800/80 text-xs font-mono font-black text-cyan-200">
					<span>🪙 Koin Dasar</span>
					<span class="text-emerald-300">+0.5x</span>
				</div>
				<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-800/80 text-xs font-mono font-black text-fuchsia-200">
					<span>💎 Permata Laut</span>
					<span class="text-fuchsia-300">+1.5x</span>
				</div>
				<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-amber-950/60 border border-amber-500/30 text-xs font-mono font-black text-yellow-200">
					<span>👑 Mahkota Raja</span>
					<span class="text-yellow-300">+5.0x</span>
				</div>
				<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-red-950/60 border border-red-500/30 text-xs font-mono font-black text-red-300">
					<span>💣 Ranjau Laut</span>
					<span>BOOM!</span>
				</div>
				<div class="mt-0.5 text-center text-[10px] font-bold text-cyan-400/80 uppercase tracking-wider">
					Batas Max: {MAX_MULT}x Auto Cashout
				</div>
			</div>
		</div>

		<!-- Center: Abyss Submarine Viewport -->
		<div class="relative flex flex-col items-center w-full max-w-xl {isScreenShaking ? 'animate-screen-rumble' : ''}">
			{#if statusBadge}
				<div class="mb-2 animate-float-up px-4 py-1.5 rounded-full bg-slate-950/95 border border-cyan-400 text-xs font-black text-cyan-200 shadow-xl text-center whitespace-nowrap">
					{statusBadge}
				</div>
			{/if}

			<div
				role="application"
				aria-label="Area kendali kapal selam"
				onpointerdown={startThrust}
				onpointerup={stopThrust}
				onpointerleave={stopThrust}
				onpointercancel={stopThrust}
				class="relative w-full h-[380px] sm:h-[420px] rounded-3xl bg-gradient-to-b from-[#072a47] via-[#04182e] to-[#020914] border-4 border-cyan-500/50 shadow-[0_0_45px_rgba(6,182,212,0.3)] overflow-hidden touch-none select-none cursor-pointer"
			>
				<!-- Ambient Ocean Light Rays & Sonar Grid -->
				<div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.18),transparent_70%)] pointer-events-none"></div>
				<div class="absolute inset-0 opacity-15 bg-[linear-gradient(to_right,#22d3ee_1px,transparent_1px),linear-gradient(to_bottom,#22d3ee_1px,transparent_1px)] [background-size:36px_36px] pointer-events-none"></div>

				<!-- Top HUD Inside Viewport -->
				<div class="absolute top-3 inset-x-4 flex items-center justify-between z-20 text-xs font-bold pointer-events-none">
					<span class="px-2.5 py-1 rounded-full bg-slate-950/80 border border-cyan-500/40 text-cyan-300 font-mono">
						Kedalaman: {Math.floor(depthMeters)}m • Harta: {collectedCount}
					</span>
					<span class="px-2.5 py-1 rounded-full bg-slate-950/80 border border-amber-400/40 text-amber-300 font-mono">
						{currentMultiplier.toFixed(1)}x ({formatIDR(currentProfit)})
					</span>
				</div>

				<!-- Seabed Silhouette -->
				<div class="absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-slate-950 via-cyan-950/60 to-transparent border-t border-cyan-500/20 pointer-events-none"></div>

				<!-- Propeller Bubbles -->
				{#each bubbles as bubble (bubble.id)}
					<div
						style="left: {bubble.x}%; top: {bubble.y}%; width: {bubble.size}px; height: {bubble.size}px; opacity: {bubble.life};"
						class="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-200/80 bg-cyan-300/25 pointer-events-none"
					></div>
				{/each}

				<!-- Cyber Rhino Submarine -->
				<div
					style="left: {SUB_X}%; top: {subY}%; transform: translate(-50%, -50%) rotate({subPitchDeg}deg);"
					class="absolute z-10 pointer-events-none transition-transform duration-75"
				>
					<div class="relative flex items-center justify-center">
						{#if isThrusting && isPlaying}
							<div class="absolute -bottom-3 w-7 h-4 rounded-full bg-cyan-400/70 blur-sm animate-pulse"></div>
						{/if}
						<svg viewBox="0 0 110 64" class="w-20 sm:w-24 h-auto drop-shadow-[0_0_16px_rgba(34,211,238,0.75)]">
							<!-- Spinning Propeller -->
							<rect x="4" y="25" width="7" height="14" rx="3" fill="#94a3b8" />
							<ellipse cx="6" cy="22" rx="3" ry="8" fill="#22d3ee" opacity="0.85" />
							<ellipse cx="6" cy="42" rx="3" ry="8" fill="#22d3ee" opacity="0.85" />
							<!-- Submarine Hull -->
							<ellipse cx="52" cy="34" rx="36" ry="20" fill="#0f172a" stroke="#22d3ee" stroke-width="3" />
							<!-- Top Conning Tower -->
							<path d="M36 16 L43 6 L61 6 L66 16 Z" fill="#0891b2" stroke="#67e8f9" stroke-width="2" />
							<line x1="52" y1="6" x2="52" y2="1" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" />
							<circle cx="52" cy="2" r="2.5" fill="#fde047" />
							<!-- Glowing Cockpit Window -->
							<circle cx="62" cy="33" r="11" fill="#0284c7" stroke="#fde047" stroke-width="2.5" />
							<circle cx="64" cy="32" r="6" fill="#e0f2fe" opacity="0.85" />
							<!-- Golden Rhino Ram Horn -->
							<path d="M84 28 L107 20 L92 38 Z" fill="#fbbf24" stroke="#fef08a" stroke-width="1.5" />
							<path d="M80 23 L90 17 L86 27 Z" fill="#f59e0b" />
							<!-- Side Stripe -->
							<rect x="24" y="34" width="24" height="5" rx="2.5" fill="#fbbf24" opacity="0.9" />
						</svg>
					</div>
				</div>

				<!-- Scrolling Treasures & Sea Mines -->
				{#each entities as ent (ent.id)}
					<div
						style="left: {ent.x}%; top: {ent.y}%;"
						class="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none flex flex-col items-center"
					>
						{#if ent.kind === 'mine'}
							<div class="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-red-950/90 border-2 border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.85)] flex items-center justify-center text-xl sm:text-2xl animate-pulse">
								{ent.emoji}
							</div>
						{:else}
							<div
								class="px-2 py-1 rounded-2xl border shadow-lg flex items-center gap-1 {
									ent.kind === 'crown'
										? 'bg-amber-950/90 border-yellow-300 shadow-[0_0_20px_rgba(250,204,21,0.8)]'
										: ent.kind === 'gem'
											? 'bg-fuchsia-950/90 border-fuchsia-400 shadow-[0_0_16px_rgba(217,70,239,0.7)]'
											: 'bg-cyan-950/85 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.5)]'
								}"
							>
								<span class="text-lg sm:text-xl leading-none">{ent.emoji}</span>
								<span class="text-[10px] font-black font-mono text-white">{ent.label}</span>
							</div>
						{/if}
					</div>
				{/each}

				<!-- Floating Multiplier Gain Popups -->
				{#each floatingTags as tag (tag.id)}
					<div
						style="left: {tag.x}%; top: {tag.y}%;"
						class="absolute z-20 -translate-x-1/2 animate-float-up px-2.5 py-0.5 rounded-full bg-slate-950/90 border text-xs font-black font-mono pointer-events-none {tag.colorClass}"
					>
						{tag.text}
					</div>
				{/each}

				<!-- Idle Overlay Hint -->
				{#if !isPlaying}
					<div class="absolute inset-0 bg-slate-950/45 flex items-center justify-center pointer-events-none p-4">
						<div class="px-5 py-3 rounded-2xl bg-slate-950/90 border border-cyan-500/40 text-center max-w-xs">
							<p class="text-xs sm:text-sm font-black text-cyan-300 uppercase tracking-wider">
								Siap Menyelam ke Palung Cyber!
							</p>
							<p class="mt-1 text-[11px] text-slate-300">
								Klik/tahan layar atau spasi untuk menyalakan pendorong naik & hindari ranjau 💣
							</p>
						</div>
					</div>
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
				<div class="absolute w-80 h-80 rounded-full bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-400 blur-3xl opacity-50 animate-pulse pointer-events-none"></div>

				<div class="relative z-10 flex flex-col items-center w-full">
					<div class="scale-110 mb-3">
						<BadakMascot state="celebrate" />
					</div>

					<h2 class="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-teal-200 to-yellow-300 animate-pulse">
						🌊 HARTA PALUNG AMJ! 🌊
					</h2>

					<p class="mt-1 text-xs uppercase tracking-widest text-cyan-300 font-bold">
						Kedalaman {wonDepth}m • Pengali {wonMultiplier.toFixed(1)}x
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
						onclick={startDive}
						class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(6,182,212,0.5)] flex items-center justify-center gap-2 hover:scale-103 active:scale-95 transition-all cursor-pointer"
					>
						<Waves class="w-5 h-5" />
						<span>MULAI MENYELAM</span>
					</button>
				{:else}
					<button
						onpointerdown={startThrust}
						onpointerup={stopThrust}
						onpointerleave={stopThrust}
						onpointercancel={stopThrust}
						class="flex-1 max-w-sm py-3.5 px-6 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_0_25px_rgba(56,189,248,0.65)] flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer touch-none {isThrusting ? 'ring-2 ring-white brightness-110' : ''}"
					>
						<ArrowUp class="w-5 h-5" />
						<span>TAHAN: NAIK! (SPASI)</span>
					</button>

					{#if currentMultiplier > 1.0}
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
