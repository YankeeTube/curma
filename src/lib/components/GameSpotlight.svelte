<script lang="ts">
	import { asset } from '$app/paths';
	import { onMount } from 'svelte';
	import { gameUiText, visibleGameCards, type GameCard } from '#lib/game-cards.js';
	import { localized, type Locale } from '#lib/services.js';
	import './games.css';

	type Mode = 'all' | 'loop' | 'random' | 'single';

	let {
		cards = visibleGameCards,
		mode = 'all',
		interval = 5000,
		start = 0,
		exclude = [],
		base = '',
		locale = 'ko'
	}: {
		cards?: GameCard[];
		mode?: Mode;
		interval?: number;
		start?: number;
		exclude?: string[];
		base?: string;
		locale?: Locale;
	} = $props();

	const ui = $derived(gameUiText[locale] ?? gameUiText.ko);

	let current = $state(0);
	let leaving = $state<number | null>(null);
	let paused = $state(false);
	let inView = $state(true);
	let docHidden = $state(false);
	let reduced = $state(false);
	let root = $state<HTMLElement | null>(null);
	let slideTimer: ReturnType<typeof setTimeout> | null = null;

	const SLIDE_MS = 400;
	const excluded = $derived(new Set(exclude));
	const randomPool = $derived(
		cards.map((_, index) => index).filter((index) => !excluded.has(cards[index].id))
	);
	const rotating = $derived(
		(mode === 'loop' && cards.length > 1) || (mode === 'random' && randomPool.length > 1)
	);
	const delay = $derived(Math.max(1000, interval));
	const activeCard = $derived(cards[current]);

	function cardName(card: GameCard): string {
		return localized(card.name, locale);
	}

	function advance(): void {
		if (!rotating || interval <= 0) return;
		leaving = current;
		current = mode === 'random' ? pickRandom(current) : (current + 1) % cards.length;
		if (slideTimer) clearTimeout(slideTimer);
		slideTimer = setTimeout(() => {
			leaving = null;
			slideTimer = null;
		}, SLIDE_MS);
	}

	function media(path: string | undefined): string {
		if (!path) return '';
		if (/^https?:\/\//.test(path)) return path;
		if (base) return `${base.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
		return asset(path as Parameters<typeof asset>[0]);
	}

	let bag: number[] = [];

	function pickRandom(skip: number): number {
		const pool = randomPool.length ? randomPool : cards.map((_, index) => index);
		if (!pool.length) return 0;
		if (bag.some((index) => pool.indexOf(index) === -1)) bag = [];
		if (!bag.length) {
			bag = [...pool];
			for (let i = bag.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1));
				[bag[i], bag[j]] = [bag[j], bag[i]];
			}
			if (bag.length > 1 && bag[0] === skip) {
				const j = 1 + Math.floor(Math.random() * (bag.length - 1));
				[bag[0], bag[j]] = [bag[j], bag[0]];
			}
		}
		return bag.shift() as number;
	}

	function resume(): void {
		paused = false;
	}

	let dialog = $state<HTMLDialogElement | null>(null);
	const dialogTitle = $derived(mode === 'random' ? ui.randomTitle : ui.expandTitle);
	const dialogEntries = $derived(cards.map((card, index) => ({ card, index })));

	function openDialog(): void {
		dialog?.showModal();
	}

	function closeDialog(): void {
		dialog?.close();
	}

	function onDialogClick(event: MouseEvent): void {
		if (event.target === dialog) dialog?.close();
	}

	onMount(() => {
		if (start > 0) current = Math.max(0, Math.min(start, cards.length - 1));
		if (mode === 'random') current = pickRandom(-1);

		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		const onMotion = () => {
			reduced = motion.matches;
		};
		reduced = motion.matches;
		motion.addEventListener?.('change', onMotion);

		const onVisibility = () => {
			docHidden = document.hidden;
		};
		document.addEventListener('visibilitychange', onVisibility);
		onVisibility();

		let observer: IntersectionObserver | undefined;
		if (root && 'IntersectionObserver' in window) {
			observer = new IntersectionObserver(
				([entry]) => {
					inView = entry?.isIntersecting ?? true;
				},
				{ rootMargin: '80px' }
			);
			observer.observe(root);
		}

		return () => {
			motion.removeEventListener?.('change', onMotion);
			document.removeEventListener('visibilitychange', onVisibility);
			observer?.disconnect();
			if (slideTimer) clearTimeout(slideTimer);
		};
	});

	$effect(() => {
		if (!root) return;
		const activeIndex = current;
		const play = !reduced && !docHidden && inView;
		root.querySelectorAll<HTMLElement>('[data-cg-card]').forEach((card) => {
			const active = mode === 'all' || card.getAttribute('data-cg-index') === String(activeIndex);
			card.querySelectorAll('video').forEach((video) => {
				if (active && play) void video.play().catch(() => {});
				else video.pause();
			});
		});
	});
</script>

{#snippet cardView(card: GameCard, index: number, inDialog: boolean)}
	{@const active = inDialog || mode === 'all' || index === current}
	{@const shown = inDialog || mode === 'all' || active || index === leaving}
	{@const departing = !inDialog && mode !== 'all' && index === leaving}
	{@const name = cardName(card)}
	{#if card.kind === 'map'}
		{@const badge = localized(card.badge, locale)}
		{@const copy = localized(card.copy, locale)}
		<!-- Every service destination is an absolute external URL. -->
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a
			class="cg-map"
			data-map={card.id}
			data-cg-card
			data-cg-id={card.id}
			data-cg-index={index}
			data-cg-ring={card.ring}
			data-cg-radius="16px"
			data-cg-active={active}
			data-cg-leaving={departing}
			href={card.link}
			target="_blank"
			rel="external noopener noreferrer"
			aria-label={`${name} ${ui.openNewTab}`}
			aria-hidden={departing}
			tabindex={departing ? -1 : undefined}
			hidden={!shown}
		>
			<span class="cg-cover">
				<img class="cg-art" src={media(card.image)} alt="" decoding="async" />
				<span class="cg-scrim"></span>
				<span class="cg-badge">{badge}</span>
				<strong class="cg-caption">{name}</strong>
			</span>
			<span class="cg-body">
				<span class="cg-copy">{copy}</span>
				<span class="cg-action"
					>{ui.openMap}<svg viewBox="0 0 24 24" aria-hidden="true"
						><path d="M5 12h14m-5-5 5 5-5 5" /></svg
					></span
				>
			</span>
		</a>
	{:else}
		{@const detail = localized(card.detail, locale)}
		{@const action = localized(card.action, locale)}
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a
			class="cg-feature"
			data-cg-card
			data-cg-id={card.id}
			data-cg-index={index}
			data-cg-ring={card.ring}
			data-cg-radius="12px"
			data-cg-active={active}
			data-cg-leaving={departing}
			href={card.link}
			target="_blank"
			rel="external noopener noreferrer"
			aria-label={`${name} ${ui.openNewTab}`}
			aria-hidden={departing}
			tabindex={departing ? -1 : undefined}
			style={`--accent: ${card.accent}; --panel: ${card.panel}`}
			hidden={!shown}
		>
			<span class="cg-name">
				<span class="cg-label">{name}</span>
				<span class="cg-arrow" aria-hidden="true">↗</span>
			</span>
			{#if card.video}
				<video
					class="cg-media"
					src={media(card.video)}
					poster={media(card.image)}
					autoplay={!inDialog && (mode === 'all' || active)}
					preload={inDialog || !active ? 'none' : 'auto'}
					muted
					loop
					playsinline
					aria-hidden="true"
				></video>
			{:else}
				<span class="cg-media cg-picture" style={`--image: url("${media(card.image)}")`}>
					<img src={media(card.image)} alt="" decoding="async" />
				</span>
			{/if}
			<span class="cg-feature-body">
				{#if !card.inline}
					<span class="cg-detail">{detail}</span>
				{/if}
				<span class={['cg-feature-action', card.inline && 'cg-wide']}>
					{card.inline ? detail : action}
				</span>
			</span>
		</a>
	{/if}
{/snippet}

<div
	class="curma-games"
	role="group"
	aria-label={ui.group}
	data-curma-games-root
	data-locale={locale}
	data-mode={mode}
	data-interval={interval}
	data-exclude={exclude.join(',')}
	data-paused={paused || !inView || docHidden || reduced ? 'true' : 'false'}
	data-progress={rotating && interval > 0 && !reduced ? 'on' : 'off'}
	style={`--cg-ring: ${activeCard?.ring ?? '#b4c7df'}; --cg-radius: ${activeCard?.kind === 'map' ? '16px' : '12px'}; --cg-duration: ${delay}ms`}
	bind:this={root}
	onpointerenter={() => (paused = true)}
	onpointerleave={resume}
	onfocusin={() => (paused = true)}
	onfocusout={(event) => {
		const next = event.relatedTarget;
		if (!(next instanceof Node) || !root?.contains(next)) resume();
	}}
>
	{#if rotating && interval > 0 && !reduced}
		{#key current}
			<span class="cg-progress" aria-hidden="true" onanimationend={advance}></span>
		{/key}
	{/if}

	{#if cards.length > 1 && (mode === 'loop' || mode === 'random')}
		<button
			class="cg-expand"
			type="button"
			data-cg-expand
			aria-label={ui.expandTitle}
			onclick={openDialog}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5" />
			</svg>
			<span>{ui.expand}</span>
		</button>
	{/if}

	{#each cards as card, index (card.id)}
		{@render cardView(card, index, false)}
	{/each}
</div>

{#if cards.length > 1 && (mode === 'loop' || mode === 'random')}
	<dialog class="cg-dialog" bind:this={dialog} onclick={onDialogClick} aria-label={dialogTitle}>
		<div class="cg-dialog-panel">
			<div class="cg-dialog-head">
				<h2>{dialogTitle}</h2>
				<button type="button" class="cg-dialog-close" aria-label={ui.close} onclick={closeDialog}>
					×
				</button>
			</div>
			<div class="curma-games cg-dialog-grid">
				{#each dialogEntries as { card, index } (card.id)}
					{@render cardView(card, index, true)}
				{/each}
			</div>
		</div>
	</dialog>
{/if}
