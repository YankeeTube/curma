import { error } from '@sveltejs/kit';
import { render } from 'svelte/server';
import GameSpotlight from '#lib/components/GameSpotlight.svelte';
import gamesCss from '#lib/components/games.css?raw';
import { visibleGameCards } from '#lib/game-cards.js';
import { ORIGIN } from '#lib/services.js';

export const prerender = true;

export function entries() {
	const ids = visibleGameCards.map((card) => card.id);
	const result = [];
	for (let mask = 1; mask < (1 << ids.length) - 1; mask++) {
		const exclude = ids.filter((_, index) => mask & (1 << index)).join('-');
		if (exclude) result.push({ exclude });
	}
	return result;
}

export function GET({ params }: { params: { exclude: string } }) {
	const excluded = new Set(params.exclude.split(/[,-]/).filter(Boolean));
	const pool = visibleGameCards.filter((card) => !excluded.has(card.id));
	if (!pool.length) error(404, 'No game banner left to pick');

	const card = pool[Math.floor(Math.random() * pool.length)];
	const { body } = render(GameSpotlight, {
		props: { cards: [card], mode: 'single', interval: 0, base: ORIGIN }
	});

	return new Response(`<style data-curma-games-style>${gamesCss}</style>${body}`, {
		headers: {
			'content-type': 'text/html; charset=utf-8',
			'cache-control': 'no-cache',
			'access-control-allow-origin': '*',
			'x-robots-tag': 'noindex'
		}
	});
}
