# 🦷 Smiletrack — Prontuário Eletrônico Odontológico

Demonstração de interface para um prontuário odontológico. Roda diretamente no navegador, sem servidor ou banco de dados. **Use somente dados fictícios.**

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

Os dados ficam em memória enquanto a aba do navegador está aberta. **Ao fechar ou recarregar a página, os dados são perdidos.** O botão **Aplicar nesta sessão** apenas atualiza a cópia temporária. Não há login, controle de acesso, backup ou armazenamento de anexos. A aprovação de orçamento está indisponível.

Para uso clínico, ainda são necessários um servidor com autenticação e autorização por profissional, banco de dados, armazenamento protegido de arquivos, trilha de alterações, cópias de segurança e recuperação. `localStorage` não atende a esse uso.

---

## Tecnologias

- HTML5 semântico
- CSS3 com variáveis customizadas (`--var`) e suporte a `prefers-color-scheme`
- JavaScript puro (Vanilla JS, sem frameworks ou dependências externas)

---

## Licença

Ainda não há arquivo de licença no repositório. Esta versão é uma demonstração com dados fictícios, não um sistema liberado para prontuários clínicos.
