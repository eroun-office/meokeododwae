# 🐶 먹어도돼? — 반려동물 음식 판독기

이로운사무소(EROUN, [@eroun_office](https://www.instagram.com/eroun_office/))의 두 번째 무료 공익 웹앱.
강아지·고양이 보호자가 "우리 애가 이거 먹어도 되나?"를 3초 만에 확인하는 정적 웹앱입니다.

- 로그인 없음 · 광고 없음 · 서버 전송 없음 (모든 검색·판독은 브라우저 안에서만 처리)
- 한국어, 모바일 우선 + 데스크톱 반응형
- 데이터 **191종** (2026.12 기준 일반 수의학 자료 정리)

## 폴더 구조

```
projects/meokeododwae/
├── index.html                 # 단일 페이지 (앱 + 상세 모달 + 응급 가이드 모달)
├── assets/
│   ├── css/style.css          # 디자인 시스템 (크림/그린, 모바일 퍼스트)
│   ├── js/data.js             # 생성된 음식 DB (191종, build_data.py 산출물)
│   ├── js/app.js              # 검색·필터·종 전환·모달 로직
│   └── img/favicon.svg
├── preview/                   # 검수용 스크린샷
├── tools/
│   ├── dcommon.py             # 데이터 헬퍼 (item/L)
│   ├── data_fruit.py          # 과일 32
│   ├── data_veg.py            # 채소 41
│   ├── data_meat.py           # 고기·해산물·유제품 32
│   ├── data_snack.py          # 간식·음료·사람음식 57
│   ├── data_plant.py          # 식물·기타(사람약·생활용품) 29
│   ├── data_extra.py          # 한국 실생활 채소·과일·음료·요리 26 (아래 합계에 포함)
│   ├── sources.py             # 검증된 공식 출처 레지스트리 (88 URL)
│   ├── data_sources.py        # 191종 → 출처·근거 요지 매핑
│   ├── build_data.py          # data_*.py + data_sources.py → assets/js/data.js
│   ├── verify_sources.py      # 출처 URL 실제 응답(200)·페이지 제목 확인 → sources_report.json
│   ├── verify.py              # Playwright 검증 (61 checks)
│   ├── search_audit.py        # 대표 검색어 결과 점검
│   ├── shots_inspect.py       # 화면 캡처 (데스크톱/모바일)
│   ├── resolve_deps.py        # (컨테이너 전용) Chromium 실행 라이브러리 준비
│   └── fetch_packages.py      # (컨테이너 전용) Debian 패키지 목록 인덱스
├── README.md
```

## 기능

- **종 전환**: 🐶 강아지 / 🐱 고양이 즉시 전환. 종에 따라 등급·이유·팁이 달라지는 항목
  (백합, 카네이션, 참치캔, 캣닙, 포도, 자일리톨, 우유, 사료 등)을 종별로 분리 저장.
  선택은 `localStorage`에만 저장.
- **검색**: 한글 부분 일치 + 초성(`ㅊㅋ`→초콜릿, `ㅍㄷ`→포도) + 별칭·오타(`초콜렛`, `쵸콜릿`) + 키워드.
  검색어는 저장하지 않음.
- **필터**: 위험도 칩(전체 / 🔴 절대금지 / 🟡 주의 / 🟢 안전) + 카테고리 칩 + 인기 칩(포도·초콜릿·양파·닭뼈·자일리톨).
  칩에는 현재 종 기준 개수가 실시간 표시됨.
- **카드/상세**: 카드에 한 줄 결론, 상세 모달에 위험 이유·급여 팁·먹었을 때 증상·종별 차이·**📚 참고 근거**·면책 고지.
- **📚 참고 근거**: 191종 각 항목에 ASPCA·FDA·Merck Veterinary Manual·Pet Poison Helpline·AKC·WSAVA의
  실제 페이지를 연결. 기관명, 페이지 제목(새 탭 링크), 항목별 근거 요지를 상세 모달에 표시.
  푸터에도 대표 출처 7개를 모아 두어 바로 확인 가능.
- **응급 가이드**: 헤더·밴드·상세 모달에서 열리는 '🚨 이미 먹었다면?' 6단계 (기록 → 관찰 → 구토 유도 금지 → 병원 연락 → 억지 급여 금지 → 준비물).
- **접근성**: 키보드 포커스 트랩·ESC 닫기·포커스 복귀·`aria-live` 결과 수·카드 방향키 이동.
- **성능/길이**: 첫 30개 표시 후 '더 보기'로 30개씩 추가.

## 데이터 스키마 (`assets/js/data.js`)

```js
window.MEOK_DATA = {
  version, categories: [{ id, label, emoji }], popular: [{ label, emoji, query }],
  items: [{
    id, name, emoji, category,            // category: fruit|veg|meat|snack|plant
    aliases: [], keywords: [],
    dog: { level, verdict, why, tip, symptoms },   // level: danger|caution|safe
    cat: { level, verdict, why, tip, symptoms },
    sources: [{ key, org, orgFull, title, url, note }]   // 항목당 2~3개, 전부 https
  }]
}
```

`note`는 그 출처 페이지가 실제로 말하는 내용만 적습니다. 항목의 위험/주의/안전 판정은
앱 자체의 종합 판단이며, 근거는 그 판단에 쓴 자료를 밝히는 용도입니다.

원본은 `tools/data_*.py`이며 `item()`은 `both=` 또는 `dog=`+`cat=`를 요구합니다.
수정 후 반드시 재생성:

```bash
cd projects/meokeododwae/tools && python3 build_data.py
```

## 로컬 실행

```bash
cd projects/meokeododwae
python3 -m http.server 8765
# http://127.0.0.1:8765/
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
- 61개 체크 전부 통과, **콘솔 에러 0건**
- 검색(부분·초성·오타·별칭), 필터, 인기 칩, 종 전환, 상세 모달, 모달 내 종 전환, 응급 가이드,
  새로고침 후 종 유지, 빈 결과, 가로 스크롤 없음, 포커스 복귀, 하단 면책 고지 확인
- 참고 근거: 191종 모두 2개 이상 출처, `target="_blank"` + `rel="noopener noreferrer"`, https 링크만 사용

## 출처

- 88개 URL을 `verify_sources.py`로 실제 응답까지 확인 (2026-12-05 기준 87개 200 OK).
  FDA 자일리톨 페이지는 반복 요청 시 FDA 봇 차단 페이지(`abuse-detection-apology`)가 떠서
  스크립트에서는 "차단됨"으로 기록되지만, 같은 날 별도 경로로 200 응답과 본문을 확인했습니다.
- 항목별 근거는 `tools/data_sources.py` 한 곳에서 관리합니다.
- 공식 페이지가 따로 없는 한국 고유 채소·요리(우엉·연근·도라지·미나리·깻잎·김밥 등)는
  ASPCA의 식물성 재료 일반 원칙과 WSAVA 영양 가이드라인(간식 10% 규칙)을 근거로 표기합니다.
  해당 항목의 판정은 일반 수의학 상식에 기반한 앱 자체 판단임을 근거 요지에 드러냈습니다.

## 스크린샷 (`preview/`)

| 파일 | 내용 |
|---|---|
| `home_desktop.png` | 데스크톱 전체 화면 |
| `home_mobile.png` | 모바일 첫 화면 |
| `home_mobile_full.png` | 모바일 전체 페이지 |
| `detail_danger.png` | 상세 모달 (포도 · 강아지) |
| `detail_sources.png` | 상세 모달의 📚 참고 근거 영역 |
| `detail_mobile_sources.png` | 모바일 상세 시트의 📚 참고 근거 |
| `cat_mode.png` | 고양이 모드 (백합 · 종별 차이 표시) |
| `detail_mobile.png` | 모바일 상세 시트 (초콜릿) |
| `mobile_cat.png` | 모바일 고양이 모드 |
| `emergency_guide.png` | 응급 가이드 모달 |
| `empty_state.png` | 검색 결과 없음 |

## 배포 상태

- **라이브**: https://eroun-office.github.io/meokeododwae/
- **저장소**: https://github.com/eroun-office/meokeododwae (public, `main` 브랜치 루트 배포)
- 배포본은 `deploy/meokeododwae-pages/` (index.html · assets/ · README.md · .nojekyll)이며, 이 저장소가 그대로 푸시된 것입니다.
  로컬 개발·검증 파일(`preview/`, `tools/`)은 저장소에 올리지 않았습니다.
- GitHub Pages 소스: `main` / `/` (Deploy from a branch), Enforce HTTPS 켬.
- 모든 에셋 경로가 상대경로(`assets/...`)라 `/meokeododwae/` 서브경로에서 그대로 동작합니다.
  `index.html`에 `canonical`·`og:url`을 라이브 주소로 넣었습니다.
- 2026-12-05 라이브 검증: HTTP 200(문서·CSS·JS·favicon), Playwright 41개 체크 전부 통과(데스크톱 1280×900 / 모바일 390×844), 콘솔 에러 0건.
  검증 스크립트는 `tools/verify_live.py`, 라이브 스크린샷은 `preview/live_*.png`.
- 아직 없는 것: `sitemap.xml`, `robots.txt`, OG 공유 이미지(og:image).

## 데이터·면책

모든 화면 하단과 상세 모달에 수의학 면책 고지를 포함합니다.
"본 정보는 일반 참고용이며 수의학적 진단이나 처방을 대신하지 않습니다. 응급 상황이나 이상 증상이 보이면 즉시 수의사의 진료를 받으세요."

상세 모달의 `📚 참고 근거`는 ASPCA · FDA · Merck Veterinary Manual · Pet Poison Helpline ·
AKC · WSAVA의 공식 페이지로 연결됩니다. 링크는 모두 새 탭(`target="_blank" rel="noopener noreferrer")으로 엽니다.
