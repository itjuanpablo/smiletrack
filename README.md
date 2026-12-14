# Smiletrack — Prontuário Eletrônico Odontológico

Protótipo de prontuário odontológico para um consultório, com login individual e persistência preparada no Supabase. **Use somente dados fictícios até concluir a configuração e a validação.**

---

## Estrutura do projeto

```text
smiletrack/
├── index.html, style.css, app.js   Interface e lógica
├── favicon.svg                     Marca Smiletrack
├── supabase/client.js              Conexão com chave publicável
├── supabase/migrations/            Estrutura e regras do banco
├── .env.example                    Modelo de configuração local
└── package.json                    Dependências e comandos
```

Identidade visual: azul petróleo `#12495B`, verde água `#168F87` e símbolo de dente com sorriso. O favicon SVG aparece na aba do navegador e o mesmo símbolo identifica o portal.

---

## Funcionalidades

### Gestão de pacientes
- Cadastro de múltiplos pacientes com formulário completo
- Lista lateral com busca em tempo real por nome ou telefone
- Edição de dados a qualquer momento
- Exclusão de paciente com confirmação (com lixeira visível ao passar o mouse)

### Abas do prontuário

| Aba | Conteúdo |
|-----|----------|
| 👤 Dados | Dados pessoais, alertas clínicos, métricas de consultas |
| 📋 Anamnese | Checklist sistêmico, alergias, medicamentos, queixa principal e escala de dor |
| 🦷 Odontograma | Diagrama interativo com 32 dentes clicáveis e 5 status |
| 📝 Atendimentos | Registro de procedimentos com histórico completo |
| 💰 Orçamento | Plano de tratamento com valores e controle de status |
| 📎 Arquivos | Referências fictícias; anexos indisponíveis nesta demonstração |

### Odontograma
Clique em qualquer dente após selecionar um status no menu:

| Status | Cor |
|--------|-----|
| Cárie | Vermelho |
| Restaurado | Verde |
| Extraído | Cinza com × |
| Coroa | Amarelo |
| Implante | Lilás |

### Alertas clínicos
- Adicione alertas críticos (vermelho) ou avisos (amarelo)
- Removíveis individualmente por paciente

### Compatibilidade
- Modo escuro automático (segue o sistema operacional)
- Responsivo para tablet e celular
- Suporte a impressão (Ctrl+P ou botão lateral)

---

## Dados e persistência

Depois de configurar o projeto Supabase, o portal exige login e carrega os prontuários do banco. O botão **Salvar prontuário** grava os dados; a interface avisa se a gravação falhar e impede trocar de paciente ou sair com alterações não salvas. Cadastro e exclusão também dependem de confirmação do banco. A sessão de login fica apenas na memória e termina ao recarregar a página.

As políticas de segurança do banco limitam cada conta aos próprios prontuários. Nesta etapa, configure **uma conta para o profissional do consultório**. O paciente de demonstração do código não é enviado ao banco. Anexos e aprovação de orçamento continuam indisponíveis.

### Preparação local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Preencha apenas a URL do projeto e a chave **publishable** em `.env.local`. Nunca coloque uma chave `secret` ou `service_role` no navegador ou no Git. O arquivo `.env.local` está ignorado pelo Git.

### Configuração do banco para teste

1. Em [Supabase Dashboard](https://supabase.com/dashboard), crie um projeto chamado `smiletrack-test` na organização **Free**. Escolha a região **South America (São Paulo)** e guarde a senha do banco no seu gerenciador de senhas; ela não entra no código.
2. No projeto, abra **SQL Editor**, cole o conteúdo completo de `supabase/migrations/20261214_patients.sql` e execute uma vez. Confira que a tabela `public.patients` foi criada com **RLS** ativo.
3. Em **Authentication → Users → Add user**, crie uma conta de teste com e-mail e senha. Em **Authentication → Sign In / Providers**, desative **Allow new users to sign up**. Não compartilhe a senha no chat.
4. Em **Connect** ou **Settings → API Keys**, copie a **Project URL** e a chave `sb_publishable_...`. Preencha `.env.local` com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. Nunca use `sb_secret_...` ou `service_role` ali.
5. Execute `npm run dev` e abra `http://localhost:5173`. Entre com a conta criada e teste com um paciente fictício: cadastrar, salvar, recarregar, editar e excluir. A sessão de login termina ao recarregar, então entre novamente para conferir os dados.

Somente depois da validação local, cadastre as duas variáveis no Vercel, configure o build como `npm run build` e a pasta publicada como `dist`. Um projeto Free pode pausar após uma semana sem atividade e não oferece backups automáticos; não o use como única cópia de dados reais.

**Ainda não é um prontuário clínico pronto:** faltam armazenamento protegido de anexos, trilha de alterações, backups e recuperação comprovados, política de retenção e revisão de privacidade para dados de saúde. Não cadastre pacientes reais nesta versão.

---

## Tecnologias

- HTML5 semântico
- CSS3 com variáveis customizadas (`--var`) e suporte a `prefers-color-scheme`
- JavaScript puro com Supabase JS e Vite para empacotar a aplicação

---

## Licença

Ainda não há arquivo de licença no repositório. Esta versão é um protótipo, não um sistema liberado para prontuários clínicos.
