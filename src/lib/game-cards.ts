type AssetPath = Parameters<(typeof import('$app/paths'))['asset']>[0];

export interface MapCard {
	kind: 'map';
	id: string;
	name: string;
	badge: string;
	copy: string;
	link: string;
	image: AssetPath;
	ring: string;
	hidden?: boolean;
}

export interface FeatureCard {
	kind: 'feature';
	id: string;
	name: string;
	detail: string;
	link: string;
	image: AssetPath;
	video?: AssetPath;
	accent: string;
	panel: string;
	ring: string;
	action: string;
	inline?: boolean;
}

export type GameCard = MapCard | FeatureCard;

export const mapCards: MapCard[] = [
	{
		kind: 'map',
		id: 'nte',
		name: '이환 맵스',
		badge: '이환 월드맵',
		copy: '이환의 월드맵을 한눈에',
		link: 'https://tlnd.cc/nte',
		image: 'game-covers/nte.webp',
		ring: '#ffe58f'
	},
	{
		kind: 'map',
		id: 'azure',
		name: '아주르 맵스',
		badge: 'AZURE PROMILIA',
		copy: '지역·보물·키보 위치를 한눈에',
		link: 'https://tlnd.cc/azure',
		image: 'game-covers/azure.webp',
		ring: '#b4c7df'
	},
	{
		kind: 'map',
		id: 'mongil',
		name: '몬길 맵스',
		badge: '몬길: STAR DIVE',
		copy: '탐험과 수집을 더 편리하게',
		link: 'https://tlnd.cc/mongil',
		image: 'game-covers/mongil.webp',
		ring: '#a6d9a0'
	},
	{
		kind: 'map',
		id: 'nikke',
		name: '니케 맵스',
		badge: 'NIKKE 유실물',
		copy: '챕터별 유실물 위치와 수집 기록',
		link: 'https://tlnd.cc/nikke',
		image: 'game-covers/nikke.webp',
		ring: '#ffe58f'
	}
];

export const featureCards: FeatureCard[] = [
	{
		kind: 'feature',
		id: 'czn',
		name: '카제나 덱빌더',
		detail: '덱 편집·공유 코드·캐릭터 에셋',
		link: 'https://tlnd.cc/czn',
		image: 'game-covers/czn.webp',
		video: 'game-covers/czn.mp4',
		accent: '#d4ff63',
		panel: '#171c20',
		ring: '#d4ff63',
		action: '덱빌더 열기',
		inline: true
	},
	{
		kind: 'feature',
		id: 'assets',
		name: '니케 에셋',
		detail: '캐릭터 일러스트·스킨',
		link: 'https://tlnd.cc/nikke/assets',
		image: 'game-covers/assets.webp',
		video: 'game-covers/assets.mp4',
		accent: '#64da85',
		panel: '#16261e',
		ring: '#64da85',
		action: '에셋 열기',
		inline: true
	}
];

export const visibleMapCards = mapCards.filter((card) => !card.hidden);

export const visibleGameCards: GameCard[] = [...visibleMapCards, ...featureCards];
