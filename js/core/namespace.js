(function () {
  'use strict';

  var UW = {
    games: {},
    data: {},
    views: {},
    registerGame: function (def) {
      if (def && def.id) {
        UW.games[def.id] = def;
      }
    },
    registerData: function (key, value) {
      UW.data[key] = value;
    },
    el: function (tag, attrs) {
      var node = document.createElement(tag);
      var i;
      if (attrs) {
        var keys = Object.keys(attrs);
        for (i = 0; i < keys.length; i += 1) {
          var key = keys[i];
          var val = attrs[key];
          if (val === null || val === undefined) continue;
          if (key === 'className') {
            node.className = val;
          } else if (key === 'text') {
            node.textContent = String(val);
          } else if (key === 'disabled' || key === 'checked' || key === 'readOnly' || key === 'hidden') {
            node[key] = Boolean(val);
          } else if (key === 'value') {
            node.value = String(val);
          } else if (key === 'dataset' && typeof val === 'object') {
            var dKeys = Object.keys(val);
            for (var j = 0; j < dKeys.length; j += 1) {
              node.dataset[dKeys[j]] = String(val[dKeys[j]]);
            }
          } else {
            node.setAttribute(key, String(val));
          }
        }
      }
      for (i = 2; i < arguments.length; i += 1) {
        var child = arguments[i];
        if (child === null || child === undefined || child === false) continue;
        if (Array.isArray(child)) {
          for (var c = 0; c < child.length; c += 1) {
            UW._appendChild(node, child[c]);
          }
        } else {
          UW._appendChild(node, child);
        }
      }
      return node;
    },
    _appendChild: function (parent, child) {
      if (child === null || child === undefined || child === false) return;
      if (typeof child === 'string' || typeof child === 'number') {
        parent.appendChild(document.createTextNode(String(child)));
      } else {
        parent.appendChild(child);
      }
    },
    formatDuration: function (totalSeconds) {
      var sec = Math.max(0, Math.floor(totalSeconds || 0));
      var mins = Math.floor(sec / 60);
      var rem = sec % 60;
      var mStr = mins < 10 ? '0' + mins : String(mins);
      var rStr = rem < 10 ? '0' + rem : String(rem);
      return mStr + ':' + rStr;
    }
  };

  window.UW = UW;
})();
