<script lang="ts">
	import { slot } from '../../slot/slotEngine.svelte';
	import { sound } from '../../audio/soundEngine';
	import { X, Wallet, Check, QrCode, RefreshCcw, Sparkles } from '@lucide/svelte';

	let { onClose }: { onClose: () => void } = $props();

	let successMessage = $state<string | null>(null);

	const topupOptions = [
		{ label: '+Rp 1.000.000', amount: 1000000 },
		{ label: '+Rp 5.000.000', amount: 5000000 },
		{ label: '+Rp 25.000.000', amount: 25000000 },
		{ label: '+Rp 100.000.000 (VIP)', amount: 100000000 }
	];

	function handleTopup(amount: number) {
		slot.depositDemo(amount);
		successMessage = `Berhasil menambah saldo virtual sebesar Rp ${amount.toLocaleString('id-ID')}!`;
		setTimeout(() => {
			successMessage = null;
		}, 3000);
	}

	function handleReset() {
		slot.resetDemo();
		successMessage = 'Saldo virtual telah di-reset ke default Rp 10.000.000!';
		setTimeout(() => {
			successMessage = null;
		}, 3000);
	}
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 select-none">
	<div class="relative w-full max-w-md bg-slate-950 border-2 border-amber-500/50 rounded-2xl shadow-[0_0_40px_rgba(234,179,8,0.35)] overflow-hidden">
		<!-- Modal Header -->
		<div class="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/80 border-b border-amber-500/30">
			<div class="flex items-center gap-2">
				<Wallet class="w-5 h-5 text-amber-400" />
				<div>
					<h3 class="text-sm sm:text-base font-black text-amber-300">ISI SALDO VIRTUAL AMJ77</h3>
					<p class="text-[10px] text-slate-400">Isi ulang koin instan tanpa ribet 100% gratis</p>
				</div>
			</div>
			<button
				onclick={() => {
					sound.playClick();
					onClose();
				}}
				class="p-1.5 text-slate-400 hover:text-white bg-slate-900 rounded-lg cursor-pointer transition-colors"
			>
				<X class="w-5 h-5" />
			</button>
		</div>

		<!-- Body -->
		<div class="p-5 space-y-4">
			<!-- Current Balance Card -->
			<div class="p-3 bg-slate-900 border border-amber-500/40 rounded-xl flex items-center justify-between">
				<div>
					<span class="text-[10px] font-bold uppercase text-slate-400">Saldo Virtual Aktif</span>
					<div class="text-lg font-black text-amber-300 font-mono">
						Rp {slot.balance.toLocaleString('id-ID')}
					</div>
				</div>
				<button
					onclick={handleReset}
					class="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg cursor-pointer transition-all"
					title="Reset ke Rp 10.000.000"
				>
					<RefreshCcw class="w-3.5 h-3.5 text-amber-400" />
					<span>Reset</span>
				</button>
			</div>

			<!-- Success Banner -->
			{#if successMessage}
				<div class="flex items-center gap-2 p-3 bg-emerald-950/90 border border-emerald-500/60 rounded-xl text-xs text-emerald-300 animate-in fade-in">
					<Check class="w-4 h-4 text-emerald-400 shrink-0" />
					<span>{successMessage}</span>
				</div>
			{/if}

			<!-- Method Selector Badge -->
			<div class="flex items-center gap-2 text-xs font-bold text-slate-300">
				<QrCode class="w-4 h-4 text-amber-400" />
				<span>PILIH NOMINAL INSTANT TOP-UP:</span>
			</div>

			<!-- Quick Top-up Grid -->
			<div class="grid grid-cols-2 gap-2.5">
				{#each topupOptions as opt}
					<button
						onclick={() => handleTopup(opt.amount)}
						class="py-3 px-2 bg-gradient-to-b from-slate-900 to-slate-950 hover:from-amber-950/60 hover:to-slate-900 border border-slate-800 hover:border-amber-400/80 rounded-xl text-center text-xs font-black text-amber-200 hover:text-yellow-300 transition-all cursor-pointer shadow-sm group active:scale-95"
					>
						<div class="flex items-center justify-center gap-1">
							<Sparkles class="w-3 h-3 text-amber-400 group-hover:rotate-12 transition-transform" />
							<span>{opt.label}</span>
						</div>
						<span class="text-[9px] text-slate-400 font-normal block mt-0.5">Kredit Instan</span>
					</button>
				{/each}
			</div>

			<p class="text-[10px] text-center text-slate-400 border-t border-slate-800/80 pt-3">
				AMJ77 adalah aplikasi simulasi game arcade kasino untuk hiburan. Tidak ada penarikan atau deposit uang sungguhan.
			</p>
		</div>
	</div>
</div>
