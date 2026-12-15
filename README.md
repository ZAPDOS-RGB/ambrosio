# Ambrosio Central de Negócios

Site/app para síndico e equipe: assistente que recebe texto, áudio, fotos e arquivos e organiza as demandas de cada condomínio, seguindo as regras do "controle-demandas-sindico". Funciona no iPhone e no Android (mesmo link).

- **Custo zero:** site estático + Supabase grátis (dados e arquivos compartilhados pela equipe) + Gemini grátis (IA).
- **Várias IAs, modelo automático:** em Ajustes dá para adicionar Gemini, Groq, OpenRouter, Cerebras, Mistral, GitHub Models, ChatGPT, Claude, um servidor [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) ou qualquer API compatível com OpenAI. Também dá para colar várias chaves de uma vez: o app reconhece de qual IA é cada uma. O app vê os modelos de cada conta, usa o melhor e, se um modelo ou uma IA falhar, passa para o próximo. Há ainda uma reserva grátis sem chave (Kilo, LLM7 e OVH), já ligada de fábrica, que pode ser desligada. Cada IA tem tempo máximo para responder; se travar, o app passa para a próxima. IAs que não ouvem áudio recebem a transcrição feita pelo Groq ou pelo ChatGPT.
- **Equipe:** cada pessoa cria a própria conta no app; o administrador libera em **Ajustes > Equipe**. A primeira conta criada vira administrador.

## 1. Banco de dados (Supabase, uma vez)

1. Crie uma conta em https://supabase.com e um projeto novo (plano Free, região São Paulo).
2. **SQL Editor > New query**: cole todo o conteúdo de `setup.sql` e toque em **Run**.
3. **Authentication > Sign In / Providers > Email**: desligue **Confirm email** (senão cada conta nova precisa confirmar por e-mail, e o plano grátis manda poucos e-mails por hora).
4. **Project Settings > API** (ou **Connect**): copie a **Project URL** e a chave **anon / publishable** e coloque em `config.js`.

A chave anon é pública por natureza; quem protege os dados são as regras do `setup.sql` (só membros liberados leem e escrevem).

## 2. Publicar o site

Suba os arquivos desta pasta (`index.html`, `app.js`, `config.js`, `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`) em qualquer hospedagem com **https**: GitHub Pages, ou uma pasta do domínio (ex.: `dominio.com.br/ambrosio/`).

## 3. Primeiro acesso

1. O administrador abre o site, toca em **Criar conta**.
2. Em **Ajustes > Adicionar IA**, cola a chave do Gemini (https://aistudio.google.com/apikey, grátis). Vale para toda a equipe. Outras IAs podem entrar como reserva.
3. Os funcionários criam conta e o administrador libera em **Ajustes > Equipe**.

## No celular

- **iPhone (Safari):** Compartilhar > **Adicionar à Tela de Início**. Áudio do WhatsApp: segure o áudio > Encaminhar > Compartilhar > Salvar em Arquivos, e anexe pelo clipe.
- **Android (Chrome):** ⋮ > **Instalar app**. Depois, no WhatsApp, segure áudio/foto/print > Compartilhar > **Ambrosio**: cai direto no assistente.

## Limites do plano grátis

- Supabase Free: 500 MB de dados e 1 GB de arquivos; o projeto pausa se ficar 7 dias sem ninguém usar (é só reativar no painel).
- Gemini grátis: limite por minuto e por dia; no plano grátis o Google pode usar as conversas para melhorar os produtos dele.
- O aviso das 08:00 não chega como notificação: as pendências aparecem no **Início** ao abrir o app.
