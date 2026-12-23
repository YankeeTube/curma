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

	var LOCALES = ['ko', 'en', 'ja', 'zh', 'zh-tw'];
	var CARD_IDS = ['nte', 'azure', 'mongil', 'nikke', 'sp', 'loa', 'czn', 'assets'];

	var TEXT = {
		ko: { expandTitle: '배너 전체 보기', randomTitle: '랜덤 배너 전체', close: '닫기' },
		en: { expandTitle: 'All banners', randomTitle: 'All random banners', close: 'Close' },
		ja: { expandTitle: 'バナー一覧', randomTitle: 'ランダムバナー一覧', close: '閉じる' },
		zh: { expandTitle: '所有横幅', randomTitle: '所有随机横幅', close: '关闭' },
		'zh-tw': { expandTitle: '所有橫幅', randomTitle: '所有隨機橫幅', close: '關閉' }
	};

	function each(list, callback) {
		Array.prototype.forEach.call(list || [], callback);
	}

	function normalizeLang(value) {
		if (!value) return '';
		var lang = String(value).trim().toLowerCase().replace(/_/g, '-');
		if (!lang) return '';
		for (var i = 0; i < LOCALES.length; i++) {
			if (lang === LOCALES[i]) return LOCALES[i];
		}
		if (lang === 'zh-hant' || lang === 'zh-hk' || lang === 'tw') return 'zh-tw';
		if (lang === 'zh-hans' || lang === 'zh-cn' || lang === 'cn') return 'zh';
		var base = lang.split('-')[0];
		if (base === 'ko' || base === 'kr') return 'ko';
		if (base === 'en') return 'en';
		if (base === 'ja' || base === 'jp') return 'ja';
		if (base === 'zh') return 'zh';
		return '';
	}

	function desiredLang(host) {
		var raw =
			host.getAttribute('data-lang') ||
			host.getAttribute('data-locale') ||
			host.getAttribute('data-language') ||
			'';
		return normalizeLang(raw);
	}

	function isLocale(value) {
		return LOCALES.indexOf(value) !== -1;
	}

	function isCardId(value) {
		return CARD_IDS.indexOf(value) !== -1;
	}

	function source(host, path) {
		if (!path) return '';
		if (/^https?:\/\//.test(path)) return path;
		return new URL(path, host.dataset.origin || window.location.origin).href;
	}

	function resolveUrl(host) {
		var rawSrc = host.getAttribute('data-src') || '';
		var lang = desiredLang(host);
		if (!rawSrc) return '';
		if (!lang) return source(host, rawSrc);

		var absolute;
		try {
			absolute = new URL(rawSrc, host.dataset.origin || window.location.href).href;
		} catch {
			return source(host, rawSrc);
		}

		var marker = '/embed/games';
		var markerIndex = absolute.indexOf(marker);
		if (markerIndex === -1) return absolute;

		var prefix = absolute.slice(0, markerIndex + marker.length);
		var rest = absolute.slice(markerIndex + marker.length).replace(/\/+$/, '');
		var parts = rest.split('/').filter(Boolean);

		function listUrl(target) {
			if (!target || target === 'ko') return prefix;
			return prefix + '/' + target;
		}

		if (!parts.length) return listUrl(lang);

		if (parts[0] === 'random') {
			var segments = parts.slice(1);
			var localeInPath = '';
			var excludeParts = segments;
			if (segments.length && isLocale(segments[0])) {
				localeInPath = segments[0];
				excludeParts = segments.slice(1);
			} else if (segments.length >= 2 && isLocale(segments[segments.length - 1])) {
				localeInPath = segments[segments.length - 1];
				excludeParts = segments.slice(0, -1);
			} else if (segments.length === 1 && isLocale(segments[0])) {
				localeInPath = segments[0];
				excludeParts = [];
			}
			void localeInPath;
			var exclude = excludeParts.join('/').replace(/^\/+|\/+$/g, '');
			if (!lang || lang === 'ko') {
				return exclude ? prefix + '/random/' + exclude : prefix + '/random';
			}
			return exclude ? prefix + '/random/' + exclude + '/' + lang : prefix + '/random/' + lang;
		}

		if (isLocale(parts[0]) && parts.length === 1) return listUrl(lang);

		if ((isCardId(parts[0]) || parts[0] === 'random') && parts.length === 1) {
			if (!lang || lang === 'ko') return prefix + '/' + parts[0];
			return prefix + '/' + parts[0] + '/' + lang;
		}

		if ((isCardId(parts[0]) || parts[0] === 'random') && parts.length >= 2 && isLocale(parts[1])) {
			if (!lang || lang === 'ko') return prefix + '/' + parts[0];
			return prefix + '/' + parts[0] + '/' + lang;
		}

		return absolute;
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

	function shuffle(list) {
		var copy = list.slice();
		for (var i = copy.length - 1; i > 0; i--) {
			var j = Math.floor(Math.random() * (i + 1));
			var temp = copy[i];
			copy[i] = copy[j];
			copy[j] = temp;
		}
		return copy;
	}

	function createPicker(pool) {
		var bag = [];
		return function (skip) {
			if (!pool.length) return skip;
			if (!bag.length) {
				bag = shuffle(pool);
				if (bag.length > 1 && bag[0] === skip) {
					var j = 1 + Math.floor(Math.random() * (bag.length - 1));
					var temp = bag[0];
					bag[0] = bag[j];
					bag[j] = temp;
				}
			}
			return bag.shift();
		};
	}

	function dialogText(locale, mode) {
		var entry = TEXT[locale] || TEXT.ko;
		return {
			title: mode === 'random' ? entry.randomTitle : entry.expandTitle,
			close: entry.close
		};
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
		var pickRandom = createPicker(pool);

		var expand = root.querySelector('[data-cg-expand]');
		var dialog = null;

		function onDialogKeydown(event) {
			if (event.key !== 'Escape') return;
			event.preventDefault();
			event.stopPropagation();
			if (dialog && dialog.open) dialog.close();
		}

		function openDialog() {
			var locale = normalizeLang(root.getAttribute('data-locale')) || desiredLang(host) || 'ko';
			var copy = dialogText(locale, mode);
			if (!dialog) {
				dialog = document.createElement('dialog');
				dialog.className = 'cg-dialog';

				var panel = document.createElement('div');
				panel.className = 'cg-dialog-panel';

				var head = document.createElement('div');
				head.className = 'cg-dialog-head';

				var title = document.createElement('h2');
				title.textContent = copy.title;

				var close = document.createElement('button');
				close.type = 'button';
				close.className = 'cg-dialog-close';
				close.setAttribute('aria-label', copy.close);
				close.textContent = '×';
				head.appendChild(title);
				head.appendChild(close);

				var grid = document.createElement('div');
				grid.className = 'curma-games cg-dialog-grid';

				each(cards, function (card) {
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
			} else {
				var heading = dialog.querySelector('.cg-dialog-head h2');
				var closer = dialog.querySelector('.cg-dialog-close');
				if (heading) heading.textContent = copy.title;
				if (closer) closer.setAttribute('aria-label', copy.close);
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
			startIndex = pickRandom(-1);
		} else if (mode === 'single') {
			if (cardId === 'random') {
				startIndex = pickRandom(-1);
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
				mode === 'random' ? pickRandom(state.index) : (state.index + 1) % cards.length;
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

	function forget(host) {
		if (bound && bound.has && bound.has(host)) {
			try {
				bound.delete(host);
			} catch {
				// WeakSet cleanup is best-effort.
			}
		}
		var dialog = host.querySelector && host.querySelector('dialog.cg-dialog');
		if (dialog && dialog.parentNode === host) dialog.remove();
	}

	function load(host, force) {
		var root = host.querySelector(ROOT);
		var url = resolveUrl(host);
		var want = desiredLang(host);

		if (root && !force) {
			var current = normalizeLang(root.getAttribute('data-locale')) || 'ko';
			var lastUrl = host.__curmaGamesUrl || '';
			if ((!want || want === current) && (!url || url === lastUrl || !lastUrl)) {
				init(host);
				return;
			}
			if (want && want !== current && !url) {
				init(host);
				return;
			}
			if (url && lastUrl && url === lastUrl && want === current) {
				init(host);
				return;
			}
		}

		if (!url) {
			if (root) init(host);
			return;
		}
		if (loading && loading.has(host)) return;
		if (loading) loading.add(host);

		fetch(url, { cache: 'no-cache', credentials: 'omit' })
			.then(function (response) {
				if (!response.ok) throw new Error('Games request failed: ' + response.status);
				return response.text();
			})
			.then(function (html) {
				forget(host);
				host.innerHTML = html;
				host.__curmaGamesUrl = url;
				init(host);
			})
			.catch(function () {
				// Keep any server-rendered snapshot when a request fails.
			})
			.finally(function () {
				if (loading && loading.delete) loading.delete(host);
			});
	}

	function boot() {
		each(document.querySelectorAll(HOST), function (host) {
			load(host, false);
		});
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
		var observer = new MutationObserver(function (mutations) {
			if (!started || scheduled) return;
			var relevant = false;
			for (var i = 0; i < mutations.length; i++) {
				var mutation = mutations[i];
				if (mutation.type === 'childList') {
					relevant = true;
					break;
				}
				if (mutation.type === 'attributes') {
					var name = mutation.attributeName || '';
					if (
						name === 'data-lang' ||
						name === 'data-locale' ||
						name === 'data-language' ||
						name === 'data-src' ||
						name === 'data-mode' ||
						name === 'data-card' ||
						name === 'data-exclude' ||
						name === 'data-interval'
					) {
						relevant = true;
						break;
					}
				}
			}
			if (!relevant) return;
			scheduled = true;
			var run = function () {
				scheduled = false;
				boot();
			};
			if ('requestAnimationFrame' in window) requestAnimationFrame(run);
			else setTimeout(run, 0);
		});
		observer.observe(document.documentElement, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: [
				'data-lang',
				'data-locale',
				'data-language',
				'data-src',
				'data-mode',
				'data-card',
				'data-exclude',
				'data-interval'
			]
		});
	}

	window.CurmaGames = {
		refresh: function (host, force) {
			var target = host || document.querySelector(HOST);
			if (!target) return;
			if (typeof host === 'string') target = document.querySelector(host) || target;
			load(target, force !== false);
		}
	};
})();
