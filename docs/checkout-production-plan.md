# SmartDog — preparação do checkout para produção

## Estado desta versão

- [x] Removido o gateway Pix simulado e a aprovação automática por tempo.
- [x] O endpoint de criação falha fechado quando não existe adaptador de gateway.
- [x] A assinatura do webhook falha fechada quando o segredo está ausente ou a assinatura é inválida.
- [x] Removidos os formulários de cartão e PayPal que simulavam aprovação.
- [x] Checkout e textos comerciais ajustados para compra única, sem renovação automática.
- [x] Preços centralizados em `src/config/k9-pricing.ts`.
- [x] Preço divergente de `/checkout-seguro` removido.
- [x] Removidos fallback de lead com dados fictícios e QR Pix desenhado.
- [x] Criada captura de lead no servidor, chamada ao concluir o quiz e persistida no Supabase quando o ambiente está configurado.
- [x] Leads podem ser capturados com e-mail ou WhatsApp; uma cobrança Pix exige e-mail válido no checkout.
- [x] Resposta futura do gateway será rejeitada se valor, QR, código copia-e-cola ou validade vierem inconsistentes.
- [x] Criado schema SQL de leads, pagamentos e eventos de webhook.
- [x] UTMs e identificadores de anúncio incluídos na captura permitida.
- [x] Chave de idempotência enviada no início da tentativa de pagamento.
- [x] Removidas métricas, depoimentos e perfis profissionais sem comprovação/autorização da página de compra.
- [x] Removida a urgência artificial e o desconto não configurado de 61%.
- [x] Recomendações visíveis do quiz passaram a usar respostas informadas, sem inventar nível ou rotina do cão.
- [x] Seleção de planos convertida em botões acessíveis por teclado e com estado anunciado.
- [x] O checkout alternativo canonicaliza o plano usado na exibição e no envio ao servidor.
- [x] Removidos os componentes antigos de quiz/raspadinha sem uso no roteamento atual.

## Preços atuais no código (confirmar antes de publicar)

A configuração central foi preenchida com os valores que já estavam no projeto: 1 semana = R$ 29,90; 4 semanas = R$ 67,90; 12 semanas = R$ 147,00. Eles agora são usados tanto na interface quanto no cálculo do servidor, mas ainda precisam de confirmação comercial explícita antes de aceitar pedidos reais.

## Configuração obrigatória do Supabase

1. Crie um projeto Supabase.
2. Execute `supabase/migrations/202611300001_smartdog_checkout.sql` no SQL Editor.
3. Configure `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` no ambiente do servidor.
4. Nunca coloque a `service_role` em variáveis `NEXT_PUBLIC_*` nem no código do navegador.
5. Configure as mesmas variáveis no ambiente de desenvolvimento/staging e em produção, sem versionar o arquivo `.env` real.

## O que ainda bloqueia a cobrança real

1. Escolher um provedor Pix e implementar seu adaptador em `src/lib/k9/pix-server.ts`.
2. Implementar a assinatura de webhook exatamente conforme a documentação oficial do provedor, validar o evento consultando o pagamento no provedor e só então atualizar o status local.
3. Garantir que criação de cobrança, persistência em `payments` e idempotência sejam atômicas do ponto de vista do comprador. O adaptador deve reutilizar a mesma cobrança ao receber a mesma chave de idempotência.
4. Implementar a entrega do produto após a confirmação: e-mail transacional, área/URL de acesso, PDFs reais e registro de entrega idempotente.
5. Implementar reembolso, cancelamento operacional e atendimento, de acordo com o modelo de compra única.
6. Publicar Termos de Uso e Política de Privacidade próprios, com os dados verdadeiros da empresa controladora e os detalhes reais de tratamento de dados.
7. Auditar direitos de uso de todas as imagens e materiais em `public/sites/woofz/` e de qualquer marca, layout, vídeo, texto ou ilustração derivada de terceiros. A remoção de depoimentos/perfis no checkout não concede licença para os demais arquivos.
8. Validar cada promessa da página (quantidade de aulas, vídeos, PDFs, duração e formato do acesso) contra o produto que será realmente entregue; retirar o que não existir ou não estiver comprovado.
9. Adicionar limitação de taxa/anti-spam ao endpoint público de captura de leads e definir retenção, exclusão e atendimento aos direitos dos titulares previstos na LGPD.

## Regras que não podem ser removidas

- Nunca aprovar pagamento por cronômetro, retorno do navegador ou parâmetro enviado pelo cliente.
- O valor deve ser calculado no servidor usando `src/config/k9-pricing.ts`.
- A liberação do produto deve depender de confirmação autenticada do provedor.
- Repetições de webhook e de requisições de criação devem ser idempotentes. A tabela `webhook_events` já está criada, mas a deduplicação e o parser do evento do provedor ainda precisam ser conectados ao adaptador escolhido.
- O navegador nunca deve receber a chave `SUPABASE_SERVICE_ROLE_KEY` nem credenciais privadas do gateway.
- Não habilitar vendas enquanto a integração de pagamento e a entrega não tiverem sido testadas em sandbox e produção controlada.

## Validação recomendada antes do lançamento

- Pix aprovado, Pix expirado e Pix cancelado.
- Webhook sem assinatura, com assinatura inválida e com segredo ausente.
- Webhook duplicado e fora de ordem.
- Duplo clique em “continuar para o Pix” e repetição de requisição.
- Falha de rede depois de o provedor criar a cobrança.
- Falha temporária do Supabase durante a persistência.
- Divergência de plano, preço, moeda ou lead.
- Captura de lead somente com WhatsApp, atualização posterior com e-mail e contato duplicado.
- Entrega duplicada ou falha no envio de e-mail.
- Testes mobile, acessibilidade, termos e política de privacidade.

## Ambiente de desenvolvimento e checagens

O `package.json` declara Node.js `>=24`. Use essa versão antes de instalar dependências e executar `npm run check` (lint, TypeScript e build). Nesta revisão foi possível validar a sintaxe dos arquivos alterados e executar smoke tests da tabela de preços e da assinatura HMAC, mas não foi possível concluir `npm ci` nem validar o build completo no ambiente disponível.

**Importante:** `getPixGateway()` retorna `null` de propósito nesta entrega. Apenas preencher `PIX_PROVIDER` no `.env` não ativa pagamento; é necessário adicionar e testar o adaptador real. A validação HMAC atual é um mecanismo base, não substitui o formato de assinatura específico do gateway escolhido.
