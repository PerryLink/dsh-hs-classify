# dsh-hs-classify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 대응) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-hs-classify`는 통관사 및 품목분류 담당자를 위한 DeepSeek Harness(DSH) 로컬 읽기 전용 검증 플러그인입니다. JSON 또는 YAML 형식의 상품분류 대장을 읽어 내장 규칙 파일 `rules/hs-classify.yaml`(`HC-001`–`HC-006`)에 따라 10자리 상품코드 형식, 류/호/소호 단계별 접두사 일치 여부, 분류 근거 기재, 헤더 관세율표 버전, 항목번호 고유성, 템플릿 플레이스홀더 잔존 여부를 행과 열 단위로 점검합니다.

![dsh-hs-classify 도구 카드](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## 빠른 시작

1. 플러그인을 설치합니다:

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

### 설치 후 첫 질문 예시

> 기본 제공 샘플로 이 검사를 한 번 실행해서 몇 건의 문제가 어떤 수준으로 발견되었는지 알려주세요.

*(기본 샘플: `samples/quickstart/input/HC-001-unsafe.json`)*

2. 프로필 패치에서 플러그인을 활성화합니다(기본값으로 `rules/hs-classify.yaml` 자동 로드):

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. 빌드 후 내장 샘플을 실행합니다(`pnpm run build`로 `lib/` 생성 필요):

```sh
node samples/quickstart/run.mjs
```

예상 요약 출력은 `hs_classify: 2 issue(s) — error 0, warn 2, info 0` 및 `skipped: 0`(`samples/quickstart/expected/result.json`과 일치)입니다. 제거는 `dsh plugin --profile <name> remove dsh-hs-classify`로 수행합니다.

## 핵심 기능

- **6개 규칙으로 코드·계층 정합성 점검**: 10자리 HS 형식(`HC-001`), 2/4/6자리 류/호/소호 접두사 일치(`HC-002`), 분류 근거 유무(`HC-003`), 헤더 관세표 버전(`HC-004`), 항목번호 고유성(`HC-005`), 품명 플레이스홀더 검출(`HC-006`).
- **유연한 열 이름 매칭 및 부분 내보내기 지원**: 대소문자·공백·밑줄·하이픈을 무시하면서 원본 열 이름을 유지하며, 열이 빠져도 중단하지 않고 `skipped`로 명시 기록합니다.
- **묵시적 건너뛰기 방지 및 인용 가드**: `HC-003`은 국무원령 제392호를 원문 인용(`direct`)하며 나머지 5개 규칙은 원문 미포함 사실을 명시하고 심각도를 `warn`으로 상한 제한합니다.
- **로컬 읽기 전용 실행**: 원본 파일 수정·네트워크 요청·모델 호출 없이 구조화된 `issues`, `skipped`, `clean`, `execution`, `warnings`를 반환합니다.

## 작동 방식

대장의 헤더와 행 데이터를 파싱해 2 / 4 / 6 / 10자리 코드 계층 접두사를 `rules/hs-classify.yaml`로 검증하고 `issues[]`와 `skipped[]`로 분리한 뒤 `buildView()`로 Markdown 또는 JSON 보고서를 렌더링합니다.

![dsh-hs-classify 검증 흐름](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## 명령어, 도구 및 UI

- **도구**: `hs_classify`(`file` 경로 또는 `material` 인라인 JSON/YAML 입력. 상세 매개변수는 [docs/configuration.md](docs/configuration.md) 참조).
- **UI**: 별도 슬롯이나 명령어 없이 DSH 호스트 도구 카드로 직접 출력합니다.

## 구성

플러그인 수준 설정 키로 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`를 지원하며, 규칙별로 `pattern`, `components`, `fields`, `terms`를 조정할 수 있습니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: 사내 통관 세칙에 따라 재검토
```

## 보안 경계, 권한 및 알려진 제한 사항

- **실행 권한**: 순수 로컬 읽기 전용 ESM 플러그인(`network: false`, `writes: []`)으로 외부 통신·텔레메트리·파일 쓰기가 전혀 없습니다.
- **업무 범위**: 번호 형식과 류/호/소호 접두사 구조만 점검하며 관세율표 원문·사전심사 조회나 최종 품목분류 판정은 수행하지 않습니다.
- **근거 등급**: `HC-003`만 `direct`이며 나머지 5개 규칙은 `warn` 상한 단서입니다. 연도별 관세표 자릿수 변경 시 `pattern`을 업데이트하세요.

## 호환성

- **호스트 및 런타임**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 대응), Node.js `^24.22.3 || >=26.13.1`, `pnpm@11.28.5`.
- **변경 이력**: [CHANGELOG.md](CHANGELOG.md) 참조.

## 확장 및 고급 사용법

- **연도별 관세표 및 사용자 정의 헤더 대응**: `rules/hs-classify.yaml`을 복사해 `pattern`, `fields`, `terms`를 수정한 뒤 `rulesFile`로 지정할 수 있습니다.
- **대량 사전 스크리닝**: `onlyRules`로 핵심 형식 규칙만 선택해 대용량 분류 초안을 빠르게 선별할 수 있습니다.

## 자주 묻는 질문

**`issues`가 0건이면 대장에 결함이 전혀 없다는 뜻인가요?**
아닙니다. 누락된 열이나 비활성화된 규칙은 `skipped`에 기록되므로 `skipped` 역시 비어 있어야 모든 규칙이 통과된 것입니다.

**대장에 `basis`(분류 근거) 열이 없으면 어떻게 되나요?**
`HC-003`은 묵시적으로 통과하지 않고 `basis` 열 누락으로 `skipped`에 표시됩니다.

**동일 상품을 규격별로 두 행에 나눠 신고하면서 `itemNo`를 같게 적으면 경고가 뜨나요?**
예. `HC-005`는 대장 내 `itemNo` 고유성(공백 무시)을 요구하므로 행마다 고유 항목번호를 부여해야 합니다.

## 생태계 및 상호 운용성

PerryLink의 DeepSeek Harness 플러그인 패밀리에 속하며 `dsh-hs-candidate`, `dsh-customs-doc-check`, `dsh-export-ctl-check`, `dsh-lc-doc-check`와 함께 활용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 타입 검사, 단위 테스트, 인용 가드(`check:citations`), README 동기화 검증, 자립성 검증 및 락파일 검사를 실행합니다. [Apache-2.0](LICENSE) 라이선스를 따릅니다.
