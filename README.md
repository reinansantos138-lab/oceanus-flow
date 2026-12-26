# OCEANUS FLOW — publicar sem terminal

A configuração Web do Firebase está em `src/App.jsx`. Ela é uma configuração pública do app. Não envie chaves de conta de serviço do Firebase para o GitHub.

## 1. Preparar o Firebase

1. No Firebase Console, abra o projeto `oceanus-flow`.
2. Em Authentication → Sign-in method, habilite Anonymous.
3. Crie ou abra o banco Cloud Firestore.
4. Em Authentication → Settings → Authorized domains, depois que o Cloudflare criar o site, adicione o domínio `pages.dev` que ele mostrar.
5. Configure as regras do Firestore antes de usar dados reais. O controle de função exibido pelo React não substitui regras do banco.

## 2. Enviar os arquivos pelo GitHub

1. No GitHub, crie um repositório para o OCEANUS FLOW.
2. Abra o repositório e escolha Add file → Upload files.
3. Arraste os arquivos e pastas do projeto: `index.html`, `package.json`, `vite.config.js`, `firebase.json`, `.gitignore`, `.nvmrc`, `src` e `public`.
4. Confira se `src` e `public` aparecem como pastas no repositório e clique em Commit changes.

Envie o projeto inteiro; somente `index.html` não contém o código React necessário para o app.

## 3. Conectar o Cloudflare Pages ao GitHub

1. No Cloudflare, abra Workers & Pages → Create application → Pages → Connect to Git.
2. Conecte sua conta GitHub, escolha o repositório e autorize o acesso.
3. Escolha React (Vite) como framework.
4. Confira: Build command `npm run build`; Build output directory `dist`; Root directory `/`.
5. Clique em Save and Deploy.

Depois, cada commit enviado ao GitHub dispara uma nova publicação. O endereço antigo `workers.dev` é de um Worker; o projeto Pages mostrará um endereço `pages.dev`.