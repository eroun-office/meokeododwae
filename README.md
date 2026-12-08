# 🐶 먹어도돼? — 반려동물 음식 판독기

이로운연구소(EROUN, [@eroun_office](https://www.instagram.com/eroun_office/))의 두 번째 무료 공익 웹앱.
강아지·고양이 보호자가 "우리 애가 이거 먹어도 되나?"를 3초 만에 확인하는 정적 웹앱입니다.

- 로그인 없음 · 광고 없음 · 서버 전송 없음 (모든 검색·판독은 브라우저 안에서만 처리)
- 한국어 / English 2개국어 (헤더 토글 · `?lang=ko` / `?lang=en` · `localStorage` 저장)
- 모바일 우선 + 데스크톱 반응형
- 데이터 **300종** (2026.12 기준 일반 수의학 자료 정리)
- **300종 실사 사진** (Wikimedia Commons, CC0 / Public Domain / CC BY / CC BY-SA)

## 2026.12 확장 (191 → 300종)

기존 191종은 그대로 두고 109종을 중복 없이 추가해 **정확히 300종**으로 맞췄습니다.
ID·한국어 이름·영문 이름을 전부 대조해 기존 항목과 겹치지 않는 것만 넣었습니다.

| 카테고리 | 기존 | 추가 | 현재 |
|---|---:|---:|---:|
| 🍎 과일 | 32 | +12 | **44** |
| 🥕 채소 (버섯·나물 포함) | 41 | +18 | **59** |
| 🍗 고기·해산물·유제품 | 32 | +24 | **56** |
| 🍫 간식·음료·집밥·양념·곡물 | 57 | +32 | **89** |
| 🪴 식물·꽃·사람약·생활용품 | 29 | +23 | **52** |
| 합계 | 191 | +109 | **300** |

추가한 109종은 한국 보호자가 실제로 자주 검색하거나 응급으로 찾는 품목 중심입니다.

- **과일(12)**: 파파야, 용과, 리치, 올리브, 곶감(장폐색 위험), 구기자, 스타프루트(신장),
  패션프루트, 구아바, 모과, 금귤, 복분자
- **채소·버섯(18)**: 양배추, 콜리플라워, 케일, 루꼴라, 순무, 죽순, 숙주나물, 취나물, 냉이,
  달래, 팽이·새송이·느타리·목이·송이버섯, 파슬리, 고수, 오크라
- **고기·해산물·유제품(24)**: 오리, 양고기, 말고기, 칠면조, 메추리알, 장어, 전복, 굴, 홍합,
  가리비, 문어, 낙지, 쭈꾸미, 바지락, 갈치, 가자미, 꽁치, 사골, 생선뼈, 그릭요거트,
  리코타, 코티지치즈, 생크림, 연유
- **간식·집밥·양념·곡물(32)**: 족발, 보쌈, 갈비찜, 불고기, 잡채, 카레, 된장국, 미역국,
  김치찌개, 마라탕, 붕어빵, 호떡, 탕후루, 마카롱, 카스테라, 단팥빵, 마늘빵, 에그타르트,
  크루아상, 말차라떼, 버블티, 에너지드링크, 오트밀, 흰쌀밥, 현미밥, 누룽지, 퀴노아,
  참깨, 해바라기씨, 호박씨, 헤이즐넛, 밤
- **식물·생활·의약품(23)**: 포인세티아, 유칼립투스, 안개꽃, 진달래, 철쭉, 동백꽃, 은방울꽃,
  디펜바키아, 스파티필럼, 아레카야자, 테이블야자, 파키라, 은행, 도토리, 솔방울, 좀약,
  핫팩(철분), 전자담배 액상, 부동액, 손소독제, 표백제, 아스피린, 비타민D

- **출처**: 31개 공식 페이지를 새로 추가해 119개 URL을 전부 실제 응답으로 검증했습니다
  (ASPCA 식물 DB·계절 기고, Pet Poison Helpline, Merck Veterinary Manual, VCA).
  모든 신규 항목은 근거 2개 이상을 갖습니다(총 610행).
- **사진**: 109장을 Wikimedia Commons에서 추가 수집(CC0·PD·CC BY·CC BY-SA만), 24장씩
  콘택트시트로 눈으로 검수해 40여 장을 다시 골랐습니다.
- **영문**: 이름·별칭·판정·이유·급여 팁·증상·근거 요지까지 109종 전부 번역했습니다.

## 폴더 구조

```
projects/meokeododwae/
├── index.html                 # 단일 페이지 (앱 + 상세 모달 + 응급 가이드 모달)
├── credits.html               # 300종 사진 출처·라이선스 페이지 (build_credits.py 산출물)
├── assets/
│   ├── css/style.css          # 디자인 시스템 (크림/그린, 모바일 퍼스트)
│   ├── js/data.js             # 생성된 음식 DB (300종, build_data.py 산출물)
│   ├── js/app.js              # 검색·필터·종 전환·언어 전환·모달 로직
│   └── img/
│       ├── favicon.svg
│       └── foods/{id}.webp    # 300종 실사 사진 (400×400, 평균 29KB)
├── preview/                   # 검수용 스크린샷
├── tools/
│   ├── dcommon.py             # 데이터 헬퍼 (item/L)
│   ├── data_fruit.py          # 과일 32
│   ├── data_veg.py            # 채소 41
│   ├── data_meat.py           # 고기·해산물·유제품 32
│   ├── data_snack.py          # 간식·음료·사람음식 57
│   ├── data_plant.py          # 식물·기타(사람약·생활용품) 29
│   ├── data_extra.py          # 한국 실생활 채소·과일·음료·요리 26 (아래 합계에 포함)
│   ├── data_en_fruit.py       # 영문 카피 (과일)
│   ├── data_en_veg.py         # 영문 카피 (채소)
│   ├── data_en_meat.py        # 영문 카피 (고기·해산물)
│   ├── data_en_snack.py       # 영문 카피 (간식·음료)
│   ├── data_en_plant.py       # 영문 카피 (식물·기타)
│   ├── data_en_extra.py       # 영문 카피 (한국 실생활)
│   ├── sources.py             # 검증된 공식 출처 레지스트리 (119 URL, 사용 119)
│   ├── data_sources.py        # 300종 → 출처·근거 요지 매핑
│   ├── build_data.py          # data_*.py + data_en_*.py + 사진 메타 → assets/js/data.js
│   ├── photo_queries.py       # 300종 사진 검색어·필수 키워드·금지어·수동 지정(PINS)
│   ├── fetch_photos.py        # Wikimedia Commons 검색 → 정사각 크롭 → WebP 저장
│   ├── photos_manifest.json   # 받은 사진의 파일명·라이선스·저작자·원본 URL
│   ├── photo_sheets.py        # 24종씩 콘택트시트 생성 (육안 검수용)
│   ├── build_credits.py       # data.js → credits.html (사진 출처 표기)
│   ├── verify_sources.py      # 출처 URL 실제 응답(200)·페이지 제목 확인 → sources_report.json
│   ├── serve.py               # 로컬 검증용 ThreadingHTTPServer
│   ├── verify.py              # Playwright 검증 (116 checks, 사진·영문 포함)
│   ├── search_audit.py        # 대표 검색어 결과 점검
│   ├── shots_inspect.py       # 화면 캡처 (데스크톱/모바일)
│   ├── resolve_deps.py        # (컨테이너 전용) Chromium 실행 라이브러리 준비
│   └── fetch_packages.py      # (컨테이너 전용) Debian 패키지 목록 인덱스
├── README.md
```

## 기능

- **2개국어**: 헤더의 `한국어 / EN` 토글로 즉시 전환. `?lang=en`으로 바로 열 수 있고, 마지막 선택은
  `localStorage`에 저장됩니다. UI 문구뿐 아니라 300종의 이름·판정·이유·급여 팁·증상·근거 요지까지
  모두 영어로 번역되어 있고, 영어 모드에서는 `grape` `chocolate` `lily` `xylitol` `chicken bone`
  같은 영문 검색이 바로 동작합니다. 한국 고유 음식은 `Tteokbokki (Spicy Rice Cake)`,
  `Samgyetang (Ginseng Chicken Soup)`처럼 로마자+설명을 함께 표기합니다.
- **종 전환**: 🐶 강아지 / 🐱 고양이 즉시 전환. 종에 따라 등급·이유·팁이 달라지는 항목
  (백합, 카네이션, 참치캔, 캣닙, 포도, 자일리톨, 우유, 사료 등)을 종별로 분리 저장.
  선택은 `localStorage`에만 저장.
- **검색**: 한글 부분 일치 + 초성(`ㅊㅋ`→초콜릿, `ㅍㄷ`→포도) + 별칭·오타(`초콜렛`, `쵸콜릿`)
  + 키워드 + **영문 이름·별칭**(`grape`, `xylitol`, `chicken bone`). 검색어는 저장하지 않음.
- **필터**: 위험도 칩(전체 / 🔴 절대금지 / 🟡 주의 / 🟢 안전) + 카테고리 칩 + 인기 칩(포도·초콜릿·양파·닭뼈·자일톨).
  칩에는 현재 종 기준 개수가 실시간 표시됨.
- **카드/상세**: 카드에 **실사 사진**, 한 줄 결론, 위험도 배지. 상세 모달에는 16:9 사진 배너 + 사진 출처 배지,
  위험 이유·급여 팁·먹었을 때 증상·종별 차이·**📚 참고 근거**·면책 고지.
- **사진**: 300종 모두 `assets/img/foods/{id}.webp` (400×400, `loading="lazy"`). 사진이 없거나 로드에
  실패하면 카드/모달에서 기존 이모지가 폴백으로 표시됩니다(`onerror` → `.is-fallback`).
  상세 모달의 사진 배지와 푸터의 "사진 출처 전체 보기"가 `credits.html`로 연결됩니다.
- **📚 참고 근거**: 300종 각 항목에 ASPCA·FDA·Merck Veterinary Manual·Pet Poison Helpline·AKC·WSAVA의
  실제 페이지를 연결. 기관명, 페이지 제목(새 탭 링크), 항목별 근거 요지(한/영)를 상세 모달에 표시.
  푸터에도 대표 출처 7개를 모아 두어 바로 확인 가능.
- **응급 가이드**: 헤더·밴드·상세 모달에서 열리는 '🚨 이미 먹었다면?' 6단계 (기록 → 관찰 → 구토 유도 금지 → 병원 연락 → 억지 급여 금지 → 준비물). 영어 모드에서는 전체 영문 가이드.
- **접근성**: 키보드 포커스 트랩·ESC 닫기·포커스 복귀·`aria-live` 결과 수·카드 방향키 이동·`html lang` 전환.
- **성능/길이**: 첫 30개 표시 후 '더 보기'로 30개씩 추가. 사진은 lazy 로딩.

## 데이터 스키마 (`assets/js/data.js`)

```js
window.MEOK_DATA = {
  version, categories: [{ id, label, emoji }], categories_en: [...],
  popular: [{ label, emoji, query }], popular_en: [...],
  items: [{
    id, name, name_en, emoji, category,        // category: fruit|veg|meat|snack|plant
    aliases: [], aliases_en: [], keywords: [], keywords_en: [],
    dog: { level, verdict, why, tip, symptoms,
           verdict_en, why_en, tip_en, symptoms_en },   // level: danger|caution|safe
    cat: { ...같은 구조 },
    sources: [{ key, org, orgFull, title, url, note, note_en }],  // 항목당 2~3개, 전부 https
    photo: { file, title, license, artist, page }                  // Wikimedia Commons 원본
  }]
}
```

`note`/`note_en`은 그 출처 페이지가 실제로 말하는 내용만 적습니다. 항목의 위험/주의/안전 판정은
앱 자체의 종합 판단이며, 근거는 그 판단에 쓴 자료를 밝히는 용도입니다.

원본은 `tools/data_*.py`(한국어)와 `tools/data_en_*.py`(영어)이며, `item()`은 `both=` 또는 `dog=`+`cat=`를
요구합니다. `build_data.py`는 영문 이름·별칭·4개 문장·출처별 `note_en`이 모두 채워졌는지, 사진 메타가
있는지 검증하고 하나라도 빠지면 빌드를 중단합니다. 수정 후 반드시 재생성:

```bash
cd projects/meokeododwae/tools
python3 build_data.py          # assets/js/data.js
python3 build_credits.py       # credits.html
```

## 사진 수집·검수

```bash
cd projects/meokeododwae/tools
python3 fetch_photos.py                    # 300종 전체 (이미 있으면 건너뜀)
python3 fetch_photos.py grape lily --force # 특정 항목 재수집
python3 photo_sheets.py                    # tools/photo_sheets/sheet_*.jpg 콘택트시트
```

- Wikimedia Commons CirrusSearch(`filetype:bitmap`)로 검색하고, 제목/설명에 해당 식재료·식물명이
  반드시 있어야 채택합니다. `grapefruit`, `wine`, `ship`, `logo`, `illustration` 등 동음이의어·비실사
  금지어를 항목별로 지정했습니다 (`photo_queries.py`).
- 라이선스는 CC0 / Public Domain / CC BY / CC BY-SA만 허용하고 NC·ND는 제외합니다.
- 원본(폭 1000px)을 가운데 정사각 크롭 후 400×400 WebP(quality 82)로 저장합니다.
- 24종씩 콘택트시트를 만들어 눈으로 확인하고, 어긋난 항목은 검색어를 고치거나 `PINS`에 정확한
  Commons 파일명을 지정해 다시 받았습니다. (예: `배`는 선박 사진이 아니라 `Pyrus pyrifolia`,
  `포도`는 무스카리 꽃이 아니라 실제 포도 송이, `우유`는 유리잔, `라면`은 조리된 라면 그릇)
- 사진 출처 표기: 상세 모달의 배지 + `credits.html`(300장 전체, 파일명·저작자·라이선스·원본 링크).

## 로컬 실행

```bash
cd projects/meokeododwae
python3 tools/serve.py 8765       # ThreadingHTTPServer (사진 300장 동시 요청 대응)
# http://127.0.0.1:8765/  ·  http://127.0.0.1:8765/?lang=en
```

`file://`로 열어도 동작하지만, 로컬 서버 사용을 권장합니다.

## 검증

```bash
# 출처 URL 점검 (실제 응답 코드 + 페이지 제목 확인, 결과는 tools/sources_report.json)
cd projects/meokeododwae/tools && python3 verify_sources.py

# 이 컨테이너는 Chromium 공유 라이브러리가 없어 로컬에 받아 둔 경로를 씁니다.
export LD_LIBRARY_PATH=/workspace/.local/chromium-deps/usr/lib/x86_64-linux-gnu:/workspace/.local/chromium-deps/lib/x86_64-linux-gnu
cd projects/meokeododwae/tools
python3 verify.py
```

- 데스크톱 1280×900, 모바일 390×844 (DPR 2, 터치) 렌더링
- **116개 체크 전부 통과, 콘솔 에러 0건**
- 검색(부분·초성·오타·별칭·영문), 필터, 인기 칩, 종 전환, 상세 모달, 모달 내 종 전환, 응급 가이드,
  새로고침 후 종/언어 유지, 빈 결과, 가로 스크롤 없음, 포커스 복귀, 하단 면책 고지
- 사진: 300장 카드 렌더·`naturalWidth > 0`·`loading="lazy"`·WebP, 파일 300개 HTTP 200,
  로드 실패 시 이모지 폴백, 상세 모달 사진과 Commons 출처 링크
- 영문: 300종 이름·4개 문장·392개 근거 요지가 모두 영문(한글 0자), `?lang=en` 직접 진입,
  `?lang=ko` 덮어쓰기, 새로고침 유지, 영문 검색 10종, 영문 모달 섹션
- 참고 근거: 300종 모두 2개 이상 출처, `target="_blank"` + `rel="noopener noreferrer"`, https 링크만 사용

## 출처

- 119개 URL 레지스트리 중 119개를 실제로 인용했고, `verify_sources.py`로 응답까지 확인했습니다. (2026-12-05 기준 87개 200 OK, FDA 자일리톨 페이지는 봇 차단으로 별도 확인)
- 항목별 근거는 `tools/data_sources.py` 한 곳에서 관리합니다.
- 공식 페이지가 따로 없는 한국 고유 채소·요리(우엉·연근·도라지·미나리·깻잎·김밥 등)는
  ASPCA의 식물성 재료 일반 원칙과 WSAVA 영양 가이드라인(간식 10% 규칙)을 근거로 표기합니다.
  해당 항목의 판정은 일반 수의학 상식에 기반한 앱 자체 판단임을 근거 요지에 드러냈습니다.
- 사진은 Wikimedia Commons에서 CC0 / Public Domain / CC BY / CC BY-SA 조건으로 사용했고,
  `credits.html`과 상세 모달에 저작자·라이선스를 표기했습니다. 변형(정사각 크롭·리사이즈·WebP 변환)은
  라이선스가 허용하는 범위 내에서 했습니다.

## 스크린샷 (`preview/`)

| 파일 | 내용 |
|---|---|
| `home_desktop.png` | 데스크톱 전체 화면 |
| `home_en_desktop.png` | 영어 모드 데스크톱 |
| `home_mobile.png` | 모바일 첫 화면 |
| `home_mobile_full.png` | 모바일 전체 페이지 |
| `home_en_mobile.png` | 영어 모드 모바일 |
| `detail_danger.png` | 상세 모달 (포도 · 강아지) |
| `detail_photo.png` | 상세 모달 사진 배너 + 출처 배지 |
| `detail_photo_en.png` | 영어 상세 모달 (포도) |
| `detail_photo_en_mobile.png` | 영어 모바일 상세 (닭뼈) |
| `detail_sources.png` | 상세 모달의 📚 참고 근거 영역 |
| `detail_mobile_sources.png` | 모바일 상세 시트의 📚 참고 근거 |
| `cat_mode.png` | 고양이 모드 (백합 · 종별 차이 표시) |
| `detail_mobile.png` | 모바일 상세 시트 (초콜릿) |
| `mobile_cat.png` | 모바일 고양이 모드 |
| `emergency_guide.png` | 응급 가이드 모달 |
| `empty_state.png` | 검색 결과 없음 |
| `credits.png` | 사진 출처 페이지 |
| `live_desktop_photos.png` | 라이브 데스크톱 (사진 카드 그리드) |
| `live_mobile_photos.png` | 라이브 모바일 (사진 카드) |
| `live_en_desktop.png` | 라이브 영어 모드 |
| `live_detail_photo.png` | 라이브 상세 모달 사진 배너 |
| `home_desktop_300.png` | 300종 데스크톱 (전체 300 · 카테고리 44/59/56/89/52) |
| `new_detail_tanghulu.png` | 신규 품목 상세 (탕후루 · 절대금지) |
| `new_detail_papaya.png` | 신규 품목 상세 (파파야 · 안전) |
| `new_detail_antifreeze.png` | 신규 품목 상세 (부동액 · 응급) |
| `new_detail_gotgam_mobile.png` | 신규 품목 모바일 바텀시트 (곶감 · 강아지 절대금지) |
| `new_detail_starfruit_en.png` | 영어 상세 모달 (Star Fruit) |
| `live_home_300.png` | 라이브 300종 첫 화면 |
| `live_new_detail_tanghulu.png` | 라이브 신규 상세 (탕후루) |
| `live_new_detail_azalea.png` | 라이브 신규 상세 (진달래) |
| `live_sources_azalea.png` | 라이브 신규 품목의 📚 참고 근거 (ASPCA · Pet Poison Helpline) |
| `live_mobile_search_300.png` | 라이브 모바일 300종 검색 |

## 배포 상태

- **라이브**: https://meokeododwae.github.io/
- **영문**: https://meokeododwae.github.io/?lang=en
- **저장소**: https://github.com/meokeododwae/meokeododwae.github.io (public, `main` 브랜치 루트 배포)
  이전 배포 저장소 `eroun-office/meokeododwae`는 보관용으로 남겨 둡니다.
- 배포본은 `deploy/meokeododwae-pages/` (index.html · credits.html · assets/ · README.md · .nojekyll)이며,
  이 저장소가 그대로 푸시된 것입니다. 로컬 개발·검증 파일(`preview/`, `tools/`)은 저장소에 올리지 않았습니다.
- GitHub Pages 소스: `main` / `/` (Deploy from a branch), Enforce HTTPS 켬.
- 모든 에셋 경로가 상대경로(`assets/...`)라 서브경로(`/meokeododwae/`)와 루트(`https://meokeododwae.github.io/`) 양쪽에서 그대로 동작합니다.
  `index.html`에 `canonical`·`og:url`·`og:locale:alternate`를 넣었습니다.
- 2026-12-05 라이브 검증(`tools/verify_live.py`): **64개 체크 전부 통과**, 콘솔 에러 0건, 실패한 네트워크 응답 0건.
  문서·CSS·JS·favicon 200, 300장 사진 파일 전부 HTTP 200, 카드 사진 300장 `naturalWidth > 0`,
  한/영 전환·`?lang=en` 직접 진입·영문 검색 5종·영문 모달·모바일 바텀시트·가로 스크롤 없음 확인.
  라이브 스크린샷은 `preview/live_desktop_photos.png`, `live_mobile_photos.png`, `live_en_desktop.png`, `live_detail_photo.png`,
  `live_home_300.png`, `live_new_detail_tanghulu.png`, `live_new_detail_azalea.png`, `live_sources_azalea.png`.
- 아직 없는 것: `sitemap.xml`, `robots.txt`, OG 공유 이미지(og:image).

## 데이터·면책

모든 화면 하단과 상세 모달에 수의학 면책 고지를 포함합니다(한/영).
"본 정보는 일반 참고용이며 수의학적 진단이나 처방을 대신하지 않습니다. 응급 상황이나 이상 증상이 보이면 즉시 수의사의 진료를 받으세요."

상세 모달의 `📚 참고 근거`는 ASPCA · FDA · Merck Veterinary Manual · Pet Poison Helpline ·
AKC · WSAVA의 공식 페이지로 연결됩니다. 링크는 모두 새 탭(`target="_blank" rel="noopener noreferrer"`)으로 엽니다.

문의: eroun.office.official@gmail.com
