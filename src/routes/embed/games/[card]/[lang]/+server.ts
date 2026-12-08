import { error } from '@sveltejs/kit';
import { render } from 'svelte/server';
import GameSpotlight from '#lib/components/GameSpotlight.svelte';
import gamesCss from '#lib/components/games.css?raw';
import { visibleGameCards } from '#lib/game-cards.js';
import { locales, ORIGIN, type Locale } from '#lib/services.js';

export const prerender = true;

export function entries() {
	const result: { card: string; lang: string }[] = [];
	for (const card of visibleGameCards) {
		for (const lang of locales) {
			result.push({ card: card.id, lang });
		}
	}
	return result;
}

export function GET({ params }: { params: { card: string; lang: string } }) {
	const locale = locales.find((candidate) => candidate === params.lang);
	if (!locale) error(404, 'Game locale not found');
	const card = visibleGameCards.find((candidate) => candidate.id === params.card);
	if (!card) error(404, 'Game banner not found');

	const { body } = render(GameSpotlight, {
		props: { cards: [card], mode: 'single', interval: 0, base: ORIGIN, locale: locale as Locale }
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
