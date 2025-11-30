const composeSafe = (...fns) => {
  if (!fns.every(fn => typeof fn === 'function')) {
    throw new TypeError('All arguments must be functions');
  }

  const errorCallbacks = [];

  const composed = (x) => {
    let current = x;
    for (let i = fns.length - 1; i >= 0; i--) {
      try {
        current = fns[i](current);
      } catch (err) {
        errorCallbacks.forEach(cb => cb(err));
        return undefined;
      }
    }
    return current;
  };

  composed.on = (event, callback) => {
    if (event === 'error' && typeof callback === 'function') {
      errorCallbacks.push(callback);
    }
    return composed;
  };

  return composed;
};

const inc = x => ++x;
const twice = x => x * 2;
const cube = x => x ** 3;
const bad = () => { throw new Error('Fail'); };

const f = composeSafe(cube, twice, inc);
console.log(f(2));

const g = composeSafe(cube, bad, inc);
g.on('error', e => console.log('Handled:', e.message));
console.log(g(3));