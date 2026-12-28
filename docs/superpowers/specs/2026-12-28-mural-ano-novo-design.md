# Mural de mensagens de ano novo: design

**Intenção:** quem recebe o link deixa uma mensagem de ano novo para o dono do mural, sem conta.
**Status:** aprovado na conversa, com mural aberto a todos.

## O que faz
- Céu de meia-noite sobre o mar, fogos discretos, contagem até 2027 (horário de Brasília) e queima de fogos na virada.
- Notas são papéis num varal de luzes; balançam no hover; uma coluna no celular.
- "Deixar uma mensagem" abre um modal: nome, texto (até 400), cor do papel, letra e selo, com prévia ao vivo.
- Ao enviar, a nota voa até o varal e solta faíscas. Tocar numa nota a amplia.
- `/admin`, com senha, permite apagar mensagens.
- Movimento reduzido: sem fogos animados nem voo.

## Direção visual (decisão do construtor)
- As cores do papel são as cores que se veste no réveillon: branco/paz, amarelo/prosperidade, vermelho/paixão, verde/saúde, azul/serenidade, rosa/amor.
- O mar tem sete ondas, como as que se pula na virada.
- Letra de destaque: Shrikhand. Texto: Albert Sans. Notas: Caveat, Shantell Sans e Special Elite.

## Abordagens
1. **Next.js + Postgres do Supabase, acesso só pelo servidor (escolhida):** validação e limite de envio ficam no servidor; exige um projeto gratuito no Supabase.
2. Navegador falando direto com o Supabase: menos código, mas a proteção contra spam fica fraca.
3. Página estática com serviço de formulário: sem banco, mas o mural não cresce ao vivo.

## Regras
- Limite: 10 mensagens por conexão a cada 10 min (festas dividem o mesmo Wi-Fi), mais campo-isca para robôs.
- O IP nunca é gravado; só um HMAC dele.
- Sem `DATABASE_URL`, o desenvolvimento usa PGlite local; a produção falha com erro claro.

## Fora do escopo
Contas, edição pelo autor, aprovação prévia, imagens, várias páginas de mural.

## Revisão visual: Cartaz (escolhida entre quatro maquetes)
Substitui o cenário de céu, mar e varal.
- Pôster chapado em anil, com "2027" gigante, fogos de papel recortado, retícula e calçadão no rodapé.
- Mensagens são papéis dobrados, colados com fita e carimbados com a data de envio.
- Ao enviar, o papel é colado no mural e solta confete. Na virada, fogos de papel e confete por 45 segundos.
- Vocabulário: "Colar minha mensagem", "Mensagem colada".
