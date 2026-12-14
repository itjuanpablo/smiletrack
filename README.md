# 🦷 Smiletrack — Prontuário Eletrônico Odontológico

Protótipo de prontuário odontológico para um consultório, com login individual e persistência preparada no Supabase. **Use somente dados fictícios até concluir a configuração e a validação.**

---

## Estrutura do projeto

```
prontuario_dentista/
├── index.html   — estrutura da interface (HTML)
├── style.css    — estilos e tema visual (CSS)
└── app.js       — toda a lógica da aplicação (JavaScript)
```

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

### Configuração do banco

1. Crie um projeto Supabase e aplique `supabase/migrations/20261214_patients.sql` no SQL Editor.
2. Desative o cadastro público no Supabase Auth e crie somente a conta autorizada para este consultório.
3. Cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` no ambiente do Vercel. Configure o build como `npm run build` e a pasta publicada como `dist`.
4. Antes de publicar, valide com dados fictícios: login, gravação, recarga, edição, exclusão, falha de rede e bloqueio de acesso anônimo. Confira também as políticas diretamente pela API.

**Ainda não é um prontuário clínico pronto:** faltam armazenamento protegido de anexos, trilha de alterações, backups e recuperação comprovados, política de retenção e revisão de privacidade para dados de saúde. Não cadastre pacientes reais nesta versão.

---

## Tecnologias

- HTML5 semântico
- CSS3 com variáveis customizadas (`--var`) e suporte a `prefers-color-scheme`
- JavaScript puro com Supabase JS e Vite para empacotar a aplicação

---

## Licença

Ainda não há arquivo de licença no repositório. Esta versão é um protótipo, não um sistema liberado para prontuários clínicos.
