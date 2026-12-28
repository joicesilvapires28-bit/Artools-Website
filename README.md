# ARTOOLS.PRO — Precision Series

Landing page estática de alta performance para apresentação da **Artools Precision Pen**.

## Estrutura do Projeto

- `index.html` — Página principal semântica e responsiva com SEO/Open Graph e preloads.
- `assets/css/styles.css` — Tokens visuais (Aura Design System), texturas arquitetônicas e animações.
- `assets/js/main.js` — Controlador modular de scrubbing por canvas, ScrollTrigger, pills interativas, tilt 3D, menu mobile e modais.
- `assets/images/` — Imagens de estúdio otimizadas e favicon SVG.
- `assets/video/` — Vídeo de fundo do showcase final (`showcase.mp4`).
- `assets/video_frames/` — Sequência de 192 quadros usada no efeito de rolagem da primeira dobra.
- `_reference/` — Arquivos de referência do Design System e protótipos (ignorados no deploy via `.vercelignore`).

## Deploy Estático

Este projeto não requer build. Basta publicar a pasta raiz em provedores estáticos como **Vercel**, **Netlify**, **Cloudflare Pages** ou **GitHub Pages**, ou testar localmente com:

```bash
npx serve .
```
