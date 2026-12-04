# OVERKITCHEN — Etapa 1

## Onde fica cada arquivo (mantenha as pastas)
```
overkitchen/
├── index.html            telas (conexão, pausa, HUD) e carregamento do Three.js
├── styles.css            visual da interface e aviso de "vire o celular"
├── manifest.webmanifest  "Adicionar à tela inicial" (base para virar app)
├── icon.svg
├── package.json
├── src/
│   ├── main.js           estados do jogo e loop principal
│   ├── config.js         tamanhos, velocidades, câmera, layout das estações
│   ├── scene.js          renderizador, luzes, sombras, ajuste de desempenho
│   ├── camera.js         câmera isométrica que se ajusta à tela
│   ├── materials.js      materiais e formas compartilhados
│   ├── kitchen.js        piso, paredes, bancadas e equipamentos
│   ├── ingredients.js    modelos 3D dos alimentos
│   ├── characters.js     chefs e animações
│   ├── players.js        movimentação
│   ├── collisions.js     colisões e estação à frente
│   ├── gamepad.js        Gamepad API, vagas e reconexão
│   ├── rules.js          quando pausar por falta de controle
│   ├── interface.js      telas HTML
│   └── effects.js        vapor, fogo, faíscas, destaque
└── tests/logic.test.mjs  testes (Node)
```
`recipes.js`, `orders.js` e `audio.js` entram nas próximas etapas.

## Como executar
Não abra o `index.html` direto pelo arquivo: precisa de um servidor.
É preciso internet na primeira carga (Three.js 0.160.1 vem do CDN jsDelivr, gratuito).

### A) Pelo celular, com HTTPS (recomendado) — GitHub Pages, gratuito
1. Crie uma conta no github.com e um repositório **público** chamado `overkitchen`.
2. Em "Add file > Upload files", envie o conteúdo da pasta (index.html na raiz, com a pasta src).
   Pelo computador é mais fácil, porque dá para arrastar as pastas.
3. Settings > Pages > Source: "Deploy from a branch", branch `main`, pasta `/ (root)`.
4. Após um ou dois minutos, abra no celular o endereço mostrado.

### B) No computador
Na pasta do projeto: `python3 -m http.server 8000` (no Windows: `py -m http.server 8000`)
e abra http://localhost:8000. Dá para testar com um controle ligado ao computador.

Abrir pelo IP do computador (http://192.168...) mostra o visual, mas alguns
navegadores só liberam recursos como controle e tela sempre ligada em HTTPS ou localhost.

## Controles
1. Pareie o controle em Configurações > Bluetooth do celular.
2. Abra o jogo e aperte um botão no controle (o navegador só o revela depois disso).

| Botão (layout Xbox) | Etapa 1 |
|---|---|
| Analógico esquerdo | andar |
| Y (botão de cima) | correr |
| A / B / X | gesto e aviso na estação destacada |
| Start / Options | pausar e continuar |
| Analógico ou direcional ◀ ▶ + A | navegar nos menus |

Em controles PlayStation: A = ✕, B = ○, X = □, Y = △. Em controles Nintendo as letras ficam em outras posições.
O navegador não informa se a conexão é Bluetooth ou USB, então o jogo não afirma isso.

## Roteiro de teste no aparelho
- [ ] A cozinha aparece inteira na horizontal; na vertical surge o aviso.
- [ ] Sem controle, os botões de iniciar ficam desabilitados.
- [ ] Com um controle, só "Jogar sozinho"; com dois, os dois modos.
- [ ] Cada controle move apenas o seu chef.
- [ ] Os chefs não atravessam bancadas nem um ao outro.
- [ ] Desligar um controle pausa; religar libera "Continuar".
- [ ] No modo solo, o segundo controle é ignorado.
- [ ] A movimentação é fluida e o aparelho não esquenta demais.

## Limitações
- Tela cheia: toque no botão de iniciar com o dedo (um botão do controle não conta como gesto
  para o navegador). No iPhone, use Compartilhar > Adicionar à Tela de Início.
- A trava de orientação não existe em todos os navegadores; o aviso de rotação cobre esse caso.
- Os modelos são feitos por código. Para usar GLB depois: pacotes gratuitos CC0 em kenney.nl ou
  quaternius.com, carregados com `GLTFLoader` em `ingredients.js` / `characters.js`.

## Testes de lógica
`npm test` (Node 18 ou mais novo, sem instalar nada).
