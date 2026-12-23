export const $ = id => document.getElementById(id);
export const show = name => ['home', 'lobby', 'game'].forEach(s => $(s).hidden = s !== name);
export const inviteLink = code => `${location.origin}${location.pathname}?join=${code}`;
export function renderLobby(room, index) {
  $('code').textContent = room.code;
  $('host').textContent = room.players[0].name;
  $('guest').textContent = room.players[1]?.online ? room.players[1].name : 'Waiting for a friend…';
  $('start').hidden = index !== 0;
  $('start').disabled = !(room.players[1]?.online);
  $('wait').hidden = index === 0;
}
export function rollScore(el, value) {
  if (el.textContent === String(value)) return;
  el.textContent = value;
  el.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 350, easing: 'ease-out' });
}
