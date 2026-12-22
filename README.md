# AI Engineering Notes

조재우의 기술 블로그입니다. 글은 `posts/`에 Markdown 파일로 관리합니다.

## 글 추가

`template.md`를 `posts/new-post.md`처럼 복사하고 제목, 날짜, 카테고리, 태그, 요약을 채웁니다. 파일명에는 영문 소문자, 숫자, 하이픈을 사용합니다. 수식에는 인라인 `$…$`와 블록 `$$…$$`를 사용합니다. 코드 블록에는 언어를 표기합니다.

## 미리보기

Node.js 24와 Python 3을 사용할 경우 다음 명령을 실행합니다.

```sh
npm ci
npm run build
python3 -m http.server 8000 --directory dist
```

브라우저에서 http://localhost:8000 을 엽니다. 이 패키지에 포함된 `dist/index.html`도 바로 열 수 있습니다.

## GitHub Pages 공개

`bonaparte000/bonaparte000.github.io` 공개 저장소의 `main` 브랜치에 블로그 소스를 올립니다. 저장소의 **Settings → Pages → Build and deployment**에서 **GitHub Actions**를 선택하고, **Actions → Publish blog → Run workflow**를 실행합니다. 이후에는 `main`에 Markdown 변경을 올릴 때마다 자동 배포됩니다.
