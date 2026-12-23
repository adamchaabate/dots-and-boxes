import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { randomInt, randomUUID } from 'crypto';

const app = express();
app.use(express.static('public'));
const http = createServer(app);
const io = new Server(http, { cors: { origin: process.env.CLIENT_ORIGIN?.split(',') ?? '*' } });
const rooms = new Map();
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => { let c; do c = Array.from({ length: 6 }, () => ABC[randomInt(ABC.length)]).join(''); while (rooms.has(c)); return c; };
const clean = n => String(n || '').trim().slice(0, 16) || 'Player';
const view = r => ({ code: r.code, size: r.size, started: r.started, moves: r.moves,
  players: r.players.map(p => ({ name: p.name, online: !!p.sid })) });
const sync = r => io.to(r.code).emit('room', view(r));
const validateMove = () => true; // plug server-side rules here (import public/src/core/GameEngine.js)

io.on('connection', socket => {
  let room, me;
  const leave = () => {
    if (!room) return;
    const r = room, p = r.players[me];
    if (p?.sid === socket.id) p.sid = null;
    socket.leave(r.code); room = null; sync(r);
    clearTimeout(r.timer);
    if (r.players.every(x => !x.sid)) r.timer = setTimeout(() => rooms.delete(r.code), 600000);
  };
  const enter = (r, i, ack) => {
    clearTimeout(r.timer);
    room = r; me = i; r.players[i].sid = socket.id; socket.join(r.code);
    ack({ ok: true, index: i, token: r.players[i].token }); sync(r);
  };
  socket.on('create', (d, ack) => {
    if (typeof ack !== 'function') return;
    leave();
    const size = Math.min(8, Math.max(3, Number(d?.size) || 5));
    const r = { code: newCode(), size, started: false, moves: [], players: [{ name: clean(d?.name), token: randomUUID() }] };
    rooms.set(r.code, r); enter(r, 0, ack);
  });
  socket.on('join', (d, ack) => {
    if (typeof ack !== 'function') return;
    leave();
    const r = rooms.get(String(d?.code || '').toUpperCase());
    if (!r) return ack({ error: 'No room has this code. Check it with your friend.' });
    let i = r.players.findIndex(p => p.token === d.token);
    if (i < 0 && r.players.length < 2) i = r.players.push({ name: clean(d.name), token: randomUUID() }) - 1;
    if (i < 0) { // rejoin by code: take over a disconnected seat
      i = r.players.findIndex(p => !p.sid);
      if (i >= 0) r.players[i].token = randomUUID();
    }
    if (i < 0) return ack({ error: 'This room is full.' });
    enter(r, i, ack);
  });
  socket.on('start', () => {
    if (!room || me !== 0 || room.players.filter(p => p.sid).length < 2) return;
    room.started = true; room.moves = []; sync(room);
  });
  socket.on('move', (m, ack) => {
    const ok = room?.started && m?.i === room.moves.length && typeof m.lineId === 'string' &&
      !room.moves.some(x => x.lineId === m.lineId) && validateMove(room, m, me);
    if (ok) { const move = { i: m.i, lineId: m.lineId.slice(0, 8), player: me }; room.moves.push(move); io.to(room.code).emit('move', move); }
    if (typeof ack === 'function') ack(ok);
  });
  socket.on('leave', leave);
  socket.on('disconnect', leave);
});
http.listen(process.env.PORT || 3000, () => console.log(`http://localhost:${process.env.PORT || 3000}`));
