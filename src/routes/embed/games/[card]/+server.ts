import { error } from '@sveltejs/kit';
import { render } from 'svelte/server';
import GameSpotlight from '#lib/components/GameSpotlight.svelte';
import gamesCss from '#lib/components/games.css?raw';
import { visibleGameCards } from '#lib/game-cards.js';
import { locales, ORIGIN, type Locale } from '#lib/services.js';

export const prerender = true;

export function entries() {
	const cardIds = visibleGameCards.map((card) => ({ card: card.id }));
	const langEntries = locales.map((lang) => ({ card: lang }));
	return [...cardIds, ...langEntries];
}

export function GET({ params }: { params: { card: string } }) {
	const localeParam = locales.find((candidate) => candidate === params.card);
	if (localeParam) {
		const { body } = render(GameSpotlight, {
			props: { mode: 'loop', interval: 5000, base: ORIGIN, locale: localeParam as Locale }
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

	const card = visibleGameCards.find((candidate) => candidate.id === params.card);
	if (!card) error(404, 'Game banner not found');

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
