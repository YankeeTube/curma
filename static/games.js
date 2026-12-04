(function () {
	'use strict';

	if (window.__curmaGamesLoaded) return;
	window.__curmaGamesLoaded = true;

	var HOST = '[data-curma-games]';
	var ROOT = '[data-curma-games-root]';
	var CARD = '[data-cg-card]';
	var RING = '.cg-progress';
	var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
	var bound = typeof WeakSet === 'function' ? new WeakSet() : null;
	var loading = typeof WeakSet === 'function' ? new WeakSet() : null;

	function each(list, callback) {
		Array.prototype.forEach.call(list || [], callback);
	}

	function source(host, path) {
		if (!path) return '';
		if (/^https?:\/\//.test(path)) return path;
		return new URL(path, host.dataset.origin || window.location.origin).href;
	}

	function setVideos(card, play) {
		each(card.querySelectorAll('video'), function (video) {
			if (!play) {
				video.pause();
				return;
			}
			var promise = video.play();
			if (promise && promise.catch) promise.catch(function () {});
		});
	}

	function randomFromPool(pool, current) {
		if (!pool.length) return current;
		if (pool.length < 2) return pool[0];
		var next = current;
		while (next === current) next = pool[Math.floor(Math.random() * pool.length)];
		return next;
	}

	function init(host) {
		var root = host.querySelector(ROOT);
		if (!root) return;
		if (bound && bound.has(host)) return;
		if (bound) bound.add(host);

		var mode = host.getAttribute('data-mode') || root.getAttribute('data-mode') || 'loop';
		if (mode !== 'all' && mode !== 'loop' && mode !== 'random' && mode !== 'single') {
			mode = 'loop';
		}

		var interval = parseInt(
			host.getAttribute('data-interval') || root.getAttribute('data-interval') || '5000',
			10
		);
		if (!isFinite(interval) || interval < 0) interval = 5000;
		if (interval > 0 && interval < 1000) interval = 1000;

		var cards = Array.prototype.slice.call(root.querySelectorAll(CARD));
		if (!cards.length) return;

		var ring = root.querySelector(RING);
		var leaveTimer = null;
		var SLIDE = 400;
		var excludeAttr = host.getAttribute('data-exclude') || root.getAttribute('data-exclude') || '';
		var excluded = {};
		excludeAttr.split(/[,-]/).forEach(function (id) {
			id = id.trim();
			if (id) excluded[id] = true;
		});
		var pool = [];
		for (var excludeIndex = 0; excludeIndex < cards.length; excludeIndex++) {
			if (!excluded[cards[excludeIndex].getAttribute('data-cg-id')]) pool.push(excludeIndex);
		}
		if (!pool.length) {
			for (var fallbackIndex = 0; fallbackIndex < cards.length; fallbackIndex++) {
				pool.push(fallbackIndex);
			}
		}

		var expand = root.querySelector('[data-cg-expand]');
		var dialog = null;

		function onDialogKeydown(event) {
			if (event.key !== 'Escape') return;
			event.preventDefault();
			event.stopPropagation();
			if (dialog && dialog.open) dialog.close();
		}

		function openDialog() {
			if (!dialog) {
				dialog = document.createElement('dialog');
				dialog.className = 'cg-dialog';

				var panel = document.createElement('div');
				panel.className = 'cg-dialog-panel';

				var head = document.createElement('div');
				head.className = 'cg-dialog-head';

				var title = document.createElement('h2');
				title.textContent = mode === 'random' ? '랜덤 배너 전체' : '배너 전체 보기';

				var close = document.createElement('button');
				close.type = 'button';
				close.className = 'cg-dialog-close';
				close.setAttribute('aria-label', '닫기');
				close.textContent = '×';
				head.appendChild(title);
				head.appendChild(close);

				var grid = document.createElement('div');
				grid.className = 'curma-games cg-dialog-grid';

				each(cards, function (card) {
					var id = card.getAttribute('data-cg-id');
					if (excluded[id]) return;
					var clone = card.cloneNode(true);
					clone.hidden = false;
					clone.removeAttribute('hidden');
					clone.removeAttribute('aria-hidden');
					clone.removeAttribute('tabindex');
					clone.setAttribute('data-cg-active', 'true');
					clone.setAttribute('data-cg-leaving', 'false');
					each(clone.querySelectorAll('video'), function (video) {
						video.autoplay = false;
						video.removeAttribute('autoplay');
						video.pause();
					});
					grid.appendChild(clone);
				});

				panel.appendChild(head);
				panel.appendChild(grid);
				dialog.appendChild(panel);

				close.addEventListener('click', function () {
					dialog.close();
				});
				dialog.addEventListener('click', function (event) {
					if (event.target === dialog) dialog.close();
				});
				dialog.addEventListener('close', function () {
					window.removeEventListener('keydown', onDialogKeydown, true);
				});

				host.appendChild(dialog);
			}
			if (!dialog.open) {
				window.addEventListener('keydown', onDialogKeydown, true);
				dialog.showModal();
			}
		}

		if (expand) {
			expand.addEventListener('click', function (event) {
				event.preventDefault();
				event.stopPropagation();
				openDialog();
			});
		}

		var cardId = host.getAttribute('data-card') || root.getAttribute('data-card') || '';
		var startIndex = 0;
		if (mode === 'random') {
			startIndex = randomFromPool(pool, -1);
		} else if (mode === 'single') {
			if (cardId === 'random') {
				startIndex = randomFromPool(pool, -1);
			} else if (cardId) {
				for (var cardIndex = 0; cardIndex < cards.length; cardIndex++) {
					if (cards[cardIndex].getAttribute('data-cg-id') === cardId) {
						startIndex = cardIndex;
						break;
					}
				}
			}
		}
		var state = {
			index: startIndex,
			visible: true,
			paused: false
		};

		root.setAttribute('data-mode', mode);
		root.setAttribute('data-interval', String(interval));

		if (mode === 'all') {
			root.setAttribute('data-progress', 'off');
			root.setAttribute('data-active', 'all');
			each(cards, function (card) {
				card.hidden = false;
				setVideos(card, !document.hidden && !reduced.matches);
			});
			return;
		}

		var progress =
			interval > 0 &&
			((mode === 'loop' && cards.length > 1) || (mode === 'random' && pool.length > 1));
		root.setAttribute('data-progress', progress ? 'on' : 'off');
		root.style.setProperty('--cg-duration', (progress ? interval : 5000) + 'ms');

		function activeCard() {
			return cards[state.index];
		}

		function rotationPaused() {
			return !state.visible || state.paused || document.hidden || reduced.matches;
		}

		function mediaAllowed() {
			return state.visible && !document.hidden && !reduced.matches;
		}

		function syncPaused() {
			root.setAttribute('data-paused', rotationPaused() ? 'true' : 'false');
			each(cards, function (card) {
				var active = card === activeCard();
				if (active && mediaAllowed()) setVideos(card, true);
				else setVideos(card, false);
			});
		}

		function resetRing() {
			if (!ring || !progress) return;
			ring.style.animation = 'none';
			void ring.offsetWidth;
			ring.style.animation = '';
		}

		function setActive(index, reset, leaveIndex) {
			state.index = index;
			each(cards, function (card, cardIndex) {
				var active = cardIndex === index;
				var leaving = cardIndex === leaveIndex;
				card.hidden = !(active || leaving);
				card.setAttribute('data-cg-active', active ? 'true' : 'false');
				card.setAttribute('data-cg-leaving', leaving ? 'true' : 'false');
				if (leaving) {
					card.setAttribute('aria-hidden', 'true');
					card.setAttribute('tabindex', '-1');
				} else {
					card.removeAttribute('aria-hidden');
					card.removeAttribute('tabindex');
				}
				if (!active) setVideos(card, false);
			});

			var card = activeCard();
			if (card) {
				root.style.setProperty('--cg-ring', card.getAttribute('data-cg-ring') || '');
				root.style.setProperty('--cg-radius', card.getAttribute('data-cg-radius') || '16px');
			}
			root.setAttribute('data-active', card ? card.getAttribute('data-cg-id') || '' : '');
			if (reset) resetRing();
			syncPaused();
		}

		function advance() {
			if (!progress) return;
			var previous = state.index;
			state.index =
				mode === 'random'
					? randomFromPool(pool, state.index)
					: (state.index + 1) % cards.length;
			setActive(state.index, true, previous);
			if (leaveTimer) clearTimeout(leaveTimer);
			leaveTimer = setTimeout(function () {
				var old = cards[previous];
				if (old) {
					old.hidden = true;
					old.setAttribute('data-cg-leaving', 'false');
				}
				leaveTimer = null;
			}, SLIDE);
		}

		setActive(state.index, true, null);

		root.addEventListener('animationend', function (event) {
			if (event.animationName === 'cg-border-progress') advance();
		});

		host.addEventListener('pointerenter', function () {
			state.paused = true;
			syncPaused();
		});
		host.addEventListener('pointerleave', function () {
			state.paused = false;
			syncPaused();
		});
		host.addEventListener('focusin', function () {
			state.paused = true;
			syncPaused();
		});
		host.addEventListener('focusout', function (event) {
			var next = event.relatedTarget;
			if (!next || next.nodeType !== 1 || !host.contains(next)) {
				state.paused = false;
				syncPaused();
			}
		});

		document.addEventListener('visibilitychange', syncPaused);
		if (reduced.addEventListener) reduced.addEventListener('change', syncPaused);

		if ('IntersectionObserver' in window) {
			new IntersectionObserver(
				function (entries) {
					state.visible = entries[0] ? entries[0].isIntersecting : true;
					syncPaused();
				},
				{ rootMargin: '80px' }
			).observe(host);
		}
	}

	function load(host) {
		if (host.querySelector(ROOT)) {
			init(host);
			return;
		}

		var url = source(host, host.getAttribute('data-src'));
		if (!url) return;
		if (loading && loading.has(host)) return;
		if (loading) loading.add(host);

		fetch(url, { cache: 'no-cache', credentials: 'omit' })
			.then(function (response) {
				if (!response.ok) throw new Error('Games request failed: ' + response.status);
				return response.text();
			})
			.then(function (html) {
				if (!host.querySelector(ROOT)) host.innerHTML = html;
				init(host);
			})
			.catch(function () {
				// Keep any server-rendered snapshot when a request fails.
			});
	}

	function boot() {
		each(document.querySelectorAll(HOST), load);
	}

	var started = false;

	function start() {
		if (started) return;
		started = true;
		boot();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', start, { once: true });
	} else {
		start();
	}

	if ('MutationObserver' in window) {
		var scheduled = false;
		new MutationObserver(function () {
			if (!started || scheduled) return;
			scheduled = true;
			requestAnimationFrame(function () {
				scheduled = false;
				boot();
			});
		}).observe(document.documentElement, { childList: true, subtree: true });
	}

	window.CurmaGames = {
		refresh: function (host) {
			var target = host || document.querySelector(HOST);
			if (target) load(target);
		}
	};
})();
