<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { slot } from '#lib/slot/slotEngine.svelte.js';
	import type { GameId, GameType } from '#lib/slot/gameConfigs.js';
	import { sound } from '#lib/audio/soundEngine.js';
	import BadakMascot from '#lib/components/mascot/BadakMascot.svelte';
	import JackpotTicker from '#lib/components/portal/JackpotTicker.svelte';
	import LiveWinnerFeed from '#lib/components/portal/LiveWinnerFeed.svelte';
	import LiveRtpModal from '#lib/components/portal/LiveRtpModal.svelte';
	import DepositModal from '#lib/components/portal/DepositModal.svelte';
	import YearEndBonusModal from '#lib/components/portal/YearEndBonusModal.svelte';
	import GameBannerArt from '#lib/components/portal/GameBannerArt.svelte';
	import { motion } from '@humanspeak/svelte-motion';
	import {
		Flame,
		Sparkles,
		Wallet,
		Volume2,
		VolumeX,
		Play,
		Gamepad2,
		BarChart3,
		ShieldCheck,
		Gift,
		Rocket,
		Gem,
		CircleDot,
		Layers,
		RotateCw,
		Target,
		Trophy,
		Flag,
		Footprints,
		Grab,
		Swords,
		LockOpen,
		Waves
	} from '@lucide/svelte';

	// State
	let showRtpModal = $state(false);
	let showDepositModal = $state(false);
	let showYearEndModal = $state(false);
	let selectedCategory = $state('SEMUA');

	const YEAREND_SEEN_KEY = 'amj77_yearend_bonus_2026_seen';

	onMount(() => {
		try {
			if (!window.sessionStorage.getItem(YEAREND_SEEN_KEY)) {
				showYearEndModal = true;
				window.sessionStorage.setItem(YEAREND_SEEN_KEY, '1');
			}
		} catch {
			showYearEndModal = true;
		}
	});

	interface GameItem {
		id: GameId;
		gameType: GameType;
		title: string;
		provider: string;
		rtp: number;
		isHot?: boolean;
		tag: string;
		genreLabel: string;
		badgeColor: string;
		desc: string;
	}

	const games: GameItem[] = [
		{
			id: 'gates-of-badak',
			gameType: 'slot',
			title: 'Gates of Badak AMJ',
			provider: 'Pragmatic AMJ',
			rtp: 98.7,
			isHot: true,
			tag: 'FLAGSHIP 6X5',
			genreLabel: 'SLOT CASCADE',
			badgeColor: 'from-amber-500 to-yellow-400',
			desc: 'Satu-satunya mesin slot tumble 6x5 AMJ77! Cula emas menyambar multiplier hingga 500x & 15 Free Spins tiada henti.'
		},
		{
			id: 'badak-crash',
			gameType: 'crash',
			title: 'Badak Rocket Crash',
			provider: 'AMJ Originals',
			rtp: 99.0,
			isHot: true,
			tag: 'CRASH ROCKET',
			genreLabel: 'CRASH AVIATOR',
			badgeColor: 'from-fuchsia-500 to-violet-500',
			desc: 'Terbangkan roket Badak, multiplier melesat real-time, cashout sebelum roket meledak!'
		},
		{
			id: 'badak-mines',
			gameType: 'mines',
			title: 'Badak Mines 5X5',
			provider: 'AMJ Originals',
			rtp: 98.5,
			isHot: true,
			tag: 'MINESWEEPER',
			genreLabel: 'MINES ARCADE',
			badgeColor: 'from-emerald-500 to-teal-400',
			desc: 'Buka petak emas 5x5, kumpulkan permata cula berkilau dan hindari dinamit untuk cashout aman!'
		},
		{
			id: 'badak-plinko',
			gameType: 'plinko',
			title: 'Badak Plinko Pegs',
			provider: 'AMJ Originals',
			rtp: 97.9,
			isHot: false,
			tag: 'PHYSICS PEGS',
			genreLabel: 'PLINKO ARCADE',
			badgeColor: 'from-amber-500 to-orange-500',
			desc: 'Jatuhkan bola emas Badak memantul pasak piramida fisika menuju slot jackpot 29x!'
		},
		{
			id: 'mahjong-badak-2',
			gameType: 'mahjong',
			title: 'Mahjong Badak Connect',
			provider: 'PG Badak',
			rtp: 97.5,
			isHot: true,
			tag: 'PAIR MATCH',
			genreLabel: 'MAHJONG MATCH',
			badgeColor: 'from-teal-500 to-emerald-400',
			desc: 'Game cocok ubin Mahjong interaktif! Pasangkan ubin kembar untuk memicu kombo beruntun hingga 50x!'
		},
		{
			id: 'badak-bonanza',
			gameType: 'bonanza',
			title: 'Badak Bonanza Candy Pop',
			provider: 'Pragmatic AMJ',
			rtp: 98.2,
			isHot: false,
			tag: 'CLUSTER TAP',
			genreLabel: 'CANDY TAP POP',
			badgeColor: 'from-pink-500 to-rose-400',
			desc: 'Tap kluster permen manis yang terhubung untuk meledakkannya dan picu Bom Badak Bonanza hingga 100x!'
		},
		{
			id: 'badak-tower',
			gameType: 'tower',
			title: 'Badak Safari Tower',
			provider: 'AMJ Originals',
			rtp: 98.6,
			isHot: true,
			tag: 'TOWER CLIMB',
			genreLabel: 'TOWER CLIMB',
			badgeColor: 'from-amber-600 to-orange-500',
			desc: 'Daki 8 lantai piramida kuno Badak! Pilih batu aman tanpa jebakan, multiplier naik tiap lantai hingga 25x!'
		},
		{
			id: 'badak-wheel',
			gameType: 'wheel',
			title: 'Roda Cula Keberuntungan',
			provider: 'AMJ Originals',
			rtp: 98.4,
			isHot: true,
			tag: 'MEGA WHEEL',
			genreLabel: 'MEGA WHEEL',
			badgeColor: 'from-purple-600 to-fuchsia-500',
			desc: 'Putar roda keberuntungan raksasa dengan penunjuk Cula Badak AMJ! Dapatkan payout hingga JACKPOT 200x!'
		},
		{
			id: 'badak-hilo',
			gameType: 'hilo',
			title: 'Badak Hi-Lo Card Duel',
			provider: 'AMJ Originals',
			rtp: 98.8,
			isHot: false,
			tag: 'CARD DUEL',
			genreLabel: 'HI-LO CARDS',
			badgeColor: 'from-cyan-600 to-teal-500',
			desc: 'Tebak kartu berikutnya Lebih Tinggi (Hi) atau Lebih Rendah (Lo)! Bangun rentetan kemenangan hingga 50x!'
		},
		{
			id: 'badak-penalty',
			gameType: 'penalty',
			title: 'Badak Penalty Shootout',
			provider: 'AMJ Sports',
			rtp: 98.5,
			isHot: true,
			tag: 'PENALTY KICK',
			genreLabel: 'SPORTS PENALTY',
			badgeColor: 'from-emerald-600 to-lime-500',
			desc: 'Adu penalti vs Kiper Badak AMJ! Pilih sudut gawang, cetak gol beruntun, dan cashout hingga 30.72x!'
		},
		{
			id: 'badak-derby',
			gameType: 'derby',
			title: 'Badak Safari Derby',
			provider: 'AMJ Originals',
			rtp: 98.7,
			isHot: true,
			tag: 'SAFARI DERBY',
			genreLabel: 'RACING DERBY',
			badgeColor: 'from-amber-600 to-yellow-500',
			desc: 'Balapan 4 Badak legendaris di lintasan safari AMJ! Jagokan pelari favoritmu dan raih kemenangan hingga 8.5x!'
		},
		{
			id: 'badak-cross',
			gameType: 'cross',
			title: 'Badak Highway Cross',
			provider: 'AMJ Originals',
			rtp: 98.6,
			isHot: true,
			tag: 'HIGHWAY CROSS',
			genreLabel: 'CROSSY ROAD',
			badgeColor: 'from-purple-600 to-violet-500',
			desc: 'Bantu Badak menyeberang jalan tol cyber multi-jalur! Lompat dari jalur ke jalur, hindari rintangan, dan cashout hingga 20x!'
		},
		{
			id: 'badak-claw',
			gameType: 'claw',
			title: 'Mesin Capit Badak Sultan',
			provider: 'AMJ Arcade',
			rtp: 98.8,
			isHot: true,
			tag: 'UFO CLAW',
			genreLabel: 'MESIN CAPIT',
			badgeColor: 'from-rose-500 to-amber-500',
			desc: 'Arahkan capit hidrolik emas & turunkan tepat waktu untuk mencapit Piala Berlian atau Patung Badak Emas 50x!'
		},
		{
			id: 'badak-knife',
			gameType: 'knife',
			title: 'Badak Knife Hit Target',
			provider: 'AMJ Originals',
			rtp: 98.9,
			isHot: true,
			tag: 'KNIFE STRIKE',
			genreLabel: 'LEMPAR BELATI',
			badgeColor: 'from-teal-500 to-emerald-400',
			desc: 'Tancapkan 6 Belati Cula beruntun ke perisai Badak yang berputar! Hindari belati tertancap & raih bonus Permata 35x!'
		},
		{
			id: 'badak-vault',
			gameType: 'vault',
			title: 'Bobol Brankas Badak VIP',
			provider: 'AMJ Originals',
			rtp: 98.9,
			isHot: true,
			tag: 'CYBER HEIST',
			genreLabel: 'BOBOL BRANKAS',
			badgeColor: 'from-sky-500 to-cyan-400',
			desc: 'Hentikan jarum radar tepat di zona hijau 4 ring kunci brankas emas Sultan! Cashout kapan pun atau bobol 40x!'
		},
		{
			id: 'badak-golf',
			gameType: 'golf',
			title: 'Badak Neon Mini Golf',
			provider: 'AMJ Sports',
			rtp: 98.7,
			isHot: true,
			tag: 'HOLE IN ONE',
			genreLabel: 'CYBER GOLF',
			badgeColor: 'from-lime-500 to-emerald-400',
			desc: 'Arahkan sudut & kekuatan pukulan bola golf fisika 2D! Hindari jebakan lava & masukkan bola dalam 1 pukulan untuk 15x!'
		},
		{
			id: 'badak-stack',
			gameType: 'stack',
			title: 'Badak Cyber Stacker',
			provider: 'AMJ Arcade',
			rtp: 98.9,
			isHot: true,
			tag: 'TEPAT 45X',
			genreLabel: 'CYBER STACK',
			badgeColor: 'from-violet-500 via-fuchsia-400 to-amber-400',
			desc: 'Jatuhkan balok cyber tepat di atas pondasi pencakar langit! Potong bagian berlebih & susun hingga Lantai 8 untuk 45x!'
		},
		{
			id: 'badak-dive',
			gameType: 'dive',
			title: 'Badak Kapal Selam Palung',
			provider: 'AMJ Ocean',
			rtp: 98.8,
			isHot: true,
			tag: 'PALUNG 35X',
			genreLabel: 'SUBMARINE',
			badgeColor: 'from-cyan-500 via-teal-400 to-emerald-400',
			desc: 'Kemudikan kapal selam badak di palung laut! Kumpulkan koin, permata & mahkota sambil menghindari ranjau maut hingga 35x!'
		}
	];

	let filteredGames = $derived(
		selectedCategory === 'SEMUA'
			? games
			: selectedCategory === 'SLOT'
				? games.filter((g) => g.gameType === 'slot')
				: selectedCategory === 'CRASH'
					? games.filter((g) => g.gameType === 'crash')
					: selectedCategory === 'MINES'
						? games.filter((g) => g.gameType === 'mines')
						: selectedCategory === 'PLINKO'
							? games.filter((g) => g.gameType === 'plinko')
							: selectedCategory === 'MAHJONG'
								? games.filter((g) => g.gameType === 'mahjong')
								: selectedCategory === 'CANDY POP'
									? games.filter((g) => g.gameType === 'bonanza')
									: selectedCategory === 'TOWER'
										? games.filter((g) => g.gameType === 'tower')
										: selectedCategory === 'WHEEL'
											? games.filter((g) => g.gameType === 'wheel')
											: selectedCategory === 'HI-LO'
												? games.filter((g) => g.gameType === 'hilo')
												: selectedCategory === 'PENALTY'
													? games.filter((g) => g.gameType === 'penalty')
													: selectedCategory === 'DERBY'
														? games.filter((g) => g.gameType === 'derby')
														: selectedCategory === 'CROSS'
															? games.filter((g) => g.gameType === 'cross')
															: selectedCategory === 'MESIN CAPIT'
																? games.filter((g) => g.gameType === 'claw')
																: selectedCategory === 'KNIFE HIT'
																	? games.filter((g) => g.gameType === 'knife')
																	: selectedCategory === 'BRANKAS'
																		? games.filter((g) => g.gameType === 'vault')
																		: selectedCategory === 'MINI GOLF'
																			? games.filter((g) => g.gameType === 'golf')
																			: selectedCategory === 'SUSUN BALOK'
																				? games.filter((g) => g.gameType === 'stack')
																				: selectedCategory === 'KAPAL SELAM'
																					? games.filter((g) => g.gameType === 'dive')
																					: games
	);

	function handlePlayFromRtp(gameTitleOrId: string) {
		sound.playClick();
		showRtpModal = false;
		const match = games.find(
			(g) => g.id === gameTitleOrId || g.title.toLowerCase() === gameTitleOrId.toLowerCase()
		);
		const targetId: GameId = match?.id ?? 'gates-of-badak';
		goto(resolve('/play/[id]', { id: targetId }));
	}

	function formatCurrency(val: number): string {
		return 'Rp ' + Math.floor(val).toLocaleString('id-ID');
	}
</script>

<svelte:head>
	<title>AMJ77 - Portal Game Arcade Badak AMJ Terlengkap</title>
</svelte:head>

<!-- Modals -->
{#if showRtpModal}
	<LiveRtpModal
		onClose={() => (showRtpModal = false)}
		onPlayGame={handlePlayFromRtp}
	/>
{/if}

{#if showDepositModal}
	<DepositModal onClose={() => (showDepositModal = false)} />
{/if}

{#if showYearEndModal}
	<YearEndBonusModal onClose={() => (showYearEndModal = false)} />
{/if}

<div class="min-h-screen bg-[#07090e] text-slate-100 flex flex-col selection:bg-amber-500 selection:text-black">
	<!-- Top Sticky Portal Header -->
	<header class="sticky top-0 z-40 bg-[#0a0d16]/90 border-b border-amber-500/30 backdrop-blur-md">
		<div class="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3">
			<!-- AMJ77 Logo & Brand -->
			<div
				class="flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
			>
				<div class="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 via-yellow-400 to-amber-300 p-0.5 shadow-[0_0_15px_rgba(234,179,8,0.5)]">
					<div class="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center font-black text-amber-400 text-sm">
						77
					</div>
				</div>
				<div>
					<div class="flex items-center gap-1">
						<span class="text-lg sm:text-xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-200 to-yellow-500">
							AMJ77
						</span>
						<span class="text-[9px] bg-amber-500/20 text-amber-300 font-extrabold px-1.5 py-0.2 rounded border border-amber-500/40">
							OFFICIAL
						</span>
					</div>
					<p class="text-[9px] text-slate-400 hidden sm:block">Pusat Game Slot, Crash, Mines, Plinko & Mahjong</p>
				</div>
			</div>

			<!-- Center Action Badges -->
			<div class="hidden md:flex items-center gap-2">
				<button
					type="button"
					onclick={() => {
						sound.playClick();
						showYearEndModal = true;
					}}
					class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black text-yellow-200 bg-gradient-to-r from-red-600/25 via-amber-500/20 to-yellow-500/20 hover:brightness-125 hover:scale-105 active:scale-95 border border-amber-400/50 transition-all cursor-pointer shadow-sm"
				>
					<Gift class="w-3.5 h-3.5 text-yellow-300 animate-bounce" />
					<span>BONUS AKHIR TAHUN</span>
				</button>

				<button
					type="button"
					onclick={() => {
						sound.playClick();
						showRtpModal = true;
					}}
					class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 hover:scale-105 active:scale-95 border border-amber-500/40 transition-all cursor-pointer shadow-sm"
				>
					<BarChart3 class="w-3.5 h-3.5 text-amber-400" />
					<span>RTP LIVE & POLA</span>
					<span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
				</button>
			</div>

			<!-- Right User Wallet & Settings -->
			<div class="flex items-center gap-2 sm:gap-3">
				<!-- Sound Toggle -->
				<button
					onclick={() => {
						sound.toggleMute();
						sound.playClick();
					}}
					class="p-2 text-slate-300 hover:text-amber-300 bg-slate-900 border border-slate-800 hover:scale-110 active:scale-90 rounded-lg transition-all cursor-pointer"
					title={sound.isMuted ? 'Unmute Audio' : 'Mute Audio'}
				>
					{#if sound.isMuted}
						<VolumeX class="w-4 h-4 text-red-400" />
					{:else}
						<Volume2 class="w-4 h-4 text-emerald-400" />
					{/if}
				</button>

				<!-- Virtual Balance Display -->
				<div class="flex items-center gap-2 bg-slate-900/90 border border-amber-500/40 rounded-xl px-2.5 sm:px-3 py-1">
					<Wallet class="w-4 h-4 text-amber-400 shrink-0" />
					<div class="flex flex-col text-right">
						<span class="text-[9px] uppercase font-bold text-slate-400 leading-none">Saldo</span>
						<span class="text-xs sm:text-sm font-black text-yellow-300 font-mono leading-tight">
							{formatCurrency(slot.balance)}
						</span>
					</div>
				</div>

				<!-- Instant Deposit Button -->
				<button
					onclick={() => {
						sound.playClick();
						showDepositModal = true;
					}}
					class="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 hover:scale-105 active:scale-95 text-slate-950 transition-all shadow-[0_0_15px_rgba(245,158,11,0.4)] cursor-pointer"
				>
					<Sparkles class="w-3.5 h-3.5" />
					<span class="hidden sm:inline">ISI SALDO</span>
					<span class="sm:hidden">TOPUP</span>
				</button>
			</div>
		</div>
	</header>

	<!-- Running Live Winner Ticker -->
	<LiveWinnerFeed />

	<!-- Running Progressive Jackpot Counter -->
	<JackpotTicker />

	<!-- Hero Banner Section: 6 Distinct Genres Showcase -->
	<section class="relative overflow-hidden py-8 md:py-14 px-4 bg-gradient-to-b from-[#0b0f1a] to-[#07090e] border-b border-amber-500/20">
		<div class="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(ellipse_at_top,rgba(234,179,8,0.25)_0%,transparent_70%)]"></div>

		<div class="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
			<!-- Hero Left Text Content with Motion Fade In -->
			<motion.div
				initial={{ opacity: 0, x: -30 }}
				animate={{ opacity: 1, x: 0 }}
				transition={{ duration: 0.6 }}
				class="flex-1 text-center lg:text-left space-y-4"
			>
				<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-300 text-xs font-bold">
					<Flame class="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
					<span>18 GENRE GAME UNIK • BUKAN HANYA SPIN!</span>
				</div>

				<h1 class="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
					<span class="text-white">ARENA ARCADE</span> <br />
					<span class="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 drop-shadow-[0_4px_16px_rgba(234,179,8,0.6)]">
						BADAK AMJ77
					</span>
				</h1>

				<p class="text-slate-300 text-sm sm:text-base max-w-xl">
					Nikmati 18 permainan unik: <span class="text-violet-300 font-bold">Cyber Stacker 45x</span>, <span class="text-cyan-300 font-bold">Kapal Selam Palung</span>, <span class="text-sky-300 font-bold">Bobol Brankas VIP</span>, <span class="text-lime-300 font-bold">Neon Mini Golf</span>, <span class="text-rose-300 font-bold">Mesin Capit UFO</span>, <span class="text-teal-300 font-bold">Knife Hit Target</span>, hingga <span class="text-amber-300 font-bold">Rocket Crash & Mines 5x5</span>!
				</p>

				<!-- Hero CTA Buttons -->
				<div class="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
					<a
						href={resolve('/play/[id]', { id: 'gates-of-badak' })}
						onclick={() => sound.playClick()}
						class="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
					>
						<Play class="w-4 h-4 fill-black" />
						<span>MAIN GATES OF BADAK</span>
					</a>

					<a
						href={resolve('/play/[id]', { id: 'badak-claw' })}
						onclick={() => sound.playClick()}
						class="flex items-center gap-2 px-5 py-3 rounded-xl font-black text-sm bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.5)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
					>
						<Grab class="w-4 h-4" />
						<span>MAIN MESIN CAPIT</span>
					</a>
				</div>
			</motion.div>

			<!-- Hero Right: Interactive Badak Mascot with Motion Bounce -->
			<motion.div
				initial={{ opacity: 0, scale: 0.8 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 0.7, type: 'spring' }}
				class="relative flex flex-col items-center justify-center"
			>
				<div class="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-amber-950/50 via-slate-900/70 to-slate-950/95 border-2 border-amber-400/60 shadow-[0_0_60px_rgba(245,158,11,0.35)]">
					<BadakMascot state="strike" multiplier={500} interactive={true} size="xl" />
				</div>
			</motion.div>
		</div>
	</section>

	<!-- Main Games Portal Section -->
	<main class="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
		<!-- Section Header & Filter Tabs -->
		<div class="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
			<div>
				<div class="flex items-center gap-2">
					<Gamepad2 class="w-5 h-5 text-amber-400" />
					<h2 class="text-xl sm:text-2xl font-black text-white">KATALOG GAME AMJ77</h2>
				</div>
				<p class="text-xs text-slate-400">Pilihan 18 genre permainan berbeda dengan visual dan gameplay khas masing-masing</p>
			</div>

			<!-- Category Filter Tabs -->
			<div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800 max-w-full">
				{#each ['SEMUA', 'SLOT', 'CRASH', 'MINES', 'PLINKO', 'MAHJONG', 'CANDY POP', 'TOWER', 'WHEEL', 'HI-LO', 'PENALTY', 'DERBY', 'CROSS', 'MESIN CAPIT', 'KNIFE HIT', 'BRANKAS', 'MINI GOLF', 'SUSUN BALOK', 'KAPAL SELAM'] as category}
					<button
						onclick={() => {
							sound.playClick();
							selectedCategory = category;
						}}
						class="px-3 py-1.5 rounded-xl text-xs font-bold hover:scale-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap {
							selectedCategory === category
								? 'bg-amber-500 text-slate-950 shadow-md font-black'
								: 'text-slate-400 hover:text-slate-200'
						}"
					>
						{category}
					</button>
				{/each}
			</div>
		</div>

		<!-- Games Grid -->
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
			{#each filteredGames as game (game.id)}
				<article
					class="group relative bg-slate-900/85 border border-slate-800 hover:border-amber-400/80 has-[a.card-link:focus-visible]:ring-2 has-[a.card-link:focus-visible]:ring-amber-400 hover:-translate-y-1.5 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_25px_rgba(234,179,8,0.25)] flex flex-col justify-between [contain:layout_style_paint]"
				>
					<!-- Card Header / Custom Game & Badak SVG Key-Art Banner -->
					<header class="relative aspect-video w-full bg-gradient-to-br from-slate-900 via-slate-950 to-amber-950/60 overflow-hidden select-none">
						<GameBannerArt gameType={game.gameType} />

						<!-- Subtle Scrim for Sharp Text Readability While Keeping Key-Art Vivid -->
						<div class="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/25 to-slate-950/35 pointer-events-none"></div>
						<div class="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-transparent to-transparent pointer-events-none"></div>

						<!-- Ambient Color Edge Glow on Hover -->
						<div class="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-gradient-to-r {game.badgeColor} blur-2xl opacity-25 group-hover:opacity-45 group-hover:scale-125 transition-all pointer-events-none"></div>

						<!-- Banner Content Overlay -->
						<div class="relative z-10 h-full p-3.5 flex flex-col justify-between">
							<!-- Tags & Badges -->
							<div class="flex items-center justify-between gap-2">
								<span class="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-slate-950/85 backdrop-blur-sm border border-slate-700/80 text-slate-200 shadow">
									{game.genreLabel}
								</span>
								{#if game.isHot}
									<span class="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-red-950/90 backdrop-blur-sm border border-red-500/80 text-red-300 flex items-center gap-1 animate-pulse shadow">
										<Flame class="w-3 h-3 fill-red-400 text-red-400" />
										HOT
									</span>
								{/if}
							</div>

							<!-- Game Emblem / Visual Title -->
							<div class="drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
								<span class="text-[9px] font-extrabold uppercase tracking-widest text-amber-400">{game.tag}</span>
								<h3 class="text-lg font-black text-white group-hover:text-yellow-300 transition-colors leading-tight">
									{game.title}
								</h3>
							</div>
						</div>
					</header>

					<!-- Card Details -->
					<div class="p-4 space-y-3 flex-1 flex flex-col justify-between">
						<p class="text-xs text-slate-400 leading-relaxed">
							{game.desc}
						</p>

						<!-- RTP Bar & Play Button -->
						<div class="space-y-3 pt-2 border-t border-slate-800/80">
							<div class="flex items-center justify-between text-xs">
								<span class="text-slate-400 font-bold">RTP Live:</span>
								<span class="text-amber-300 font-black font-mono">{game.rtp}% Gacor</span>
							</div>

							<a
								href={resolve('/play/[id]', { id: game.id })}
								onclick={() => sound.playClick()}
								class="card-link after:content-[''] after:absolute after:inset-0 focus-visible:outline-none w-full py-2.5 rounded-xl font-black text-xs transition-all hover:scale-102 active:scale-98 cursor-pointer flex items-center justify-center gap-2 {
									game.id === 'gates-of-badak'
										? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.5)]'
										: game.gameType === 'crash'
											? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md'
											: game.gameType === 'mines'
												? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md'
												: game.gameType === 'plinko'
													? 'bg-gradient-to-r from-amber-600 to-orange-500 text-white shadow-md'
													: game.gameType === 'mahjong'
														? 'bg-gradient-to-r from-teal-600 to-emerald-500 text-white shadow-md'
														: game.gameType === 'bonanza'
															? 'bg-gradient-to-r from-pink-600 to-rose-500 text-white shadow-md'
															: game.gameType === 'tower'
																? 'bg-gradient-to-r from-amber-600 to-orange-500 text-white shadow-md'
																: game.gameType === 'wheel'
																	? 'bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white shadow-md'
																	: game.gameType === 'hilo'
																		? 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white shadow-md'
																		: game.gameType === 'penalty'
																			? 'bg-gradient-to-r from-emerald-600 to-lime-500 text-white shadow-md'
																			: game.gameType === 'derby'
																				? 'bg-gradient-to-r from-amber-600 to-yellow-500 text-slate-950 shadow-md'
																				: game.gameType === 'claw'
																					? 'bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 text-slate-950 shadow-md'
																					: game.gameType === 'knife'
																						? 'bg-gradient-to-r from-teal-500 to-emerald-400 text-slate-950 shadow-md'
																						: game.gameType === 'vault'
																							? 'bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400 text-slate-950 shadow-md'
																							: game.gameType === 'golf'
																								? 'bg-gradient-to-r from-lime-500 to-emerald-400 text-slate-950 shadow-md'
																								: game.gameType === 'stack'
																									? 'bg-gradient-to-r from-violet-500 via-fuchsia-400 to-amber-400 text-slate-950 shadow-md'
																									: game.gameType === 'dive'
																										? 'bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 text-slate-950 shadow-md'
																										: 'bg-gradient-to-r from-purple-600 to-violet-500 text-white shadow-md'
								}"
							>
								{#if game.gameType === 'crash'}
									<Rocket class="w-3.5 h-3.5" />
								{:else if game.gameType === 'mines'}
									<Gem class="w-3.5 h-3.5" />
								{:else if game.gameType === 'plinko'}
									<CircleDot class="w-3.5 h-3.5" />
								{:else if game.gameType === 'tower'}
									<Layers class="w-3.5 h-3.5" />
								{:else if game.gameType === 'wheel'}
									<RotateCw class="w-3.5 h-3.5" />
								{:else if game.gameType === 'hilo'}
									<Sparkles class="w-3.5 h-3.5" />
								{:else if game.gameType === 'penalty'}
									<Target class="w-3.5 h-3.5" />
								{:else if game.gameType === 'derby'}
									<Flag class="w-3.5 h-3.5" />
								{:else if game.gameType === 'cross'}
									<Footprints class="w-3.5 h-3.5" />
								{:else if game.gameType === 'claw'}
									<Grab class="w-3.5 h-3.5" />
								{:else if game.gameType === 'knife'}
									<Swords class="w-3.5 h-3.5" />
								{:else if game.gameType === 'vault'}
									<LockOpen class="w-3.5 h-3.5" />
								{:else if game.gameType === 'golf'}
									<Flag class="w-3.5 h-3.5" />
								{:else if game.gameType === 'stack'}
									<Layers class="w-3.5 h-3.5" />
								{:else if game.gameType === 'dive'}
									<Waves class="w-3.5 h-3.5" />
								{:else}
									<Play class="w-3.5 h-3.5 fill-current" />
								{/if}
								<span>MAINKAN SEKARANG</span>
							</a>
						</div>
					</div>
				</article>
			{/each}
		</div>

		<!-- Mascot Story & Why AMJ77 Section -->
		<!-- <section class="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-950 via-amber-950/30 to-slate-950 border border-amber-500/30">
			<div class="grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
				<div class="flex flex-col items-center md:items-start space-y-2">
					<div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
						<Sparkles class="w-5 h-5" />
					</div>
					<h4 class="text-sm font-black text-amber-300 uppercase">12 Genre Permainan Unik</h4>
					<p class="text-xs text-slate-400">
						Nikmati keseruan Slot Cascading, Rocket Crash, Mines 5x5, Plinko, Mahjong Match, Bonanza Pop, Safari Tower, Mega Wheel, Hi-Lo, Penalty, Safari Derby, dan Highway Cross.
					</p>
				</div>

				<div class="flex flex-col items-center md:items-start space-y-2">
					<div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
						<ShieldCheck class="w-5 h-5" />
					</div>
					<h4 class="text-sm font-black text-amber-300 uppercase">Animasi Svelte Motion</h4>
					<p class="text-xs text-slate-400">
						Didukung oleh @humanspeak/svelte-motion untuk transisi spring yang halus, efek hover/tap responsif, dan animasi menang spektakuler.
					</p>
				</div>

				<div class="flex flex-col items-center md:items-start space-y-2">
					<div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
						<Gift class="w-5 h-5" />
					</div>
					<h4 class="text-sm font-black text-amber-300 uppercase">Modal Menang Wajib Klik</h4>
					<p class="text-xs text-slate-400">
						Setiap kemenangan menampilkan pop-up animasi yang tetap terbuka dan menunggu klik pemain sebelum dapat melanjutkan.
					</p>
				</div>
			</div>
		</section> -->
	</main>

	<!-- Footer -->
	<footer class="mt-auto bg-slate-950 border-t border-slate-900 py-6 px-4 text-center select-none">
		<div class="max-w-7xl mx-auto space-y-3">
			<div class="flex items-center justify-center gap-2">
				<span class="text-base font-black text-amber-400">AMJ77</span>
				<span class="text-xs text-slate-600">|</span>
				<span class="text-xs text-slate-400">Portal Game Simulasi Arcade Badak AMJ</span>
			</div>

			<p class="text-[11px] text-slate-500 max-w-xl mx-auto">
				Pemberitahuan: Platform AMJ77 dirancang semata-mata untuk tujuan hiburan, simulasi, dan demonstrasi teknologi web modern (SvelteKit & Svelte 5). Tidak ada transaksi finansial nyata atau perjudian uang asli.
			</p>

			<div class="flex items-center justify-center gap-4 text-[10px] text-slate-500 pt-2 border-t border-slate-900">
				<span>© 2026 AMJ77 Official. All rights reserved.</span>
				<span>•</span>
				<span>18+ Virtual Play Only</span>
			</div>
		</div>
	</footer>
</div>
