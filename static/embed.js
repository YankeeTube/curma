(function () {
	'use strict';

	if (window.__curmaEmbedLoaded) return;
	window.__curmaEmbedLoaded = true;

	var HOST = '[data-curma-services]';
	var ROOT = '[data-curma-catalog]';
	var LIST = '[data-curma-list]';
	var FILTERS = '[data-curma-filters]';
	var CARD = '[data-service-id]';
	var VIDEO = 'video[data-curma-video]';
	var STYLE = 'style[data-curma-style]';
	var refreshed = typeof WeakSet === 'function' ? new WeakSet() : null;
	var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

	function each(list, callback) {
		Array.prototype.forEach.call(list || [], callback);
	}

	function source(host, path) {
		if (!path) return '';
		if (/^https?:\/\//.test(path)) return path;
		return new URL(path, host.dataset.origin || window.location.origin).href;
	}

	function filtersSignature(filters) {
		return Array.prototype.map
			.call(filters.querySelectorAll('[data-curma-category]'), function (button) {
				return (
					button.getAttribute('data-curma-category') +
					':' +
					(button.textContent || '').replace(/\s+/g, ' ').trim()
				);
			})
			.join('|');
	}

	function cardSignature(card) {
		if (card.dataset.curmaFingerprint) return card.dataset.curmaFingerprint;
		var clone = card.cloneNode(true);
		each(clone.querySelectorAll('[hidden]'), function (node) {
			node.removeAttribute('hidden');
		});
		each(clone.querySelectorAll('video'), function (node) {
			node.removeAttribute('src');
			node.removeAttribute('autoplay');
			node.removeAttribute('data-curma-video-bound');
		});
		return clone.outerHTML;
	}

	function updateCounts(root) {
		var cards = root.querySelectorAll(CARD);
		var counts = { all: cards.length };
		each(cards, function (card) {
			var category = card.dataset.category || '';
			counts[category] = (counts[category] || 0) + 1;
		});
		each(root.querySelectorAll('[data-curma-category]'), function (button) {
			var output = button.querySelector('[data-curma-count]');
			if (!output) return;
			var category = button.dataset.curmaCategory || 'all';
			var next = String(counts[category] || 0);
			if (output.textContent !== next) output.textContent = next;
		});
	}

	function setCategory(root, category) {
		var value = category || 'all';
		var exists = false;
		each(root.querySelectorAll('[data-curma-category]'), function (button) {
			if (button.dataset.curmaCategory === value) exists = true;
		});
		if (!exists) value = 'all';
		root.dataset.curmaActive = value;
		each(root.querySelectorAll('[data-curma-category]'), function (button) {
			button.setAttribute('aria-pressed', String(button.dataset.curmaCategory === value));
		});
		each(root.querySelectorAll(CARD), function (card) {
			var hide = value !== 'all' && card.dataset.category !== value;
			card.hidden = hide;
			if (hide) {
				each(card.querySelectorAll('video'), function (video) {
					video.pause();
				});
			}
		});
		updateCounts(root);
	}

	function playVisible(root) {
		each(root.querySelectorAll(VIDEO), function (video) {
			if (video.dataset.curmaVideoBound) return;
			video.dataset.curmaVideoBound = '1';
			var source = video.dataset.src || '';
			var visible = false;

			function update() {
				if (reduced.matches || document.hidden || !visible) {
					video.pause();
					return;
				}
				if (source && video.getAttribute('src') !== source) video.src = source;
				var promise = video.play();
				if (promise && promise.catch) promise.catch(function () {});
			}

			if (!('IntersectionObserver' in window)) {
				visible = true;
				update();
				return;
			}

			var observer = new IntersectionObserver(
				function (entries) {
					visible = entries[0] ? entries[0].isIntersecting : false;
					update();
				},
				{ rootMargin: '100px' }
			);
			observer.observe(video);
			document.addEventListener('visibilitychange', update);
			if (reduced.addEventListener) reduced.addEventListener('change', update);
			update();
		});
	}

	function enhance(host) {
		var root = host.querySelector(ROOT);
		if (!root) return;
		var filters = root.querySelector(FILTERS);
		if (filters && !filters.dataset.curmaBound) {
			filters.dataset.curmaBound = '1';
			filters.addEventListener('click', function (event) {
				var button = event.target.closest('[data-curma-category]');
				if (!button) return;
				setCategory(root, button.dataset.curmaCategory || 'all');
			});
		}
		playVisible(root);
		setCategory(root, root.dataset.curmaActive || 'all');
	}

	function reconcile(host, currentRoot, nextRoot, template) {
		var nextStyle = template.content.querySelector(STYLE);
		var currentStyle = host.querySelector(STYLE);
		if (nextStyle) {
			if (!currentStyle) {
				host.insertBefore(nextStyle, currentRoot);
			} else if (currentStyle.textContent !== nextStyle.textContent) {
				currentStyle.textContent = nextStyle.textContent;
			}
		}

		var currentFilters = currentRoot.querySelector(FILTERS);
		var nextFilters = nextRoot.querySelector(FILTERS);
		if (
			currentFilters &&
			nextFilters &&
			filtersSignature(currentFilters) !== filtersSignature(nextFilters)
		) {
			currentFilters.replaceWith(nextFilters);
		}

		var currentList = currentRoot.querySelector(LIST);
		var nextList = nextRoot.querySelector(LIST);
		if (!currentList || !nextList) return;

		var current = {};
		each(currentList.querySelectorAll(CARD), function (card) {
			current[card.dataset.serviceId || ''] = card;
		});

		var seen = {};
		var ordered = [];
		each(nextList.querySelectorAll(CARD), function (nextCard) {
			var id = nextCard.dataset.serviceId || '';
			seen[id] = true;
			var existing = current[id];
			if (existing && cardSignature(existing) === cardSignature(nextCard)) {
				ordered.push(existing);
			} else {
				if (existing) existing.remove();
				ordered.push(nextCard);
			}
		});

		Object.keys(current).forEach(function (id) {
			if (!seen[id]) current[id].remove();
		});

		currentList.append.apply(currentList, ordered);
		if (nextRoot.dataset.locale) currentRoot.dataset.locale = nextRoot.dataset.locale;
	}

	function refresh(host) {
		var url = source(host, host.dataset.src);
		if (!url) return;
		fetch(url, { cache: 'no-cache', credentials: 'omit' })
			.then(function (response) {
				if (!response.ok) throw new Error('Catalog request failed: ' + response.status);
				return response.text();
			})
			.then(function (html) {
				var template = document.createElement('template');
				template.innerHTML = html;
				var nextRoot = template.content.querySelector(ROOT);
				if (!nextRoot) return;
				var currentRoot = host.querySelector(ROOT);
				if (!currentRoot) {
					host.appendChild(template.content.cloneNode(true));
					enhance(host);
					return;
				}
				reconcile(host, currentRoot, nextRoot, template);
				enhance(host);
			})
			.catch(function () {
				// Keep the server-rendered snapshot when a refresh fails.
			});
	}

	function boot() {
		each(document.querySelectorAll(HOST), function (host) {
			enhance(host);
			if (refreshed && refreshed.has(host)) return;
			if (refreshed) refreshed.add(host);
			refresh(host);
		});
	}

	if (typeof window.CurmaCatalog === 'undefined') {
		window.CurmaCatalog = {
			refresh: function (host) {
				var target = host || document.querySelector(HOST);
				if (!target) return;
				if (refreshed) refreshed.add(target);
				refresh(target);
			}
		};
	}

	var started = false;

	function start() {
		if (started) return;
		started = true;
		boot();
	}

	if (document.readyState === 'complete') {
		setTimeout(start, 0);
	} else {
		window.addEventListener(
			'load',
			function () {
				setTimeout(start, 0);
			},
			{ once: true }
		);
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
})();
