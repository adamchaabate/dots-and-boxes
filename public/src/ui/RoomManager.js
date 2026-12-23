const store = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };

export class RoomManager {
  code = null; index = null;
  constructor(url, { onRoom, onMove, onStatus, onError }) {
    this.socket = window.io(url || undefined);
    this.onError = onError;
    this.socket.on('room', onRoom);
    this.socket.on('move', onMove);
    this.socket.on('connect', () => { onStatus(true); if (this.code) this.join(this.code, this.name); });
    this.socket.on('disconnect', () => onStatus(false));
  }
  reply = res => {
    if (res.error) { this.code = null; return this.onError(res.error); }
    this.index = res.index; store.set('token', res.token);
  };
  create(name, size) {
    this.name = name;
    this.socket.emit('create', { name, size }, res => this.reply(res));
  }
  join(code, name) {
    this.name = name;
    this.socket.emit('join', { code, name, token: store.get('token') }, res => this.reply(res));
  }
  start() { this.socket.emit('start'); }
  move(i, lineId, done) { this.socket.emit('move', { i, lineId }, done); }
}
