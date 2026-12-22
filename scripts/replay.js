import { Chess } from 'chess.js';

// Publish positions, never the archive or the annotated PGN.
export function replay(game, games) {
  if (!game) return null;
  const source = games.find(g => g.end_time === game.t && g.rules === 'chess' &&
    [g.white?.username,g.black?.username].includes(game.opp));
  if (!source?.pgn) return null;
  const chess = new Chess();
  try { chess.loadPgn(source.pgn); } catch { return null; }
  const moves = chess.history({verbose:true});
  if (!moves.length || chess.fen().split(' ')[0] !== game.fen.split(' ')[0]) return null;
  return {
    opponent:game.opp, side:game.color, mode:game.mode, outcome:game.outcome,
    frames:[{board:moves[0].before.split(' ')[0]}, ...moves.map(m => ({
      board:m.after.split(' ')[0], san:m.san, from:m.from, to:m.to
    }))]
  };
}
