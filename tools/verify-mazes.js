'use strict';

// Automated BFS verification for all 3 Tiny Maze maps (PRD v4.0 Section 10.23)
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var assert = require('assert');

var ctx = {
  window: null,
  UW: {
    data: {},
    registerData: function (k, v) { ctx.UW.data[k] = v; }
  }
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.resolve(__dirname, '../js/data/mazes.js'), 'utf8'), ctx);

var mazes = ctx.UW.data.mazes;
Object.keys(mazes).forEach(function (name) {
  var m = mazes[name];
  var g = m.grid;
  var start = null;
  var exit = null;
  for (var r = 0; r < g.length; r += 1) {
    for (var c = 0; c < g[r].length; c += 1) {
      if (g[r][c] === 'S') start = [r, c];
      if (g[r][c] === 'E') exit = [r, c];
    }
  }
  assert.ok(start && exit, name + ' missing S or E');

  var q = [[start[0], start[1], 0]];
  var seen = {};
  seen[start[0] + ',' + start[1]] = true;
  var shortest = -1;
  var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (q.length > 0) {
    var cur = q.shift();
    if (cur[0] === exit[0] && cur[1] === exit[1]) {
      shortest = cur[2];
      break;
    }
    for (var d = 0; d < dirs.length; d += 1) {
      var nr = cur[0] + dirs[d][0];
      var nc = cur[1] + dirs[d][1];
      if (nr >= 0 && nr < g.length && nc >= 0 && nc < g[0].length && g[nr][nc] !== '#') {
        var key = nr + ',' + nc;
        if (!seen[key]) {
          seen[key] = true;
          q.push([nr, nc, cur[2] + 1]);
        }
      }
    }
  }

  assert.strictEqual(shortest, m.par, name + ' BFS shortest=' + shortest + ', expected par=' + m.par);
  console.log('PASS: Maze "' + name + '" verified solvable in exact par ' + shortest + ' moves.');
});
