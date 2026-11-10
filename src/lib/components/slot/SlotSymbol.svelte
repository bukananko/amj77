<script lang="ts">
	import type { SymbolType } from '../../slot/slotEngine.svelte';

	let {
		type,
		multiplierValue,
		isWinning = false
	}: {
		type: SymbolType;
		multiplierValue?: number;
		isWinning?: boolean;
	} = $props();
</script>

<div
	class="relative w-full h-full flex items-center justify-center p-1 transition-all duration-200 select-none {
		isWinning ? 'scale-110 z-20 brightness-125' : ''
	}"
>
	<!-- Winning Flash Aura -->
	{#if isWinning}
		<div class="absolute inset-0 rounded-xl bg-amber-400/40 animate-ping pointer-events-none"></div>
		<div class="absolute inset-0 rounded-xl border-2 border-yellow-300 shadow-[0_0_15px_#fde047] pointer-events-none"></div>
	{/if}

	<!-- ================= GATES OF BADAK SYMBOLS ================= -->
	{#if type === 'CROWN'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(234,179,8,0.5)]">
			<polygon points="15,75 85,75 90,35 68,52 50,22 32,52 10,35" fill="#facc15" stroke="#78350f" stroke-width="2.5" />
			<rect x="15" y="72" width="70" height="12" rx="4" fill="#854d0e" stroke="#fef08a" stroke-width="1.5" />
			<circle cx="50" cy="22" r="6" fill="#ef4444" stroke="#fef08a" stroke-width="1.5" />
			<circle cx="90" cy="35" r="5" fill="#38bdf8" stroke="#fef08a" stroke-width="1.5" />
			<circle cx="10" cy="35" r="5" fill="#38bdf8" stroke="#fef08a" stroke-width="1.5" />
		</svg>

	{:else if type === 'CHALICE'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(239,68,68,0.5)]">
			<path d="M 25 22 Q 50 20 75 22 L 70 50 Q 50 68 30 50 Z" fill="#eab308" stroke="#78350f" stroke-width="2" />
			<ellipse cx="50" cy="28" rx="20" ry="7" fill="#dc2626" />
			<path d="M 46 58 L 46 75 L 35 84 L 65 84 L 54 75 L 54 58 Z" fill="#eab308" stroke="#78350f" stroke-width="2" />
		</svg>

	{:else if type === 'RING'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(59,130,246,0.5)]">
			<circle cx="50" cy="58" r="24" fill="none" stroke="#facc15" stroke-width="7" />
			<polygon points="50,18 68,32 50,46 32,32" fill="#2563eb" stroke="#93c5fd" stroke-width="2" />
		</svg>

	{:else if type === 'AMULET'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(34,197,94,0.5)]">
			<polygon points="50,14 82,35 82,72 50,90 18,72 18,35" fill="#15803d" stroke="#facc15" stroke-width="3" />
			<circle cx="50" cy="52" r="10" fill="#fef08a" stroke="#854d0e" stroke-width="2" />
		</svg>

	{:else if type === 'GEM_RED'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(239,68,68,0.4)]">
			<polygon points="50,16 84,36 84,68 50,88 16,68 16,36" fill="#dc2626" stroke="#fca5a5" stroke-width="2" />
			<polygon points="50,24 76,40 50,78 24,40" fill="#ef4444" opacity="0.85" />
		</svg>

	{:else if type === 'GEM_PURPLE'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(168,85,247,0.4)]">
			<polygon points="50,18 86,80 14,80" fill="#9333ea" stroke="#d8b4fe" stroke-width="2.5" />
			<polygon points="50,28 78,76 22,76" fill="#a855f7" />
		</svg>

	{:else if type === 'GEM_YELLOW'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(234,179,8,0.4)]">
			<polygon points="50,14 86,50 50,86 14,50" fill="#ca8a04" stroke="#fef08a" stroke-width="2.5" />
			<polygon points="50,24 76,50 50,76 24,50" fill="#eab308" />
		</svg>

	{:else if type === 'GEM_GREEN'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(34,197,94,0.4)]">
			<polygon points="50,16 84,40 70,82 30,82 16,40" fill="#16a34a" stroke="#86efac" stroke-width="2.5" />
			<polygon points="50,24 76,44 64,76 36,76 24,44" fill="#22c55e" />
		</svg>

	{:else if type === 'GEM_BLUE'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(59,130,246,0.4)]">
			<rect x="20" y="20" width="60" height="60" rx="8" fill="#2563eb" stroke="#93c5fd" stroke-width="2.5" />
			<rect x="28" y="28" width="44" height="44" rx="4" fill="#3b82f6" />
		</svg>

	<!-- ================= BADAK BONANZA SYMBOLS ================= -->
	{:else if type === 'BONANZA_HEART'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(239,68,68,0.6)]">
			<path d="M 50 82 C 10 50 15 20 35 20 C 45 20 50 30 50 30 C 50 30 55 20 65 20 C 85 20 90 50 50 82 Z" fill="#ef4444" stroke="#fca5a5" stroke-width="2.5" />
			<circle cx="38" cy="34" r="5" fill="#ffffff" opacity="0.6" />
		</svg>

	{:else if type === 'BONANZA_PURPLE'}
		<div class="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-tr from-purple-700 to-fuchsia-400 border-2 border-fuchsia-200 flex items-center justify-center shadow-lg">
			<span class="text-xl">🍬</span>
		</div>

	{:else if type === 'BONANZA_GREEN'}
		<div class="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-tr from-emerald-600 to-green-300 border-2 border-emerald-100 flex items-center justify-center shadow-lg">
			<span class="text-xl">🍏</span>
		</div>

	{:else if type === 'BONANZA_BLUE'}
		<div class="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-300 border-2 border-cyan-100 flex items-center justify-center shadow-lg">
			<span class="text-xl">🫐</span>
		</div>

	{:else if type === 'BONANZA_APPLE'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🍎</div>

	{:else if type === 'BONANZA_WATERMELON'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🍉</div>

	{:else if type === 'BONANZA_GRAPE'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🍇</div>

	{:else if type === 'BONANZA_BANANA'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🍌</div>

	{:else if type === 'BONANZA_LOLLIPOP'}
		<div class="relative flex flex-col items-center justify-center animate-pulse">
			<div class="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-tr from-red-500 via-yellow-300 to-pink-500 border-2 border-white shadow-lg flex items-center justify-center">
				<span class="text-xl">🍭</span>
			</div>
			<span class="bg-red-600 text-white text-[9px] font-black px-1.5 rounded-full -mt-2 border border-white">
				SCATTER
			</span>
		</div>

	{:else if type === 'BONANZA_BOMB'}
		<div class="relative flex flex-col items-center justify-center">
			<div class="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-r from-pink-600 via-rose-500 to-yellow-400 border-2 border-yellow-200 shadow-[0_0_15px_#f43f5e] flex items-center justify-center">
				<span class="text-sm font-black text-white">{multiplierValue}x</span>
			</div>
		</div>

	<!-- ================= STARLIGHT BADAK 1000 SYMBOLS ================= -->
	{:else if type === 'STAR_SUN'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(234,179,8,0.7)]">
			<circle cx="50" cy="50" r="24" fill="#facc15" stroke="#fef08a" stroke-width="2" />
			{#each [0, 45, 90, 135, 180, 225, 270, 315] as deg}
				<polygon points="50,10 54,20 46,20" fill="#f59e0b" transform="rotate({deg} 50 50)" />
			{/each}
		</svg>

	{:else if type === 'STAR_MOON'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(56,189,248,0.6)]">
			<path d="M 50 15 A 35 35 0 1 0 85 50 A 28 28 0 1 1 50 15 Z" fill="#38bdf8" stroke="#bae6fd" stroke-width="2" />
		</svg>

	{:else if type === 'STAR_HEART'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(244,63,94,0.6)]">
			<path d="M 50 80 C 15 50 20 22 38 22 C 46 22 50 30 50 30 C 50 30 54 22 62 22 C 80 22 85 50 50 80 Z" fill="#f43f5e" stroke="#fecdd3" stroke-width="2" />
		</svg>

	{:else if type === 'STAR_RHOMBUS'}
		<svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-[0_4px_8px_rgba(168,85,247,0.6)]">
			<polygon points="50,15 85,50 50,85 15,50" fill="#a855f7" stroke="#e9d5ff" stroke-width="2" />
		</svg>

	{:else if type === 'STARLIGHT_BADAK_SCATTER'}
		<div class="relative flex flex-col items-center justify-center animate-bounce">
			<div class="w-12 h-12 md:w-14 md:h-14 rounded-full bg-slate-900 border-2 border-cyan-300 shadow-[0_0_15px_#38bdf8] flex items-center justify-center">
				<span class="text-xl">🦏✨</span>
			</div>
			<span class="bg-cyan-500 text-slate-950 text-[9px] font-black px-1.5 rounded-full -mt-2 border border-white">
				SCATTER
			</span>
		</div>

	{:else if type === 'STARLIGHT_STAR_1000'}
		<div class="relative flex items-center justify-center animate-pulse">
			<div class="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-yellow-300 border-2 border-white shadow-[0_0_20px_#38bdf8] flex items-center justify-center">
				<span class="text-xs md:text-sm font-black text-slate-950 font-mono">{multiplierValue}x</span>
			</div>
		</div>

	<!-- ================= MAHJONG BADAK WAYS 2 SYMBOLS ================= -->
	{:else if type === 'MAHJONG_GREEN_DRAGON'}
		<div class="w-12 h-14 md:w-14 md:h-16 rounded-lg bg-stone-100 border-2 border-emerald-600 shadow-md flex flex-col items-center justify-center p-1">
			<span class="text-2xl font-black text-emerald-700">發</span>
			<span class="text-[9px] font-bold text-stone-600">FA CAI</span>
		</div>

	{:else if type === 'MAHJONG_RED_DRAGON'}
		<div class="w-12 h-14 md:w-14 md:h-16 rounded-lg bg-stone-100 border-2 border-red-600 shadow-md flex flex-col items-center justify-center p-1">
			<span class="text-2xl font-black text-red-600">中</span>
			<span class="text-[9px] font-bold text-stone-600">ZHONG</span>
		</div>

	{:else if type === 'MAHJONG_WHITE_TILE'}
		<div class="w-12 h-14 md:w-14 md:h-16 rounded-lg bg-stone-100 border-2 border-blue-600 shadow-md flex flex-col items-center justify-center p-1">
			<div class="w-7 h-9 border-2 border-blue-600 rounded"></div>
			<span class="text-[9px] font-bold text-stone-600 mt-0.5">BAI BAN</span>
		</div>

	{:else if type === 'MAHJONG_EIGHT_WAN'}
		<div class="w-12 h-14 md:w-14 md:h-16 rounded-lg bg-stone-100 border-2 border-amber-600 shadow-md flex flex-col items-center justify-center p-1">
			<span class="text-lg font-black text-slate-800">八</span>
			<span class="text-sm font-black text-red-600 -mt-1">萬</span>
		</div>

	{:else if type === 'MAHJONG_FIVE_BARREL'}
		<div class="w-12 h-14 md:w-14 md:h-16 rounded-lg bg-stone-100 border-2 border-stone-400 shadow-md flex flex-col items-center justify-center p-1">
			<div class="grid grid-cols-2 gap-1">
				<div class="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
				<div class="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
			</div>
			<div class="w-2.5 h-2.5 rounded-full bg-red-600 my-0.5"></div>
			<div class="grid grid-cols-2 gap-1">
				<div class="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
				<div class="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
			</div>
		</div>

	{:else if type === 'MAHJONG_FIVE_BAMBOO'}
		<div class="w-12 h-14 md:w-14 md:h-16 rounded-lg bg-stone-100 border-2 border-emerald-500 shadow-md flex flex-col items-center justify-center p-1">
			<span class="text-xl">🎋</span>
		</div>

	{:else if type === 'MAHJONG_WILD'}
		<div class="w-12 h-14 md:w-14 md:h-16 rounded-lg bg-gradient-to-b from-yellow-300 to-amber-500 border-2 border-yellow-100 shadow-[0_0_15px_#f59e0b] flex flex-col items-center justify-center p-1 animate-pulse">
			<span class="text-xl">🦏</span>
			<span class="text-[10px] font-black text-black leading-none">WILD</span>
		</div>

	{:else if type === 'MAHJONG_SCATTER'}
		<div class="w-12 h-14 md:w-14 md:h-16 rounded-lg bg-gradient-to-b from-red-600 to-amber-600 border-2 border-yellow-300 shadow-lg flex flex-col items-center justify-center p-1">
			<span class="text-xl">🏮</span>
			<span class="text-[9px] font-black text-yellow-200">SCATTER</span>
		</div>

	<!-- ================= BADAK RUSH WILD WEST SYMBOLS ================= -->
	{:else if type === 'WEST_SHERIFF_BADAK'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🦏🤠</div>

	{:else if type === 'WEST_GOLD_SACKS'}
		<div class="text-3xl md:text-4xl filter drop-shadow">💰</div>

	{:else if type === 'WEST_REVOLVER'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🔫</div>

	{:else if type === 'WEST_HAT'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🤠</div>

	{:else if type === 'WEST_HORSESHOE'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🧲</div>

	{:else if type === 'WEST_BADGE_SCATTER'}
		<div class="relative flex flex-col items-center justify-center">
			<div class="text-3xl md:text-4xl filter drop-shadow">⭐</div>
			<span class="bg-amber-600 text-black text-[9px] font-black px-1 rounded -mt-2">SHERIFF</span>
		</div>

	{:else if type === 'WEST_DYNAMITE_MULT'}
		<div class="relative flex items-center justify-center">
			<div class="w-12 h-12 rounded-full bg-red-700 border-2 border-yellow-300 shadow-[0_0_15px_#ef4444] flex items-center justify-center text-xs font-black text-yellow-300">
				🧨 {multiplierValue}x
			</div>
		</div>

	<!-- ================= SWEET BADAK WINTER SYMBOLS ================= -->
	{:else if type === 'WINTER_SNOWFLAKE'}
		<div class="text-3xl md:text-4xl filter drop-shadow">❄️</div>

	{:else if type === 'WINTER_BELL'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🔔</div>

	{:else if type === 'WINTER_GINGERBREAD'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🍪</div>

	{:else if type === 'WINTER_CANDY_CANE'}
		<div class="text-3xl md:text-4xl filter drop-shadow">🦯</div>

	{:else if type === 'WINTER_BADAK_SANTA_SCATTER'}
		<div class="relative flex flex-col items-center justify-center">
			<div class="text-3xl md:text-4xl filter drop-shadow">🦏🎅</div>
			<span class="bg-red-600 text-white text-[9px] font-black px-1 rounded -mt-2">SANTA</span>
		</div>

	{:else if type === 'WINTER_ICE_BOMB_MULT'}
		<div class="relative flex items-center justify-center">
			<div class="w-12 h-12 rounded-full bg-cyan-600 border-2 border-white shadow-[0_0_15px_#38bdf8] flex items-center justify-center text-xs font-black text-white">
				🧊 {multiplierValue}x
			</div>
		</div>

	<!-- ================= SCATTER & MULTIPLIER (GATES DEFAULT) ================= -->
	{:else if type === 'SCATTER'}
		<div class="relative w-full h-full flex flex-col items-center justify-center animate-pulse">
			<div class="w-12 h-12 md:w-14 md:h-14 rounded-full bg-slate-900 border-2 border-yellow-300 flex flex-col items-center justify-center shadow-lg">
				<span class="text-xl">🦏</span>
				<span class="absolute -bottom-1 bg-gradient-to-r from-red-600 via-amber-500 to-red-600 text-white font-black text-[9px] px-1.5 rounded-full border border-yellow-200">
					SCATTER
				</span>
			</div>
		</div>

	{:else if type === 'MULTIPLIER'}
		<div class="relative w-full h-full flex items-center justify-center">
			<div class="w-12 h-12 md:w-14 md:h-14 rounded-full bg-slate-950 border-2 border-amber-400 flex flex-col items-center justify-center shadow-[0_0_15px_#f59e0b]">
				<span class="font-black text-xs md:text-sm text-yellow-300">
					{multiplierValue}x
				</span>
			</div>
		</div>

	{:else}
		<div class="text-2xl">✨</div>
	{/if}
</div>
