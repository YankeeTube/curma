import { render } from 'svelte/server';
import GameSpotlight from '#lib/components/GameSpotlight.svelte';
import gamesCss from '#lib/components/games.css?raw';
import { visibleGameCards } from '#lib/game-cards.js';
import { ORIGIN } from '#lib/services.js';

export const prerender = true;

export function GET() {
	const card = visibleGameCards[Math.floor(Math.random() * visibleGameCards.length)];
	const { body } = render(GameSpotlight, {
		props: { cards: [card], mode: 'single', interval: 0, base: ORIGIN, locale: 'ko' }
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
