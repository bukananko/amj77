<script lang="ts">
	import { onMount } from 'svelte';
	import { Trophy, Flame } from '@lucide/svelte';

	// Running Jackpot Values
	let grand = $state(8874250000);
	let major = $state(1240890000);
	let minor = $state(345670000);
	let mini = $state(89450000);

	onMount(() => {
		const interval = setInterval(() => {
			grand += Math.floor(Math.random() * 850) + 120;
			major += Math.floor(Math.random() * 450) + 80;
			minor += Math.floor(Math.random() * 200) + 40;
			mini += Math.floor(Math.random() * 80) + 15;
		}, 600);

		return () => clearInterval(interval);
	});

	function formatCurrency(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}
</script>

<div class="w-full bg-gradient-to-r from-amber-950/60 via-slate-900 to-amber-950/60 border-y border-amber-500/30 py-3 px-2 sm:px-4">
	<div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
		<!-- Jackpot Badge Label -->
		<div class="flex items-center gap-2">
			<div class="p-1.5 rounded-lg bg-amber-500/20 text-yellow-400 border border-amber-500/40">
				<Trophy class="w-5 h-5 animate-bounce" />
			</div>
			<div>
				<div class="flex items-center gap-1">
					<Flame class="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
					<span class="text-xs font-black tracking-wider text-amber-300 uppercase">
						AMJ77 PROGRESSIVE JACKPOT
					</span>
				</div>
				<p class="text-[10px] text-slate-400">Total akumulasi jackpot berjalan secara real-time</p>
			</div>
		</div>

		<!-- Jackpot Tier Cards Grid -->
		<div class="grid grid-cols-2 lg:grid-cols-4 gap-2 w-full md:w-auto">
			<!-- GRAND -->
			<div class="flex flex-col items-center px-3 py-1.5 bg-gradient-to-b from-amber-500/20 to-slate-900/90 border border-yellow-400/60 rounded-xl shadow-[0_0_15px_rgba(234,179,8,0.25)]">
				<span class="text-[9px] font-black tracking-widest text-yellow-400 uppercase">GRAND</span>
				<span class="text-xs sm:text-sm font-black text-white font-mono">
					{formatCurrency(grand)}
				</span>
			</div>

			<!-- MAJOR -->
			<div class="flex flex-col items-center px-3 py-1.5 bg-slate-900/80 border border-amber-500/40 rounded-xl">
				<span class="text-[9px] font-black tracking-widest text-amber-300 uppercase">MAJOR</span>
				<span class="text-xs sm:text-sm font-black text-amber-200 font-mono">
					{formatCurrency(major)}
				</span>
			</div>

			<!-- MINOR -->
			<div class="flex flex-col items-center px-3 py-1.5 bg-slate-900/80 border border-cyan-500/40 rounded-xl">
				<span class="text-[9px] font-black tracking-widest text-cyan-300 uppercase">MINOR</span>
				<span class="text-xs sm:text-sm font-black text-cyan-200 font-mono">
					{formatCurrency(minor)}
				</span>
			</div>

			<!-- MINI -->
			<div class="flex flex-col items-center px-3 py-1.5 bg-slate-900/80 border border-purple-500/40 rounded-xl">
				<span class="text-[9px] font-black tracking-widest text-purple-300 uppercase">MINI</span>
				<span class="text-xs sm:text-sm font-black text-purple-200 font-mono">
					{formatCurrency(mini)}
				</span>
			</div>
		</div>
	</div>
</div>
