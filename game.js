(function (root) {
  'use strict';
  const SIZE = 10, TYPES = 6;
  class Game {
    constructor(random = Math.random) { this.random = random; this.board = []; this.score = 0; this.newBoard(); }
    fruit() { return { type: Math.floor(this.random() * TYPES), special: null }; }
    newBoard() {
      do {
        this.board = Array.from({length: SIZE}, () => Array(SIZE));
        for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
          let tile;
          do { tile = this.fruit(); } while ((c >= 2 && this.board[r][c-1].type === tile.type && this.board[r][c-2].type === tile.type) || (r >= 2 && this.board[r-1][c].type === tile.type && this.board[r-2][c].type === tile.type));
          this.board[r][c] = tile;
        }
      } while (!this.hasMove());
    }
    swap(a, b) { [this.board[a.r][a.c], this.board[b.r][b.c]] = [this.board[b.r][b.c], this.board[a.r][a.c]]; }
    adjacent(a, b) { return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1; }
    groups() {
      const groups = [];
      for (const horizontal of [true, false]) for (let i = 0; i < SIZE; i++) {
        let j = 0;
        while (j < SIZE) {
          const get = n => horizontal ? this.board[i][n] : this.board[n][i];
          const tile = get(j); let end = j + 1;
          while (tile && tile.type >= 0 && end < SIZE && get(end) && get(end).type === tile.type) end++;
          if (tile && tile.type >= 0 && end - j >= 3) groups.push({cells: Array.from({length:end-j}, (_, k) => horizontal ? {r:i,c:j+k} : {r:j+k,c:i}), horizontal, type:tile.type});
          j = end;
        }
      }
      return groups;
    }
    hasMove() {
      for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) for (const [dr,dc] of [[0,1],[1,0]]) {
        const a = {r,c}, b = {r:r+dr,c:c+dc}; if (b.r >= SIZE || b.c >= SIZE) continue;
        if (this.board[r][c].type === -1 || this.board[b.r][b.c].type === -1) return true;
        this.swap(a,b); const found = this.groups().length > 0; this.swap(a,b); if (found) return true;
      }
      return false;
    }
    colorSwap(a,b) {
      const first=this.board[a.r][a.c], second=this.board[b.r][b.c];
      if (first.type !== -1 && second.type !== -1) return null;
      const type = first.type === -1 ? second.type : first.type;
      const cells=[];
      for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++) if (type === -1 || this.board[r][c].type === type) cells.push({r,c});
      cells.push(a,b); return cells;
    }
    resolve(groups, preferred, extra = []) {
      const key = p => p.r * SIZE + p.c;
      const clearing = new Set(extra.map(key));
      const creations = [];
      groups.forEach(group => group.cells.forEach(p => clearing.add(key(p))));
      for (const group of [...groups].sort((a,b)=>b.cells.length-a.cells.length)) {
        if(group.cells.length < 4) continue;
        const candidates = [...group.cells];
        candidates.sort((a,b)=>Number(key(b)===key(preferred||{r:-1,c:-1}))-Number(key(a)===key(preferred||{r:-1,c:-1})));
        const p = candidates.find(x => !this.board[x.r][x.c].special && !creations.some(y => key(y.pos) === key(x)));
        if(p) creations.push({pos:p, tile:group.cells.length >= 5 ? {type:-1,special:'color'} : {type:group.type,special:group.horizontal?'row':'column'}});
      }
      const queue = [...clearing], activated = new Set();
      for(let i=0;i<queue.length;i++) {
        const k=queue[i]; if(activated.has(k)) continue; activated.add(k);
        const tile=this.board[Math.floor(k/SIZE)][k%SIZE]; if(!tile || (tile.special !== 'row' && tile.special !== 'column')) continue;
        const r=Math.floor(k/SIZE), c=k%SIZE;
        for(let n=0;n<SIZE;n++) {const next=tile.special==='row' ? r*SIZE+n : n*SIZE+c; if(!clearing.has(next)) {clearing.add(next); queue.push(next);}}
      }
      return {clearing:[...clearing].map(k=>({r:Math.floor(k/SIZE),c:k%SIZE})), creations};
    }
    remove(result, multiplier = 1) {
      for(const p of result.clearing) this.board[p.r][p.c] = null;
      for(const creation of result.creations) this.board[creation.pos.r][creation.pos.c] = creation.tile;
      this.score += result.clearing.length * 10 * multiplier;
    }
    refill() {
      for(let c=0;c<SIZE;c++) {
        const remaining=[]; for(let r=SIZE-1;r>=0;r--) if(this.board[r][c]) remaining.push(this.board[r][c]);
        for(let r=SIZE-1;r>=0;r--) this.board[r][c] = remaining[SIZE-1-r] || this.fruit();
      }
    }
  }
  root.FruitGame = {Game, SIZE, TYPES};
  if (typeof module !== 'undefined') module.exports = root.FruitGame;
})(typeof window !== 'undefined' ? window : globalThis);
