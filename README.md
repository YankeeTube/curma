# curma.cc

직접 만든 서비스의 바로가기를 모은 SvelteKit 3 / Svelte 5 사이트입니다. 메이플커마·던파커마의 768px 본문, 56px 헤더, 로고, 테마와 푸터 구성을 따릅니다.

## 구성

- `src/lib/services.ts`: 서비스 이름, 설명, 링크, 아이콘
- `src/routes/+page.svelte`: 서비스 바로가기 메인페이지
- `src/routes/+layout.svelte`: 공통 헤더와 푸터
- `src/routes/layout.css`: 반응형 레이아웃과 테마
- `src/lib/components/Ad.svelte`: 상단 배너와 사이드 광고
- `src/lib/components/Maps.svelte`: 우측 게임 서비스 스포트라이트
- `src/lib/game-cards.ts`: 맵스·덱빌더·에셋 카드의 중앙 데이터
- `src/lib/components/GameSpotlight.svelte`: 한 장씩 노출하는 카드 렌더러
- `static/games.js`: 스포트라이트 위젯의 random/loop 런타임
- `src/lib/client/adsense.ts`: 표시된 광고의 중복 없는 초기화
- `static/ads.txt`: 메이플커마와 동일한 AdSense 게시자 설정
- `wrangler.jsonc`: Cloudflare 배포 설정

`@sveltejs/adapter-static`과 루트 레이아웃의 `prerender = true`로 전체 페이지를 빌드 시 HTML로 생성합니다. 결과물은 `build/`에 저장되며, 요청 시 SSR이나 데이터베이스 조회가 없습니다. 자바스크립트를 사용하지 않아도 모든 서비스 링크를 이용할 수 있습니다. 테마 선택은 브라우저에서 동작하며 `CURMA::DARK` 키로 저장합니다.

## 검사

```sh
npm ci
npm run check
npm run lint
npm run deploy:check
```

`deploy:check`는 정적 빌드와 Wrangler 패키징만 확인하며 실제 배포는 하지 않습니다. 개발·미리보기 서버는 명시적으로 요청하신 경우에만 실행합니다.

## Cloudflare Workers 배포

```sh
npm run deploy
```

Cloudflare 인증이 설정된 환경에서 실행하시면 됩니다. Workers Builds에서는 빌드 명령을 `npm run build`, 배포 명령을 `npx wrangler deploy`로 설정하시면 됩니다.

- Worker 이름: `curma`
- CPU 설정: `limits.cpu_ms = 1`
- 정적 파일 디렉터리: `build/`
- 존재하지 않는 경로: `static/404.html`을 404 상태로 제공

Worker 스크립트 없이 Cloudflare Static Assets가 파일을 직접 제공합니다. CPU 제한은 Worker 실행에 대한 설정이며, 정적 파일 제공 시 애플리케이션 Worker 코드가 실행되지는 않습니다.

배포 후 Cloudflare에서 `curma.cc` 도메인을 연결해 주세요. canonical과 sitemap은 `https://curma.cc/`를 기준으로 작성되어 있습니다.

광고는 기존 메이플커마·던파커마의 게시자(`ca-pub-9888197614457245`)와 슬롯을 사용합니다. 헤더 아래에는 90px 배너(`1878597845`), 화면 폭 1084px 이상에서는 왼쪽에 300×600(`1365083446`)과 300×250(`1878597845`) 광고를 표시합니다. 개발 모드에서는 광고를 요청하지 않습니다. 숨겨진 사이드 광고는 표시될 때 한 번만 초기화합니다. 실제 광고 송출은 AdSense의 사이트 승인 및 광고 제공 상태에 따라 달라집니다.

## 서비스 카탈로그 중앙 제공

서비스 목록은 `src/lib/services.ts`에서 한 번만 관리합니다. curma는 이 데이터를 여러 형태로 제공합니다.

- `GET /embed/services/{locale}`: 서버에서 렌더링된 HTML 조각 (SEO/백링크용, `noindex`)
- `GET /services.json`: 구조화된 데이터 (다른 도구/스크립트용)
- `GET /embed.js`: HTML 조각을 최신 상태로 갱신하고 카테고리 필터·영상 재생을 붙이는 런타임 스크립트
- `src/lib/components/ServiceCatalog.svelte`: HTML 조각이 사용하는 렌더러
- `src/lib/components/catalog.css`: 소비 프로젝트에 그대로 주입되는 카탈로그 스타일
- `static/game-covers/`: tlnd.cc 메인 게임 서비스 배너에서 사용하는 이미지·영상

### 소비 프로젝트에서 사용

빌드할 때 HTML 조각을 가져와 초기 HTML에 넣으면 검색엔진이 실제 링크를 볼 수 있습니다.

```ts
// src/routes/.../+page.server.ts
export const prerender = true;

export async function load({ fetch }) {
	const response = await fetch('https://curma.cc/embed/services/ko');
	return { curmaCatalog: await response.text() };
}
```

```svelte
<script lang="ts">
	let { data } = $props();
</script>

<div data-curma-services data-src="https://curma.cc/embed/services/ko">
	{@html data.curmaCatalog}
</div>

<svelte:head>
	<script src="https://curma.cc/embed.js" defer></script>
</svelte:head>
```

`embed.js`는 같은 HTML 조각을 다시 가져와 서비스 ID 기준으로 카드를 추가·수정·삭제합니다. 전체를 다시 그리지 않으므로 기존 DOM 상태와 스크롤이 유지됩니다. 실패하면 빌드 시점의 HTML을 그대로 사용합니다.

카테고리 필터와 영상 재생은 `embed.js`가 처리합니다. 서비스가 추가되거나 문구가 바뀌면 curma만 배포하면 되고, 소비 프로젝트는 다음 빌드에서 SEO용 HTML이 갱신됩니다. 런타임에는 즉시 반영됩니다.

스타일은 `.curma-catalog` 아래로 스코프되어 있고, `--curma-gutter`, `--curma-accent` 등 CSS 변수로 여백·강조색을 조정할 수 있습니다. 다크 모드는 `.dark` 조상 클래스 또는 `.curma-catalog[data-theme='dark']`로 전환합니다. HTML 조각에 `<style>`이 포함되므로 엄격한 CSP를 쓰는 프로젝트는 `style-src`에 `'unsafe-inline'` 또는 nonce 허용이 필요합니다. `embed.js`와 런타임 갱신을 쓰려면 `script-src`와 `connect-src`에 `https://curma.cc`를 추가하세요.

## 게임 스포트라이트 위젯

`/embed/games`는 맵스·덱빌더·에셋 카드 중 한 장만 보여주는 HTML 조각입니다. 빈 컨테이너에 `data-src`를 지정하면 `games.js`가 조각을 주입하고, 이미 조각이 들어 있으면 그대로 사용합니다.

curma 안에서는 컴포넌트를 직접 쓸 수 있습니다.

```svelte
<script lang="ts">
	import GameSpotlight from '#lib/components/GameSpotlight.svelte';
</script>

<GameSpotlight mode="random" interval={5000} exclude={['nte', 'mongil']} locale="en" />
```

`locale`은 `ko`, `en`, `ja`, `zh`, `zh-tw`를 지원합니다. 기본값은 `ko`입니다.

현재 curma 메인 사이드바는 `src/lib/components/Maps.svelte`에서 `mode = 'loop'`로 적용되어 있습니다. `'random'`으로 바꾸면 방문할 때마다 무작위 카드로 시작하고, 이후에도 무작위로 바뀝니다.

```html
<div
	data-curma-games
	data-src="https://curma.cc/embed/games"
	data-mode="loop"
	data-interval="5000"
></div>
<script src="https://curma.cc/games.js" defer></script>
```

- `data-mode="loop"`(기본): 카드 순서대로 순환합니다.
- `data-mode="random"`: 매번 다른 카드를 무작위로 선택합니다.
- `data-mode="single"`: 로테이션 없이 한 장만 고정 노출합니다. `data-card="azure"`처럼 카드 ID를 지정하거나 `data-card="random"`으로 한 장을 무작위 선택합니다.
- `data-card`: `single` 모드에서 사용할 카드 ID입니다. `nte`, `azure`, `mongil`, `nikke`, `sp`, `loa`, `czn`, `assets`, `random`을 지원합니다.
- `data-exclude`: `random` 또는 `single`의 랜덤 선택에서 제외할 카드 ID입니다. 쉼표로 구분합니다. 예: `data-exclude="nte,mongil"`
- `data-interval`: 전환 간격(ms)입니다. 기본 `5000`, 최소 `1000`입니다. `0`이면 자동 전환 없이 한 장만 보여주며, `random`이면 페이지를 열 때마다 무작위로 한 장을 고릅니다.
- `data-lang="en"`: 위젯 언어를 바꿉니다. `ko`, `en`, `ja`, `zh`, `zh-tw`를 지원합니다. `data-src`가 `/embed/games`면 `games.js`가 `/embed/games/en` 조각으로 다시 가져오고, `data-src`에 이미 언어가 있으면 그 값을 덮어씁니다. `data-lang`을 바꾸면 자동으로 다시 불러오며, `window.CurmaGames.refresh(host)`로 수동 갱신도 가능합니다. `data-locale`, `data-language`도 같은 별칭으로 동작합니다.
- 전환 전 카드 테두리가 현재 카드 색으로 한 바퀴 채워지고, 채워지면 다음 카드가 오른쪽에서 왼쪽으로 밀려오며 전환됩니다.
- 기본 크기는 폭 `240px`, 높이 `260px`입니다.
- 마우스 오버·포커스, 화면 밖, 탭 비활성, `prefers-reduced-motion`에서는 자동 전환을 멈춥니다.
- 카드 내용과 UI 문구는 `src/lib/game-cards.ts`에서 언어별로 관리합니다.

언어가 있는 목록 조각은 `/embed/games/{locale}`로 요청합니다. 예: `/embed/games/en`, `/embed/games/ja`. 기존 `/embed/games`는 `ko`와 동일합니다.

검색엔진과 JS 없는 환경을 위해 빌드 시 HTML 조각을 직접 넣을 수도 있습니다. 이 경우 첫 카드가 보이고, `games.js`가 나머지 카드를 순환시킵니다.

```ts
// src/routes/.../+page.server.ts
export async function load({ fetch }) {
	const response = await fetch('https://curma.cc/embed/games');
	return { curmaGames: await response.text() };
}
```

```svelte
<div data-curma-games data-src="https://curma.cc/embed/games" data-mode="random" data-lang="en">
	{@html data.curmaGames}
</div>

<svelte:head>
	<script src="https://curma.cc/games.js" defer></script>
</svelte:head>
```

서버에서 언어별 HTML을 미리 넣으려면 `fetch('https://curma.cc/embed/games/en')`처럼 locale 경로로 요청하세요.

### 단일 배너 요청

특정 카드 한 장만 필요하면 `/embed/games/{id}`를 한 번 요청하면 됩니다. CSS와 카드가 함께 반환되고 `games.js`는 필요 없습니다.

```ts
const banner = await (await fetch('https://curma.cc/embed/games/azure')).text();
const bannerEn = await (await fetch('https://curma.cc/embed/games/azure/en')).text();
```

- 카드 ID: `nte`, `azure`, `mongil`, `nikke`, `sp`, `loa`, `czn`, `assets`
- 언어별 단일 배너: `/embed/games/{id}/{locale}` (예: `/embed/games/azure/en`, `/embed/games/nte/ja`)
- 응답은 HTML 조각이므로 `{@html}` 또는 innerHTML로 넣으면 됩니다.

`/embed/games/random`도 같은 방식의 HTML 조각입니다. 한 번의 요청으로 무작위 카드 한 장을 반환하며 `games.js`가 필요 없습니다.

```ts
const randomBanner = await (await fetch('https://curma.cc/embed/games/random')).text();
```

`/embed/games/random/{exclude}` 경로로 제외할 카드 ID를 하이픈으로 지정할 수 있습니다. 예를 들어 `/embed/games/random/nte-mongil`은 NTE와 몬길을 제외하고 한 장을 고릅니다. 언어별 랜덤은 `/embed/games/random/{locale}` (예: `/embed/games/random/en`) 또는 `/embed/games/random/{exclude}/{locale}` (예: `/embed/games/random/nte-mongil/en`)을 사용하세요.

- 제외 후 카드가 한 장 이상 남아야 합니다.
- 정적 배포에서는 **빌드 시점에 한 장이 선택**됩니다. (개발 서버에서는 요청마다 선택)
- 페이지를 열 때마다 무작위로 바꾸려면 위젯의 `single` 모드를 사용하세요.

```html
<div
	data-curma-games
	data-src="https://curma.cc/embed/games"
	data-mode="single"
	data-card="random"
	data-exclude="nte,mongil"
></div>
<script src="https://curma.cc/games.js" defer></script>
```

- `data-card`에 `azure` 같은 ID를 넣으면 특정 카드 한 장만 고정 노출합니다.
- `data-exclude`로 랜덤 후보에서 특정 카드를 뺄 수 있습니다.
- 두 방식 모두 HTML 조각을 주입해서 사용합니다.

위젯 스타일은 HTML 조각에 포함되며 `.curma-games` 아래로 스코프됩니다. 다크 모드는 `.dark` 조상 클래스 또는 `.curma-games[data-theme='dark']`로 전환합니다. CORS는 `/embed/*`와 `/games.js` 모두 허용되어 있습니다.

공식 문서: [SvelteKit SSG](https://svelte.dev/docs/kit/adapter-static), [Cloudflare Static Assets](https://developers.cloudflare.com/workers/static-assets/), [Wrangler CPU 설정](https://developers.cloudflare.com/workers/wrangler/configuration/#limits).
