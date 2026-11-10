<script lang="ts">
	import { sound } from '../../audio/soundEngine';

	type MascotState = 'idle' | 'spin' | 'snort' | 'strike' | 'celebrate';
	type MascotSize = 'md' | 'lg' | 'xl';

	let {
		state: externalState = 'idle',
		multiplier = 0,
		interactive = false,
		size = 'lg',
		class: className = ''
	}: {
		state?: MascotState;
		multiplier?: number;
		interactive?: boolean;
		size?: MascotSize;
		class?: string;
	} = $props();

	const uid = $props.id();

	// Interactive poke reaction (Hero showcase)
	let tempReaction = $state<MascotState | null>(null);
	let isRumbling = $state(false);
	let quoteIndex = $state(0);
	const HERO_QUOTES = [
		'⚡ SERUDUK PETIR x500! ⚡',
		'🔥 BADAK GACOR MAXWIN!',
		'👑 CULA EMAS SULTAN AMJ!',
		'💎 SCATTER & JACKPOT CAIR!'
	];

	let activeState = $derived(tempReaction ?? externalState);

	let svgSizeClass = $derived(
		size === 'xl'
			? 'w-64 h-64 sm:w-80 sm:h-80 lg:w-[340px] lg:h-[340px]'
			: size === 'md'
				? 'w-36 h-36 sm:w-44 sm:h-44 lg:w-52 lg:h-52'
				: 'w-44 h-44 sm:w-52 sm:h-52 lg:w-60 lg:h-60'
	);

	function handleMascotTap() {
		if (!interactive) return;
		sound.playHornStrike();
		tempReaction = tempReaction === 'strike' ? 'celebrate' : 'strike';
		isRumbling = true;
		quoteIndex = (quoteIndex + 1) % HERO_QUOTES.length;
		setTimeout(() => {
			isRumbling = false;
		}, 420);
		setTimeout(() => {
			tempReaction = null;
		}, 1500);
	}
</script>

{#snippet mascotVisual()}
	<div class="group relative flex flex-col items-center justify-center select-none {isRumbling ? 'animate-screen-rumble' : ''} {className}">
		<!-- Floating Quote / Gacor Callout Bubble -->
		{#if activeState === 'strike' && (multiplier > 0 || tempReaction)}
			<div class="absolute -top-11 z-40 animate-bounce pointer-events-none">
				<div class="bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-500 text-slate-950 font-black text-xs sm:text-sm px-4 py-1.5 rounded-full shadow-[0_0_28px_rgba(250,204,21,0.95)] border-2 border-white flex items-center gap-1.5 whitespace-nowrap">
					<span>{tempReaction ? HERO_QUOTES[quoteIndex] : `⚡ SERUDUK ${multiplier}x! ⚡`}</span>
				</div>
				<div class="w-3.5 h-3.5 bg-amber-400 rotate-45 mx-auto -mt-2 border-r-2 border-b-2 border-white"></div>
			</div>
		{:else if activeState === 'snort'}
			<div class="absolute -top-10 z-40 animate-pulse pointer-events-none">
				<div class="bg-gradient-to-r from-red-900 to-rose-800 border-2 border-red-400 text-yellow-200 font-black text-xs px-4 py-1 rounded-full shadow-[0_0_25px_rgba(239,68,68,0.8)] whitespace-nowrap">
					🔥 MODE AMUK SCATTER!
				</div>
			</div>
		{:else if activeState === 'celebrate'}
			<div class="absolute -top-11 z-40 animate-bounce pointer-events-none">
				<div class="bg-gradient-to-r from-yellow-300 via-amber-400 to-emerald-400 text-slate-950 font-black text-xs sm:text-sm px-4 py-1.5 rounded-full shadow-[0_0_32px_rgba(250,204,21,1)] border-2 border-white whitespace-nowrap">
					👑 MAXWIN GACOR PARAH!
				</div>
			</div>
		{/if}

		<!-- Supercharged Ambient Glow Core -->
		<div
			class="absolute inset-0 rounded-full blur-3xl transition-all duration-500 -z-10 pointer-events-none {
				activeState === 'strike' ? 'bg-amber-400/60 scale-125' :
				activeState === 'celebrate' ? 'bg-yellow-400/70 scale-140 animate-pulse' :
				activeState === 'snort' ? 'bg-red-500/50 scale-120' :
				activeState === 'spin' ? 'bg-cyan-400/40 scale-115' :
				'bg-amber-500/30 scale-100 group-hover:bg-amber-400/45'
			}"
		></div>

		<!-- Orbiting Gacor Loot (Coins, Gems, Lightning) -->
		{#if activeState === 'celebrate' || activeState === 'strike'}
			<div class="absolute inset-0 pointer-events-none z-30">
				<span class="absolute top-3 left-1 sm:left-3 text-xl sm:text-2xl animate-bounce drop-shadow-[0_0_10px_#fde047]">🪙</span>
				<span class="absolute top-6 right-1 sm:right-3 text-xl sm:text-2xl animate-ping drop-shadow-[0_0_10px_#38bdf8]">⚡</span>
				<span class="absolute bottom-16 left-0 text-xl sm:text-2xl animate-pulse drop-shadow-[0_0_10px_#34d399]">💎</span>
				<span class="absolute bottom-14 right-0 text-xl sm:text-2xl animate-bounce drop-shadow-[0_0_10px_#facc15]">👑</span>
			</div>
		{/if}

		<!-- Crackling Thunder Lightning Overlay on Horn -->
		{#if activeState === 'strike'}
			<svg class="absolute -top-8 left-1/2 -translate-x-1/2 w-full h-44 pointer-events-none z-30 overflow-visible" viewBox="0 0 140 100">
				<path
					d="M 70 28 L 40 4 L 54 10 L 22 -22"
					fill="none"
					stroke="#fef08a"
					stroke-width="3.5"
					stroke-linecap="round"
					class="animate-pulse filter drop-shadow-[0_0_12px_#f59e0b]"
				/>
				<path
					d="M 70 28 L 100 6 L 86 11 L 118 -20"
					fill="none"
					stroke="#22d3ee"
					stroke-width="3"
					stroke-linecap="round"
					class="animate-pulse filter drop-shadow-[0_0_12px_#22d3ee]"
				/>
				<path
					d="M 70 24 L 66 2 L 75 -8 L 70 -26"
					fill="none"
					stroke="#ffffff"
					stroke-width="2.5"
					stroke-linecap="round"
					class="animate-ping"
				/>
				<circle cx="70" cy="24" r="18" fill="none" stroke="#fde047" stroke-width="2" class="animate-ping opacity-85" />
			</svg>
		{/if}

		<!-- Twin Red Snort Steam Clouds -->
		{#if activeState === 'snort'}
			<div class="absolute top-[48%] left-[12%] z-30 flex gap-1.5 pointer-events-none">
				<span class="w-4 h-4 rounded-full bg-red-300/80 blur-[1px] animate-ping"></span>
				<span class="w-5 h-5 rounded-full bg-orange-400/75 blur-[2px] animate-pulse"></span>
			</div>
			<div class="absolute top-[48%] right-[12%] z-30 flex gap-1.5 pointer-events-none">
				<span class="w-5 h-5 rounded-full bg-orange-400/75 blur-[2px] animate-pulse"></span>
				<span class="w-4 h-4 rounded-full bg-red-300/80 blur-[1px] animate-ping"></span>
			</div>
		{/if}

		<!-- COLOSSAL DEWA BADAK SULTAN GACOR SVG (Tight Edge-to-Edge Proportions) -->
		<svg
			viewBox="0 0 260 260"
			class="{svgSizeClass} transition-transform duration-300 filter drop-shadow-[0_14px_28px_rgba(0,0,0,0.85)] {
				activeState === 'strike' ? 'scale-108 -translate-y-2' :
				activeState === 'snort' ? 'scale-105 translate-y-1' :
				activeState === 'celebrate' ? 'scale-110 -translate-y-3' :
				activeState === 'spin' ? 'scale-102' :
				'group-hover:scale-105'
			}"
		>
			<defs>
				<!-- Blazing Horn Facet Gradients -->
				<linearGradient id="hornBright-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stop-color="#ffffff" />
					<stop offset="20%" stop-color="#fef08a" />
					<stop offset="60%" stop-color="#facc15" />
					<stop offset="100%" stop-color="#d97706" />
				</linearGradient>
				<linearGradient id="hornDeep-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stop-color="#f59e0b" />
					<stop offset="55%" stop-color="#b45309" />
					<stop offset="100%" stop-color="#78350f" />
				</linearGradient>

				<!-- Flame Wing Aura Gradient -->
				<linearGradient id="flameWing-{uid}" x1="50%" y1="100%" x2="50%" y2="0%">
					<stop offset="0%" stop-color="#dc2626" />
					<stop offset="45%" stop-color="#f59e0b" />
					<stop offset="85%" stop-color="#fde047" />
					<stop offset="100%" stop-color="#ffffff" />
				</linearGradient>

				<!-- Titanium Obsidian Armor -->
				<linearGradient id="armorObsidian-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stop-color="#334155" />
					<stop offset="45%" stop-color="#1e293b" />
					<stop offset="100%" stop-color="#020617" />
				</linearGradient>

				<!-- Massive Titan Rhino Hide -->
				<linearGradient id="titanSkin-{uid}" x1="0%" y1="0%" x2="0%" y2="100%">
					<stop offset="0%" stop-color="#94a3b8" />
					<stop offset="45%" stop-color="#64748b" />
					<stop offset="100%" stop-color="#1e293b" />
				</linearGradient>

				<!-- Emperor Gold Plate -->
				<linearGradient id="emperorGold-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stop-color="#fef9c3" />
					<stop offset="35%" stop-color="#fde047" />
					<stop offset="70%" stop-color="#eab308" />
					<stop offset="100%" stop-color="#854d0e" />
				</linearGradient>

				<!-- High-Contrast Tactical Neon Visor -->
				<linearGradient id="visorPlasma-{uid}" x1="0%" y1="0%" x2="100%" y2="0%">
					<stop offset="0%" stop-color="#0284c7" />
					<stop offset="30%" stop-color="#22d3ee" />
					<stop offset="50%" stop-color="#67e8f9" />
					<stop offset="70%" stop-color="#22d3ee" />
					<stop offset="100%" stop-color="#0284c7" />
				</linearGradient>

				<!-- Thunder Ball Energy -->
				<radialGradient id="plasmaOrb-{uid}" cx="50%" cy="50%" r="50%">
					<stop offset="0%" stop-color="#ffffff" />
					<stop offset="40%" stop-color="#fde047" />
					<stop offset="75%" stop-color="#f59e0b" />
					<stop offset="100%" stop-color="rgba(245,158,11,0)" />
				</radialGradient>

				<filter id="gacorGlow-{uid}" x="-30%" y="-30%" width="160%" height="160%">
					<feGaussianBlur stdDeviation="4" result="blur" />
					<feComposite in="SourceGraphic" in2="blur" operator="over" />
				</filter>
			</defs>

			<!-- LAYER 1: BLAZING ZEUS FLAME & LIGHTNING WINGS (GACOR AURA BEHIND TITAN) -->
			<g class="flame-aura" style="transform-origin: 130px 150px;" opacity={activeState === 'strike' || activeState === 'celebrate' ? '0.95' : '0.72'}>
				<!-- Left Blazing Thunder Wing -->
				<path
					d="M 110 155 L 18 75 L 48 112 L 8 118 L 46 146 L 14 174 L 58 178 Z"
					fill="url(#flameWing-{uid})"
					stroke="#fef08a"
					stroke-width="1.5"
				/>
				<!-- Right Blazing Thunder Wing -->
				<path
					d="M 150 155 L 242 75 L 212 112 L 252 118 L 214 146 L 246 174 L 202 178 Z"
					fill="url(#flameWing-{uid})"
					stroke="#fef08a"
					stroke-width="1.5"
				/>
			</g>

			<!-- LAYER 2: SACRED OLYMPUS JACKPOT RING -->
			<g class="halo-ring {activeState === 'strike' || activeState === 'celebrate' ? 'halo-fast' : ''}" style="transform-origin: 130px 104px;">
				<circle cx="130" cy="104" r="96" fill="none" stroke="url(#emperorGold-{uid})" stroke-width="3" stroke-dasharray="16 7 5 7" opacity="0.8" />
				<circle cx="130" cy="104" r="86" fill="none" stroke={activeState === 'snort' ? '#ef4444' : '#22d3ee'} stroke-width="1.8" stroke-dasharray="4 10" opacity="0.85" />
				<polygon points="130,2 136,12 130,22 124,12" fill="#fde047" />
				<polygon points="28,104 38,98 48,104 38,110" fill="#22d3ee" />
				<polygon points="232,104 222,98 212,104 222,110" fill="#22d3ee" />
			</g>

			<!-- LAYER 3: MASSIVE MUSCULAR BUST, SULTAN GOLD CHAINS & GIANT PAULDRONS -->
			<g id="titan-body">
				<!-- Royal Crimson War Mantle -->
				<path
					d="M 38 158 Q 10 198 10 256 L 250 256 Q 250 198 222 158 Z"
					fill="#7f1d1d"
					stroke="url(#emperorGold-{uid})"
					stroke-width="3"
				/>

				<!-- Ultra-Wide Muscular Torso -->
				<path
					d="M 42 164 Q 130 132 218 164 L 228 256 L 32 256 Z"
					fill="url(#titanSkin-{uid})"
					stroke="#020617"
					stroke-width="3.5"
				/>

				<!-- Heavy Armored Gold-Trimmed Chestplate -->
				<path
					d="M 60 168 L 200 168 L 182 246 L 130 258 L 78 246 Z"
					fill="url(#armorObsidian-{uid})"
					stroke="url(#emperorGold-{uid})"
					stroke-width="3"
				/>

				<!-- Heavy Sultan Gold Necklace Chain across Chest -->
				<path
					d="M 74 166 Q 130 210 186 166"
					fill="none"
					stroke="url(#emperorGold-{uid})"
					stroke-width="7.5"
					stroke-linecap="round"
					stroke-dasharray="8 4"
				/>
				<path
					d="M 74 166 Q 130 210 186 166"
					fill="none"
					stroke="#fef9c3"
					stroke-width="2"
					stroke-linecap="round"
					stroke-dasharray="4 8"
				/>

				<!-- Giant AMJ 77 Medallion Core -->
				<polygon
					points="130,180 162,202 150,242 110,242 98,202"
					fill="#020617"
					stroke="url(#emperorGold-{uid})"
					stroke-width="3.5"
					filter="url(#gacorGlow-{uid})"
				/>
				<circle
					cx="130"
					cy="211"
					r="20"
					fill={activeState === 'snort' ? '#7f1d1d' : '#082f49'}
					stroke={activeState === 'snort' ? '#f87171' : '#38bdf8'}
					stroke-width="2.5"
					class="animate-pulse"
				/>
				<text x="130" y="211" font-family="monospace" font-weight="900" font-size="12" fill="#fde047" text-anchor="middle" letter-spacing="0.5">AMJ</text>
				<text x="130" y="225" font-family="monospace" font-weight="900" font-size="11" fill="#38bdf8" text-anchor="middle">777</text>

				<!-- COLOSSAL GOLD-SPIKED EMPEROR PAULDRONS (Bahu Titan) -->
				<!-- Left Giant Pauldron -->
				<path
					d="M 16 154 Q 52 128 80 176 L 44 214 Q 12 192 16 154 Z"
					fill="url(#armorObsidian-{uid})"
					stroke="url(#emperorGold-{uid})"
					stroke-width="3"
				/>
				<polygon points="22,150 2,120 42,140" fill="url(#hornBright-{uid})" stroke="#78350f" stroke-width="1.5" />
				<polygon points="16,174 -4,162 28,186" fill="url(#hornBright-{uid})" stroke="#78350f" stroke-width="1.5" />
				<circle cx="46" cy="176" r="6" fill="#22d3ee" stroke="#fef08a" stroke-width="1.5" />

				<!-- Right Giant Pauldron -->
				<path
					d="M 244 154 Q 208 128 180 176 L 216 214 Q 248 192 244 154 Z"
					fill="url(#armorObsidian-{uid})"
					stroke="url(#emperorGold-{uid})"
					stroke-width="3"
				/>
				<polygon points="238,150 258,120 218,140" fill="url(#hornBright-{uid})" stroke="#78350f" stroke-width="1.5" />
				<polygon points="244,174 264,162 232,186" fill="url(#hornBright-{uid})" stroke="#78350f" stroke-width="1.5" />
				<circle cx="214" cy="176" r="6" fill="#22d3ee" stroke="#fef08a" stroke-width="1.5" />

				<!-- TWIN POWER GAUNTLET FISTS CHARGING PLASMA ORBS -->
				<g class={activeState === 'strike' || activeState === 'celebrate' ? '-translate-y-2.5 transition-transform' : ''}>
					<!-- Glowing Plasma Aura behind Fists -->
					<circle cx="34" cy="228" r="24" fill="url(#plasmaOrb-{uid})" opacity={activeState === 'strike' ? '0.9' : '0.45'} class="animate-pulse" />
					<circle cx="226" cy="228" r="24" fill="url(#plasmaOrb-{uid})" opacity={activeState === 'strike' ? '0.9' : '0.45'} class="animate-pulse" />

					<!-- Left Giant Fist -->
					<rect x="14" y="210" width="42" height="40" rx="11" fill="url(#armorObsidian-{uid})" stroke="url(#emperorGold-{uid})" stroke-width="3" />
					<line x1="22" y1="221" x2="48" y2="221" stroke="#fde047" stroke-width="3" stroke-linecap="round" />
					<line x1="24" y1="232" x2="46" y2="232" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" />

					<!-- Right Giant Fist -->
					<rect x="204" y="210" width="42" height="40" rx="11" fill="url(#armorObsidian-{uid})" stroke="url(#emperorGold-{uid})" stroke-width="3" />
					<line x1="212" y1="221" x2="238" y2="221" stroke="#fde047" stroke-width="3" stroke-linecap="round" />
					<line x1="214" y1="232" x2="236" y2="232" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" />
				</g>
			</g>

			<!-- LAYER 4: FIERCE CHISELED TITAN RHINO HEAD & EMPEROR CROWN -->
			<g class="head-breathe">
				<!-- Heavy Battle Ears with Gold Rings -->
				<path d="M 56 80 Q 22 44 44 26 Q 74 42 70 78 Z" fill="url(#titanSkin-{uid})" stroke="#020617" stroke-width="3" />
				<path d="M 54 70 Q 36 52 46 38 Q 62 50 60 70 Z" fill="#cbd5e1" opacity="0.55" />
				<circle cx="44" cy="66" r="4" fill="none" stroke="#fde047" stroke-width="2.5" />

				<path d="M 204 80 Q 238 44 216 26 Q 186 42 190 78 Z" fill="url(#titanSkin-{uid})" stroke="#020617" stroke-width="3" />
				<path d="M 206 70 Q 224 52 214 38 Q 198 50 200 70 Z" fill="#cbd5e1" opacity="0.55" />
				<circle cx="216" cy="66" r="4" fill="none" stroke="#fde047" stroke-width="2.5" />

				<!-- Bold Wide Armored Head Skull -->
				<path
					d="M 62 78 C 48 112 58 158 84 176 C 102 188 158 188 176 176 C 202 158 212 112 198 78 C 190 48 70 48 62 78 Z"
					fill="url(#titanSkin-{uid})"
					stroke="#020617"
					stroke-width="3.5"
				/>

				<!-- Armored Metallic Jaw Guard Plates -->
				<path d="M 58 110 L 80 134 L 74 162 L 54 138 Z" fill="url(#armorObsidian-{uid})" stroke="url(#emperorGold-{uid})" stroke-width="2" />
				<path d="M 202 110 L 180 134 L 186 162 L 206 138 Z" fill="url(#armorObsidian-{uid})" stroke="url(#emperorGold-{uid})" stroke-width="2" />

				<!-- GOLDEN ZEUS CROWN DIADEM ON FOREHEAD -->
				<polygon
					points="74,62 84,32 104,48 130,24 156,48 176,32 186,62"
					fill="url(#emperorGold-{uid})"
					stroke="#78350f"
					stroke-width="2"
				/>
				<!-- Crown Jewels (Emerald, Sapphire, Diamond) -->
				<circle cx="96" cy="54" r="4" fill="#10b981" stroke="#ffffff" stroke-width="1" />
				<circle cx="164" cy="54" r="4" fill="#10b981" stroke="#ffffff" stroke-width="1" />
				<polygon points="130,36 138,47 130,58 122,47" fill={activeState === 'snort' ? '#ef4444' : '#38bdf8'} stroke="#ffffff" stroke-width="1.2" />

				<!-- Forehead Helmet Armor Crest -->
				<path d="M 74 60 L 186 60 L 170 94 L 130 104 L 90 94 Z" fill="url(#armorObsidian-{uid})" stroke="url(#emperorGold-{uid})" stroke-width="2.5" />

				<!-- Broad Battle Snout & Golden Battle Tusks -->
				<ellipse cx="130" cy="144" rx="48" ry="28" fill="#475569" stroke="#020617" stroke-width="3" />
				<path d="M 88 134 Q 130 122 172 134" fill="none" stroke="#94a3b8" stroke-width="2.5" opacity="0.65" />

				<!-- Sharp Golden Side Tusks Peeking Up -->
				<polygon points="90,162 80,142 98,154" fill="url(#hornBright-{uid})" stroke="#78350f" stroke-width="1.5" />
				<polygon points="170,162 180,142 162,154" fill="url(#hornBright-{uid})" stroke="#78350f" stroke-width="1.5" />

				<!-- Bold Smoking Nostrils -->
				<ellipse cx="107" cy="146" rx="7.5" ry="10" fill="#020617" stroke={activeState === 'snort' ? '#ef4444' : '#cbd5e1'} stroke-width="2.2" />
				<ellipse cx="153" cy="146" rx="7.5" ry="10" fill="#020617" stroke={activeState === 'snort' ? '#ef4444' : '#cbd5e1'} stroke-width="2.2" />

				<!-- Fierce Smirk / Battle Jaw -->
				<path
					d={activeState === 'celebrate' ? 'M 102 162 Q 130 176 158 162' : 'M 106 165 Q 130 158 154 165'}
					stroke="#020617"
					stroke-width="4"
					stroke-linecap="round"
					fill="none"
				/>

				<!-- LAYER 5: BLAZING LASER HUD VISOR -->
				<g id="visor">
					<path
						d="M 70 92 Q 130 82 190 92 L 182 120 Q 130 132 78 120 Z"
						fill="url(#visorPlasma-{uid})"
						stroke="url(#emperorGold-{uid})"
						stroke-width="2.8"
						class="filter drop-shadow-[0_0_10px_#22d3ee]"
					/>
					<polygon points="84,93 102,91 92,118 78,118" fill="#ffffff" opacity="0.35" />

					<!-- Glowing Gacor Optic Eyes -->
					{#if activeState === 'celebrate'}
						<path d="M 88 109 Q 100 97 112 109" fill="none" stroke="#fef08a" stroke-width="4.5" stroke-linecap="round" />
						<path d="M 148 109 Q 160 97 172 109" fill="none" stroke="#fef08a" stroke-width="4.5" stroke-linecap="round" />
					{:else}
						<g class="eye-blink" style="transform-origin: 130px 107px;">
							<!-- Fierce Glowing Laser Eye Glint -->
							<circle cx="100" cy="107" r="7" fill="#020617" opacity="0.55" />
							<circle cx="100" cy="107" r="5" fill={activeState === 'snort' ? '#ef4444' : '#fef08a'} />
							<circle cx="101.5" cy="105.5" r="2.2" fill="#ffffff" />

							<circle cx="160" cy="107" r="7" fill="#020617" opacity="0.55" />
							<circle cx="160" cy="107" r="5" fill={activeState === 'snort' ? '#ef4444' : '#fef08a'} />
							<circle cx="161.5" cy="105.5" r="2.2" fill="#ffffff" />

							{#if activeState === 'strike'}
								<line x1="82" y1="107" x2="118" y2="107" stroke="#ffffff" stroke-width="2" opacity="0.9" />
								<line x1="142" y1="107" x2="178" y2="107" stroke="#ffffff" stroke-width="2" opacity="0.9" />
							{/if}
						</g>
					{/if}
				</g>

				<!-- LAYER 6: COLOSSAL BLAZING GOLDEN LIGHTNING HORN (CULA ZEUS RAKSASA) -->
				<!-- Secondary Armored Nose Horn -->
				<polygon points="121,139 130,117 130,141" fill="url(#hornBright-{uid})" stroke="#78350f" stroke-width="1.5" />
				<polygon points="130,117 139,139 130,141" fill="url(#hornDeep-{uid})" stroke="#78350f" stroke-width="1.5" />

				<!-- Grand Colossal Main Horn -->
				<g filter="url(#gacorGlow-{uid})" class={activeState === 'strike' ? 'animate-horn-glow' : ''}>
					<!-- Reinforced Gold Horn Collar -->
					<ellipse cx="130" cy="117" rx="19" ry="6" fill="#78350f" stroke="url(#emperorGold-{uid})" stroke-width="2" />

					<!-- Massive Left Bright Blade Facet -->
					<path
						d="M 113 116 C 110 78 118 36 130 1 L 130 119 Q 120 119 113 116 Z"
						fill="url(#hornBright-{uid})"
						stroke="#78350f"
						stroke-width="2"
					/>
					<!-- Massive Right Shadow Blade Facet -->
					<path
						d="M 130 1 C 142 36 150 78 147 116 Q 140 119 130 119 L 130 1 Z"
						fill="url(#hornDeep-{uid})"
						stroke="#78350f"
						stroke-width="2"
					/>

					<!-- Spiraling Electric Thunder Circuit Spine -->
					<path
						d="M 130 14 L 124 38 L 135 58 L 123 82 L 135 104 L 130 113"
						fill="none"
						stroke={activeState === 'strike' ? '#38bdf8' : '#fef9c3'}
						stroke-width="2.5"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
					<path d="M 118 96 Q 130 89 142 96" stroke="#fde047" stroke-width="2.2" fill="none" />
					<path d="M 121 68 Q 130 62 139 68" stroke="#38bdf8" stroke-width="2" fill="none" />
					<path d="M 124 42 Q 130 37 136 42" stroke="#fef08a" stroke-width="1.8" fill="none" />

					<!-- Blinding Supernova Flare at Apex -->
					<polygon
						points="130,-7 133,0 140,3 133,6 130,13 127,6 120,3 127,0"
						fill="#ffffff"
						class="animate-pulse"
					/>
				</g>
			</g>
		</svg>

		<!-- VIP GACOR MAXWIN Nameplate -->
		<div class="mt-2 flex items-center gap-1.5 bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 border-2 border-yellow-400/80 rounded-full px-4 py-1 shadow-[0_0_18px_rgba(250,204,21,0.45)]">
			<div class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
			<span class="text-xs sm:text-sm font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-amber-300 to-yellow-400">
				DEWA BADAK AMJ
			</span>
			<span class="text-[9px] sm:text-[10px] bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 text-slate-950 font-black px-1.5 py-0.5 rounded shadow">
				GACOR MAX
			</span>
		</div>

		{#if interactive}
			<span class="mt-1.5 text-[11px] font-black text-amber-300 group-hover:text-yellow-200 transition-colors animate-pulse">
				⚡ KLIK BADAK UNTUK SERUDUK PETIR MAXWIN!
			</span>
		{/if}
	</div>
{/snippet}

{#if interactive}
	<button
		type="button"
		onclick={handleMascotTap}
		class="cursor-pointer bg-transparent border-0 p-0 focus:outline-none hover:scale-105 active:scale-95 transition-transform"
		title="Klik Dewa Badak AMJ untuk efek Seruduk Petir Gacor!"
	>
		{@render mascotVisual()}
	</button>
{:else}
	{@render mascotVisual()}
{/if}

<style>
	@keyframes spinSlow {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes headBreathe {
		0%, 100% {
			transform: translateY(0px);
		}
		50% {
			transform: translateY(-3px);
		}
	}

	@keyframes flamePulse {
		0%, 100% {
			transform: scale(1);
		}
		50% {
			transform: scale(1.06);
		}
	}

	@keyframes blink {
		0%, 92%, 100% {
			transform: scaleY(1);
		}
		96% {
			transform: scaleY(0.1);
		}
	}

	.halo-ring {
		animation: spinSlow 20s linear infinite;
	}

	.halo-fast {
		animation: spinSlow 3.5s linear infinite;
	}

	.flame-aura {
		animation: flamePulse 1.8s ease-in-out infinite;
	}

	.head-breathe {
		animation: headBreathe 2.4s ease-in-out infinite;
	}

	.eye-blink {
		animation: blink 4s ease-in-out infinite;
	}
</style>
