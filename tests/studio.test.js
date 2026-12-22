import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { replay } from '../scripts/replay.js';

test('all themes have a static, self-contained Studio and all Dusk variants exist', () => {
  const files = fs.readdirSync('assets');
  const cards = files.filter(f=>f.startsWith('chess-studio'));
  assert.equal(cards.length,19);
  for(const name of cards) {
    const svg=fs.readFileSync('assets/'+name,'utf8');
    assert.match(svg,/LAST GAME/);
    assert.doesNotMatch(svg,/<script|<image|<foreignObject|@import|NaN|undefined/);
  }
  assert.equal(files.filter(f=>f.endsWith('-dusk.svg')).length,26);
});

test('replay includes starting board, correct ply and no raw PGN', () => {
  const game={t:1,opp:'Guest',color:'b',mode:'rapid',outcome:'w',fen:'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR'};
  const source={end_time:1,white:{username:'Guest'},rules:'chess',pgn:'1. f3 e5 2. g4 Qh4# 0-1'};
  const data=replay(game,[source]);
  assert.equal(data.frames.length,5);
  assert.deepEqual(data.frames.at(-1),{board:game.fen,from:'d8',to:'h4',san:'Qh4#'});
  assert.ok(!('pgn' in data));
  assert.equal(replay(game,[{...source,pgn:"1. Invalid"}]),null);
  assert.equal(replay(null,[]),null);
  assert.equal(replay({...game,fen:''},[source]),null);
});

test("Frost and Carbon cover the matrix and preserve the new layouts",()=>{
 const files=fs.readdirSync("assets")
 for(const theme of ["carbon","frost"]){
  assert.equal(files.filter(f=>f.endsWith("-"+theme+".svg")).length,26)
 }
 for(const [layout,mark] of [["pocket","Last game"],["rings","Win rate"],["pulse","Rapid"]]){
  const variants=files.filter(f=>f.startsWith('chess-'+layout)&&f.endsWith('.svg'))
  assert.equal(variants.length,19)
  for(const file of variants){
   const svg=fs.readFileSync('assets/'+file,'utf8')
   assert.ok(svg.includes(mark))
   assert.doesNotMatch(svg,/<script|<image|<foreignObject|@import|NaN|undefined/)
  }
 }
})
