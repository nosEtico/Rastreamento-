# HANDVERSE

Interação 3D com as mãos pela câmera, usando MediaPipe Hand Landmarker e Three.js. Não usa APIs pagas nem chaves.

## Executar no Termux

```bash
pkg update -y && pkg install -y nodejs
cd HANDVERSE
npm start
```

Abra `http://localhost:8080` no Chrome e toque em **Ativar câmera**. Na primeira vez, o modelo é baixado da internet.

## Executar no computador

```bash
cd HANDVERSE
npm start
```

Abra `http://localhost:8080` no Chrome ou Edge. A câmera exige `localhost` ou HTTPS.

## Gestos

| Gesto | Ação |
|---|---|
| Duas mãos abertas | Esfera de energia entre as mãos; afastar aumenta, aproximar diminui |
| Indicador levantado | Laser saindo da ponta do dedo |

## Botões

- **Ativar câmera**: liga ou desliga a câmera.
- **Rastreamento**: pausa ou retoma o reconhecimento sem desligar a câmera.
- **Esfera**: liga ou desliga a esfera.
- **Laser**: liga ou desliga o laser.
- **Tela cheia**: alterna o modo tela cheia.

## Estrutura

```
HANDVERSE/
├── index.html
├── package.json
├── README.md
├── styles/style.css
└── src/
    ├── main.js
    ├── handTracking.js
    ├── gestureRecognition.js
    ├── threeScene.js
    ├── objectController.js
    └── config.js
```
