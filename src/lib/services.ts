export const ORIGIN = 'https://curma.cc';

export const locales = ['ko', 'en', 'ja', 'zh', 'zh-tw'] as const;
export type Locale = (typeof locales)[number];

export const categoryIds = ['avatar', 'maps', 'assets', 'tools', 'blog'] as const;
export type CategoryId = (typeof categoryIds)[number];

export type Tone = 'indigo' | 'violet' | 'rose' | 'cyan' | 'green' | 'blue' | 'amber';

export type Localized = Record<Locale, string>;

export interface CatalogCategory {
	id: CategoryId;
	order: number;
	label: Localized;
}

export interface ServiceMedia {
	type: 'image' | 'video';
	src: string;
	poster?: string;
}

export interface Service {
	id: string;
	category: CategoryId;
	order: number;
	status: 'live' | 'beta' | 'hidden';
	url: string;
	urlByLocale?: Partial<Record<Locale, string>>;
	domain: string;
	icon: string;
	tone: Tone;
	name: Localized;
	description: Localized;
	media?: ServiceMedia;
}

export const categories: CatalogCategory[] = [
	{
		id: 'avatar',
		order: 10,
		label: {
			ko: '커마',
			en: 'Avatars',
			ja: 'アバター',
			zh: '捏脸',
			'zh-tw': '捏臉'
		}
	},
	{
		id: 'maps',
		order: 20,
		label: {
			ko: '맵스',
			en: 'Maps',
			ja: 'マップ',
			zh: '地图',
			'zh-tw': '地圖'
		}
	},
	{
		id: 'assets',
		order: 30,
		label: {
			ko: '에셋',
			en: 'Assets',
			ja: '素材',
			zh: '素材',
			'zh-tw': '素材'
		}
	},
	{
		id: 'tools',
		order: 40,
		label: {
			ko: '도구',
			en: 'Tools',
			ja: 'ツール',
			zh: '工具',
			'zh-tw': '工具'
		}
	},
	{
		id: 'blog',
		order: 50,
		label: {
			ko: '블로그',
			en: 'Blog',
			ja: 'ブログ',
			zh: '博客',
			'zh-tw': '部落格'
		}
	}
];

export const catalogText: Record<Locale, { all: string; categories: string }> = {
	ko: { all: '전체', categories: '서비스 분류' },
	en: { all: 'All', categories: 'Service categories' },
	ja: { all: 'すべて', categories: 'サービスの分類' },
	zh: { all: '全部', categories: '服务分类' },
	'zh-tw': { all: '全部', categories: '服務分類' }
};

export const services: Service[] = [
	{
		id: 'maple-avatar',
		category: 'avatar',
		order: 10,
		status: 'live',
		url: 'https://maple.curma.cc',
		domain: 'maple.curma.cc',
		icon: 'icons/cards.svg',
		tone: 'indigo',
		name: {
			ko: '메이플커마',
			en: 'Maple Avatar',
			ja: 'メイプルアバター',
			zh: '冒险岛捏脸',
			'zh-tw': '楓之谷捏臉'
		},
		description: {
			ko: '메이플스토리 코디 검색과 드레스룸',
			en: 'MapleStory outfit search and dressroom',
			ja: 'メイプルストーリーのコーデ検索とドレスルーム',
			zh: '冒险岛时装搜索与试衣间',
			'zh-tw': '楓之谷時裝搜尋與試衣間'
		}
	},
	{
		id: 'df-avatar',
		category: 'avatar',
		order: 20,
		status: 'live',
		url: 'https://df.curma.cc',
		domain: 'df.curma.cc',
		icon: 'icons/cards.svg',
		tone: 'violet',
		name: {
			ko: '던파커마',
			en: 'DNF Avatar',
			ja: 'アラドアバター',
			zh: '地下城捏脸',
			'zh-tw': '地下城捏臉'
		},
		description: {
			ko: '던전앤파이터 아바타 룩 검색과 드레스룸',
			en: 'Dungeon & Fighter avatar look search and dressroom',
			ja: 'アラド戦記のアバター検索とドレスルーム',
			zh: '地下城与勇士时装搜索与试衣间',
			'zh-tw': '地下城與勇士時裝搜尋與試衣間'
		}
	},
	{
		id: 'nikke-assets',
		category: 'assets',
		order: 60,
		status: 'live',
		url: 'https://tlnd.cc/nikke/assets',
		domain: 'tlnd.cc/nikke/assets',
		icon: 'icons/image.svg',
		tone: 'green',
		media: {
			type: 'video',
			src: '/game-covers/assets.mp4',
			poster: '/game-covers/assets.webp'
		},
		name: {
			ko: '니케 에셋',
			en: 'NIKKE Assets',
			ja: 'NIKKE 素材',
			zh: 'NIKKE 素材',
			'zh-tw': 'NIKKE 素材'
		},
		description: {
			ko: '니케 캐릭터 일러스트, 라이브2D 모션과 3D 모델',
			en: 'Character illustrations, Live2D motions and 3D models',
			ja: 'キャラクターイラスト、Live2Dモーション、3Dモデル',
			zh: '角色立绘、Live2D 动作与 3D 模型',
			'zh-tw': '角色立繪、Live2D 動作與 3D 模型'
		}
	},
	{
		id: 'czn',
		category: 'tools',
		order: 70,
		status: 'live',
		url: 'https://tlnd.cc/czn',
		domain: 'tlnd.cc/czn',
		icon: 'icons/cards.svg',
		tone: 'violet',
		media: {
			type: 'video',
			src: '/game-covers/czn.mp4',
			poster: '/game-covers/czn.webp'
		},
		name: {
			ko: '카제나 덱 빌더',
			en: 'CZN Deck Builder',
			ja: 'カオゼロ デッキビルダー',
			zh: '卡厄思梦境配卡工具',
			'zh-tw': '卡厄思夢境配卡工具'
		},
		description: {
			ko: '카오스 제로 나이트메어 덱 편집과 공유',
			en: 'Deck editing and sharing for Chaos Zero Nightmare',
			ja: 'カオスゼロナイトメアのデッキ編集と共有',
			zh: '卡厄思梦境牌组编辑与分享',
			'zh-tw': '卡厄思夢境牌組編輯與分享'
		}
	},
	{
		id: 'nte-maps',
		category: 'maps',
		order: 30,
		status: 'live',
		url: 'https://tlnd.cc/nte',
		domain: 'tlnd.cc/nte',
		icon: 'icons/map.svg',
		tone: 'cyan',
		media: { type: 'image', src: '/game-covers/nte.webp' },
		name: {
			ko: '이환 맵스',
			en: 'NTE Maps',
			ja: '異環マップ',
			zh: '异环地图',
			'zh-tw': '異環地圖'
		},
		description: {
			ko: '이환의 탐험과 수집을 위한 인터랙티브 지도',
			en: 'Interactive maps for Neverness to Everness exploration and collectibles',
			ja: '異環の探索と収集のためのインタラクティブマップ',
			zh: '异环探索与收集互动地图',
			'zh-tw': '異環探索與收集互動地圖'
		}
	},
	{
		id: 'mongil-maps',
		category: 'maps',
		order: 40,
		status: 'live',
		url: 'https://tlnd.cc/mongil',
		domain: 'tlnd.cc/mongil',
		icon: 'icons/forest.svg',
		tone: 'green',
		media: { type: 'image', src: '/game-covers/mongil.webp' },
		name: {
			ko: '몬길 맵스',
			en: 'MONGIL Maps',
			ja: 'モンギルマップ',
			zh: '魔御地图',
			'zh-tw': '魔御地圖'
		},
		description: {
			ko: '몬길: STAR DIVE 탐험을 위한 인터랙티브 지도',
			en: 'Interactive maps for Mongil: Star Dive exploration',
			ja: 'モンギル：STAR DIVEの探索用インタラクティブマップ',
			zh: '魔御：STAR DIVE 探索互动地图',
			'zh-tw': '魔御：STAR DIVE 探索互動地圖'
		}
	},
	{
		id: 'nikke-maps',
		category: 'maps',
		order: 50,
		status: 'live',
		url: 'https://tlnd.cc/nikke',
		domain: 'tlnd.cc/nikke',
		icon: 'icons/map.svg',
		tone: 'cyan',
		media: { type: 'image', src: '/game-covers/nikke.webp' },
		name: {
			ko: '니케 맵스',
			en: 'NIKKE Maps',
			ja: 'NIKKE マップ',
			zh: 'NIKKE 地图',
			'zh-tw': 'NIKKE 地圖'
		},
		description: {
			ko: '승리의 여신: 니케 유실물 위치와 수집 기록',
			en: 'Lost Relic locations and collection tracking for NIKKE',
			ja: '勝利の女神：NIKKEの遺失物位置と収集記録',
			zh: '胜利女神：妮姬遗失物位置与收集记录',
			'zh-tw': '勝利女神：妮姬遺失物位置與收集紀錄'
		}
	},
	{
		id: 'loa-maps',
		category: 'maps',
		order: 55,
		status: 'live',
		url: 'https://tlnd.cc/loa',
		domain: 'tlnd.cc/loa',
		icon: 'icons/map.svg',
		tone: 'amber',
		media: { type: 'image', src: '/game-covers/loa.webp' },
		name: {
			ko: '로아 맵스',
			en: 'Loa Maps',
			ja: 'ロアマップス',
			zh: '罗阿地图',
			'zh-tw': '羅阿地圖'
		},
		description: {
			ko: '로스트아크 대륙별 지도와 지명을 한눈에',
			en: 'Lost Ark continents, zones and place names at a glance',
			ja: 'ロストアークの大陸別地図と地名をひと目で',
			zh: '命运方舟大洲地图与地名一览',
			'zh-tw': '命運方舟大洲地圖與地名一覽'
		}
	},
	{
		id: 'redeem',
		category: 'tools',
		order: 80,
		status: 'live',
		url: 'https://redeem.curma.cc',
		domain: 'redeem.curma.cc',
		icon: 'icons/gift.svg',
		tone: 'rose',
		name: {
			ko: '리딤커마',
			en: 'Redeem Codes',
			ja: 'リディームコード',
			zh: '兑换码',
			'zh-tw': '兌換碼'
		},
		description: {
			ko: '다양한 게임의 리딤코드를 한곳에서',
			en: 'Redeem codes for various games in one place',
			ja: 'いろいろなゲームのリディームコードを一か所に',
			zh: '一站式查看多种游戏的兑换码',
			'zh-tw': '一站式查看多種遊戲的兌換碼'
		}
	},
	{
		id: 'tlnd',
		category: 'tools',
		order: 90,
		status: 'live',
		url: 'https://tlnd.cc',
		domain: 'tlnd.cc',
		icon: 'icons/tools.svg',
		tone: 'blue',
		name: {
			ko: 'TL&D',
			en: 'TL&D',
			ja: 'TL&D',
			zh: 'TL&D',
			'zh-tw': 'TL&D'
		},
		description: {
			ko: '브라우저에서 바로 사용하는 편리한 도구들',
			en: 'Handy browser tools you can use right away',
			ja: 'ブラウザで即使える便利なツール',
			zh: '浏览器中即可使用的便捷工具',
			'zh-tw': '瀏覽器中即可使用的便利工具'
		}
	},
	{
		id: 'tlnd-blog',
		category: 'blog',
		order: 100,
		status: 'live',
		url: 'https://tlnd.cc/blog/ko',
		urlByLocale: {
			ko: 'https://tlnd.cc/blog/ko',
			en: 'https://tlnd.cc/blog/en',
			ja: 'https://tlnd.cc/blog/ja',
			zh: 'https://tlnd.cc/blog/zh',
			'zh-tw': 'https://tlnd.cc/blog/zh-tw'
		},
		domain: 'tlnd.cc/blog',
		icon: 'icons/book.svg',
		tone: 'amber',
		name: {
			ko: 'TL&D 블로그',
			en: 'TL&D Blog',
			ja: 'TL&D ブログ',
			zh: 'TL&D 博客',
			'zh-tw': 'TL&D 部落格'
		},
		description: {
			ko: '게임 가이드와 유용한 정보를 기록합니다',
			en: 'Game guides and useful information',
			ja: 'ゲーム攻略と役立つ情報',
			zh: '游戏攻略与实用信息',
			'zh-tw': '遊戲攻略與實用資訊'
		}
	},
	{
		id: 'maple-blog',
		category: 'blog',
		order: 110,
		status: 'live',
		url: 'https://maple.curma.cc/blog',
		domain: 'maple.curma.cc/blog',
		icon: 'icons/book.svg',
		tone: 'indigo',
		name: {
			ko: '메이플커마 블로그',
			en: 'Maple Avatar Blog',
			ja: 'メイプルアバターブログ',
			zh: '冒险岛捏脸博客',
			'zh-tw': '楓之谷捏臉部落格'
		},
		description: {
			ko: '메이플스토리 코디 가이드와 유용한 정보',
			en: 'MapleStory outfit guides and useful information',
			ja: 'メイプルストーリーのコーデガイドと役立つ情報',
			zh: '冒险岛时装指南与实用信息',
			'zh-tw': '楓之谷時裝指南與實用資訊'
		}
	},
	{
		id: 'df-blog',
		category: 'blog',
		order: 120,
		status: 'live',
		url: 'https://df.curma.cc/blog',
		domain: 'df.curma.cc/blog',
		icon: 'icons/book.svg',
		tone: 'violet',
		name: {
			ko: '던파커마 블로그',
			en: 'DNF Avatar Blog',
			ja: 'アラドアバターブログ',
			zh: '地下城捏脸博客',
			'zh-tw': '地下城捏臉部落格'
		},
		description: {
			ko: '던전앤파이터 아바타 코디 가이드와 유용한 정보',
			en: 'Dungeon & Fighter avatar guides and useful information',
			ja: 'アラド戦記のアバターガイドと役立つ情報',
			zh: '地下城与勇士时装指南与实用信息',
			'zh-tw': '地下城與勇士時裝指南與實用資訊'
		}
	}
];

export const liveServices = services
	.filter((service) => service.status === 'live')
	.sort((a, b) => {
		const category =
			(categories.find((item) => item.id === a.category)?.order ?? 0) -
			(categories.find((item) => item.id === b.category)?.order ?? 0);
		return category || a.order - b.order;
	});

export function localized(value: Localized, locale: Locale): string {
	return value[locale] ?? value.ko ?? value.en;
}

export function serviceUrl(service: Service, locale: Locale): string {
	return service.urlByLocale?.[locale] ?? service.url;
}

export function absolute(path: string): string {
	return /^https?:\/\//.test(path) ? path : `${ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`;
}

const legacyOrder = [
	'maple-avatar',
	'df-avatar',
	'redeem',
	'nte-maps',
	'mongil-maps',
	'nikke-maps',
	'loa-maps',
	'nikke-assets',
	'czn',
	'tlnd',
	'tlnd-blog',
	'maple-blog',
	'df-blog'
] as const;

type LegacyIcon =
	| 'logo.svg'
	| 'icons/gift.svg'
	| 'icons/map.svg'
	| 'icons/forest.svg'
	| 'icons/image.svg'
	| 'icons/cards.svg'
	| 'icons/tools.svg'
	| 'icons/book.svg';

const legacyIcons: Record<string, LegacyIcon> = {
	'maple-avatar': 'logo.svg',
	'df-avatar': 'logo.svg',
	redeem: 'icons/gift.svg',
	'nte-maps': 'icons/map.svg',
	'mongil-maps': 'icons/forest.svg',
	'nikke-maps': 'icons/map.svg',
	'loa-maps': 'icons/map.svg',
	'nikke-assets': 'icons/image.svg',
	czn: 'icons/cards.svg',
	tlnd: 'icons/tools.svg',
	'tlnd-blog': 'icons/book.svg',
	'maple-blog': 'icons/book.svg',
	'df-blog': 'icons/book.svg'
};

/** The original curma home list, kept separate from the central catalog order. */
export const legacyServices = legacyOrder.map((id) => {
	const service = services.find((item) => item.id === id);
	if (!service) throw new Error(`Unknown service: ${id}`);
	return {
		name: service.name.ko,
		link: service.url,
		domain: service.domain,
		description: service.description.ko,
		icon: legacyIcons[id] ?? 'logo.svg',
		tone: service.tone
	};
});
