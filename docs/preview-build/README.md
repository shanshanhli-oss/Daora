# Static preview build (preview branch only)

A relative-path (`base: './'`) Vite build of this branch, committed only so the Shifu room can be opened on a phone
without touching GitHub Pages or `main`. The live site (GitHub Pages, deployed from `main` by `.github/workflows/pages.yml`) is not affected.

Open via githack (serves files from this branch with the right content types), replacing `<sha>` with the commit:

- Client: https://rawcdn.githack.com/shanshanhli-oss/Daora/<sha>/docs/preview-build/shifu.html?role=client&lang=zh-Hans&room=demo#hub
- 师傅:   https://rawcdn.githack.com/shanshanhli-oss/Daora/<sha>/docs/preview-build/shifu.html?role=shifu&lang=zh-Hans&room=demo#hub

Rebuild: `VITE_BASE=./ npx vite build --outDir /tmp/daora-pbuild && rm -rf docs/preview-build/* && cp -R /tmp/daora-pbuild/ docs/preview-build/`.
Delete this folder before anything is merged to `main`.
