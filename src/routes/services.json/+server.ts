import { json } from '@sveltejs/kit';
import { categories, liveServices, absolute, ORIGIN } from '#lib/services.js';

export const prerender = true;

export function GET() {
	return json(
		{
			version: 1,
			origin: ORIGIN,
			updatedAt: new Date().toISOString(),
			categories,
			services: liveServices.map((service) => ({
				...service,
				icon: absolute(service.icon),
				media: service.media
					? {
							...service.media,
							src: absolute(service.media.src),
							poster: service.media.poster ? absolute(service.media.poster) : undefined
						}
					: undefined
			}))
		},
		{
			headers: {
				'cache-control': 'no-cache',
				'access-control-allow-origin': '*'
			}
		}
	);
}
