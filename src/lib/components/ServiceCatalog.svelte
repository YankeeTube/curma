<script lang="ts">
	import {
		catalogText,
		categories,
		liveServices,
		localized,
		ORIGIN,
		serviceUrl,
		type CategoryId,
		type Locale
	} from '#lib/services.js';
	import './catalog.css';

	let { locale = 'ko', base = ORIGIN }: { locale?: Locale; base?: string } = $props();

	let active = $state<'all' | CategoryId>('all');
	const labels = $derived(catalogText[locale] ?? catalogText.ko);

	function source(path: string): string {
		if (/^https?:\/\//.test(path)) return path;
		return `${base}/${path.replace(/^\/+/, '')}`;
	}

	function categoryLabel(id: CategoryId): string {
		const category = categories.find((item) => item.id === id);
		return category ? localized(category.label, locale) : '';
	}

	function playback(src: string) {
		return (video: HTMLVideoElement) => {
			const preference = matchMedia('(prefers-reduced-motion: reduce)');
			let visible = false;
			let observer: IntersectionObserver | null = null;

			function update() {
				if (preference.matches || document.hidden || !visible) {
					video.pause();
					return;
				}
				if (video.getAttribute('src') !== src) video.src = src;
				void video.play().catch(() => {});
			}

			if ('IntersectionObserver' in window) {
				observer = new IntersectionObserver(
					([entry]) => {
						visible = entry?.isIntersecting ?? false;
						update();
					},
					{ rootMargin: '100px' }
				);
				observer.observe(video);
			} else {
				visible = true;
				update();
			}

			document.addEventListener('visibilitychange', update);
			preference.addEventListener('change', update);
			update();

			return () => {
				video.pause();
				observer?.disconnect();
				document.removeEventListener('visibilitychange', update);
				preference.removeEventListener('change', update);
			};
		};
	}
</script>

<div class="curma-catalog" data-curma-catalog data-locale={locale} data-curma-active={active}>
	<div class="curma-filters" data-curma-filters role="group" aria-label={labels.categories}>
		<button
			type="button"
			data-curma-category="all"
			aria-pressed={active === 'all'}
			onclick={() => (active = 'all')}
		>
			{labels.all}<span data-curma-count>{liveServices.length}</span>
		</button>
		{#each categories as category (category.id)}
			{@const count = liveServices.filter((service) => service.category === category.id).length}
			<button
				type="button"
				data-curma-category={category.id}
				aria-pressed={active === category.id}
				onclick={() => (active = category.id)}
			>
				{categoryLabel(category.id)}<span data-curma-count>{count}</span>
			</button>
		{/each}
	</div>

	<ul class="curma-list" data-curma-list>
		{#each liveServices as service (service.id)}
			{@const name = localized(service.name, locale)}
			{@const description = localized(service.description, locale)}
			{@const category = categoryLabel(service.category)}
			{@const href = serviceUrl(service, locale)}
			<li
				data-service-id={service.id}
				data-category={service.category}
				data-order={service.order}
				hidden={active !== 'all' && service.category !== active}
			>
				<!-- Every service destination is an absolute external URL. -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a class="curma-item" {href} rel="external">
					<span class="curma-copy">
						<strong class="curma-name">{name}</strong>
						<span class="curma-desc">{description}</span>
						<span class="curma-meta">
							<span class="curma-category">{category}</span>
							<span class="curma-sep" aria-hidden="true">·</span>
							<span class="curma-domain">{service.domain}</span>
							<span class="curma-out" aria-hidden="true">↗</span>
						</span>
					</span>
					<span class="curma-media" data-tone={service.tone}>
						{#if service.media?.type === 'video'}
							<video
								{@attach playback(source(service.media.src))}
								class="curma-cover"
								data-curma-video
								data-src={source(service.media.src)}
								poster={service.media.poster ? source(service.media.poster) : undefined}
								preload="none"
								muted
								playsinline
								loop
								aria-hidden="true"
							></video>
						{:else if service.media}
							<img
								class="curma-cover"
								src={source(service.media.src)}
								alt=""
								loading="lazy"
								decoding="async"
							/>
						{:else}
							<img
								class="curma-icon"
								src={source(service.icon)}
								alt=""
								loading="lazy"
								decoding="async"
							/>
						{/if}
					</span>
				</a>
			</li>
		{/each}
	</ul>
</div>
