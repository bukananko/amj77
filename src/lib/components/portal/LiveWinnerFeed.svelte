<script lang="ts">
	import { onMount } from 'svelte';
	import { Zap, Sparkles } from '@lucide/svelte';

	interface Winner {
		id: string;
		user: string;
		game: string;
		amount: number;
		time: string;
	}

	let winners = $state<Winner[]>([
		{ id: '1', user: 'agus***88', game: 'Gates of Badak AMJ', amount: 84500000, time: 'Baru saja' },
		{ id: '2', user: 'budi***77', game: 'Badak Bonanza', amount: 32400000, time: '1 mnt lalu' },
		{ id: '3', user: 'siti***99', game: 'Starlight Badak', amount: 19800000, time: '2 mnt lalu' },
		{ id: '4', user: 'ryan***12', game: 'Gates of Badak AMJ', amount: 142000000, time: '3 mnt lalu' },
		{ id: '5', user: 'doni***07', game: 'Mahjong Badak Ways', amount: 48900000, time: '4 mnt lalu' }
	]);

	const sampleGames = [
		'Gates of Badak AMJ',
		'Badak Bonanza',
		'Starlight Badak 1000',
		'Mahjong Badak Ways 2',
		'Badak Rush'
	];

	onMount(() => {
		const interval = setInterval(() => {
			const randomName = ['rendy', 'fajar', 'dimas', 'hendra', 'wawan', 'reza', 'ilham'][
				Math.floor(Math.random() * 7)
			];
			const randomNum = Math.floor(Math.random() * 89) + 10;
			const newWinner: Winner = {
				id: Math.random().toString(36).substring(2, 7),
				user: `${randomName}***${randomNum}`,
				game: sampleGames[Math.floor(Math.random() * sampleGames.length)],
				amount: (Math.floor(Math.random() * 95) + 5) * 1000000 + Math.floor(Math.random() * 900) * 1000,
				time: 'Baru saja'
			};
			winners = [newWinner, ...winners.slice(0, 7)];
		}, 4000);

		return () => clearInterval(interval);
	});

	function formatCurrency(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}
</script>

<div class="w-full bg-[#0a0d14] border-b border-amber-500/20 py-1.5 px-3 overflow-hidden select-none">
	<div class="max-w-7xl mx-auto flex items-center gap-2">
		<!-- Ticker Badge -->
		<div class="flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 shrink-0">
			<Zap class="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
			<span class="text-[11px] font-black text-amber-300 uppercase tracking-wider">LIVE WINNER</span>
		</div>

		<!-- Horizontal Winner Stream -->
		<div class="flex items-center gap-6 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap text-xs text-slate-300">
			{#each winners as w (w.id)}
				<div class="inline-flex items-center gap-2 bg-slate-900/60 px-3 py-1 rounded-full border border-slate-800">
					<div class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></div>
					<span class="font-bold text-slate-200">{w.user}</span>
					<span class="text-[10px] text-slate-400">di</span>
					<span class="font-extrabold text-amber-300">{w.game}</span>
					<span class="font-black text-emerald-400 font-mono">{formatCurrency(w.amount)}</span>
					<Sparkles class="w-3 h-3 text-yellow-400" />
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.no-scrollbar::-webkit-scrollbar {
		display: none;
	}
	.no-scrollbar {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
</style>
