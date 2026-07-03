const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
app.use(express.static(path.join(__dirname, 'public')));

const wss = new WebSocketServer({ server });
const clients = new Map();
let userId = 1;

wss.on('connection', (ws) => {
  const id = userId++;
  clients.set(id, ws);
  ws.send(JSON.stringify({ type: 'welcome', userId: id }));
  broadcast({ type: 'system', message: `Usuario ${id} conectado` }, ws);

  ws.on('message', (data) => {
    const msg = JSON.parse(data);
    if (msg.type === 'message') {
      broadcast({ type: 'message', userId: id, text: msg.text });
    }
  });

  ws.on('close', () => {
    clients.delete(id);
    broadcast({ type: 'system', message: `Usuario ${id} desconectado` });
  });
});

function broadcast(data, exclude = null) {
  const msg = JSON.stringify(data);
  clients.forEach((ws) => {
    if (ws !== exclude && ws.readyState === 1) ws.send(msg);
  });
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Servidor en puerto ' + PORT));
