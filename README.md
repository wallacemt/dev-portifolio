# Portfólio de Wallace Santana

Site em [wallacedev.com.br](https://wallacedev.com.br): área pública em 8 idiomas, com cenas pintadas de Salvador, rádio ao vivo e projetos, e um painel em `/owner` para gerir tudo. O conteúdo vem da [API](https://github.com/wallacemt/dev-portifoio-api).

## Tecnologias

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Radix UI, Framer Motion, Lenis e React Hook Form com Zod. Pacotes e testes com [Bun](https://bun.sh).

## Rodar

```bash
bun install
bun run dev      # http://localhost:3000
bun test
bun run lint
bun run build
```

Crie um `.env.local`:

| Variável | Uso |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Endereço da API usado no navegador |
| `API_URL` | Endereço da API usado no servidor. Opcional |
| `NEXT_PUBLIC_OWNER_ID` | Dono do portfólio |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Verificação do formulário de contato. Sem ela, o site oferece o e-mail |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | Métricas. Opcionais |

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `src/app/(visitor)/watch/[language]/` | Páginas públicas |
| `src/app/(owner)/owner/` | Painel |
| `src/components/Visitor/`, `src/components/Owner/` | Componentes de cada área |
| `src/services/` | Chamadas à API |
| `public/` | Pinturas, sprites e ícones |
| `tests/` | Testes |

Como alterar e expandir a landing: [docs/landing.md](docs/landing.md).

## Publicação

Um pull request gera a imagem `wallacestm/portifolio-frontend:PR-<número>`, e a `main` gera a `latest`, que vai para produção sozinha. Uma versão nova no `package.json` também cria a tag e a release.
