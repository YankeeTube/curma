import { error } from '@sveltejs/kit';
import { render } from 'svelte/server';
import GameSpotlight from '#lib/components/GameSpotlight.svelte';
import gamesCss from '#lib/components/games.css?raw';
import { visibleGameCards } from '#lib/game-cards.js';
import { locales, ORIGIN, type Locale } from '#lib/services.js';

export const prerender = true;

export function entries() {
	const ids = visibleGameCards.map((card) => card.id);
	const result: { exclude: string }[] = [];
	for (const lang of locales) {
		result.push({ exclude: lang });
	}
	for (let mask = 1; mask < (1 << ids.length) - 1; mask++) {
		const exclude = ids.filter((_, index) => mask & (1 << index)).join('-');
		if (!exclude) continue;
		result.push({ exclude });
		for (const lang of locales) {
			if (lang === 'ko') continue;
			result.push({ exclude: `${exclude}/${lang}` });
		}
	}
	return result;
}

function parseExclude(raw: string): { locale: Locale; excluded: Set<string> } {
	const segments = raw
		.split('/')
		.map((part) => part.trim())
		.filter(Boolean);
	let locale: Locale = 'ko';
	let excludeParts: string[] = segments;

	const first = segments[0];
	const last = segments[segments.length - 1];
	const firstIsLocale = first && (locales as readonly string[]).includes(first);
	const lastIsLocale = last && (locales as readonly string[]).includes(last);

	if (segments.length >= 1 && firstIsLocale) {
		locale = first as Locale;
		excludeParts = segments.slice(1);
	} else if (segments.length >= 2 && lastIsLocale) {
		locale = last as Locale;
		excludeParts = segments.slice(0, -1);
	}

	const excluded = new Set(
		excludeParts
			.flatMap((part) => part.split(/[,-]/))
			.map((id) => id.trim())
			.filter(Boolean)
	);
	return { locale, excluded };
}

export function GET({ params }: { params: { exclude: string } }) {
	const { locale, excluded } = parseExclude(params.exclude);
	const pool = visibleGameCards.filter((card) => !excluded.has(card.id));
	if (!pool.length) error(404, 'No game banner left to pick');

	const card = pool[Math.floor(Math.random() * pool.length)];
	const { body } = render(GameSpotlight, {
		props: { cards: [card], mode: 'single', interval: 0, base: ORIGIN, locale }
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
