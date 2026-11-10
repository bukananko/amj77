/**
 * Game Configurations for all AMJ77 Catalog Games
 * Diverse genres:
 * 1. Slot Cascading (Gates of Badak AMJ)
 * 2. Rocket Crash Flight (Badak Rocket Crash)
 * 3. Minesweeper Grid (Badak Mines 5x5)
 * 4. Physics Pegboard (Badak Plinko Pegs)
 * 5. Mahjong Tile Match (Mahjong Badak Connect)
 * 6. Candy Pop Cluster Collapse (Badak Bonanza Candy Pop)
 */

export type GameId =
	| 'gates-of-badak'
	| 'badak-crash'
	| 'badak-mines'
	| 'badak-plinko'
	| 'badak-bonanza'
	| 'mahjong-badak-2'
	| 'badak-tower'
	| 'badak-wheel'
	| 'badak-hilo'
	| 'badak-penalty'
	| 'badak-derby'
	| 'badak-cross'
	| 'badak-claw'
	| 'badak-knife'
	| 'badak-vault'
	| 'badak-golf'
	| 'badak-stack'
	| 'badak-dive';

export type GameType =
	| 'slot'
	| 'crash'
	| 'mines'
	| 'plinko'
	| 'mahjong'
	| 'bonanza'
	| 'tower'
	| 'wheel'
	| 'hilo'
	| 'penalty'
	| 'derby'
	| 'cross'
	| 'claw'
	| 'knife'
	| 'vault'
	| 'golf'
	| 'stack'
	| 'dive';

export type MasterSymbolType =
	// Gates of Badak Symbols
	| 'CROWN'
	| 'CHALICE'
	| 'RING'
	| 'AMULET'
	| 'GEM_RED'
	| 'GEM_PURPLE'
	| 'GEM_YELLOW'
	| 'GEM_GREEN'
	| 'GEM_BLUE'
	| 'SCATTER'
	| 'MULTIPLIER'
	// Badak Bonanza Symbols
	| 'BONANZA_HEART'
	| 'BONANZA_PURPLE'
	| 'BONANZA_GREEN'
	| 'BONANZA_BLUE'
	| 'BONANZA_APPLE'
	| 'BONANZA_WATERMELON'
	| 'BONANZA_GRAPE'
	| 'BONANZA_BANANA'
	| 'BONANZA_LOLLIPOP'
	| 'BONANZA_BOMB'
	// Starlight Badak 1000 Symbols
	| 'STAR_SUN'
	| 'STAR_MOON'
	| 'STAR_HEART'
	| 'STAR_RHOMBUS'
	| 'STARLIGHT_BADAK_SCATTER'
	| 'STARLIGHT_STAR_1000'
	// Mahjong Badak Ways 2 Symbols
	| 'MAHJONG_GREEN_DRAGON'
	| 'MAHJONG_RED_DRAGON'
	| 'MAHJONG_WHITE_TILE'
	| 'MAHJONG_EIGHT_WAN'
	| 'MAHJONG_FIVE_BARREL'
	| 'MAHJONG_FIVE_BAMBOO'
	| 'MAHJONG_WILD'
	| 'MAHJONG_SCATTER'
	// Badak Rush Wild West Symbols
	| 'WEST_SHERIFF_BADAK'
	| 'WEST_GOLD_SACKS'
	| 'WEST_REVOLVER'
	| 'WEST_HAT'
	| 'WEST_HORSESHOE'
	| 'WEST_BADGE_SCATTER'
	| 'WEST_DYNAMITE_MULT'
	// Sweet Badak Winter Symbols
	| 'WINTER_SNOWFLAKE'
	| 'WINTER_BELL'
	| 'WINTER_GINGERBREAD'
	| 'WINTER_CANDY_CANE'
	| 'WINTER_BADAK_SANTA_SCATTER'
	| 'WINTER_ICE_BOMB_MULT';

export interface GameDefinition {
	id: GameId;
	gameType: GameType;
	title: string;
	provider: string;
	rtp: number;
	tag: string;
	genreLabel: string;
	maxMultiplier: number;
	multiplierPool?: number[];
	isMahjongCombo?: boolean;
	bgGradient: string;
	frameBorder: string;
	accentText: string;
	scatterSymbol?: MasterSymbolType;
	multiplierSymbol?: MasterSymbolType;
	wildSymbol?: MasterSymbolType;
	regularSymbols?: MasterSymbolType[];
	description: string;
}

export const GAME_DEFINITIONS: Record<GameId, GameDefinition> = {
	'gates-of-badak': {
		id: 'gates-of-badak',
		gameType: 'slot',
		title: 'Gates of Badak AMJ',
		provider: 'Pragmatic AMJ',
		rtp: 98.7,
		tag: 'FLAGSHIP 6X5',
		genreLabel: 'SLOT CASCADE',
		maxMultiplier: 500,
		multiplierPool: [2, 3, 5, 8, 10, 15, 20, 25, 50, 100, 250, 500],
		bgGradient: 'from-[#0b0e17] via-[#111827] to-[#07090e]',
		frameBorder: 'from-amber-600 via-yellow-700 to-amber-900 border-amber-400/80',
		accentText: 'from-yellow-300 via-amber-200 to-yellow-500',
		scatterSymbol: 'SCATTER',
		multiplierSymbol: 'MULTIPLIER',
		regularSymbols: [
			'CROWN',
			'CHALICE',
			'RING',
			'AMULET',
			'GEM_RED',
			'GEM_PURPLE',
			'GEM_YELLOW',
			'GEM_GREEN',
			'GEM_BLUE'
		],
		description: 'Satu-satunya mesin slot tumble 6x5 AMJ77! Cula emas menyambar multiplier hingga 500x & 15 Free Spins tiada henti.'
	},
	'badak-crash': {
		id: 'badak-crash',
		gameType: 'crash',
		title: 'Badak Rocket Crash',
		provider: 'AMJ Originals',
		rtp: 99.0,
		tag: 'CRASH ROCKET',
		genreLabel: 'CRASH AVIATOR',
		maxMultiplier: 200,
		bgGradient: 'from-[#0b0c1e] via-[#161233] to-[#070814]',
		frameBorder: 'from-violet-600 via-indigo-700 to-purple-900 border-violet-400/80',
		accentText: 'from-fuchsia-300 via-violet-200 to-cyan-300',
		description: 'Terbangkan roket Badak ke luar angkasa, multiplier naik real-time, cashout sebelum roket meledak!'
	},
	'badak-mines': {
		id: 'badak-mines',
		gameType: 'mines',
		title: 'Badak Mines 5X5',
		provider: 'AMJ Originals',
		rtp: 98.5,
		tag: 'MINESWEEPER ARCADE',
		genreLabel: 'MINES ARCADE',
		maxMultiplier: 100,
		bgGradient: 'from-[#0f1912] via-[#152a1d] to-[#08120b]',
		frameBorder: 'from-emerald-600 via-green-700 to-teal-900 border-emerald-400/80',
		accentText: 'from-emerald-300 via-teal-200 to-yellow-300',
		description: 'Pilih petak emas 5x5, temukan permata cula berkilau dan hindari dinamit untuk cashout aman!'
	},
	'badak-plinko': {
		id: 'badak-plinko',
		gameType: 'plinko',
		title: 'Badak Plinko Pegs',
		provider: 'AMJ Originals',
		rtp: 97.9,
		tag: 'PHYSICS PLINKO',
		genreLabel: 'PLINKO ARCADE',
		maxMultiplier: 100,
		bgGradient: 'from-[#170e05] via-[#291708] to-[#0d0702]',
		frameBorder: 'from-amber-600 via-orange-700 to-red-900 border-amber-400/80',
		accentText: 'from-amber-300 via-yellow-200 to-orange-400',
		description: 'Jatuhkan bola emas Badak memantul pasak piramida fisika menuju slot jackpot 29x!'
	},
	'mahjong-badak-2': {
		id: 'mahjong-badak-2',
		gameType: 'mahjong',
		title: 'Mahjong Badak Connect',
		provider: 'PG Badak',
		rtp: 97.5,
		tag: 'TILE PAIR RUSH',
		genreLabel: 'MAHJONG MATCH',
		maxMultiplier: 50,
		bgGradient: 'from-[#051c14] via-[#092e21] to-[#030f0a]',
		frameBorder: 'from-emerald-600 via-teal-700 to-amber-700 border-emerald-400/80',
		accentText: 'from-emerald-300 via-teal-200 to-amber-300',
		description: 'Game cocok ubin Mahjong interaktif! Pasangkan ubin kembar untuk memicu kombo beruntun hingga 50x!'
	},
	'badak-bonanza': {
		id: 'badak-bonanza',
		gameType: 'bonanza',
		title: 'Badak Bonanza Candy Pop',
		provider: 'Pragmatic AMJ',
		rtp: 98.2,
		tag: 'CLUSTER BURST',
		genreLabel: 'CANDY TAP POP',
		maxMultiplier: 100,
		bgGradient: 'from-[#1a0b18] via-[#241120] to-[#0d050c]',
		frameBorder: 'from-pink-600 via-rose-700 to-pink-900 border-pink-400/80',
		accentText: 'from-pink-300 via-rose-200 to-amber-300',
		description: 'Tap kluster permen manis yang terhubung untuk meledakkannya dan picu Bom Badak Bonanza hingga 100x!'
	},
	'badak-tower': {
		id: 'badak-tower',
		gameType: 'tower',
		title: 'Badak Safari Tower',
		provider: 'AMJ Originals',
		rtp: 98.6,
		tag: 'TOWER CLIMB',
		genreLabel: 'TOWER CLIMB',
		maxMultiplier: 25,
		bgGradient: 'from-[#180f08] via-[#24140a] to-[#0c0603]',
		frameBorder: 'from-amber-600 via-orange-600 to-yellow-600 border-amber-400/80',
		accentText: 'from-amber-300 via-orange-200 to-yellow-400',
		description: 'Daki 8 lantai piramida kuno Badak! Pilih batu aman tanpa jebakan, multiplier naik tiap lantai hingga 25x!'
	},
	'badak-wheel': {
		id: 'badak-wheel',
		gameType: 'wheel',
		title: 'Roda Cula Keberuntungan',
		provider: 'AMJ Originals',
		rtp: 98.4,
		tag: 'MEGA WHEEL',
		genreLabel: 'MEGA WHEEL',
		maxMultiplier: 200,
		bgGradient: 'from-[#150a24] via-[#210f38] to-[#0d0417]',
		frameBorder: 'from-purple-600 via-fuchsia-600 to-pink-600 border-purple-400/80',
		accentText: 'from-fuchsia-300 via-purple-200 to-amber-300',
		description: 'Putar roda keberuntungan raksasa dengan penunjuk Cula Badak AMJ! Dapatkan payout hingga JACKPOT 200x!'
	},
	'badak-hilo': {
		id: 'badak-hilo',
		gameType: 'hilo',
		title: 'Badak Hi-Lo Card Duel',
		provider: 'AMJ Originals',
		rtp: 98.8,
		tag: 'CARD DUEL',
		genreLabel: 'HI-LO CARDS',
		maxMultiplier: 50,
		bgGradient: 'from-[#081318] via-[#0d222b] to-[#050b0e]',
		frameBorder: 'from-cyan-600 via-teal-600 to-blue-700 border-cyan-400/80',
		accentText: 'from-cyan-300 via-teal-200 to-amber-300',
		description: 'Tebak kartu berikutnya Lebih Tinggi (Hi) atau Lebih Rendah (Lo)! Bangun rentetan kemenangan hingga 50x!'
	},
	'badak-penalty': {
		id: 'badak-penalty',
		gameType: 'penalty',
		title: 'Badak Penalty Shootout',
		provider: 'AMJ Sports',
		rtp: 98.5,
		tag: 'PENALTY KICK',
		genreLabel: 'SPORTS PENALTY',
		maxMultiplier: 32,
		bgGradient: 'from-[#07170c] via-[#0c2b16] to-[#040e07]',
		frameBorder: 'from-emerald-600 via-green-600 to-lime-600 border-emerald-400/80',
		accentText: 'from-emerald-300 via-lime-200 to-yellow-300',
		description: 'Adu penalti vs Kiper Badak AMJ! Pilih sudut gawang, cetak gol beruntun, dan cashout hingga 30.72x!'
	},
	'badak-derby': {
		id: 'badak-derby',
		gameType: 'derby',
		title: 'Badak Safari Derby',
		provider: 'AMJ Originals',
		rtp: 98.7,
		tag: 'SAFARI DERBY',
		genreLabel: 'RACING DERBY',
		maxMultiplier: 8.5,
		bgGradient: 'from-[#1a1106] via-[#2a1b08] to-[#0f0903]',
		frameBorder: 'from-amber-600 via-yellow-600 to-orange-700 border-amber-400/80',
		accentText: 'from-yellow-300 via-amber-200 to-orange-400',
		description: 'Balapan 4 Badak legendaris di lintasan safari AMJ! Jagokan pelari favoritmu dan raih kemenangan hingga 8.5x!'
	},
	'badak-cross': {
		id: 'badak-cross',
		gameType: 'cross',
		title: 'Badak Highway Cross',
		provider: 'AMJ Originals',
		rtp: 98.6,
		tag: 'HIGHWAY CROSS',
		genreLabel: 'CROSSY ROAD',
		maxMultiplier: 20,
		bgGradient: 'from-[#120a1c] via-[#1d102e] to-[#0a0510]',
		frameBorder: 'from-purple-600 via-violet-600 to-indigo-700 border-purple-400/80',
		accentText: 'from-purple-300 via-violet-200 to-cyan-300',
		description: 'Bantu Badak menyeberang jalan tol cyber multi-jalur! Lompat dari jalur ke jalur, hindari rintangan, dan cashout hingga 20x!'
	},
	'badak-claw': {
		id: 'badak-claw',
		gameType: 'claw',
		title: 'Mesin Capit Badak Sultan',
		provider: 'AMJ Arcade',
		rtp: 98.8,
		tag: 'UFO CLAW',
		genreLabel: 'MESIN CAPIT',
		maxMultiplier: 50,
		bgGradient: 'from-[#1a0816] via-[#2b0c25] to-[#0f030c]',
		frameBorder: 'from-rose-500 via-amber-500 to-yellow-500 border-rose-400/80',
		accentText: 'from-rose-300 via-amber-200 to-yellow-400',
		description: 'Arahkan capit hidrolik emas & turunkan tepat waktu untuk mencapit Piala Berlian atau Patung Badak Emas 50x!'
	},
	'badak-knife': {
		id: 'badak-knife',
		gameType: 'knife',
		title: 'Badak Knife Hit Target',
		provider: 'AMJ Originals',
		rtp: 98.9,
		tag: 'KNIFE STRIKE',
		genreLabel: 'LEMPAR BELATI',
		maxMultiplier: 35,
		bgGradient: 'from-[#061816] via-[#0c2b26] to-[#030e0c]',
		frameBorder: 'from-teal-500 via-emerald-500 to-cyan-600 border-teal-400/80',
		accentText: 'from-teal-300 via-emerald-200 to-yellow-300',
		description: 'Tancapkan 6 Belati Cula beruntun ke perisai Badak yang berputar! Hindari belati tertancap & raih bonus Permata 35x!'
	},
	'badak-vault': {
		id: 'badak-vault',
		gameType: 'vault',
		title: 'Bobol Brankas Badak VIP',
		provider: 'AMJ Originals',
		rtp: 98.9,
		tag: 'CYBER HEIST',
		genreLabel: 'BOBOL BRANKAS',
		maxMultiplier: 40,
		bgGradient: 'from-[#09121a] via-[#102030] to-[#04080d]',
		frameBorder: 'from-sky-500 via-cyan-500 to-amber-500 border-sky-400/80',
		accentText: 'from-sky-300 via-cyan-200 to-amber-300',
		description: 'Hentikan jarum radar tepat di zona hijau 4 ring kunci brankas emas Sultan! Cashout kapan pun atau bobol 40x!'
	},
	'badak-golf': {
		id: 'badak-golf',
		gameType: 'golf',
		title: 'Badak Neon Mini Golf',
		provider: 'AMJ Sports',
		rtp: 98.7,
		tag: 'HOLE IN ONE',
		genreLabel: 'CYBER GOLF',
		maxMultiplier: 15,
		bgGradient: 'from-[#04180f] via-[#092e1d] to-[#020c07]',
		frameBorder: 'from-lime-500 via-emerald-500 to-teal-500 border-lime-400/80',
		accentText: 'from-lime-300 via-emerald-200 to-yellow-300',
		description: 'Arahkan sudut & kekuatan pukulan bola golf fisika 2D! Hindari jebakan lava & masukkan bola dalam 1 pukulan untuk 15x!'
	},
	'badak-stack': {
		id: 'badak-stack',
		gameType: 'stack',
		title: 'Badak Cyber Stacker',
		provider: 'AMJ Originals',
		rtp: 98.9,
		tag: 'TOWER STACK',
		genreLabel: 'SUSUN BALOK',
		maxMultiplier: 45,
		bgGradient: 'from-[#160a24] via-[#23103b] to-[#0a0412]',
		frameBorder: 'from-violet-500 via-fuchsia-500 to-amber-400 border-violet-400/80',
		accentText: 'from-violet-300 via-fuchsia-200 to-amber-300',
		description: 'Jatuhkan dan tumpuk 8 balok emas pencakar langit setepat mungkin! Bagian meleset terpotong—cashout hingga 45x!'
	},
	'badak-dive': {
		id: 'badak-dive',
		gameType: 'dive',
		title: 'Badak Kapal Selam Palung',
		provider: 'AMJ Arcade',
		rtp: 98.8,
		tag: 'SUBMARINE DIVER',
		genreLabel: 'KAPAL SELAM',
		maxMultiplier: 35,
		bgGradient: 'from-[#02121f] via-[#05233b] to-[#010912]',
		frameBorder: 'from-cyan-500 via-blue-500 to-emerald-400 border-cyan-400/80',
		accentText: 'from-cyan-300 via-sky-200 to-emerald-300',
		description: 'Kemudikan Kapal Selam Badak di palung laut neon! Ambil mutiara & harta karun sambil hindari ranjau laut hingga 35x!'
	}
};
