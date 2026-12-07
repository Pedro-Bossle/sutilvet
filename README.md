# Sutilvet Clínica Veterinária — site

Site estático (HTML/CSS/JS puro), pronto para GitHub Pages.

## Publicar
1. Crie um repositório e envie todo o conteúdo desta pasta (incluindo `.nojekyll`).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.

## Ajustes rápidos
- WhatsApp e mensagem padrão: `assets/js/main.js` (constantes `WHATSAPP` e `MSG`).
- Fotos: `assets/img/` (Instagram @sutilvetclinicaveterinaria e perfil da clínica no Google).
- Logo vetorizado: `assets/img/logo.svg`, `logo-white.svg`, `icon.svg`.

## Recursos
- Vídeo da inauguração no topo (carrega depois da página; só capa para quem economiza dados ou reduz movimento).
- Checklist "5 sinais" + montador de mensagem: o tutor escolhe pet, tipo e serviço e o WhatsApp abre com a mensagem pronta.
- Status "aberto agora" calculado pelo horário de Brasília (horários em `assets/js/main.js`, bloco `agora`).
- Imagem de compartilhamento: `assets/img/og.jpg` (1200x630). Depois de publicar, troque os caminhos de `og:image` por URL absoluta (ex.: https://usuario.github.io/repo/assets/img/og.jpg) para o preview aparecer no WhatsApp.
