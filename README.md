# 🦷 Smiletrack — Prontuário Eletrônico Odontológico

Sistema de prontuário eletrônico para consultório odontológico. Roda diretamente no navegador, sem instalação de servidor ou banco de dados.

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
| 📎 Arquivos | Lista de radiografias e documentos do paciente |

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

Os dados ficam em memória enquanto a aba do navegador está aberta. **Ao fechar ou recarregar a página, os dados são perdidos.**

Para persistência real, recomenda-se integrar com:
- `localStorage` para uso local simples
- Um backend (Node.js, PHP, etc.) com banco de dados para uso em rede

---

## Tecnologias

- HTML5 semântico
- CSS3 com variáveis customizadas (`--var`) e suporte a `prefers-color-scheme`
- JavaScript puro (Vanilla JS, sem frameworks ou dependências externas)

---

## Licença

Uso livre para fins clínicos e educacionais.
