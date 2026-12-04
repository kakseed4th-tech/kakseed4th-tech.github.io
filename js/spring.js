// A damped spring. step() uses small sub-steps so a slow frame cannot make it explode.
(function (root) {
  var SUB_STEP = 1 / 240;
  var LONGEST_FRAME = 0.25;

  function create(value, options) {
    var settings = options || {};
    return {
      value: value,
      target: value,
      velocity: 0,
      stiffness: settings.stiffness || 140,
      damping: settings.damping || 18,
      step: function (dt) {
        var remaining = Math.min(dt, LONGEST_FRAME);
        while (remaining > 0) {
          var h = Math.min(remaining, SUB_STEP);
          var pull = this.stiffness * (this.target - this.value) - this.damping * this.velocity;
          this.velocity += pull * h;
          this.value += this.velocity * h;
          remaining -= h;
        }
        return this.value;
      },
      settled: function () {
        return Math.abs(this.target - this.value) < 0.05 && Math.abs(this.velocity) < 0.05;
      },
    };
  }

  var api = { create: create };
  root.NK = root.NK || {};
  root.NK.spring = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
