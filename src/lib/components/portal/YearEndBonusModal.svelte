<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { slot } from '#lib/slot/slotEngine.svelte.js';
	import { sound } from '#lib/audio/soundEngine.js';
	import BadakMascot from '#lib/components/mascot/BadakMascot.svelte';
	import {
		X,
		Gift,
		Sparkles,
		Flame,
		Trophy,
		CheckCircle2,
		Play,
		Calendar
	} from '@lucide/svelte';

	let {
		onClose,
		onClaimed
	}: {
		onClose: () => void;
		onClaimed?: () => void;
	} = $props();

	const BONUS_AMOUNT = 20260000;
	const CLAIM_KEY = 'amj77_yearend_bonus_2026_claimed';

	let dialogEl: HTMLDialogElement;
	let isClaimed = $state(false);
	let justClaimed = $state(false);

	function formatIDR(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}

	onMount(() => {
		try {
			isClaimed = window.localStorage.getItem(CLAIM_KEY) === '1';
		} catch {
			isClaimed = false;
		}

		if (dialogEl && !dialogEl.open) {
			dialogEl.showModal();
		}

		// Light-dismiss fallback for browsers without native <dialog closedby="any">
		if (dialogEl && !('closedBy' in HTMLDialogElement.prototype)) {
			const isOutside = (e: PointerEvent) => {
				const r = dialogEl.getBoundingClientRect();
				return (
					e.clientX < r.left ||
					e.clientX > r.right ||
					e.clientY < r.top ||
					e.clientY > r.bottom
				);
			};

			let pressedOutside = false;
			const onPointerDown = (e: PointerEvent) => {
				pressedOutside = isOutside(e);
			};
			const onPointerUp = (e: PointerEvent) => {
				if (pressedOutside && isOutside(e)) {
					dialogEl.close();
				}
			};

			dialogEl.addEventListener('pointerdown', onPointerDown);
			dialogEl.addEventListener('pointerup', onPointerUp);

			return () => {
				dialogEl.removeEventListener('pointerdown', onPointerDown);
				dialogEl.removeEventListener('pointerup', onPointerUp);
			};
		}
	});

	function requestClose() {
		sound.playClick();
		dialogEl?.close();
	}

	function handleDialogClose() {
		if (dialogEl) {
			dialogEl.returnValue = '';
		}
		onClose();
	}

	function handleClaimBonus() {
		if (isClaimed) return;
		slot.depositDemo(BONUS_AMOUNT);
		sound.playSensational();
		sound.playHornStrike();
		isClaimed = true;
		justClaimed = true;
		try {
			window.localStorage.setItem(CLAIM_KEY, '1');
		} catch {
			// Ignore storage quota errors
		}
		onClaimed?.();
	}
</script>

<!-- Native top-layer modal dialog (focus containment, Esc & light-dismiss built in) -->
<dialog
	bind:this={dialogEl}
	closedby="any"
	aria-labelledby="yearend-bonus-title"
	onclose={handleDialogClose}
	class="yearend-dialog m-auto w-[min(94vw,32rem)] max-h-[92vh] bg-transparent p-0 border-0 text-slate-100 select-none overflow-visible"
>
	<div class="relative w-full max-h-[92vh] flex flex-col bg-slate-950 border-2 border-amber-400/70 rounded-3xl shadow-[0_0_60px_rgba(245,158,11,0.4)] overflow-hidden">
		<!-- Ambient Festive Glow -->
		<div class="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-56 rounded-full bg-gradient-to-r from-red-600/40 via-amber-400/40 to-yellow-300/35 blur-3xl pointer-events-none"></div>

		<!-- Header -->
		<header class="relative z-10 shrink-0 flex items-center justify-between px-4 py-3 bg-gradient-to-r from-red-950/90 via-amber-950/85 to-slate-950 border-b border-amber-500/40">
			<div class="flex items-center gap-2">
				<div class="p-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-yellow-300">
					<Gift class="w-4 h-4 animate-bounce" />
				</div>
				<div class="flex items-center gap-1.5 flex-wrap">
					<span class="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-red-600/30 border border-red-400/60 text-red-200 flex items-center gap-1">
						<Calendar class="w-3 h-3 text-amber-300" />
						<span>SPESIAL AKHIR TAHUN 2026</span>
					</span>
				</div>
			</div>

			<button
				type="button"
				onclick={requestClose}
				aria-label="Tutup dialog bonus akhir tahun"
				class="p-1.5 text-slate-300 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-700 rounded-lg cursor-pointer transition-colors"
			>
				<X class="w-4 h-4" />
			</button>
		</header>

		<!-- Scrollable Body -->
		<div class="relative z-10 p-5 sm:p-6 space-y-4 overflow-y-auto text-center">
			<!-- Mascot Spotlight -->
			<div class="flex justify-center -my-2">
				<div class="scale-90 sm:scale-100 animate-mascot-float">
					<BadakMascot state={isClaimed ? 'celebrate' : 'strike'} multiplier={2026} size="md" />
				</div>
			</div>

			<!-- Headline -->
			<div class="space-y-1">
				<div class="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-amber-300">
					<Flame class="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
					<span>PESTA JACKPOT TUTUP TAHUN AMJ77</span>
					<Flame class="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
				</div>
				<h2
					id="yearend-bonus-title"
					class="text-2xl sm:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-amber-300 to-orange-400"
				>
					BONUS AKHIR TAHUN 2026!
				</h2>
				<p class="text-xs sm:text-sm text-slate-300 max-w-sm mx-auto">
					Rayakan penghujung tahun bersama Dewa Badak AMJ77! Klaim saldo spesial untuk menjelajahi seluruh 18 game arcade unik.
				</p>
			</div>

			<!-- Grand Prize Highlight Box -->
			<div class="p-4 rounded-2xl bg-gradient-to-br from-amber-950/70 via-slate-900 to-red-950/50 border-2 border-yellow-400/70 shadow-[0_0_30px_rgba(250,204,21,0.25)] space-y-2">
				<span class="text-[10px] font-black uppercase tracking-widest text-amber-300">
					HADIAH SALDO VIRTUAL SPESIAL
				</span>
				<div class="text-3xl sm:text-4xl font-black text-yellow-300 font-mono tracking-tight drop-shadow-[0_2px_10px_rgba(250,204,21,0.5)]">
					+{formatIDR(BONUS_AMOUNT)}
				</div>
				<div class="flex items-center justify-center gap-3 pt-1 text-[11px] font-bold text-slate-300">
					<span class="flex items-center gap-1 text-emerald-300">
						<Trophy class="w-3.5 h-3.5" />
						<span>18 Game Unik</span>
					</span>
					<span class="text-slate-600">•</span>
					<span class="flex items-center gap-1 text-amber-200">
						<Sparkles class="w-3.5 h-3.5" />
						<span>RTP Live 99%</span>
					</span>
				</div>
			</div>

			<!-- Claim Status / CTA Actions -->
			{#if justClaimed}
				<div class="flex items-center justify-center gap-2 p-3 rounded-xl bg-emerald-950/90 border border-emerald-400/60 text-xs font-black text-emerald-200 animate-in fade-in">
					<CheckCircle2 class="w-4 h-4 text-emerald-400 shrink-0" />
					<span>Bonus {formatIDR(BONUS_AMOUNT)} berhasil ditambahkan ke Saldo Virtual!</span>
				</div>
			{/if}

			<div class="space-y-2 pt-1">
				{#if !isClaimed}
					<!-- svelte-ignore a11y_autofocus -->
					<button
						type="button"
						autofocus
						onclick={handleClaimBonus}
						class="w-full py-3.5 px-5 rounded-2xl font-black text-sm sm:text-base tracking-wide uppercase bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-400 hover:brightness-110 text-slate-950 shadow-[0_0_28px_rgba(245,158,11,0.65)] hover:scale-102 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
					>
						<Gift class="w-5 h-5" />
						<span>KLAIM BONUS AKHIR TAHUN</span>
					</button>
				{:else}
					<a
						href={resolve('/play/[id]', { id: 'gates-of-badak' })}
						onclick={() => {
							sound.playClick();
							dialogEl?.close();
						}}
						class="w-full py-3.5 px-5 rounded-2xl font-black text-sm sm:text-base tracking-wide uppercase bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 hover:brightness-110 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.55)] hover:scale-102 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
					>
						<Play class="w-4 h-4 fill-slate-950" />
						<span>LANGSUNG MAIN GATES OF BADAK</span>
					</a>
				{/if}

				<button
					type="button"
					onclick={requestClose}
					class="w-full py-2 px-4 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 transition-colors cursor-pointer"
				>
					{isClaimed ? 'Kembali ke Lobby AMJ77' : 'Nanti Saja, Masuk Lobby'}
				</button>
			</div>
		</div>
	</div>
</dialog>

<style>
	dialog.yearend-dialog:modal {
		overscroll-behavior: contain;
	}
	dialog.yearend-dialog::backdrop {
		background-color: rgba(2, 6, 23, 0.85);
		backdrop-filter: blur(6px);
		overflow: hidden;
		overscroll-behavior: contain;
	}
</style>
