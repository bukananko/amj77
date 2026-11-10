<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';
	import { slot } from '#lib/slot/slotEngine.svelte.js';
	import SlotMachine from '#lib/components/slot/SlotMachine.svelte';
	import BadakCrash from '#lib/components/games/BadakCrash.svelte';
	import BadakMines from '#lib/components/games/BadakMines.svelte';
	import BadakPlinko from '#lib/components/games/BadakPlinko.svelte';
	import BadakMahjong from '#lib/components/games/BadakMahjong.svelte';
	import BadakBonanza from '#lib/components/games/BadakBonanza.svelte';
	import BadakTower from '#lib/components/games/BadakTower.svelte';
	import BadakWheel from '#lib/components/games/BadakWheel.svelte';
	import BadakHiLo from '#lib/components/games/BadakHiLo.svelte';
	import BadakPenalty from '#lib/components/games/BadakPenalty.svelte';
	import BadakDerby from '#lib/components/games/BadakDerby.svelte';
	import BadakCross from '#lib/components/games/BadakCross.svelte';
	import BadakClaw from '#lib/components/games/BadakClaw.svelte';
	import BadakKnife from '#lib/components/games/BadakKnife.svelte';
	import BadakVault from '#lib/components/games/BadakVault.svelte';
	import BadakGolf from '#lib/components/games/BadakGolf.svelte';
	import BadakStack from '#lib/components/games/BadakStack.svelte';
	import BadakDive from '#lib/components/games/BadakDive.svelte';

	let { data }: PageProps = $props();

	$effect(() => {
		if (data.gameDef.gameType === 'slot') {
			slot.loadGame(data.gameDef.id);
		}
	});

	function handleClose() {
		goto(resolve('/'));
	}
</script>

<svelte:head>
	<title>{data.gameDef.title} | AMJ77</title>
</svelte:head>

<div class="min-h-screen bg-[#07090e]">
	{#if data.gameDef.gameType === 'crash'}
		<BadakCrash onClose={handleClose} />
	{:else if data.gameDef.gameType === 'mines'}
		<BadakMines onClose={handleClose} />
	{:else if data.gameDef.gameType === 'plinko'}
		<BadakPlinko onClose={handleClose} />
	{:else if data.gameDef.gameType === 'mahjong'}
		<BadakMahjong onClose={handleClose} />
	{:else if data.gameDef.gameType === 'bonanza'}
		<BadakBonanza onClose={handleClose} />
	{:else if data.gameDef.gameType === 'tower'}
		<BadakTower onClose={handleClose} />
	{:else if data.gameDef.gameType === 'wheel'}
		<BadakWheel onClose={handleClose} />
	{:else if data.gameDef.gameType === 'hilo'}
		<BadakHiLo onClose={handleClose} />
	{:else if data.gameDef.gameType === 'penalty'}
		<BadakPenalty onClose={handleClose} />
	{:else if data.gameDef.gameType === 'derby'}
		<BadakDerby onClose={handleClose} />
	{:else if data.gameDef.gameType === 'cross'}
		<BadakCross onClose={handleClose} />
	{:else if data.gameDef.gameType === 'claw'}
		<BadakClaw onClose={handleClose} />
	{:else if data.gameDef.gameType === 'knife'}
		<BadakKnife onClose={handleClose} />
	{:else if data.gameDef.gameType === 'vault'}
		<BadakVault onClose={handleClose} />
	{:else if data.gameDef.gameType === 'golf'}
		<BadakGolf onClose={handleClose} />
	{:else if data.gameDef.gameType === 'stack'}
		<BadakStack onClose={handleClose} />
	{:else if data.gameDef.gameType === 'dive'}
		<BadakDive onClose={handleClose} />
	{:else}
		<SlotMachine onClose={handleClose} />
	{/if}
</div>
