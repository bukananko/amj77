/**
 * Unified Multi-Game Slot Engine for AMJ77 Catalog
 * Supports:
 * - Gates of Badak AMJ (6x5 Cascading Tumble with 500x Horn Multiplier)
 * - Badak Bonanza (Sweet Fruit & Candy Tumble with 100x Bomb Multiplier)
 * - Starlight Badak 1000 (Celestial Anime-Cyber with 1000x Star Multiplier)
 * - Mahjong Badak Ways 2 (Chinese Tiles with Combo Multiplier 1x, 2x, 3x, 5x)
 * - Badak Rush Wild West (Sheriff Badak Outlaw Saloon)
 * - Sweet Badak Winter (Festive Winter Snow Tumble)
 */

import { sound } from '../audio/soundEngine';
import {
	GAME_DEFINITIONS,
	type GameId,
	type MasterSymbolType,
	type GameDefinition
} from './gameConfigs';

export type SymbolType = MasterSymbolType;

export interface SlotCell {
	id: string;
	type: SymbolType;
	multiplierValue?: number;
	isWinning?: boolean;
	isNew?: boolean;
}

export interface WinCombination {
	type: SymbolType;
	count: number;
	payout: number;
}

export const PAYTABLE: Record<string, { min8: number; min10: number; min12: number }> = {
	// Gates of Badak
	CROWN: { min8: 10, min10: 25, min12: 50 },
	CHALICE: { min8: 2.5, min10: 10, min12: 25 },
	RING: { min8: 2, min10: 5, min12: 15 },
	AMULET: { min8: 1.5, min10: 2, min12: 12 },
	GEM_RED: { min8: 1.0, min10: 1.5, min12: 10 },
	GEM_PURPLE: { min8: 0.8, min10: 1.2, min12: 8 },
	GEM_YELLOW: { min8: 0.5, min10: 1.0, min12: 5 },
	GEM_GREEN: { min8: 0.4, min10: 0.9, min12: 4 },
	GEM_BLUE: { min8: 0.25, min10: 0.75, min12: 2 },

	// Badak Bonanza
	BONANZA_HEART: { min8: 10, min10: 25, min12: 50 },
	BONANZA_PURPLE: { min8: 2.5, min10: 10, min12: 25 },
	BONANZA_GREEN: { min8: 2, min10: 5, min12: 15 },
	BONANZA_BLUE: { min8: 1.5, min10: 2, min12: 12 },
	BONANZA_APPLE: { min8: 1.0, min10: 1.5, min12: 10 },
	BONANZA_WATERMELON: { min8: 0.8, min10: 1.2, min12: 8 },
	BONANZA_GRAPE: { min8: 0.5, min10: 1.0, min12: 5 },
	BONANZA_BANANA: { min8: 0.25, min10: 0.75, min12: 2 },

	// Starlight Badak 1000
	STAR_SUN: { min8: 10, min10: 25, min12: 50 },
	STAR_MOON: { min8: 2.5, min10: 10, min12: 25 },
	STAR_HEART: { min8: 2, min10: 5, min12: 15 },
	STAR_RHOMBUS: { min8: 1.5, min10: 2, min12: 12 },

	// Mahjong Badak Ways 2
	MAHJONG_GREEN_DRAGON: { min8: 8, min10: 20, min12: 40 },
	MAHJONG_RED_DRAGON: { min8: 5, min10: 15, min12: 30 },
	MAHJONG_WHITE_TILE: { min8: 3, min10: 8, min12: 20 },
	MAHJONG_EIGHT_WAN: { min8: 1.5, min10: 4, min12: 10 },
	MAHJONG_FIVE_BARREL: { min8: 1.0, min10: 2.5, min12: 6 },
	MAHJONG_FIVE_BAMBOO: { min8: 0.5, min10: 1.5, min12: 4 },

	// Badak Rush Wild West
	WEST_SHERIFF_BADAK: { min8: 12, min10: 30, min12: 60 },
	WEST_GOLD_SACKS: { min8: 5, min10: 15, min12: 30 },
	WEST_REVOLVER: { min8: 3, min10: 8, min12: 20 },
	WEST_HAT: { min8: 1.5, min10: 3, min12: 8 },
	WEST_HORSESHOE: { min8: 0.8, min10: 1.5, min12: 5 },

	// Sweet Badak Winter
	WINTER_SNOWFLAKE: { min8: 10, min10: 25, min12: 50 },
	WINTER_BELL: { min8: 4, min10: 10, min12: 20 },
	WINTER_GINGERBREAD: { min8: 2, min10: 5, min12: 12 },
	WINTER_CANDY_CANE: { min8: 1, min10: 2, min12: 6 }
};

export const BET_AMOUNTS = [
	200, 400, 800, 1200, 2000, 5000, 10000, 20000, 50000, 100000, 500000, 1200000
];

class SlotEngine {
	// Active Game
	activeGameId = $state<GameId>('gates-of-badak');

	// Wallet and Bet
	balance = $state(10000000); // IDR 10.000.000
	betIndex = $state(4); // Default IDR 2000
	turboMode = $state(false);
	autoSpinCount = $state(0);
	isSpinning = $state(false);

	// Grid: 6 Columns x 5 Rows
	grid = $state<SlotCell[][]>([]);

	// Current Round State
	roundTumbleWin = $state(0);
	roundMultipliers = $state<number[]>([]);
	totalRoundWin = $state(0);
	lastWinAmount = $state(0);
	winCelebrationType = $state<'none' | 'win' | 'big' | 'mega' | 'sensational'>('none');

	// Mahjong Combo Multiplier State: 1x -> 2x -> 3x -> 5x
	mahjongComboIndex = $state(0);

	// Free Spins Feature State
	isFreeSpins = $state(false);
	freeSpinsRemaining = $state(0);
	totalFreeSpins = $state(0);
	freeSpinsTotalWin = $state(0);
	persistentMultiplier = $state(1);

	// Mascot Feedback State
	mascotState = $state<'idle' | 'spin' | 'snort' | 'strike' | 'celebrate'>('idle');
	latestMultiplierHit = $state(0);
	isScreenShaking = $state(false);
	isLightningShooting = $state(false);
	spinningColumns = $state<boolean[]>([false, false, false, false, false, false]);

	get currentBet(): number {
		return BET_AMOUNTS[this.betIndex] ?? 2000;
	}

	get currentGame(): GameDefinition {
		return GAME_DEFINITIONS[this.activeGameId] ?? GAME_DEFINITIONS['gates-of-badak'];
	}

	get totalRoundMultiplier(): number {
		if (this.currentGame.isMahjongCombo) {
			const comboTiers = this.isFreeSpins ? [2, 4, 6, 10] : [1, 2, 3, 5];
			return comboTiers[Math.min(this.mahjongComboIndex, comboTiers.length - 1)];
		}

		const roundSum = this.roundMultipliers.reduce((a, b) => a + b, 0);
		if (this.isFreeSpins) {
			return roundSum > 0 ? this.persistentMultiplier + roundSum : this.persistentMultiplier;
		}
		return roundSum > 0 ? roundSum : 1;
	}

	constructor() {
		this.grid = this.generateInitialGrid();
	}

	public loadGame(gameId: GameId) {
		this.activeGameId = gameId;
		this.roundTumbleWin = 0;
		this.roundMultipliers = [];
		this.totalRoundWin = 0;
		this.isFreeSpins = false;
		this.freeSpinsRemaining = 0;
		this.persistentMultiplier = 1;
		this.mahjongComboIndex = 0;
		this.grid = this.generateInitialGrid();
		sound.playClick();
	}

	private getRandomSymbol(forceScatter = false): SymbolType {
		const def = this.currentGame;
		const scatter = def.scatterSymbol ?? 'SCATTER';
		if (forceScatter) return scatter;

		const rand = Math.random();
		// Scatter chance: ~2.5%
		if (rand < 0.025) return scatter;

		// Multiplier symbol chance (if game has one): ~4%
		if (def.multiplierSymbol && rand < 0.065) {
			return def.multiplierSymbol;
		}

		// Regular pool
		const pool = def.regularSymbols ?? GAME_DEFINITIONS['gates-of-badak'].regularSymbols!;
		return pool[Math.floor(Math.random() * pool.length)];
	}

	private isMultiplierSymbol(sym: SymbolType): boolean {
		return (
			sym === 'MULTIPLIER' ||
			sym === 'BONANZA_BOMB' ||
			sym === 'STARLIGHT_STAR_1000' ||
			sym === 'WEST_DYNAMITE_MULT' ||
			sym === 'WINTER_ICE_BOMB_MULT'
		);
	}

	private isScatterSymbol(sym: SymbolType): boolean {
		return (
			sym === 'SCATTER' ||
			sym === 'BONANZA_LOLLIPOP' ||
			sym === 'STARLIGHT_BADAK_SCATTER' ||
			sym === 'MAHJONG_SCATTER' ||
			sym === 'WEST_BADGE_SCATTER' ||
			sym === 'WINTER_BADAK_SANTA_SCATTER'
		);
	}

	private createCell(type?: SymbolType): SlotCell {
		const symType = type ?? this.getRandomSymbol();
		let multVal: number | undefined;

		if (this.isMultiplierSymbol(symType)) {
			const pool = this.currentGame.multiplierPool ?? [2, 3, 5, 8, 10, 25, 50, 100];
			const randIdx = Math.floor(Math.random() * pool.length);
			multVal = pool[randIdx];
		}

		return {
			id: Math.random().toString(36).substring(2, 9),
			type: symType,
			multiplierValue: multVal,
			isWinning: false,
			isNew: true
		};
	}

	private generateInitialGrid(): SlotCell[][] {
		const newGrid: SlotCell[][] = [];
		for (let c = 0; c < 6; c++) {
			const col: SlotCell[] = [];
			for (let r = 0; r < 5; r++) {
				col.push(this.createCell());
			}
			newGrid.push(col);
		}
		return newGrid;
	}

	public depositDemo(amount: number) {
		this.balance += amount;
		sound.playCoin();
	}

	public resetDemo() {
		this.balance = 10000000;
		sound.playCoin();
	}

	public setBetIndex(index: number) {
		if (this.isSpinning) return;
		if (index >= 0 && index < BET_AMOUNTS.length) {
			this.betIndex = index;
			sound.playClick();
		}
	}

	public async buyFeature(): Promise<boolean> {
		if (this.isSpinning || this.isFreeSpins) return false;
		const cost = this.currentBet * 100;
		if (this.balance < cost) return false;

		this.balance -= cost;
		sound.playHornStrike();
		await this.executeSpin(true);
		return true;
	}

	public async spin(): Promise<boolean> {
		if (this.isSpinning) return false;
		if (!this.isFreeSpins) {
			if (this.balance < this.currentBet) return false;
			this.balance -= this.currentBet;
		}

		await this.executeSpin(false);
		return true;
	}

	private async executeSpin(forcedFeature = false) {
		this.isSpinning = true;
		this.spinningColumns = [true, true, true, true, true, true];
		this.roundTumbleWin = 0;
		this.roundMultipliers = [];
		this.totalRoundWin = 0;
		this.mahjongComboIndex = 0;
		this.winCelebrationType = 'none';
		this.mascotState = 'spin';
		this.isLightningShooting = false;
		this.isScreenShaking = false;
		sound.playSpin();

		const colStopInterval = this.turboMode ? 35 : 85;
		const scatterType = this.currentGame.scatterSymbol ?? 'SCATTER';

		// 1. Generate new target screen of 6x5 symbols
		const newGrid: SlotCell[][] = [];
		let scatterCount = 0;

		for (let c = 0; c < 6; c++) {
			const col: SlotCell[] = [];
			for (let r = 0; r < 5; r++) {
				let sym: SymbolType;
				if (forcedFeature && scatterCount < 4 && Math.random() < 0.4) {
					sym = scatterType;
					scatterCount++;
				} else {
					sym = this.getRandomSymbol();
					if (sym === scatterType) scatterCount++;
				}
				col.push(this.createCell(sym));
			}
			newGrid.push(col);
		}

		// Ensure 4 scatters if forced feature
		if (forcedFeature && scatterCount < 4) {
			while (scatterCount < 4) {
				const rc = Math.floor(Math.random() * 6);
				const rr = Math.floor(Math.random() * 5);
				if (newGrid[rc][rr].type !== scatterType) {
					newGrid[rc][rr] = this.createCell(scatterType);
					scatterCount++;
				}
			}
		}

		// Initial spinning blur roll duration
		await new Promise((r) => setTimeout(r, this.turboMode ? 100 : 250));

		// Staggered column landings from left to right (Iconic Cascading Slot Roll)
		for (let c = 0; c < 6; c++) {
			await new Promise((r) => setTimeout(r, colStopInterval));
			this.grid[c] = newGrid[c];
			this.spinningColumns[c] = false;
			sound.playDrop();
		}

		if (scatterCount >= 3) {
			this.mascotState = 'snort';
			sound.playScatter(scatterCount);
		}

		await new Promise((r) => setTimeout(r, this.turboMode ? 100 : 250));

		// 2. Cascade Tumble Loop
		let hasMoreWins = true;
		let tumbleStep = 0;

		while (hasMoreWins) {
			tumbleStep++;
			const wins = this.evaluatePayAnywhere();

			if (wins.length > 0) {
				if (this.currentGame.isMahjongCombo) {
					this.mahjongComboIndex = tumbleStep - 1;
				}

				let stepPayout = 0;
				for (const w of wins) {
					stepPayout += w.payout * this.currentBet;
					this.markWinningCells(w.type);
				}
				this.roundTumbleWin += stepPayout;
				sound.playWin(Math.min(tumbleStep, 3));

				// Check if multipliers exist on board
				const activeMultipliers = this.collectBoardMultipliers();
				if (activeMultipliers.length > 0) {
					this.mascotState = 'strike';
					this.latestMultiplierHit = activeMultipliers[activeMultipliers.length - 1];
					this.isLightningShooting = true;
					this.isScreenShaking = true;
					sound.playHornStrike();
					setTimeout(() => {
						this.isLightningShooting = false;
						this.isScreenShaking = false;
					}, 750);
				}

				await new Promise((r) => setTimeout(r, this.turboMode ? 120 : 260));

				this.cascadeDrop();
				sound.playDrop();
				await new Promise((r) => setTimeout(r, this.turboMode ? 80 : 180));
			} else {
				hasMoreWins = false;
			}
		}

		// 3. Final Multipliers & Wins Calculation
		const finalMultipliers = this.collectBoardMultipliers();
		for (const m of finalMultipliers) {
			this.roundMultipliers.push(m);
		}

		let multiplierToApply = 1;
		if (this.currentGame.isMahjongCombo) {
			const comboTiers = this.isFreeSpins ? [2, 4, 6, 10] : [1, 2, 3, 5];
			multiplierToApply = comboTiers[Math.min(this.mahjongComboIndex, comboTiers.length - 1)];
		} else if (this.isFreeSpins) {
			const roundMultSum = this.roundMultipliers.reduce((a, b) => a + b, 0);
			if (this.roundTumbleWin > 0 && roundMultSum > 0) {
				this.persistentMultiplier += roundMultSum;
				this.mascotState = 'strike';
				this.latestMultiplierHit = this.persistentMultiplier;
				sound.playHornStrike();
			}
			multiplierToApply = this.persistentMultiplier;
		} else {
			const roundMultSum = this.roundMultipliers.reduce((a, b) => a + b, 0);
			multiplierToApply = roundMultSum > 0 ? roundMultSum : 1;
		}

		this.totalRoundWin = this.roundTumbleWin * multiplierToApply;
		this.lastWinAmount = this.totalRoundWin;

		if (this.totalRoundWin > 0) {
			this.balance += this.totalRoundWin;
			if (this.isFreeSpins) {
				this.freeSpinsTotalWin += this.totalRoundWin;
			}

			const winMultiplier = this.totalRoundWin / this.currentBet;
			if (winMultiplier >= 50) {
				this.winCelebrationType = 'sensational';
				this.mascotState = 'celebrate';
				sound.playSensational();
			} else if (winMultiplier >= 20) {
				this.winCelebrationType = 'mega';
				this.mascotState = 'celebrate';
				sound.playSensational();
			} else if (winMultiplier >= 5) {
				this.winCelebrationType = 'big';
				this.mascotState = 'celebrate';
				sound.playWin(3);
			} else {
				// Normal win: displayed in the bottom win banner, does NOT freeze screen with a full modal
				this.winCelebrationType = 'none';
				this.mascotState = 'celebrate';
				sound.playWin(2);
			}
		} else {
			this.mascotState = 'idle';
		}

		// 4. Check for Free Spins trigger (4+ Scatters)
		const finalScatters = this.countScatters();
		if (finalScatters >= 4 && !this.isFreeSpins) {
			sound.playScatter(4);
			this.isFreeSpins = true;
			this.freeSpinsRemaining = 15;
			this.totalFreeSpins = 15;
			this.freeSpinsTotalWin = 0;
			this.persistentMultiplier = 1;
			this.mascotState = 'celebrate';
		} else if (finalScatters >= 3 && this.isFreeSpins) {
			this.freeSpinsRemaining += 5;
			this.totalFreeSpins += 5;
			sound.playScatter(3);
		}

		if (this.isFreeSpins) {
			this.freeSpinsRemaining--;
			if (this.freeSpinsRemaining <= 0) {
				this.isFreeSpins = false;
			}
		}

		this.isSpinning = false;

		// 5. Handle Auto Spin queue (ONLY if no win modal is blocking)
		if (this.winCelebrationType === 'none' && this.autoSpinCount > 0) {
			this.autoSpinCount--;
			if (this.balance >= this.currentBet || this.isFreeSpins) {
				setTimeout(() => {
					this.spin();
				}, this.turboMode ? 80 : 350);
			} else {
				this.autoSpinCount = 0;
			}
		}
	}

	public dismissWin() {
		this.winCelebrationType = 'none';
		this.mascotState = 'idle';
		sound.playClick();

		// Resume auto spin after user manually dismissed win modal
		if (this.autoSpinCount > 0) {
			this.autoSpinCount--;
			if (this.balance >= this.currentBet || this.isFreeSpins) {
				setTimeout(() => {
					this.spin();
				}, this.turboMode ? 80 : 350);
			} else {
				this.autoSpinCount = 0;
			}
		}
	}

	private evaluatePayAnywhere(): WinCombination[] {
		const counts = new Map<SymbolType, number>();

		for (const col of this.grid) {
			for (const cell of col) {
				if (!this.isScatterSymbol(cell.type) && !this.isMultiplierSymbol(cell.type)) {
					counts.set(cell.type, (counts.get(cell.type) ?? 0) + 1);
				}
			}
		}

		const wins: WinCombination[] = [];
		counts.forEach((count, type) => {
			if (count >= 8) {
				const payRule = PAYTABLE[type] ?? { min8: 1.0, min10: 2.0, min12: 5.0 };
				let payout = 0;
				if (count >= 12) payout = payRule.min12;
				else if (count >= 10) payout = payRule.min10;
				else payout = payRule.min8;

				wins.push({ type, count, payout });
			}
		});

		return wins;
	}

	private markWinningCells(type: SymbolType) {
		for (const col of this.grid) {
			for (const cell of col) {
				if (cell.type === type) {
					cell.isWinning = true;
				}
			}
		}
	}

	private collectBoardMultipliers(): number[] {
		const multipliers: number[] = [];
		for (const col of this.grid) {
			for (const cell of col) {
				if (this.isMultiplierSymbol(cell.type) && cell.multiplierValue) {
					multipliers.push(cell.multiplierValue);
				}
			}
		}
		return multipliers;
	}

	private cascadeDrop() {
		for (let c = 0; c < 6; c++) {
			const surviving = this.grid[c].filter((cell) => !cell.isWinning);
			const needed = 5 - surviving.length;
			const newCells: SlotCell[] = [];
			for (let i = 0; i < needed; i++) {
				newCells.push(this.createCell());
			}
			this.grid[c] = [...newCells, ...surviving];
		}
	}

	private countScatters(): number {
		let count = 0;
		for (const col of this.grid) {
			for (const cell of col) {
				if (this.isScatterSymbol(cell.type)) count++;
			}
		}
		return count;
	}

	public startAutoSpin(count: number) {
		this.autoSpinCount = count;
		if (!this.isSpinning) {
			this.spin();
		}
	}

	public stopAutoSpin() {
		this.autoSpinCount = 0;
	}

	public toggleTurbo() {
		this.turboMode = !this.turboMode;
		sound.playClick();
	}
}

export const slot = new SlotEngine();
