import { error } from '@sveltejs/kit';
import { render } from 'svelte/server';
import ServiceCatalog from '#lib/components/ServiceCatalog.svelte';
import catalogCss from '#lib/components/catalog.css?raw';
import { locales, ORIGIN, type Locale } from '#lib/services.js';

export const prerender = true;

export function entries() {
	return locales.map((lang) => ({ lang }));
}

export function GET({ params }: { params: { lang: string } }) {
	const locale = locales.find((candidate) => candidate === params.lang);
	if (!locale) error(404, 'Catalog locale not found');

	const { body } = render(ServiceCatalog, {
		props: { locale: locale as Locale, base: ORIGIN }
	});

	return new Response(`<style data-curma-style>${catalogCss}</style>${body}`, {
		headers: {
			'content-type': 'text/html; charset=utf-8',
			'cache-control': 'no-cache',
			'access-control-allow-origin': '*',
			'x-robots-tag': 'noindex'
		}
	});
}
