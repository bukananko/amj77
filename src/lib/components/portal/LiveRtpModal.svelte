<script lang="ts">
	import { Flame, Clock, Sparkles, X, CheckCircle, ShieldAlert } from '@lucide/svelte';
	import { sound } from '../../audio/soundEngine';

	let { onClose, onPlayGame }: { onClose: () => void; onPlayGame: (gameName: string) => void } = $props();

	interface RtpGame {
		name: string;
		provider: string;
		rtp: number;
		status: 'GACOR PARAH' | 'STABIL' | 'BAGUS';
		jamHoki: string;
		pola: string[];
	}

	const rtpList: RtpGame[] = [
		{
			name: 'Gates of Badak AMJ',
			provider: 'Pragmatic AMJ',
			rtp: 98.7,
			status: 'GACOR PARAH',
			jamHoki: '14:00 - 18:30 WIB',
			pola: ['10x Manual (DC OFF)', '30x Turbo Auto (DC ON)', '20x Cepat (DC ON)', '1x Beli Spin']
		},
		{
			name: 'Badak Rocket Crash',
			provider: 'AMJ Originals',
			rtp: 99.0,
			status: 'GACOR PARAH',
			jamHoki: '18:00 - 23:30 WIB',
			pola: ['Target Cashout 1.80x - 2.50x', 'Gandakan Bet saat Crash rendah', 'Tarik Cepat 3x Berturut']
		},
		{
			name: 'Badak Mines 5X5',
			provider: 'AMJ Originals',
			rtp: 98.5,
			status: 'GACOR PARAH',
			jamHoki: '12:00 - 16:00 WIB',
			pola: ['Pilih 3 Ranjau', 'Buka 4 Petak Sudut', 'Cash Out di 2.1x Pengali']
		},
		{
			name: 'Badak Plinko Pegs',
			provider: 'AMJ Originals',
			rtp: 97.9,
			status: 'STABIL',
			jamHoki: '20:00 - 01:00 WIB',
			pola: ['Jatuhkan 5 Bola Beruntun', 'Incar Slot Ujung 29x', 'Taruhan Stabil Rp 2.000']
		},
		{
			name: 'Badak Bonanza Candy Pop',
			provider: 'Pragmatic AMJ',
			rtp: 98.2,
			status: 'STABIL',
			jamHoki: '19:00 - 22:00 WIB',
			pola: ['Ledakkan Kluster Besar 6+', 'Incar Bom Cula +15x', 'Taruhan Stabil Rp 5.000']
		},
		{
			name: 'Mahjong Badak Connect',
			provider: 'PG Badak',
			rtp: 97.5,
			status: 'BAGUS',
			jamHoki: '11:00 - 15:00 WIB',
			pola: ['Cocokkan 4 Pasang Cepat', 'Incar Badak Ingot +10x', 'Cashout di Pengali 6x']
		},
		{
			name: 'Badak Safari Tower',
			provider: 'AMJ Originals',
			rtp: 98.6,
			status: 'GACOR PARAH',
			jamHoki: '15:00 - 19:30 WIB',
			pola: ['Pilih Batu Tengah Lt 1-3', 'Amankan Profit di Lt 4 (4.8x)', 'Terus ke Puncak saat Saldo Aman']
		},
		{
			name: 'Roda Cula Keberuntungan',
			provider: 'AMJ Originals',
			rtp: 98.4,
			status: 'GACOR PARAH',
			jamHoki: '21:00 - 02:00 WIB',
			pola: ['Putaran 5x Bet Standar', 'Incar Badak Jackpot 200x', 'Gandakan Bet setelah Zonk']
		},
		{
			name: 'Badak Hi-Lo Card Duel',
			provider: 'AMJ Originals',
			rtp: 98.8,
			status: 'GACOR PARAH',
			jamHoki: '13:00 - 17:00 WIB',
			pola: ['Tebak HI jika kartu 2-6', 'Tebak LO jika kartu 9-K', 'Cash Out di Streak 4-5x']
		},
		{
			name: 'Badak Penalty Shootout',
			provider: 'AMJ Sports',
			rtp: 98.5,
			status: 'GACOR PARAH',
			jamHoki: '19:00 - 23:00 WIB',
			pola: ['Incar Sudut Atas Kiri & Kanan', 'Ganti Arah setelah Gol', 'Ambil Profit di 3 Gol Beruntun']
		},
		{
			name: 'Badak Safari Derby',
			provider: 'AMJ Originals',
			rtp: 98.7,
			status: 'GACOR PARAH',
			jamHoki: '14:30 - 18:00 WIB',
			pola: ['Jagokan Badak Petir untuk Payout Cepat', 'Badak Cyber saat ronde jackpot', 'Gandakan Bet di Kuda Hitam']
		},
		{
			name: 'Badak Highway Cross',
			provider: 'AMJ Originals',
			rtp: 98.6,
			status: 'GACOR PARAH',
			jamHoki: '20:00 - 01:30 WIB',
			pola: ['Lompat cepat di Jalur 1 & 2', 'Tunggu celah truk di Jalur 4', 'Amankan Cashout di Jalur Maglev (9.5x)']
		},
		{
			name: 'Mesin Capit Badak Sultan',
			provider: 'AMJ Arcade',
			rtp: 98.8,
			status: 'GACOR PARAH',
			jamHoki: '16:00 - 21:00 WIB',
			pola: ['Sejajarkan capit tepat di atas Patung Badak 50x', 'Ambil Cincin/Berlian 6x untuk jaga modal', 'Naikkan koin di ronde segar']
		},
		{
			name: 'Badak Knife Hit Target',
			provider: 'AMJ Originals',
			rtp: 98.9,
			status: 'GACOR PARAH',
			jamHoki: '19:00 - 00:30 WIB',
			pola: ['Incar Permata 💎 +3x pada lemparan awal', 'Hati-hati putaran berbalik di Belati ke-4', 'Cashout aman di 4 atau 5 Tancapan']
		},
		{
			name: 'Bobol Brankas Badak VIP',
			provider: 'AMJ Originals',
			rtp: 98.9,
			status: 'GACOR PARAH',
			jamHoki: '21:00 - 02:00 WIB',
			pola: ['Fokus irama jarum berbalik arah tiap pin', 'Amankan Cashout di Pin 3 (10x)', 'Incar Brankas Inti 40x saat ritme mantap']
		},
		{
			name: 'Badak Neon Mini Golf',
			provider: 'AMJ Sports',
			rtp: 98.7,
			status: 'GACOR PARAH',
			jamHoki: '15:00 - 19:00 WIB',
			pola: ['Gunakan pantulan dinding di Course Zig-Zag', 'Pukul di kekuatan 70-85% untuk Hole-In-One', 'Hindari jebakan lahar merah']
		},
		{
			name: 'Badak Cyber Stacker',
			provider: 'AMJ Arcade',
			rtp: 98.9,
			status: 'GACOR PARAH',
			jamHoki: '19:30 - 23:45 WIB',
			pola: ['Incar ketepatan Perfect Stack di 3 lantai awal', 'Cash Out aman di Lantai 5 (6.8x) jika lebar mulai tipis', 'Kejar Puncak Lantai 8 untuk hadiah 45x']
		},
		{
			name: 'Badak Kapal Selam Palung',
			provider: 'AMJ Ocean',
			rtp: 98.8,
			status: 'GACOR PARAH',
			jamHoki: '21:00 - 02:00 WIB',
			pola: ['Tap ritme pendek agar kapal tetap di jalur tengah', 'Utamakan Mahkota Raja (+5.0x) di kedalaman >150m', 'Segera Amankan Saldo saat ranjau mulai rapat']
		}
	];
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto select-none">
	<div class="relative w-full max-w-2xl bg-slate-950 border-2 border-amber-500/50 rounded-2xl shadow-[0_0_40px_rgba(234,179,8,0.3)] overflow-hidden my-auto">
		<!-- Header -->
		<div class="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/80 border-b border-amber-500/30">
			<div class="flex items-center gap-2">
				<Flame class="w-5 h-5 text-amber-400 fill-amber-400 animate-pulse" />
				<div>
					<h2 class="text-sm sm:text-base font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400">
						BAROMETER LIVE RTP & POLA GACOR AMJ77
					</h2>
					<p class="text-[10px] text-slate-400">Update persentase kemenangan dan bocoran pola jam hoki hari ini</p>
				</div>
			</div>

			<button
				onclick={() => {
					sound.playClick();
					onClose();
				}}
				class="p-1.5 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
			>
				<X class="w-5 h-5" />
			</button>
		</div>

		<!-- Disclaimer Note -->
		<!-- <div class="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border-b border-amber-500/20 text-[11px] text-amber-300">
			<ShieldAlert class="w-4 h-4 shrink-0 text-amber-400" />
			<span>Pola slot dan RTP live ini disajikan khusus untuk hiburan AMJ77.</span>
		</div> -->

		<!-- Games RTP Cards Grid -->
		<div class="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto">
			{#each rtpList as item}
				<div class="bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 rounded-xl p-3.5 flex flex-col justify-between transition-all">
					<div>
						<!-- Game Title & Status Badge -->
						<div class="flex items-start justify-between gap-2 mb-2">
							<div>
								<span class="text-[10px] font-bold text-amber-400/80 uppercase tracking-wider">{item.provider}</span>
								<h3 class="text-xs sm:text-sm font-black text-slate-100">{item.name}</h3>
							</div>
							<span class="text-[10px] font-black px-2 py-0.5 rounded-full {
								item.status === 'GACOR PARAH'
									? 'bg-red-950 border border-red-500/60 text-red-300 animate-pulse'
									: 'bg-emerald-950 border border-emerald-500/60 text-emerald-300'
							}">
								{item.status}
							</span>
						</div>

						<!-- RTP Progress Bar -->
						<div class="mb-3">
							<div class="flex justify-between items-center text-xs font-bold mb-1">
								<span class="text-slate-400">RTP Live</span>
								<span class="text-amber-300 font-mono font-black">{item.rtp}%</span>
							</div>
							<div class="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
								<div 
									class="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400"
									style="width: {item.rtp}%"
								></div>
							</div>
						</div>

						<!-- Jam Hoki -->
						<div class="flex items-center gap-1.5 text-[11px] text-slate-300 mb-2 bg-slate-950/60 px-2 py-1 rounded">
							<Clock class="w-3.5 h-3.5 text-amber-400" />
							<span class="text-slate-400">Jam Hoki:</span>
							<span class="font-bold text-amber-200">{item.jamHoki}</span>
						</div>

						<!-- Pola Gacor -->
						<div class="text-[10px] bg-slate-950/80 p-2 rounded-lg border border-slate-800/80 mb-3">
							<span class="font-bold text-amber-400 block mb-1">Rekomendasi Pola:</span>
							<ul class="space-y-0.5 text-slate-300">
								{#each item.pola as step}
									<li class="flex items-center gap-1">
										<CheckCircle class="w-3 h-3 text-emerald-400 shrink-0" />
										<span>{step}</span>
									</li>
								{/each}
							</ul>
						</div>
					</div>

					<!-- Play Button -->
					<button
						onclick={() => {
							sound.playClick();
							onPlayGame(item.name);
						}}
						class="w-full py-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs rounded-lg transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
					>
						<Sparkles class="w-3.5 h-3.5" />
						<span>MAIN SEKARANG</span>
					</button>
				</div>
			{/each}
		</div>
	</div>
</div>
