<script lang="ts">
	import type { GameType } from '#lib/slot/gameConfigs.js';

	let {
		gameType
	}: {
		gameType: GameType;
	} = $props();

	const uid = $props.id();
</script>

<!-- Unified 16:9 High-Craft SVG Key-Art Banners with Heroic Cyber Badak AMJ77 -->
<svg
	viewBox="0 0 1280 720"
	preserveAspectRatio="xMidYMid slice"
	aria-hidden="true"
	class="absolute inset-0 w-full h-full object-cover aspect-video group-hover:scale-105 group-hover:will-change-transform transition-transform duration-500"
>
	<defs>
		<!-- Shared Metallic & Neon Character Gradients -->
		<linearGradient id="skin-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#cbd5e1" />
			<stop offset="45%" stop-color="#64748b" />
			<stop offset="100%" stop-color="#1e293b" />
		</linearGradient>
		<linearGradient id="armor-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#334155" />
			<stop offset="50%" stop-color="#0f172a" />
			<stop offset="100%" stop-color="#020617" />
		</linearGradient>
		<linearGradient id="gold-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#fef9c3" />
			<stop offset="35%" stop-color="#facc15" />
			<stop offset="75%" stop-color="#d97706" />
			<stop offset="100%" stop-color="#78350f" />
		</linearGradient>
		<linearGradient id="horn-{uid}" x1="0%" y1="100%" x2="60%" y2="0%">
			<stop offset="0%" stop-color="#d97706" />
			<stop offset="45%" stop-color="#facc15" />
			<stop offset="85%" stop-color="#fef08a" />
			<stop offset="100%" stop-color="#ffffff" />
		</linearGradient>
		<linearGradient id="visor-{uid}" x1="0%" y1="0%" x2="100%" y2="0%">
			<stop offset="0%" stop-color="#0284c7" />
			<stop offset="45%" stop-color="#22d3ee" />
			<stop offset="80%" stop-color="#a5f3fc" />
			<stop offset="100%" stop-color="#06b6d4" />
		</linearGradient>
		<filter id="glow-{uid}" x="-35%" y="-35%" width="170%" height="170%">
			<feGaussianBlur stdDeviation="8" result="blur" />
			<feComposite in="SourceGraphic" in2="blur" operator="over" />
		</filter>
		<filter id="softglow-{uid}" x="-40%" y="-40%" width="180%" height="180%">
			<feGaussianBlur stdDeviation="18" />
		</filter>

		<!-- Scene Specific Backdrop Gradients (18 Unique Genres) -->
		<linearGradient id="bg-slot-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#2e1065" />
			<stop offset="45%" stop-color="#581c87" />
			<stop offset="100%" stop-color="#090d16" />
		</linearGradient>
		<linearGradient id="bg-crash-{uid}" x1="0%" y1="100%" x2="100%" y2="0%">
			<stop offset="0%" stop-color="#1e1b4b" />
			<stop offset="50%" stop-color="#701a75" />
			<stop offset="100%" stop-color="#020617" />
		</linearGradient>
		<linearGradient id="bg-mines-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#022c22" />
			<stop offset="50%" stop-color="#065f46" />
			<stop offset="100%" stop-color="#020617" />
		</linearGradient>
		<linearGradient id="bg-plinko-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#431407" />
			<stop offset="50%" stop-color="#9a3412" />
			<stop offset="100%" stop-color="#090d16" />
		</linearGradient>
		<linearGradient id="bg-mahjong-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#042f2e" />
			<stop offset="50%" stop-color="#0f766e" />
			<stop offset="100%" stop-color="#020617" />
		</linearGradient>
		<linearGradient id="bg-bonanza-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#4c0519" />
			<stop offset="45%" stop-color="#831843" />
			<stop offset="100%" stop-color="#1e1b4b" />
		</linearGradient>
		<linearGradient id="bg-tower-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#271206" />
			<stop offset="50%" stop-color="#7c2d12" />
			<stop offset="100%" stop-color="#0f172a" />
		</linearGradient>
		<linearGradient id="bg-wheel-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#3b0764" />
			<stop offset="50%" stop-color="#a21caf" />
			<stop offset="100%" stop-color="#090d16" />
		</linearGradient>
		<linearGradient id="bg-hilo-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#042f2e" />
			<stop offset="50%" stop-color="#0e7490" />
			<stop offset="100%" stop-color="#020617" />
		</linearGradient>
		<linearGradient id="bg-penalty-{uid}" x1="0%" y1="0%" x2="0%" y2="100%">
			<stop offset="0%" stop-color="#020617" />
			<stop offset="55%" stop-color="#064e3b" />
			<stop offset="100%" stop-color="#042f2e" />
		</linearGradient>
		<linearGradient id="bg-derby-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#451a03" />
			<stop offset="48%" stop-color="#b45309" />
			<stop offset="100%" stop-color="#1c1917" />
		</linearGradient>
		<linearGradient id="bg-cross-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#1e1b4b" />
			<stop offset="50%" stop-color="#4c1d95" />
			<stop offset="100%" stop-color="#020617" />
		</linearGradient>
		<linearGradient id="bg-claw-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#3b0764" />
			<stop offset="48%" stop-color="#881337" />
			<stop offset="100%" stop-color="#0f172a" />
		</linearGradient>
		<linearGradient id="bg-knife-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#022c22" />
			<stop offset="50%" stop-color="#115e59" />
			<stop offset="100%" stop-color="#020617" />
		</linearGradient>
		<linearGradient id="bg-vault-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#082f49" />
			<stop offset="50%" stop-color="#0369a1" />
			<stop offset="100%" stop-color="#020617" />
		</linearGradient>
		<linearGradient id="bg-golf-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#052e16" />
			<stop offset="50%" stop-color="#14532d" />
			<stop offset="100%" stop-color="#1c1917" />
		</linearGradient>
		<linearGradient id="bg-stack-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
			<stop offset="0%" stop-color="#1e1b4b" />
			<stop offset="50%" stop-color="#581c87" />
			<stop offset="100%" stop-color="#090d16" />
		</linearGradient>
		<linearGradient id="bg-dive-{uid}" x1="0%" y1="0%" x2="0%" y2="100%">
			<stop offset="0%" stop-color="#0e7490" />
			<stop offset="45%" stop-color="#0c4a6e" />
			<stop offset="100%" stop-color="#020617" />
		</linearGradient>
	</defs>

	<!-- Reusable Muscular AMJ77 Cyber Badak Bust -->
	{#snippet cyberBadak(tx: number, ty: number, scale: number, flipX: boolean = false, variant: 'normal' | 'keeper' | 'dive' = 'normal')}
		<g transform="translate({tx}, {ty}) scale({flipX ? -scale : scale}, {scale})">
			<!-- Back Neon/Golden Aura -->
			<ellipse cx="0" cy="-10" rx="185" ry="200" fill={variant === 'keeper' ? '#34d399' : variant === 'dive' ? '#22d3ee' : '#f59e0b'} opacity="0.24" filter="url(#softglow-{uid})" />

			<!-- Massive Muscular Torso & Obsidian Emperor Armor -->
			<path d="M -125 60 Q 0 15 125 60 L 145 270 L -145 270 Z" fill="url(#skin-{uid})" stroke="#020617" stroke-width="5" />
			<path d="M -98 78 L 98 78 L 78 235 L 0 265 L -78 235 Z" fill="url(#armor-{uid})" stroke="url(#gold-{uid})" stroke-width="5" />
			<!-- Chest Neon Core -->
			<polygon points="0,125 32,155 18,205 -18,205 -32,155" fill="#082f49" stroke="#38bdf8" stroke-width="4" filter="url(#glow-{uid})" />
			<polygon points="0,136 18,158 0,190 -18,158" fill="#67e8f9" />

			<!-- Ornate Obsidian-Gold Emperor Pauldrons (Shoulder Armor) -->
			<path d="M -165 55 Q -110 10 -65 90 L -115 155 Q -175 115 -165 55 Z" fill="url(#armor-{uid})" stroke="url(#gold-{uid})" stroke-width="5" />
			<path d="M -150 65 Q -115 35 -90 85" fill="none" stroke="#fef08a" stroke-width="3" opacity="0.75" />
			<path d="M 165 55 Q 110 10 65 90 L 115 155 Q 175 115 165 55 Z" fill="url(#armor-{uid})" stroke="url(#gold-{uid})" stroke-width="5" />
			<path d="M 150 65 Q 115 35 90 85" fill="none" stroke="#fef08a" stroke-width="3" opacity="0.75" />

			<!-- Muscular Armored Arms & Fists -->
			<path d="M -148 135 Q -175 190 -132 248" fill="none" stroke="url(#skin-{uid})" stroke-width="46" stroke-linecap="round" />
			<rect x="-170" y="218" width="76" height="62" rx="18" fill={variant === 'keeper' ? '#84cc16' : 'url(#armor-{uid})'} stroke={variant === 'keeper' ? '#ecfccb' : 'url(#gold-{uid})'} stroke-width="5" />
			<path d="M 148 135 Q 175 190 132 248" fill="none" stroke="url(#skin-{uid})" stroke-width="46" stroke-linecap="round" />
			<rect x="94" y="218" width="76" height="62" rx="18" fill={variant === 'keeper' ? '#84cc16' : 'url(#armor-{uid})'} stroke={variant === 'keeper' ? '#ecfccb' : 'url(#gold-{uid})'} stroke-width="5" />

			<!-- Ears -->
			<path d="M -42 -118 Q -85 -172 -44 -188 Q -12 -156 -16 -112 Z" fill="url(#skin-{uid})" stroke="#020617" stroke-width="4" />
			<path d="M 55 -115 Q 96 -170 58 -188 Q 26 -156 28 -110 Z" fill="url(#skin-{uid})" stroke="#020617" stroke-width="4" />

			<!-- Sculpted Head & Snout -->
			<path d="M -78 -118 C -98 -65 -88 18 -38 42 C 18 65 88 45 96 -18 C 102 -78 65 -135 -12 -135 C -46 -135 -68 -130 -78 -118 Z" fill="url(#skin-{uid})" stroke="#020617" stroke-width="5" />
			<path d="M -112 -25 C -126 10 -106 54 -56 58 C -12 62 12 36 8 2 C 4 -24 -42 -42 -112 -25 Z" fill="#475569" stroke="#020617" stroke-width="4.5" />
			<ellipse cx="-88" cy="24" rx="10" ry="7" fill="#020617" />
			<ellipse cx="-52" cy="30" rx="10" ry="7" fill="#020617" />
			<path d="M -86 44 Q -52 54 -22 42" fill="none" stroke="#020617" stroke-width="4.5" stroke-linecap="round" />

			<!-- Forehead Crest -->
			<path d="M -52 -128 L 58 -122 L 32 -78 L -42 -82 Z" fill="url(#armor-{uid})" stroke="url(#gold-{uid})" stroke-width="3.5" />

			<!-- Cyan Tactical Cyber Visor -->
			<path d="M -86 -74 L 22 -84 L 46 -42 L -74 -34 Z" fill="url(#visor-{uid})" stroke="#a5f3fc" stroke-width="4" filter="url(#glow-{uid})" />
			<line x1="-68" y1="-64" x2="-22" y2="-68" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.85" />
			<circle cx="48" cy="-62" r="13" fill="#0f172a" stroke="#22d3ee" stroke-width="3.5" />

			<!-- Blazing Golden Horns -->
			<path d="M -68 -46 Q -95 -88 -62 -152 Q -50 -98 -32 -54 Z" fill="url(#horn-{uid})" stroke="#fef9c3" stroke-width="3" filter="url(#glow-{uid})" />
			<path d="M -105 -18 Q -156 -88 -124 -188 Q -98 -108 -72 -24 Z" fill="url(#horn-{uid})" stroke="#ffffff" stroke-width="3.5" filter="url(#glow-{uid})" />

			<!-- Electric Horn Lightning Sparks -->
			<path d="M -124 -172 L -158 -195 L -142 -218 L -178 -245" fill="none" stroke="#fef08a" stroke-width="4.5" stroke-linecap="round" filter="url(#glow-{uid})" />
			<path d="M -108 -135 L -65 -175 L -78 -198 L -45 -225" fill="none" stroke="#22d3ee" stroke-width="3.5" stroke-linecap="round" filter="url(#glow-{uid})" />
		</g>
	{/snippet}

	{#if gameType === 'slot'}
		<rect width="1280" height="720" fill="url(#bg-slot-{uid})" />
		<!-- Olympus Temple Pillars & Golden Gates -->
		<circle cx="320" cy="300" r="280" fill="#a855f7" opacity="0.28" filter="url(#softglow-{uid})" />
		<g opacity="0.85">
			<rect x="90" y="130" width="44" height="520" fill="#312e81" stroke="#facc15" stroke-width="3" />
			<rect x="370" y="130" width="44" height="520" fill="#312e81" stroke="#facc15" stroke-width="3" />
			<polygon points="55,135 252,38 450,135" fill="#1e1b4b" stroke="url(#gold-{uid})" stroke-width="6" />
			<rect x="148" y="155" width="100" height="420" rx="8" fill="#0f172a" stroke="url(#gold-{uid})" stroke-width="4" />
			<rect x="256" y="155" width="100" height="420" rx="8" fill="#0f172a" stroke="url(#gold-{uid})" stroke-width="4" />
		</g>
		<!-- Sky Lightning & Scatter Jewels + Royal Crown -->
		<path d="M 790 250 L 635 280 L 665 320 L 495 360" fill="none" stroke="#fef08a" stroke-width="9" stroke-linecap="round" filter="url(#glow-{uid})" />
		<polygon points="500,190 545,145 590,190 545,255" fill="#10b981" stroke="#a7f3d0" stroke-width="4" filter="url(#glow-{uid})" />
		<polygon points="595,380 645,335 695,380 645,445" fill="#ef4444" stroke="#fecaca" stroke-width="4" filter="url(#glow-{uid})" />
		<g transform="translate(515,435) rotate(-12)" filter="url(#glow-{uid})">
			<polygon points="-58,32 -46,-34 -16,-4 0,-52 16,-4 46,-34 58,32" fill="url(#gold-{uid})" stroke="#ffffff" stroke-width="3" />
			<rect x="-58" y="36" width="116" height="18" rx="6" fill="url(#gold-{uid})" />
		</g>
		{@render cyberBadak(940, 420, 1.32, false, 'normal')}
	{:else if gameType === 'crash'}
		<rect width="1280" height="720" fill="url(#bg-crash-{uid})" />
		<!-- Cosmic Stars & Bright Plasma Booster Exhaust -->
		{#each [[110, 110], [270, 80], [490, 110], [160, 290], [640, 85], [1080, 110], [1160, 290]] as [sx, sy]}
			<circle cx={sx} cy={sy} r="4.5" fill="#ffffff" opacity="0.8" />
		{/each}
		<path d="M 80 570 Q 250 450 420 315" fill="none" stroke="#f97316" stroke-width="75" stroke-linecap="round" opacity="0.45" filter="url(#softglow-{uid})" />
		<path d="M 90 565 Q 255 445 420 315" fill="none" stroke="#fde047" stroke-width="28" stroke-linecap="round" opacity="0.92" filter="url(#glow-{uid})" />
		<!-- High-Contrast Cyber Rhino Rocket Blasting Diagonally Across Center-Upper Frame -->
		<g transform="translate(465,280) scale(1.25) rotate(-32)">
			<!-- Roaring Jet Plume -->
			<polygon points="-210,0 -110,-36 -125,0 -110,36" fill="#fde047" stroke="#f97316" stroke-width="6" filter="url(#glow-{uid})" />
			<!-- Neon Purple-Cyan Fins -->
			<polygon points="-135,-36 -65,-30 -105,-95" fill="#7c3aed" stroke="#67e8f9" stroke-width="5" />
			<polygon points="-135,36 -65,30 -105,95" fill="#7c3aed" stroke="#67e8f9" stroke-width="5" />
			<!-- Bright Gold-Trimmed Armored Rocket Body -->
			<ellipse cx="10" cy="0" rx="140" ry="56" fill="#1e293b" stroke="url(#gold-{uid})" stroke-width="8" filter="url(#glow-{uid})" />
			<ellipse cx="10" cy="0" rx="110" ry="38" fill="#0f172a" stroke="#22d3ee" stroke-width="4" />
			<!-- Blazing Gold Rhino-Horn Rocket Nosecone -->
			<path d="M 122 -36 Q 210 -22 238 0 Q 210 22 122 36 Z" fill="url(#horn-{uid})" stroke="#ffffff" stroke-width="4" filter="url(#glow-{uid})" />
			<!-- Illuminated Cockpit Glass Dome -->
			<circle cx="52" cy="0" r="28" fill="#0284c7" stroke="#a5f3fc" stroke-width="5" />
			<circle cx="58" cy="-6" r="10" fill="#ffffff" opacity="0.85" />
		</g>
		{@render cyberBadak(945, 420, 1.32, false, 'normal')}
	{:else if gameType === 'mines'}
		<rect width="1280" height="720" fill="url(#bg-mines-{uid})" />
		<!-- Cavern Stalactites & Emerald Light Rays -->
		<polygon points="0,0 180,0 120,165 50,0" fill="#022c22" />
		<polygon points="320,0 440,0 385,120" fill="#022c22" />
		<circle cx="480" cy="430" r="260" fill="#10b981" opacity="0.22" filter="url(#softglow-{uid})" />
		<!-- Perspective Glowing 5x5 Tile Grid on Cavern Floor -->
		<g transform="translate(90,340)">
			{#each [0, 1, 2, 3] as row}
				{#each [0, 1, 2, 3] as col}
					<rect
						x={col * 140}
						y={row * 86}
						width="124"
						height="72"
						rx="12"
						fill={row === 1 && col === 2 ? '#451a03' : '#064e3b'}
						stroke={row === 1 && col === 2 ? '#facc15' : '#34d399'}
						stroke-width="3.5"
						opacity="0.88"
					/>
				{/each}
			{/each}
			<!-- Revealed Giant Emerald Diamond -->
			<polygon points="342,92 396,122 342,165 288,122" fill="#34d399" stroke="#ffffff" stroke-width="4" filter="url(#glow-{uid})" />
		</g>
		<!-- Ticking Red TNT Bundle -->
		<g transform="translate(215,215) rotate(-14)">
			<path d="M 0 -55 Q 15 -92 42 -96" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round" />
			<circle cx="44" cy="-96" r="10" fill="#fef08a" filter="url(#glow-{uid})" />
			<rect x="-32" y="-50" width="22" height="105" rx="6" fill="#dc2626" stroke="#fca5a5" stroke-width="2" />
			<rect x="-10" y="-50" width="22" height="105" rx="6" fill="#b91c1c" stroke="#fca5a5" stroke-width="2" />
			<rect x="12" y="-50" width="22" height="105" rx="6" fill="#ef4444" stroke="#fca5a5" stroke-width="2" />
			<rect x="-34" y="-12" width="70" height="18" fill="#0f172a" />
		</g>
		{@render cyberBadak(945, 420, 1.32, false, 'normal')}
	{:else if gameType === 'plinko'}
		<rect width="1280" height="720" fill="url(#bg-plinko-{uid})" />
		<circle cx="430" cy="360" r="290" fill="#f97316" opacity="0.25" filter="url(#softglow-{uid})" />
		<!-- Illuminated Plinko Peg Triangle Pyramid -->
		<polygon points="420,85 110,610 730,610" fill="#0f172a" opacity="0.55" stroke="#fb923c" stroke-width="5" filter="url(#glow-{uid})" />
		{#each [0, 1, 2, 3, 4] as row}
			{#each Array(row + 3) as _, col}
				{@const count = row + 3}
				{@const px = 420 + (col - (count - 1) / 2) * 86}
				{@const py = 185 + row * 82}
				<circle cx={px} cy={py} r="10" fill="#fde047" stroke="#f59e0b" stroke-width="3" />
			{/each}
		{/each}
		<!-- Bouncing Blazing Gold Orbs & Impact Ripples -->
		<circle cx="420" cy="135" r="24" fill="url(#gold-{uid})" stroke="#ffffff" stroke-width="3" filter="url(#glow-{uid})" />
		<circle cx="345" cy="308" r="26" fill="url(#gold-{uid})" stroke="#ffffff" stroke-width="3" filter="url(#glow-{uid})" />
		<circle cx="495" cy="468" r="28" fill="url(#gold-{uid})" stroke="#ffffff" stroke-width="3" filter="url(#glow-{uid})" />
		<!-- Prize Buckets along Base -->
		{#each [170, 335, 505, 670] as bx}
			<rect x={bx - 60} y="625" width="120" height="58" rx="12" fill="#451a03" stroke="url(#gold-{uid})" stroke-width="4" />
		{/each}
		{@render cyberBadak(950, 420, 1.32, false, 'normal')}
	{:else if gameType === 'mahjong'}
		<rect width="1280" height="720" fill="url(#bg-mahjong-{uid})" />
		<circle cx="440" cy="360" r="280" fill="#14b8a6" opacity="0.24" filter="url(#softglow-{uid})" />
		<!-- Oriental Cyber Portal Arch -->
		<circle cx="390" cy="350" r="245" fill="none" stroke="url(#gold-{uid})" stroke-width="6" opacity="0.45" />
		<!-- Carved Ivory & Gold Matching Mahjong Pair Tiles -->
		<g transform="translate(245,355) rotate(-14)">
			<rect x="-78" y="-108" width="156" height="216" rx="18" fill="#fefce8" stroke="url(#gold-{uid})" stroke-width="7" filter="url(#glow-{uid})" />
			<!-- Carved Green Bamboo Motifs -->
			<rect x="-42" y="-58" width="18" height="116" rx="8" fill="#059669" />
			<rect x="-9" y="-58" width="18" height="116" rx="8" fill="#10b981" />
			<rect x="24" y="-58" width="18" height="116" rx="8" fill="#059669" />
		</g>
		<g transform="translate(495,345) rotate(12)">
			<rect x="-78" y="-108" width="156" height="216" rx="18" fill="#fefce8" stroke="url(#gold-{uid})" stroke-width="7" filter="url(#glow-{uid})" />
			<!-- Carved Emerald & Ruby Dot Motifs -->
			<circle cx="-30" cy="-42" r="22" fill="#059669" stroke="#fde047" stroke-width="3" />
			<circle cx="30" cy="-42" r="22" fill="#059669" stroke="#fde047" stroke-width="3" />
			<circle cx="0" cy="4" r="24" fill="#dc2626" stroke="#fde047" stroke-width="3" />
			<circle cx="-30" cy="48" r="22" fill="#059669" stroke="#fde047" stroke-width="3" />
			<circle cx="30" cy="48" r="22" fill="#059669" stroke="#fde047" stroke-width="3" />
		</g>
		<!-- Jade Pair-Match Electric Spark -->
		<path d="M 330 295 L 385 335 L 365 360 L 420 405" fill="none" stroke="#6ee7b7" stroke-width="9" stroke-linecap="round" filter="url(#glow-{uid})" />
		{@render cyberBadak(945, 420, 1.32, false, 'normal')}
	{:else if gameType === 'wheel'}
		<rect width="1280" height="720" fill="url(#bg-wheel-{uid})" />
		<!-- Stage Beams -->
		<polygon points="100,0 320,0 560,720 60,720" fill="#f0abfc" opacity="0.14" />
		<polygon points="940,0 1160,0 1240,720 740,720" fill="#fde047" opacity="0.12" />
		<!-- Colossal Multicolor Carnival Fortune Wheel -->
		<g transform="translate(390,385)">
			<circle cx="0" cy="0" r="275" fill="#1e1b4b" stroke="url(#gold-{uid})" stroke-width="18" filter="url(#glow-{uid})" />
			{#each [
				{ a: 0, c: '#7c3aed' },
				{ a: 45, c: '#db2777' },
				{ a: 90, c: '#059669' },
				{ a: 135, c: '#0284c7' },
				{ a: 180, c: '#f59e0b' },
				{ a: 225, c: '#9333ea' },
				{ a: 270, c: '#e11d48' },
				{ a: 315, c: '#0891b2' }
			] as seg}
				<path d="M 0 0 L 258 0 A 258 258 0 0 1 182 182 Z" fill={seg.c} stroke="#fef08a" stroke-width="3" transform="rotate({seg.a})" />
			{/each}
			<!-- Perimeter Marquee Bulbs -->
			{#each [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] as bAng}
				<circle cx="0" cy="-266" r="8" fill="#fef9c3" transform="rotate({bAng})" />
			{/each}
			<circle cx="0" cy="0" r="56" fill="#0f172a" stroke="url(#gold-{uid})" stroke-width="8" />
			<circle cx="0" cy="0" r="24" fill="#fde047" />
			<!-- Golden Rhino-Horn Top Pointer -->
			<polygon points="-28,-295 28,-295 0,-230" fill="url(#horn-{uid})" stroke="#ffffff" stroke-width="3" filter="url(#glow-{uid})" />
		</g>
		{@render cyberBadak(950, 425, 1.32, false, 'normal')}
	{:else if gameType === 'cross'}
		<rect width="1280" height="720" fill="url(#bg-cross-{uid})" />
		<!-- Synthwave City Silhouette -->
		<rect x="60" y="135" width="110" height="290" fill="#090d16" opacity="0.7" />
		<rect x="210" y="75" width="140" height="350" fill="#0f172a" opacity="0.6" stroke="#22d3ee" stroke-width="2" />
		<rect x="460" y="105" width="120" height="320" fill="#090d16" opacity="0.7" stroke="#d946ef" stroke-width="2" />
		<!-- Curved Neon Cyber Highway Lanes -->
		<polygon points="0,435 1280,350 1280,720 0,720" fill="#0f172a" />
		<line x1="0" y1="500" x2="1280" y2="415" stroke="#22d3ee" stroke-width="5" filter="url(#glow-{uid})" />
		<line x1="0" y1="585" x2="1280" y2="500" stroke="#e879f9" stroke-width="6" stroke-dasharray="48 24" />
		<line x1="0" y1="670" x2="1280" y2="585" stroke="#38bdf8" stroke-width="5" />
		<!-- Speeding Hover-Cars with Laser Trails -->
		<g transform="translate(260,535) rotate(-4)">
			<line x1="-220" y1="0" x2="0" y2="0" stroke="#22d3ee" stroke-width="14" opacity="0.6" filter="url(#glow-{uid})" />
			<rect x="-85" y="-30" width="180" height="58" rx="18" fill="#1e1b4b" stroke="#22d3ee" stroke-width="4" />
			<polygon points="-40,-30 -15,-56 55,-56 80,-30" fill="#38bdf8" opacity="0.85" />
		</g>
		<g transform="translate(565,615) rotate(-4)">
			<line x1="-240" y1="0" x2="0" y2="0" stroke="#f43f5e" stroke-width="14" opacity="0.6" filter="url(#glow-{uid})" />
			<rect x="-85" y="-28" width="180" height="56" rx="18" fill="#4c0519" stroke="#fb7185" stroke-width="4" />
		</g>
		{@render cyberBadak(935, 395, 1.32, false, 'normal')}
	{:else if gameType === 'vault'}
		<rect width="1280" height="720" fill="url(#bg-vault-{uid})" />
		<!-- High-Security Vault Interior & Stacked Gold Bars -->
		<circle cx="385" cy="365" r="250" fill="#020617" stroke="url(#gold-{uid})" stroke-width="18" />
		<!-- 4 Concentric Neon Lockpick Laser Rings -->
		<circle cx="385" cy="365" r="218" fill="none" stroke="#38bdf8" stroke-width="8" stroke-dasharray="90 28" filter="url(#glow-{uid})" />
		<circle cx="385" cy="365" r="176" fill="none" stroke="#10b981" stroke-width="8" stroke-dasharray="70 25" filter="url(#glow-{uid})" />
		<circle cx="385" cy="365" r="134" fill="none" stroke="#facc15" stroke-width="8" stroke-dasharray="55 20" filter="url(#glow-{uid})" />
		<!-- Gleaming Gold Bullion Pyramid Inside Vault -->
		{#each [0, 1, 2] as row}
			{#each Array(3 - row) as _, col}
				{@const bx = 315 + row * 38 + col * 76}
				{@const by = 430 - row * 42}
				<rect x={bx} y={by} width="66" height="36" rx="6" fill="url(#gold-{uid})" stroke="#fef9c3" stroke-width="3" />
			{/each}
		{/each}
		{@render cyberBadak(945, 420, 1.32, false, 'normal')}
	{:else if gameType === 'golf'}
		<rect width="1280" height="720" fill="url(#bg-golf-{uid})" />
		<!-- Molten Lava Hazard Glow Below Floating Putting Green -->
		<path d="M 0 540 Q 320 510 640 565 T 1280 535 L 1280 720 L 0 720 Z" fill="#ea580c" opacity="0.65" filter="url(#softglow-{uid})" />
		<!-- Floating Obsidian & Neon-Lime Putting Green -->
		<polygon points="85,430 430,275 1120,420 690,625" fill="#14532d" stroke="#84cc16" stroke-width="8" filter="url(#glow-{uid})" />
		<!-- Illuminated Golf Hole & Flagpole -->
		<ellipse cx="325" cy="395" rx="34" ry="16" fill="#020617" stroke="#a3e635" stroke-width="4" />
		<line x1="325" y1="395" x2="325" y2="145" stroke="#ffffff" stroke-width="7" />
		<polygon points="325,145 450,185 325,228" fill="#84cc16" stroke="#ecfccb" stroke-width="3" filter="url(#glow-{uid})" />
		<!-- Streaking Neon Golf Ball -->
		<path d="M 730 490 Q 520 440 355 398" fill="none" stroke="#bef264" stroke-width="14" stroke-linecap="round" opacity="0.8" filter="url(#glow-{uid})" />
		<circle cx="515" cy="442" r="24" fill="#ecfccb" stroke="#84cc16" stroke-width="4" filter="url(#glow-{uid})" />
		{@render cyberBadak(950, 415, 1.3, false, 'normal')}
	{:else if gameType === 'bonanza'}
		<rect width="1280" height="720" fill="url(#bg-bonanza-{uid})" />
		<circle cx="420" cy="360" r="320" fill="#ec4899" opacity="0.28" filter="url(#softglow-{uid})" />
		<g transform="translate(170,220) rotate(-18)">
			<rect x="-8" y="65" width="16" height="220" rx="8" fill="#f8fafc" opacity="0.85" />
			<circle cx="0" cy="0" r="82" fill="#f472b6" stroke="#fbcfe8" stroke-width="6" />
			<circle cx="0" cy="0" r="56" fill="none" stroke="#ffffff" stroke-width="10" stroke-dasharray="24 18" />
			<circle cx="0" cy="0" r="24" fill="#fde047" />
		</g>
		<g transform="translate(520,380)" filter="url(#glow-{uid})">
			<path d="M -8 -98 Q 18 -148 64 -152" fill="none" stroke="#fde047" stroke-width="8" stroke-linecap="round" />
			<polygon points="64,-152 84,-170 74,-142 96,-132 68,-126" fill="#fef08a" />
			<circle cx="0" cy="0" r="102" fill="#0f172a" stroke="#facc15" stroke-width="7" />
			<path d="M -82 -20 Q 0 -65 82 -20" fill="none" stroke="#f472b6" stroke-width="16" />
			<path d="M -88 18 Q 0 -22 88 18" fill="none" stroke="#22d3ee" stroke-width="16" />
			<path d="M -72 52 Q 0 18 72 52" fill="none" stroke="#facc15" stroke-width="14" />
		</g>
		<polygon points="290,480 345,425 400,480 345,560" fill="#38bdf8" stroke="#e0f2fe" stroke-width="4" filter="url(#glow-{uid})" />
		<polygon points="680,145 735,95 790,145 735,215" fill="#fb7185" stroke="#ffe4e6" stroke-width="4" filter="url(#glow-{uid})" />
		<polygon points="730,520 770,480 810,520 770,575" fill="#fde047" stroke="#ffffff" stroke-width="3" />
		{@render cyberBadak(940, 420, 1.32, false, 'normal')}
	{:else if gameType === 'tower'}
		<rect width="1280" height="720" fill="url(#bg-tower-{uid})" />
		<path d="M 240 20 L 295 150 L 245 170 L 320 310" fill="none" stroke="#fde047" stroke-width="7" filter="url(#glow-{uid})" />
		<circle cx="480" cy="240" r="240" fill="#f59e0b" opacity="0.25" filter="url(#softglow-{uid})" />
		<polygon points="100,720 440,140 780,720" fill="#1e1b4b" opacity="0.7" />
		{#each [0, 1, 2, 3, 4, 5] as tier}
			{@const w = 580 - tier * 78}
			{@const x = 430 - w / 2}
			{@const y = 635 - tier * 82}
			<rect {x} {y} width={w} height="74" rx="10" fill="#292524" stroke="#f59e0b" stroke-width="3.5" />
			<rect x={x + 28} y={y + 18} width="64" height="38" rx="6" fill={tier >= 2 ? '#065f46' : '#7f1d1d'} stroke={tier >= 2 ? '#34d399' : '#ef4444'} stroke-width="2.5" />
			<rect x={x + w - 92} y={y + 18} width="64" height="38" rx="6" fill={tier >= 1 ? '#065f46' : '#7f1d1d'} stroke={tier >= 1 ? '#34d399' : '#ef4444'} stroke-width="2.5" />
		{/each}
		<polygon points="390,135 430,85 470,135" fill="url(#gold-{uid})" filter="url(#glow-{uid})" />
		{@render cyberBadak(930, 415, 1.32, false, 'normal')}
	{:else if gameType === 'hilo'}
		<rect width="1280" height="720" fill="url(#bg-hilo-{uid})" />
		<path d="M 0 560 L 1280 560 L 1280 720 L 0 720 Z" fill="#020617" opacity="0.65" />
		<line x1="0" y1="560" x2="1280" y2="560" stroke="#22d3ee" stroke-width="4" filter="url(#glow-{uid})" />
		<g transform="translate(210,330) rotate(-14)">
			<rect x="-85" y="-125" width="170" height="250" rx="20" fill="#0f172a" stroke="#22d3ee" stroke-width="5" filter="url(#glow-{uid})" />
			<path d="M 0 -55 C 40 -10 55 25 25 48 C 8 60 -2 48 -2 38 L -2 72 L -20 72 L 20 72 L 2 72 L 2 38 C 2 48 -8 60 -25 48 C -55 25 -40 -10 0 -55 Z" fill="#67e8f9" />
		</g>
		<g transform="translate(460,295) rotate(8)">
			<rect x="-92" y="-135" width="184" height="270" rx="22" fill="#1e1b4b" stroke="url(#gold-{uid})" stroke-width="6" filter="url(#glow-{uid})" />
			<polygon points="-50,25 -40,-35 -14,-5 0,-48 14,-5 40,-35 50,25" fill="url(#gold-{uid})" stroke="#fef9c3" stroke-width="2" />
			<rect x="-50" y="34" width="100" height="16" rx="6" fill="url(#gold-{uid})" />
		</g>
		<polygon points="650,230 705,155 760,230 725,230 725,295 685,295 685,230" fill="#10b981" stroke="#a7f3d0" stroke-width="3" filter="url(#glow-{uid})" />
		<polygon points="650,435 705,510 760,435 725,435 725,370 685,370 685,435" fill="#f43f5e" stroke="#fecdd3" stroke-width="3" filter="url(#glow-{uid})" />
		{@render cyberBadak(950, 425, 1.32, false, 'normal')}
	{:else if gameType === 'penalty'}
		<rect width="1280" height="720" fill="url(#bg-penalty-{uid})" />
		<polygon points="140,0 320,0 590,720 110,720" fill="#a7f3d0" opacity="0.12" />
		<polygon points="880,0 1090,0 1240,720 760,720" fill="#38bdf8" opacity="0.1" />
		<rect x="0" y="470" width="1280" height="250" fill="#065f46" opacity="0.7" />
		<line x1="0" y1="470" x2="1280" y2="470" stroke="#34d399" stroke-width="4" />
		<path d="M 110 475 L 110 155 L 700 155 L 700 475" fill="none" stroke="#ffffff" stroke-width="14" stroke-linejoin="round" filter="url(#glow-{uid})" />
		<path d="M 120 165 L 690 165 L 660 455 L 150 455 Z" fill="#0f172a" opacity="0.35" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="18 14" />
		<path d="M 130 560 Q 320 430 520 315" fill="none" stroke="#f59e0b" stroke-width="28" stroke-linecap="round" opacity="0.55" filter="url(#glow-{uid})" />
		<circle cx="520" cy="315" r="46" fill="#ffffff" stroke="#facc15" stroke-width="6" filter="url(#glow-{uid})" />
		<polygon points="520,285 544,303 535,332 505,332 496,303" fill="#0f172a" />
		{@render cyberBadak(910, 420, 1.32, false, 'keeper')}
	{:else if gameType === 'derby'}
		<rect width="1280" height="720" fill="url(#bg-derby-{uid})" />
		<circle cx="360" cy="300" r="140" fill="#fde047" opacity="0.8" filter="url(#glow-{uid})" />
		<polygon points="0,410 200,260 410,360 660,240 940,380 1280,290 1280,450 0,450" fill="#291202" opacity="0.8" />
		<polygon points="0,450 1280,410 1280,720 0,720" fill="#1c1917" />
		<line x1="120" y1="530" x2="1280" y2="480" stroke="#fbbf24" stroke-width="5" stroke-dasharray="48 26" />
		<line x1="0" y1="620" x2="1280" y2="570" stroke="#f59e0b" stroke-width="6" stroke-dasharray="60 30" />
		<g transform="translate(240,480) scale(0.55)" opacity="0.72">
			{@render cyberBadak(0, 0, 1.0, false, 'normal')}
		</g>
		<g transform="translate(490,460) scale(0.75)" opacity="0.88">
			{@render cyberBadak(0, 0, 1.0, false, 'normal')}
		</g>
		{@render cyberBadak(925, 420, 1.35, false, 'normal')}
	{:else if gameType === 'claw'}
		<rect width="1280" height="720" fill="url(#bg-claw-{uid})" />
		<rect x="65" y="45" width="700" height="630" rx="28" fill="#0f172a" opacity="0.55" stroke="#fb7185" stroke-width="6" />
		<line x1="95" y1="75" x2="95" y2="645" stroke="#facc15" stroke-width="8" opacity="0.65" filter="url(#glow-{uid})" />
		<line x1="410" y1="45" x2="410" y2="230" stroke="#cbd5e1" stroke-width="14" />
		<rect x="365" y="210" width="90" height="44" rx="12" fill="url(#gold-{uid})" stroke="#ffffff" stroke-width="3" />
		<path d="M 375 248 L 315 340 L 355 415" fill="none" stroke="url(#gold-{uid})" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" />
		<path d="M 445 248 L 505 340 L 465 415" fill="none" stroke="url(#gold-{uid})" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" />
		<polygon points="410,365 495,435 410,545 325,435" fill="#22d3ee" stroke="#ffffff" stroke-width="5" filter="url(#glow-{uid})" />
		<circle cx="240" cy="595" r="56" fill="url(#gold-{uid})" stroke="#fef08a" stroke-width="4" />
		<circle cx="570" cy="595" r="52" fill="#f43f5e" stroke="#fecdd3" stroke-width="4" />
		<polygon points="340,565 375,515 405,545 430,505 460,545 490,515 510,565" fill="url(#gold-{uid})" />
		{@render cyberBadak(965, 425, 1.32, false, 'normal')}
	{:else if gameType === 'knife'}
		<rect width="1280" height="720" fill="url(#bg-knife-{uid})" />
		<g transform="translate(390,340)">
			<circle cx="0" cy="0" r="220" fill="#0f766e" opacity="0.25" filter="url(#softglow-{uid})" />
			<circle cx="0" cy="0" r="185" fill="#134e4a" stroke="#2dd4bf" stroke-width="10" />
			<circle cx="0" cy="0" r="132" fill="#0f172a" stroke="#facc15" stroke-width="6" />
			<circle cx="0" cy="0" r="76" fill="#059669" stroke="#6ee7b7" stroke-width="5" />
			<circle cx="0" cy="0" r="28" fill="#fde047" filter="url(#glow-{uid})" />
			{#each [35, 108, 175, 240, 305] as angle}
				<g transform="rotate({angle}) translate(0, -185)">
					<polygon points="-10,18 10,18 0,-42" fill="#e2e8f0" stroke="#38bdf8" stroke-width="2" />
					<rect x="-18" y="-44" width="36" height="10" rx="3" fill="url(#gold-{uid})" />
					<rect x="-7" y="-92" width="14" height="48" rx="4" fill="#b45309" stroke="#fde047" stroke-width="2" />
				</g>
			{/each}
		</g>
		<g transform="translate(650,285) rotate(-8)">
			<line x1="-180" y1="0" x2="140" y2="0" stroke="#2dd4bf" stroke-width="8" opacity="0.6" filter="url(#glow-{uid})" />
			<polygon points="0,0 78,-18 78,18" fill="#ffffff" stroke="#fde047" stroke-width="4" filter="url(#glow-{uid})" />
			<rect x="78" y="-26" width="14" height="52" rx="4" fill="url(#gold-{uid})" />
			<rect x="92" y="-10" width="54" height="20" rx="6" fill="#92400e" stroke="#fde047" stroke-width="2" />
		</g>
		{@render cyberBadak(970, 420, 1.32, false, 'normal')}
	{:else if gameType === 'stack'}
		<rect width="1280" height="720" fill="url(#bg-stack-{uid})" />
		<rect x="40" y="210" width="130" height="510" fill="#090d16" opacity="0.7" />
		<rect x="640" y="160" width="150" height="560" fill="#090d16" opacity="0.65" />
		<rect x="1110" y="240" width="150" height="480" fill="#090d16" opacity="0.75" />
		{#each [
			{ y: 585, w: 340, c1: '#10b981', c2: '#34d399' },
			{ y: 515, w: 310, c1: '#06b6d4', c2: '#38bdf8' },
			{ y: 445, w: 280, c1: '#3b82f6', c2: '#6366f1' },
			{ y: 375, w: 255, c1: '#8b5cf6', c2: '#a855f7' },
			{ y: 305, w: 230, c1: '#d946ef', c2: '#ec4899' }
		] as blk}
			<rect x={410 - blk.w / 2} y={blk.y} width={blk.w} height="58" rx="10" fill={blk.c1} stroke={blk.c2} stroke-width="4" filter="url(#glow-{uid})" />
		{/each}
		<line x1="360" y1="0" x2="360" y2="175" stroke="#fbbf24" stroke-width="5" />
		<line x1="460" y1="0" x2="460" y2="175" stroke="#fbbf24" stroke-width="5" />
		<rect x="295" y="175" width="230" height="62" rx="12" fill="url(#gold-{uid})" stroke="#ffffff" stroke-width="5" filter="url(#glow-{uid})" />
		{@render cyberBadak(945, 425, 1.32, false, 'normal')}
	{:else if gameType === 'dive'}
		<rect width="1280" height="720" fill="url(#bg-dive-{uid})" />
		<polygon points="180,0 380,0 520,720 40,720" fill="#67e8f9" opacity="0.14" />
		<polygon points="620,0 820,0 1050,720 480,720" fill="#22d3ee" opacity="0.1" />
		<polygon points="0,720 0,580 180,530 390,620 620,545 890,635 1280,570 1280,720" fill="#020617" opacity="0.85" />
		<circle cx="220" cy="240" r="46" fill="url(#gold-{uid})" stroke="#fef9c3" stroke-width="4" filter="url(#glow-{uid})" />
		<polygon points="400,150 450,205 400,275 350,205" fill="#e879f9" stroke="#ffffff" stroke-width="4" filter="url(#glow-{uid})" />
		<g transform="translate(260,465)">
			<circle cx="0" cy="0" r="52" fill="#7f1d1d" stroke="#ef4444" stroke-width="5" filter="url(#glow-{uid})" />
			{#each [0, 45, 90, 135, 180, 225, 270, 315] as ang}
				<rect x="-5" y="-76" width="10" height="26" rx="3" fill="#ef4444" transform="rotate({ang})" />
			{/each}
			<circle cx="0" cy="0" r="18" fill="#fca5a5" />
		</g>
		<g transform="translate(860,365)">
			<circle cx="225" cy="18" r="14" fill="#a5f3fc" opacity="0.7" />
			<circle cx="265" cy="-12" r="20" fill="#a5f3fc" opacity="0.5" />
			<ellipse cx="0" cy="15" rx="220" ry="125" fill="#0f172a" stroke="#22d3ee" stroke-width="8" filter="url(#glow-{uid})" />
			<path d="M -85 -98 L -40 -168 L 75 -168 L 105 -98 Z" fill="#0891b2" stroke="url(#gold-{uid})" stroke-width="6" />
			<path d="M -205 -12 Q -315 -65 -285 -148 Q -245 -80 -180 28 Z" fill="url(#horn-{uid})" stroke="#ffffff" stroke-width="4" filter="url(#glow-{uid})" />
			<clipPath id="subclip-{uid}">
				<circle cx="-48" cy="10" r="88" />
			</clipPath>
			<circle cx="-48" cy="10" r="92" fill="#0c4a6e" stroke="url(#gold-{uid})" stroke-width="8" />
			<g clip-path="url(#subclip-{uid})">
				{@render cyberBadak(-35, 65, 0.56, false, 'dive')}
			</g>
			<path d="M -112 -45 Q -62 -76 -5 -55" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.65" />
		</g>
	{/if}
</svg>
