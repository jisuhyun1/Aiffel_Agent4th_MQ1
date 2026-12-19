# 테스트용 이미지

| 파일 | 용도 |
|---|---|
| `target.jpg` | 사고 싶은 옷 (JPEG, 64x64 단색) |
| `owned-pants.png` | 가진 옷 (PNG) |
| `owned-skirt.webp` | 가진 옷 (WEBP 1x1) |
| `fail-fullbody.jpg` | 파일명에 `fail` → mock AI가 `top_and_bottom` 인식 실패로 처리 |
| `not-image.jpg` | 확장자만 jpg인 텍스트 파일 → 400 |

6MB 초과 파일은 저장소를 무겁게 하지 않도록 테스트 안에서 만든다.
