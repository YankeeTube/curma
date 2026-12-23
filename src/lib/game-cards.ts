import type { Locale, Localized } from '#lib/services.js';

type AssetPath = Parameters<(typeof import('$app/paths'))['asset']>[0];

export interface MapCard {
	kind: 'map';
	id: string;
	name: Localized;
	badge: Localized;
	copy: Localized;
	link: string;
	image: AssetPath;
	ring: string;
	hidden?: boolean;
}

export interface FeatureCard {
	kind: 'feature';
	id: string;
	name: Localized;
	detail: Localized;
	link: string;
	image: AssetPath;
	video?: AssetPath;
	accent: string;
	panel: string;
	ring: string;
	action: Localized;
	inline?: boolean;
}

export type GameCard = MapCard | FeatureCard;

export const gameUiText: Record<
	Locale,
	{
		group: string;
		expand: string;
		expandTitle: string;
		randomTitle: string;
		close: string;
		openMap: string;
		openNewTab: string;
	}
> = {
	ko: {
		group: '게임 서비스',
		expand: '펼쳐보기',
		expandTitle: '배너 전체 보기',
		randomTitle: '랜덤 배너 전체',
		close: '닫기',
		openMap: '지도 열기',
		openNewTab: '새 탭에서 열기'
	},
	en: {
		group: 'Game services',
		expand: 'View all',
		expandTitle: 'All banners',
		randomTitle: 'All random banners',
		close: 'Close',
		openMap: 'Open map',
		openNewTab: 'Open in new tab'
	},
	ja: {
		group: 'ゲームサービス',
		expand: 'すべて見る',
		expandTitle: 'バナー一覧',
		randomTitle: 'ランダムバナー一覧',
		close: '閉じる',
		openMap: 'マップを開く',
		openNewTab: '新しいタブで開く'
	},
	zh: {
		group: '游戏服务',
		expand: '查看全部',
		expandTitle: '所有横幅',
		randomTitle: '所有随机横幅',
		close: '关闭',
		openMap: '打开地图',
		openNewTab: '在新标签页中打开'
	},
	'zh-tw': {
		group: '遊戲服務',
		expand: '查看全部',
		expandTitle: '所有橫幅',
		randomTitle: '所有隨機橫幅',
		close: '關閉',
		openMap: '開啟地圖',
		openNewTab: '在新分頁中開啟'
	}
};

export const mapCards: MapCard[] = [
	{
		kind: 'map',
		id: 'nte',
		name: {
			ko: '이환 맵스',
			en: 'NTE Maps',
			ja: '異環マップ',
			zh: '异环地图',
			'zh-tw': '異環地圖'
		},
		badge: {
			ko: '이환 월드맵',
			en: 'NTE World Map',
			ja: '異環ワールドマップ',
			zh: '异环世界地图',
			'zh-tw': '異環世界地圖'
		},
		copy: {
			ko: '이환의 월드맵을 한눈에',
			en: 'Explore the NTE world at a glance',
			ja: '異環のワールドマップをひと目で',
			zh: '一眼纵览异环世界地图',
			'zh-tw': '一眼縱覽異環世界地圖'
		},
		link: 'https://tlnd.cc/nte',
		image: 'game-covers/nte.webp',
		ring: '#ffe58f'
	},
	{
		kind: 'map',
		id: 'azure',
		name: {
			ko: '아주르 맵스',
			en: 'Azure Maps',
			ja: 'アジュールマップ',
			zh: '蔚蓝地图',
			'zh-tw': '蔚藍地圖'
		},
		badge: {
			ko: 'AZURE PROMILIA',
			en: 'AZURE PROMILIA',
			ja: 'AZURE PROMILIA',
			zh: 'AZURE PROMILIA',
			'zh-tw': 'AZURE PROMILIA'
		},
		copy: {
			ko: '지역·보물·키보 위치를 한눈에',
			en: 'Regions, treasures and Kibo locations at a glance',
			ja: '地域・宝物・キボの位置をひと目で',
			zh: '区域、宝藏与奇波位置一览',
			'zh-tw': '區域、寶藏與奇波位置一覽'
		},
		link: 'https://tlnd.cc/azure',
		image: 'game-covers/azure.webp',
		ring: '#b4c7df'
	},
	{
		kind: 'map',
		id: 'mongil',
		name: {
			ko: '몬길 맵스',
			en: 'MONGIL Maps',
			ja: 'モンギルマップ',
			zh: '魔御地图',
			'zh-tw': '魔御地圖'
		},
		badge: {
			ko: '몬길: STAR DIVE',
			en: 'MONGIL: STAR DIVE',
			ja: 'MONGIL: STAR DIVE',
			zh: 'MONGIL: STAR DIVE',
			'zh-tw': 'MONGIL: STAR DIVE'
		},
		copy: {
			ko: '탐험과 수집을 더 편리하게',
			en: 'Easier exploration and collection',
			ja: '探索と収集をもっと便利に',
			zh: '让探索与收集更便捷',
			'zh-tw': '讓探索與收集更便捷'
		},
		link: 'https://tlnd.cc/mongil',
		image: 'game-covers/mongil.webp',
		ring: '#a6d9a0'
	},
	{
		kind: 'map',
		id: 'nikke',
		name: {
			ko: '니케 맵스',
			en: 'NIKKE Maps',
			ja: 'NIKKE マップ',
			zh: 'NIKKE 地图',
			'zh-tw': 'NIKKE 地圖'
		},
		badge: {
			ko: 'NIKKE 유실물',
			en: 'NIKKE Lost Relics',
			ja: 'NIKKE 遺失物',
			zh: 'NIKKE 遗失物',
			'zh-tw': 'NIKKE 遺失物'
		},
		copy: {
			ko: '챕터별 유실물 위치와 수집 기록',
			en: 'Lost Relic locations by chapter with tracking',
			ja: 'チャプター別の遺失物位置と収集記録',
			zh: '按章节查看遗失物位置与收集记录',
			'zh-tw': '按章節查看遺失物位置與收集紀錄'
		},
		link: 'https://tlnd.cc/nikke',
		image: 'game-covers/nikke.webp',
		ring: '#ffe58f'
	},
	{
		kind: 'map',
		id: 'sp',
		name: {
			ko: '실버팰리스 맵스',
			en: 'Silver Palace Maps',
			ja: '白銀の城マップ',
			zh: '白银之城地图',
			'zh-tw': '白銀之城地圖'
		},
		badge: {
			ko: '실버팰리스 월드맵',
			en: 'Silver Palace World Map',
			ja: '白銀の城ワールドマップ',
			zh: '白银之城世界地图',
			'zh-tw': '白銀之城世界地圖'
		},
		copy: {
			ko: '지역·수집 위치를 한눈에',
			en: 'Regions and collectibles at a glance',
			ja: '地域・収集位置をひと目で',
			zh: '区域与收集位置一览',
			'zh-tw': '區域與收集位置一覽'
		},
		link: 'https://tlnd.cc/sp',
		image: 'game-covers/sp.webp',
		ring: '#d9dcef'
	},
	{
		kind: 'map',
		id: 'loa',
		name: {
			ko: '로아 맵스',
			en: 'Loa Maps',
			ja: 'ロアマップス',
			zh: '罗阿地图',
			'zh-tw': '羅阿地圖'
		},
		badge: {
			ko: '로스트아크 월드맵',
			en: 'Lost Ark World Map',
			ja: 'ロストアーク ワールドマップ',
			zh: '命运方舟世界地图',
			'zh-tw': '命運方舟世界地圖'
		},
		copy: {
			ko: '대륙별 지도와 지명을 한눈에',
			en: 'Continents, zones and place names at a glance',
			ja: '大陸別の地図と地名をひと目で',
			zh: '大洲地图与地名一览',
			'zh-tw': '大洲地圖與地名一覽'
		},
		link: 'https://tlnd.cc/loa',
		image: 'game-covers/loa.webp',
		ring: '#e8c36f'
	}
];

export const featureCards: FeatureCard[] = [
	{
		kind: 'feature',
		id: 'czn',
		name: {
			ko: '카제나 덱빌더',
			en: 'CZN Deck Builder',
			ja: 'カオゼロ デッキビルダー',
			zh: '卡厄思梦境配卡工具',
			'zh-tw': '卡厄思夢境配卡工具'
		},
		detail: {
			ko: '덱 편집·공유 코드·캐릭터 에셋',
			en: 'Deck editing, share codes and character assets',
			ja: 'デッキ編集・共有コード・キャラ素材',
			zh: '牌组编辑、分享码与角色素材',
			'zh-tw': '牌組編輯、分享碼與角色素材'
		},
		link: 'https://tlnd.cc/czn',
		image: 'game-covers/czn.webp',
		video: 'game-covers/czn.mp4',
		accent: '#d4ff63',
		panel: '#171c20',
		ring: '#d4ff63',
		action: {
			ko: '덱빌더 열기',
			en: 'Open Deck Builder',
			ja: 'デッキビルダーを開く',
			zh: '打开配卡工具',
			'zh-tw': '開啟配卡工具'
		},
		inline: true
	},
	{
		kind: 'feature',
		id: 'assets',
		name: {
			ko: '니케 에셋',
			en: 'NIKKE Assets',
			ja: 'NIKKE 素材',
			zh: 'NIKKE 素材',
			'zh-tw': 'NIKKE 素材'
		},
		detail: {
			ko: '캐릭터 일러스트·스킨',
			en: 'Character illustrations and skins',
			ja: 'キャラクターイラスト・スキン',
			zh: '角色立绘与皮肤',
			'zh-tw': '角色立繪與造型'
		},
		link: 'https://tlnd.cc/nikke/assets',
		image: 'game-covers/assets.webp',
		video: 'game-covers/assets.mp4',
		accent: '#64da85',
		panel: '#16261e',
		ring: '#64da85',
		action: {
			ko: '에셋 열기',
			en: 'Open Assets',
			ja: '素材を開く',
			zh: '打开素材',
			'zh-tw': '開啟素材'
		},
		inline: true
	}
];

export const visibleMapCards = mapCards.filter((card) => !card.hidden);

export const visibleGameCards: GameCard[] = [...visibleMapCards, ...featureCards];
