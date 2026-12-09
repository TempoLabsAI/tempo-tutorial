import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const cache = process.env.SPIKE_CACHE || path.dirname(fileURLToPath(import.meta.url));
const root = path.join(cache, 'tutorial/tempo/prebuilt');
const load = (file) => import(pathToFileURL(path.join(root, file)).href);
const react = (await load('react.js')).default;
const jsx = await load('react_jsx-runtime.js');
const motion = await load('framer-motion.js');
let calls = 0;
const dispatcher = react.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
dispatcher.current = {
  useRef: value => { calls++; return { current: value }; },
  useContext: () => ({ isStatic: false }),
  useEffect: () => {},
  useLayoutEffect: () => {},
};
try {
  motion.useMotionValue(3);
  const jsxSymbol = jsx.jsx('div', {}).$$typeof === Symbol.for('react.element');
  if (calls !== 1 || !jsxSymbol) throw new Error('Bundled React identity differs');
  console.log(JSON.stringify({reactVersion: react.version, sharedReactHookCalls: calls, jsxSymbol}));
} finally {
  dispatcher.current = null;
}
