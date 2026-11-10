import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { GAME_DEFINITIONS, type GameId } from '#lib/slot/gameConfigs.js';

export const load: PageLoad = ({ params }) => {
	const id = params.id as GameId;
	const gameDef = GAME_DEFINITIONS[id];
	if (!gameDef) {
		error(404, 'Game tidak ditemukan di katalog AMJ77.');
	}
	return { gameDef };
};
