<script lang="ts">
	import GameSpotlight from '#lib/components/GameSpotlight.svelte';

	let left = $state(0);
	let shown = $state(false);

	// 사이드바 노출 방식: 'loop' | 'random' | 'all'
	const mode: 'all' | 'loop' | 'random' = 'loop';

	function position(element: HTMLElement) {
		const parent = element.parentElement;
		if (!parent) return;
		const update = () => {
			const offset = parent.getBoundingClientRect().right + 16;
			const width = Number.parseFloat(getComputedStyle(element).width);
			left = offset;
			shown = offset + width <= document.documentElement.clientWidth;
		};
		const observer = new ResizeObserver(update);
		observer.observe(document.documentElement);
		observer.observe(parent);
		observer.observe(element);
		update();
		return () => observer.disconnect();
	}
</script>

<aside {@attach position} class={{ shown }} style:left={`${left}px`} aria-label="게임 서비스 안내">
	<GameSpotlight {mode} interval={5000} />
</aside>

<style>
	aside {
		position: fixed;
		top: 16px;
		z-index: 10;
		display: none;
		width: 240px;
		flex-direction: column;
	}
	aside.shown {
		display: flex;
	}
</style>
