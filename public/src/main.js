import { createState, applyMove, isOver, isLegal } from './core/GameEngine.js';
import { scores, winner } from './core/ScoreManager.js';
import { CanvasManager } from './rendering/CanvasManager.js';
import { InputHandler } from './input/InputHandler.js';
import { SoundManager } from './sound/SoundManager.js';
import { RoomManager } from './ui/RoomManager.js';
import { $, show, renderLobby, rollScore, inviteLink } from './ui/LobbyUI.js';

const view = new CanvasManager($('board')), sound = new SoundManager();
let room = null, state = null, count = 0, pending = false;

function hud() {
  const s = scores(state.boxes), over = isOver(state), me = net.index;
  const away = room.players.some(p => !p.online);
  [0, 1].forEach(i => {
    $('n' + i).textContent = room.players[i].name + (i === me ? ' (you)' : '');
    rollScore($('s' + i), s[i]);
    $('p' + i).classList.toggle('active', !over && state.turn === i);
  });
  const w = winner(state.boxes);
  $('status').textContent = over ? (w === null ? 'It’s a draw.' : w === me ? 'You win!' : `${room.players[w].name} wins.`)
    : away ? `Opponent disconnected. They can rejoin with code ${room.code}.`
    : state.turn === me ? 'Your turn' : `${room.players[state.turn].name} is playing`;
  $('again').hidden = !(over && me === 0);
}
function apply(m, live) {
  const res = applyMove(state, m.lineId, m.player);
  state = view.state = res.state; count++;
  if (!live) return;
  view.anim.start(m.lineId); sound.line();
  res.completedSquares.forEach(i => view.celebrate(i, m.player));
  if (res.completedSquares.length) sound.square();
  if (isOver(state)) sound.victory();
}
const net = new RoomManager(window.SERVER_URL, {
  onRoom(r) {
    room = r; $('error').textContent = '';
    history.replaceState(null, '', '?join=' + r.code);
    if (!r.started) { renderLobby(r, net.index); return show('lobby'); }
    // Rebuild from the move log (start, rejoin, rematch)
    if (!state || r.moves.length !== count || state.n !== r.size) {
      state = view.state = createState(r.size); count = 0; view.anim.clear(); pending = false;
      r.moves.forEach(m => apply(m, false));
    }
    view.names = r.players.map(p => p.name);
    show('game'); hud();
  },
  onMove(m) {
    if (!state || m.i !== count) return;
    room.moves.push(m); apply(m, true); hud();
  },
  onStatus(up) { $('offline').hidden = up; pending = false; },
  onError(msg) { show('home'); $('error').textContent = msg; }
});
new InputHandler(view,
  () => !pending && room?.players.every(p => p.online) && state.turn === net.index && !isOver(state),
  id => { if (isLegal(state, id, net.index)) { pending = true; net.move(count, id, () => pending = false); } });

const name = () => $('name').value.trim() || 'Player';
const enter = () => {
  const code = $('join-code').value.trim().toUpperCase();
  if (code.length !== 6) return $('error').textContent = 'Enter the 6-character room code.';
  sound.unlock(); net.code = code; net.join(code, name());
};
$('create').onclick = () => { sound.unlock(); net.create(name(), +$('size').value); net.code = null; };
$('join').onclick = enter;
$('start').onclick = $('again').onclick = () => net.start();
$('share').onclick = async () => {
  const url = inviteLink(room.code);
  try {
    if (navigator.share) await navigator.share({ title: 'Dots and Boxes', url });
    else { await navigator.clipboard.writeText(url); $('share').textContent = 'Link copied'; }
  } catch { $('link').textContent = url; }
};
$('mute').onclick = () => { sound.on = !sound.on; $('mute').textContent = sound.on ? 'Sound on' : 'Sound off'; };
addEventListener('pointerdown', () => sound.unlock());
// Remember the code once the server assigns it, so a reconnect rejoins the same room
net.socket.on('room', r => net.code = r.code);
$('join-code').value = new URLSearchParams(location.search).get('join') || '';
