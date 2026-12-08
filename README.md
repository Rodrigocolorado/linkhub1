# LinkHub

Projeto demonstrativo de página de links (link-in-bio), feito com HTML, CSS e JavaScript puro.

## Como executar
1. Extraia a pasta `linkhub`.
2. Abra `index.html` no navegador. Para desenvolvimento, também pode usar a extensão Live Server do VS Code.
3. Clique em **Personalizar** para alterar nome, descrição, foto, links e tema.

## Publicar gratuitamente no GitHub Pages
1. Crie um repositório público chamado `linkhub` no GitHub.
2. Envie `index.html`, `style.css`, `script.js` e `README.md` para a raiz do repositório.
3. Abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione `main` e `/ (root)` e salve.
6. Aguarde a publicação. O endereço será parecido com `https://SEU-USUARIO.github.io/linkhub/`.

## O que já funciona
- Layout responsivo para celular e desktop.
- Perfil editável no próprio navegador.
- Adicionar e remover links.
- Temas escuro, claro e violeta.
- Compartilhamento nativo ou cópia do endereço.
- Geração e download de QR Code.
- Persistência local via `localStorage`.

## Limitações importantes
Esta é uma demonstração front-end: as alterações ficam salvas somente no navegador/dispositivo em que foram feitas. O GitHub Pages hospeda arquivos estáticos e não fornece banco de dados, autenticação ou painel multiusuário. Para transformar em plataforma com contas, perfis públicos individuais e estatísticas reais, será necessário adicionar backend e banco de dados (por exemplo, Supabase com plano gratuito, sujeito aos limites vigentes).

Os ícones sociais e os links do perfil são exemplos. Troque pelos seus endereços reais antes de publicar.
