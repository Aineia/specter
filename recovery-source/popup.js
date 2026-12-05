import {iconButton} from './overlay-controls.js';
import {collectPageValues} from "./page-values.js";
import { findingAdvice, displayFindingValue, findingGroup, reviewSequence } from "./finding-copy.js";
import "./browser-api.js";
import { pageHealth as collectPageHealth } from "./page-health.js";
import { referenceStatus, opaqueColour } from "./reference.js";
import { scanInterface } from "./interface-scan.js";
import { runInterfaceScan, restoreInterfaceScan } from "./review-store.js";
import { iconPaths } from "./lucide-icons.js";
import { DEFAULT_THEME, watchTheme } from "./theme.js";
(function() {
  const C = document.createElement("link").relList;
  if (C && C.supports && C.supports("modulepreload")) return;
  for (const N of document.querySelectorAll('link[rel="modulepreload"]')) L(N);
  new MutationObserver((N) => {
    for (const _ of N) if (_.type === "childList") for (const j of _.addedNodes) j.tagName === "LINK" && j.rel === "modulepreload" && L(j);
  }).observe(document, { childList: true, subtree: true });
  function d(N) {
    const _ = {};
    return N.integrity && (_.integrity = N.integrity), N.referrerPolicy && (_.referrerPolicy = N.referrerPolicy), N.crossOrigin === "use-credentials" ? _.credentials = "include" : N.crossOrigin === "anonymous" ? _.credentials = "omit" : _.credentials = "same-origin", _;
  }
  function L(N) {
    if (N.ep) return;
    N.ep = true;
    const _ = d(N);
    fetch(N.href, _);
  }
})();
try {
} catch (v) {
  console.error("[wxt] Failed to initialize plugins", v);
}
function Wa(v) {
  return v && v.__esModule && Object.prototype.hasOwnProperty.call(v, "default") ? v.default : v;
}
var Li = { exports: {} }, jr = {}, Ti = { exports: {} }, b = {};
/**
* @license React
* react.production.min.js
*
* Copyright (c) Facebook, Inc. and its affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var Ma;
function Bf() {
  if (Ma) return b;
  Ma = 1;
  var v = /* @__PURE__ */ Symbol.for("react.element"), C = /* @__PURE__ */ Symbol.for("react.portal"), d = /* @__PURE__ */ Symbol.for("react.fragment"), L = /* @__PURE__ */ Symbol.for("react.strict_mode"), N = /* @__PURE__ */ Symbol.for("react.profiler"), _ = /* @__PURE__ */ Symbol.for("react.provider"), j = /* @__PURE__ */ Symbol.for("react.context"), R = /* @__PURE__ */ Symbol.for("react.forward_ref"), k = /* @__PURE__ */ Symbol.for("react.suspense"), K = /* @__PURE__ */ Symbol.for("react.memo"), le = /* @__PURE__ */ Symbol.for("react.lazy"), Q = Symbol.iterator;
  function V(f) {
    return f === null || typeof f != "object" ? null : (f = Q && f[Q] || f["@@iterator"], typeof f == "function" ? f : null);
  }
  var q = { isMounted: function() {
    return false;
  }, enqueueForceUpdate: function() {
  }, enqueueReplaceState: function() {
  }, enqueueSetState: function() {
  } }, Ee = Object.assign, te = {};
  function T(f, g, Z) {
    this.props = f, this.context = g, this.refs = te, this.updater = Z || q;
  }
  T.prototype.isReactComponent = {}, T.prototype.setState = function(f, g) {
    if (typeof f != "object" && typeof f != "function" && f != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
    this.updater.enqueueSetState(this, f, g, "setState");
  }, T.prototype.forceUpdate = function(f) {
    this.updater.enqueueForceUpdate(this, f, "forceUpdate");
  };
  function U() {
  }
  U.prototype = T.prototype;
  function z(f, g, Z) {
    this.props = f, this.context = g, this.refs = te, this.updater = Z || q;
  }
  var $ = z.prototype = new U();
  $.constructor = z, Ee($, T.prototype), $.isPureReactComponent = true;
  var ne = Array.isArray, ee = Object.prototype.hasOwnProperty, ce = { current: null }, de = { key: true, ref: true, __self: true, __source: true };
  function he(f, g, Z) {
    var G, J = {}, re = null, pe = null;
    if (g != null) for (G in g.ref !== void 0 && (pe = g.ref), g.key !== void 0 && (re = "" + g.key), g) ee.call(g, G) && !de.hasOwnProperty(G) && (J[G] = g[G]);
    var oe = arguments.length - 2;
    if (oe === 1) J.children = Z;
    else if (1 < oe) {
      for (var me = Array(oe), Be = 0; Be < oe; Be++) me[Be] = arguments[Be + 2];
      J.children = me;
    }
    if (f && f.defaultProps) for (G in oe = f.defaultProps, oe) J[G] === void 0 && (J[G] = oe[G]);
    return { $$typeof: v, type: f, key: re, ref: pe, props: J, _owner: ce.current };
  }
  function Ze(f, g) {
    return { $$typeof: v, type: f.type, key: g, ref: f.ref, props: f.props, _owner: f._owner };
  }
  function Ke(f) {
    return typeof f == "object" && f !== null && f.$$typeof === v;
  }
  function St(f) {
    var g = { "=": "=0", ":": "=2" };
    return "$" + f.replace(/[=:]/g, function(Z) {
      return g[Z];
    });
  }
  var ut = /\/+/g;
  function $e(f, g) {
    return typeof f == "object" && f !== null && f.key != null ? St("" + f.key) : g.toString(36);
  }
  function Ye(f, g, Z, G, J) {
    var re = typeof f;
    (re === "undefined" || re === "boolean") && (f = null);
    var pe = false;
    if (f === null) pe = true;
    else switch (re) {
      case "string":
      case "number":
        pe = true;
        break;
      case "object":
        switch (f.$$typeof) {
          case v:
          case C:
            pe = true;
        }
    }
    if (pe) return pe = f, J = J(pe), f = G === "" ? "." + $e(pe, 0) : G, ne(J) ? (Z = "", f != null && (Z = f.replace(ut, "$&/") + "/"), Ye(J, g, Z, "", function(Be) {
      return Be;
    })) : J != null && (Ke(J) && (J = Ze(J, Z + (!J.key || pe && pe.key === J.key ? "" : ("" + J.key).replace(ut, "$&/") + "/") + f)), g.push(J)), 1;
    if (pe = 0, G = G === "" ? "." : G + ":", ne(f)) for (var oe = 0; oe < f.length; oe++) {
      re = f[oe];
      var me = G + $e(re, oe);
      pe += Ye(re, g, Z, me, J);
    }
    else if (me = V(f), typeof me == "function") for (f = me.call(f), oe = 0; !(re = f.next()).done; ) re = re.value, me = G + $e(re, oe++), pe += Ye(re, g, Z, me, J);
    else if (re === "object") throw g = String(f), Error("Objects are not valid as a React child (found: " + (g === "[object Object]" ? "object with keys {" + Object.keys(f).join(", ") + "}" : g) + "). If you meant to render a collection of children, use an array instead.");
    return pe;
  }
  function _e(f, g, Z) {
    if (f == null) return f;
    var G = [], J = 0;
    return Ye(f, G, "", "", function(re) {
      return g.call(Z, re, J++);
    }), G;
  }
  function Ie(f) {
    if (f._status === -1) {
      var g = f._result;
      g = g(), g.then(function(Z) {
        (f._status === 0 || f._status === -1) && (f._status = 1, f._result = Z);
      }, function(Z) {
        (f._status === 0 || f._status === -1) && (f._status = 2, f._result = Z);
      }), f._status === -1 && (f._status = 0, f._result = g);
    }
    if (f._status === 1) return f._result.default;
    throw f._result;
  }
  var ge = { current: null }, P = { transition: null }, H = { ReactCurrentDispatcher: ge, ReactCurrentBatchConfig: P, ReactCurrentOwner: ce };
  function O() {
    throw Error("act(...) is not supported in production builds of React.");
  }
  return b.Children = { map: _e, forEach: function(f, g, Z) {
    _e(f, function() {
      g.apply(this, arguments);
    }, Z);
  }, count: function(f) {
    var g = 0;
    return _e(f, function() {
      g++;
    }), g;
  }, toArray: function(f) {
    return _e(f, function(g) {
      return g;
    }) || [];
  }, only: function(f) {
    if (!Ke(f)) throw Error("React.Children.only expected to receive a single React element child.");
    return f;
  } }, b.Component = T, b.Fragment = d, b.Profiler = N, b.PureComponent = z, b.StrictMode = L, b.Suspense = k, b.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = H, b.act = O, b.cloneElement = function(f, g, Z) {
    if (f == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + f + ".");
    var G = Ee({}, f.props), J = f.key, re = f.ref, pe = f._owner;
    if (g != null) {
      if (g.ref !== void 0 && (re = g.ref, pe = ce.current), g.key !== void 0 && (J = "" + g.key), f.type && f.type.defaultProps) var oe = f.type.defaultProps;
      for (me in g) ee.call(g, me) && !de.hasOwnProperty(me) && (G[me] = g[me] === void 0 && oe !== void 0 ? oe[me] : g[me]);
    }
    var me = arguments.length - 2;
    if (me === 1) G.children = Z;
    else if (1 < me) {
      oe = Array(me);
      for (var Be = 0; Be < me; Be++) oe[Be] = arguments[Be + 2];
      G.children = oe;
    }
    return { $$typeof: v, type: f.type, key: J, ref: re, props: G, _owner: pe };
  }, b.createContext = function(f) {
    return f = { $$typeof: j, _currentValue: f, _currentValue2: f, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, f.Provider = { $$typeof: _, _context: f }, f.Consumer = f;
  }, b.createElement = he, b.createFactory = function(f) {
    var g = he.bind(null, f);
    return g.type = f, g;
  }, b.createRef = function() {
    return { current: null };
  }, b.forwardRef = function(f) {
    return { $$typeof: R, render: f };
  }, b.isValidElement = Ke, b.lazy = function(f) {
    return { $$typeof: le, _payload: { _status: -1, _result: f }, _init: Ie };
  }, b.memo = function(f, g) {
    return { $$typeof: K, type: f, compare: g === void 0 ? null : g };
  }, b.startTransition = function(f) {
    var g = P.transition;
    P.transition = {};
    try {
      f();
    } finally {
      P.transition = g;
    }
  }, b.unstable_act = O, b.useCallback = function(f, g) {
    return ge.current.useCallback(f, g);
  }, b.useContext = function(f) {
    return ge.current.useContext(f);
  }, b.useDebugValue = function() {
  }, b.useDeferredValue = function(f) {
    return ge.current.useDeferredValue(f);
  }, b.useEffect = function(f, g) {
    return ge.current.useEffect(f, g);
  }, b.useId = function() {
    return ge.current.useId();
  }, b.useImperativeHandle = function(f, g, Z) {
    return ge.current.useImperativeHandle(f, g, Z);
  }, b.useInsertionEffect = function(f, g) {
    return ge.current.useInsertionEffect(f, g);
  }, b.useLayoutEffect = function(f, g) {
    return ge.current.useLayoutEffect(f, g);
  }, b.useMemo = function(f, g) {
    return ge.current.useMemo(f, g);
  }, b.useReducer = function(f, g, Z) {
    return ge.current.useReducer(f, g, Z);
  }, b.useRef = function(f) {
    return ge.current.useRef(f);
  }, b.useState = function(f) {
    return ge.current.useState(f);
  }, b.useSyncExternalStore = function(f, g, Z) {
    return ge.current.useSyncExternalStore(f, g, Z);
  }, b.useTransition = function() {
    return ge.current.useTransition();
  }, b.version = "18.3.1", b;
}
var Ra;
function $i() {
  return Ra || (Ra = 1, Ti.exports = Bf()), Ti.exports;
}
/**
* @license React
* react-jsx-runtime.production.min.js
*
* Copyright (c) Facebook, Inc. and its affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var Oa;
function Wf() {
  if (Oa) return jr;
  Oa = 1;
  var v = $i(), C = /* @__PURE__ */ Symbol.for("react.element"), d = /* @__PURE__ */ Symbol.for("react.fragment"), L = Object.prototype.hasOwnProperty, N = v.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, _ = { key: true, ref: true, __self: true, __source: true };
  function j(R, k, K) {
    var le, Q = {}, V = null, q = null;
    K !== void 0 && (V = "" + K), k.key !== void 0 && (V = "" + k.key), k.ref !== void 0 && (q = k.ref);
    for (le in k) L.call(k, le) && !_.hasOwnProperty(le) && (Q[le] = k[le]);
    if (R && R.defaultProps) for (le in k = R.defaultProps, k) Q[le] === void 0 && (Q[le] = k[le]);
    return { $$typeof: C, type: R, key: V, ref: q, props: Q, _owner: N.current };
  }
  return jr.Fragment = d, jr.jsx = j, jr.jsxs = j, jr;
}
var Fa;
function Vf() {
  return Fa || (Fa = 1, Li.exports = Wf()), Li.exports;
}
var c = Vf(), De = $i();
const Hf = Wa(De);
var Dl = {}, Mi = { exports: {} }, nt = {}, Ri = { exports: {} }, Oi = {};
/**
* @license React
* scheduler.production.min.js
*
* Copyright (c) Facebook, Inc. and its affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var Da;
function Qf() {
  return Da || (Da = 1, (function(v) {
    function C(P, H) {
      var O = P.length;
      P.push(H);
      e: for (; 0 < O; ) {
        var f = O - 1 >>> 1, g = P[f];
        if (0 < N(g, H)) P[f] = H, P[O] = g, O = f;
        else break e;
      }
    }
    function d(P) {
      return P.length === 0 ? null : P[0];
    }
    function L(P) {
      if (P.length === 0) return null;
      var H = P[0], O = P.pop();
      if (O !== H) {
        P[0] = O;
        e: for (var f = 0, g = P.length, Z = g >>> 1; f < Z; ) {
          var G = 2 * (f + 1) - 1, J = P[G], re = G + 1, pe = P[re];
          if (0 > N(J, O)) re < g && 0 > N(pe, J) ? (P[f] = pe, P[re] = O, f = re) : (P[f] = J, P[G] = O, f = G);
          else if (re < g && 0 > N(pe, O)) P[f] = pe, P[re] = O, f = re;
          else break e;
        }
      }
      return H;
    }
    function N(P, H) {
      var O = P.sortIndex - H.sortIndex;
      return O !== 0 ? O : P.id - H.id;
    }
    if (typeof performance == "object" && typeof performance.now == "function") {
      var _ = performance;
      v.unstable_now = function() {
        return _.now();
      };
    } else {
      var j = Date, R = j.now();
      v.unstable_now = function() {
        return j.now() - R;
      };
    }
    var k = [], K = [], le = 1, Q = null, V = 3, q = false, Ee = false, te = false, T = typeof setTimeout == "function" ? setTimeout : null, U = typeof clearTimeout == "function" ? clearTimeout : null, z = typeof setImmediate < "u" ? setImmediate : null;
    typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
    function $(P) {
      for (var H = d(K); H !== null; ) {
        if (H.callback === null) L(K);
        else if (H.startTime <= P) L(K), H.sortIndex = H.expirationTime, C(k, H);
        else break;
        H = d(K);
      }
    }
    function ne(P) {
      if (te = false, $(P), !Ee) if (d(k) !== null) Ee = true, Ie(ee);
      else {
        var H = d(K);
        H !== null && ge(ne, H.startTime - P);
      }
    }
    function ee(P, H) {
      Ee = false, te && (te = false, U(he), he = -1), q = true;
      var O = V;
      try {
        for ($(H), Q = d(k); Q !== null && (!(Q.expirationTime > H) || P && !St()); ) {
          var f = Q.callback;
          if (typeof f == "function") {
            Q.callback = null, V = Q.priorityLevel;
            var g = f(Q.expirationTime <= H);
            H = v.unstable_now(), typeof g == "function" ? Q.callback = g : Q === d(k) && L(k), $(H);
          } else L(k);
          Q = d(k);
        }
        if (Q !== null) var Z = true;
        else {
          var G = d(K);
          G !== null && ge(ne, G.startTime - H), Z = false;
        }
        return Z;
      } finally {
        Q = null, V = O, q = false;
      }
    }
    var ce = false, de = null, he = -1, Ze = 5, Ke = -1;
    function St() {
      return !(v.unstable_now() - Ke < Ze);
    }
    function ut() {
      if (de !== null) {
        var P = v.unstable_now();
        Ke = P;
        var H = true;
        try {
          H = de(true, P);
        } finally {
          H ? $e() : (ce = false, de = null);
        }
      } else ce = false;
    }
    var $e;
    if (typeof z == "function") $e = function() {
      z(ut);
    };
    else if (typeof MessageChannel < "u") {
      var Ye = new MessageChannel(), _e = Ye.port2;
      Ye.port1.onmessage = ut, $e = function() {
        _e.postMessage(null);
      };
    } else $e = function() {
      T(ut, 0);
    };
    function Ie(P) {
      de = P, ce || (ce = true, $e());
    }
    function ge(P, H) {
      he = T(function() {
        P(v.unstable_now());
      }, H);
    }
    v.unstable_IdlePriority = 5, v.unstable_ImmediatePriority = 1, v.unstable_LowPriority = 4, v.unstable_NormalPriority = 3, v.unstable_Profiling = null, v.unstable_UserBlockingPriority = 2, v.unstable_cancelCallback = function(P) {
      P.callback = null;
    }, v.unstable_continueExecution = function() {
      Ee || q || (Ee = true, Ie(ee));
    }, v.unstable_forceFrameRate = function(P) {
      0 > P || 125 < P ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : Ze = 0 < P ? Math.floor(1e3 / P) : 5;
    }, v.unstable_getCurrentPriorityLevel = function() {
      return V;
    }, v.unstable_getFirstCallbackNode = function() {
      return d(k);
    }, v.unstable_next = function(P) {
      switch (V) {
        case 1:
        case 2:
        case 3:
          var H = 3;
          break;
        default:
          H = V;
      }
      var O = V;
      V = H;
      try {
        return P();
      } finally {
        V = O;
      }
    }, v.unstable_pauseExecution = function() {
    }, v.unstable_requestPaint = function() {
    }, v.unstable_runWithPriority = function(P, H) {
      switch (P) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          P = 3;
      }
      var O = V;
      V = P;
      try {
        return H();
      } finally {
        V = O;
      }
    }, v.unstable_scheduleCallback = function(P, H, O) {
      var f = v.unstable_now();
      switch (typeof O == "object" && O !== null ? (O = O.delay, O = typeof O == "number" && 0 < O ? f + O : f) : O = f, P) {
        case 1:
          var g = -1;
          break;
        case 2:
          g = 250;
          break;
        case 5:
          g = 1073741823;
          break;
        case 4:
          g = 1e4;
          break;
        default:
          g = 5e3;
      }
      return g = O + g, P = { id: le++, callback: H, priorityLevel: P, startTime: O, expirationTime: g, sortIndex: -1 }, O > f ? (P.sortIndex = O, C(K, P), d(k) === null && P === d(K) && (te ? (U(he), he = -1) : te = true, ge(ne, O - f))) : (P.sortIndex = g, C(k, P), Ee || q || (Ee = true, Ie(ee))), P;
    }, v.unstable_shouldYield = St, v.unstable_wrapCallback = function(P) {
      var H = V;
      return function() {
        var O = V;
        V = H;
        try {
          return P.apply(this, arguments);
        } finally {
          V = O;
        }
      };
    };
  })(Oi)), Oi;
}
var Ia;
function Kf() {
  return Ia || (Ia = 1, Ri.exports = Qf()), Ri.exports;
}
/**
* @license React
* react-dom.production.min.js
*
* Copyright (c) Facebook, Inc. and its affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var Aa;
function Yf() {
  if (Aa) return nt;
  Aa = 1;
  var v = $i(), C = Kf();
  function d(e) {
    for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  var L = /* @__PURE__ */ new Set(), N = {};
  function _(e, t) {
    j(e, t), j(e + "Capture", t);
  }
  function j(e, t) {
    for (N[e] = t, e = 0; e < t.length; e++) L.add(t[e]);
  }
  var R = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), k = Object.prototype.hasOwnProperty, K = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, le = {}, Q = {};
  function V(e) {
    return k.call(Q, e) ? true : k.call(le, e) ? false : K.test(e) ? Q[e] = true : (le[e] = true, false);
  }
  function q(e, t, n, r) {
    if (n !== null && n.type === 0) return false;
    switch (typeof t) {
      case "function":
      case "symbol":
        return true;
      case "boolean":
        return r ? false : n !== null ? !n.acceptsBooleans : (e = e.toLowerCase().slice(0, 5), e !== "data-" && e !== "aria-");
      default:
        return false;
    }
  }
  function Ee(e, t, n, r) {
    if (t === null || typeof t > "u" || q(e, t, n, r)) return true;
    if (r) return false;
    if (n !== null) switch (n.type) {
      case 3:
        return !t;
      case 4:
        return t === false;
      case 5:
        return isNaN(t);
      case 6:
        return isNaN(t) || 1 > t;
    }
    return false;
  }
  function te(e, t, n, r, l, o, i) {
    this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = l, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = o, this.removeEmptyString = i;
  }
  var T = {};
  "children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
    T[e] = new te(e, 0, false, e, null, false, false);
  }), [["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
    var t = e[0];
    T[t] = new te(t, 1, false, e[1], null, false, false);
  }), ["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
    T[e] = new te(e, 2, false, e.toLowerCase(), null, false, false);
  }), ["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
    T[e] = new te(e, 2, false, e, null, false, false);
  }), "allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
    T[e] = new te(e, 3, false, e.toLowerCase(), null, false, false);
  }), ["checked", "multiple", "muted", "selected"].forEach(function(e) {
    T[e] = new te(e, 3, true, e, null, false, false);
  }), ["capture", "download"].forEach(function(e) {
    T[e] = new te(e, 4, false, e, null, false, false);
  }), ["cols", "rows", "size", "span"].forEach(function(e) {
    T[e] = new te(e, 6, false, e, null, false, false);
  }), ["rowSpan", "start"].forEach(function(e) {
    T[e] = new te(e, 5, false, e.toLowerCase(), null, false, false);
  });
  var U = /[\-:]([a-z])/g;
  function z(e) {
    return e[1].toUpperCase();
  }
  "accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
    var t = e.replace(U, z);
    T[t] = new te(t, 1, false, e, null, false, false);
  }), "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
    var t = e.replace(U, z);
    T[t] = new te(t, 1, false, e, "http://www.w3.org/1999/xlink", false, false);
  }), ["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
    var t = e.replace(U, z);
    T[t] = new te(t, 1, false, e, "http://www.w3.org/XML/1998/namespace", false, false);
  }), ["tabIndex", "crossOrigin"].forEach(function(e) {
    T[e] = new te(e, 1, false, e.toLowerCase(), null, false, false);
  }), T.xlinkHref = new te("xlinkHref", 1, false, "xlink:href", "http://www.w3.org/1999/xlink", true, false), ["src", "href", "action", "formAction"].forEach(function(e) {
    T[e] = new te(e, 1, false, e.toLowerCase(), null, true, true);
  });
  function $(e, t, n, r) {
    var l = T.hasOwnProperty(t) ? T[t] : null;
    (l !== null ? l.type !== 0 : r || !(2 < t.length) || t[0] !== "o" && t[0] !== "O" || t[1] !== "n" && t[1] !== "N") && (Ee(t, n, l, r) && (n = null), r || l === null ? V(t) && (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n)) : l.mustUseProperty ? e[l.propertyName] = n === null ? l.type === 3 ? false : "" : n : (t = l.attributeName, r = l.attributeNamespace, n === null ? e.removeAttribute(t) : (l = l.type, n = l === 3 || l === 4 && n === true ? "" : "" + n, r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
  }
  var ne = v.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, ee = /* @__PURE__ */ Symbol.for("react.element"), ce = /* @__PURE__ */ Symbol.for("react.portal"), de = /* @__PURE__ */ Symbol.for("react.fragment"), he = /* @__PURE__ */ Symbol.for("react.strict_mode"), Ze = /* @__PURE__ */ Symbol.for("react.profiler"), Ke = /* @__PURE__ */ Symbol.for("react.provider"), St = /* @__PURE__ */ Symbol.for("react.context"), ut = /* @__PURE__ */ Symbol.for("react.forward_ref"), $e = /* @__PURE__ */ Symbol.for("react.suspense"), Ye = /* @__PURE__ */ Symbol.for("react.suspense_list"), _e = /* @__PURE__ */ Symbol.for("react.memo"), Ie = /* @__PURE__ */ Symbol.for("react.lazy"), ge = /* @__PURE__ */ Symbol.for("react.offscreen"), P = Symbol.iterator;
  function H(e) {
    return e === null || typeof e != "object" ? null : (e = P && e[P] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var O = Object.assign, f;
  function g(e) {
    if (f === void 0) try {
      throw Error();
    } catch (n) {
      var t = n.stack.trim().match(/\n( *(at )?)/);
      f = t && t[1] || "";
    }
    return `
` + f + e;
  }
  var Z = false;
  function G(e, t) {
    if (!e || Z) return "";
    Z = true;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      if (t) if (t = function() {
        throw Error();
      }, Object.defineProperty(t.prototype, "props", { set: function() {
        throw Error();
      } }), typeof Reflect == "object" && Reflect.construct) {
        try {
          Reflect.construct(t, []);
        } catch (m) {
          var r = m;
        }
        Reflect.construct(e, [], t);
      } else {
        try {
          t.call();
        } catch (m) {
          r = m;
        }
        e.call(t.prototype);
      }
      else {
        try {
          throw Error();
        } catch (m) {
          r = m;
        }
        e();
      }
    } catch (m) {
      if (m && r && typeof m.stack == "string") {
        for (var l = m.stack.split(`
`), o = r.stack.split(`
`), i = l.length - 1, s = o.length - 1; 1 <= i && 0 <= s && l[i] !== o[s]; ) s--;
        for (; 1 <= i && 0 <= s; i--, s--) if (l[i] !== o[s]) {
          if (i !== 1 || s !== 1) do
            if (i--, s--, 0 > s || l[i] !== o[s]) {
              var u = `
` + l[i].replace(" at new ", " at ");
              return e.displayName && u.includes("<anonymous>") && (u = u.replace("<anonymous>", e.displayName)), u;
            }
          while (1 <= i && 0 <= s);
          break;
        }
      }
    } finally {
      Z = false, Error.prepareStackTrace = n;
    }
    return (e = e ? e.displayName || e.name : "") ? g(e) : "";
  }
  function J(e) {
    switch (e.tag) {
      case 5:
        return g(e.type);
      case 16:
        return g("Lazy");
      case 13:
        return g("Suspense");
      case 19:
        return g("SuspenseList");
      case 0:
      case 2:
      case 15:
        return e = G(e.type, false), e;
      case 11:
        return e = G(e.type.render, false), e;
      case 1:
        return e = G(e.type, true), e;
      default:
        return "";
    }
  }
  function re(e) {
    if (e == null) return null;
    if (typeof e == "function") return e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case de:
        return "Fragment";
      case ce:
        return "Portal";
      case Ze:
        return "Profiler";
      case he:
        return "StrictMode";
      case $e:
        return "Suspense";
      case Ye:
        return "SuspenseList";
    }
    if (typeof e == "object") switch (e.$$typeof) {
      case St:
        return (e.displayName || "Context") + ".Consumer";
      case Ke:
        return (e._context.displayName || "Context") + ".Provider";
      case ut:
        var t = e.render;
        return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
      case _e:
        return t = e.displayName || null, t !== null ? t : re(e.type) || "Memo";
      case Ie:
        t = e._payload, e = e._init;
        try {
          return re(e(t));
        } catch {
        }
    }
    return null;
  }
  function pe(e) {
    var t = e.type;
    switch (e.tag) {
      case 24:
        return "Cache";
      case 9:
        return (t.displayName || "Context") + ".Consumer";
      case 10:
        return (t._context.displayName || "Context") + ".Provider";
      case 18:
        return "DehydratedFragment";
      case 11:
        return e = t.render, e = e.displayName || e.name || "", t.displayName || (e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef");
      case 7:
        return "Fragment";
      case 5:
        return t;
      case 4:
        return "Portal";
      case 3:
        return "Root";
      case 6:
        return "Text";
      case 16:
        return re(t);
      case 8:
        return t === he ? "StrictMode" : "Mode";
      case 22:
        return "Offscreen";
      case 12:
        return "Profiler";
      case 21:
        return "Scope";
      case 13:
        return "Suspense";
      case 19:
        return "SuspenseList";
      case 25:
        return "TracingMarker";
      case 1:
      case 0:
      case 17:
      case 2:
      case 14:
      case 15:
        if (typeof t == "function") return t.displayName || t.name || null;
        if (typeof t == "string") return t;
    }
    return null;
  }
  function oe(e) {
    switch (typeof e) {
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function me(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function Be(e) {
    var t = me(e) ? "checked" : "value", n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t), r = "" + e[t];
    if (!e.hasOwnProperty(t) && typeof n < "u" && typeof n.get == "function" && typeof n.set == "function") {
      var l = n.get, o = n.set;
      return Object.defineProperty(e, t, { configurable: true, get: function() {
        return l.call(this);
      }, set: function(i) {
        r = "" + i, o.call(this, i);
      } }), Object.defineProperty(e, t, { enumerable: n.enumerable }), { getValue: function() {
        return r;
      }, setValue: function(i) {
        r = "" + i;
      }, stopTracking: function() {
        e._valueTracker = null, delete e[t];
      } };
    }
  }
  function w(e) {
    e._valueTracker || (e._valueTracker = Be(e));
  }
  function X(e) {
    if (!e) return false;
    var t = e._valueTracker;
    if (!t) return true;
    var n = t.getValue(), r = "";
    return e && (r = me(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n ? (t.setValue(e), true) : false;
  }
  function ue(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function ie(e, t) {
    var n = t.checked;
    return O({}, t, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: n ?? e._wrapperState.initialChecked });
  }
  function Me(e, t) {
    var n = t.defaultValue == null ? "" : t.defaultValue, r = t.checked != null ? t.checked : t.defaultChecked;
    n = oe(t.value != null ? t.value : n), e._wrapperState = { initialChecked: r, initialValue: n, controlled: t.type === "checkbox" || t.type === "radio" ? t.checked != null : t.value != null };
  }
  function ze(e, t) {
    t = t.checked, t != null && $(e, "checked", t, false);
  }
  function mn(e, t) {
    ze(e, t);
    var n = oe(t.value), r = t.type;
    if (n != null) r === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + n) : e.value !== "" + n && (e.value = "" + n);
    else if (r === "submit" || r === "reset") {
      e.removeAttribute("value");
      return;
    }
    t.hasOwnProperty("value") ? Al(e, t.type, n) : t.hasOwnProperty("defaultValue") && Al(e, t.type, oe(t.defaultValue)), t.checked == null && t.defaultChecked != null && (e.defaultChecked = !!t.defaultChecked);
  }
  function Bi(e, t, n) {
    if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
      var r = t.type;
      if (!(r !== "submit" && r !== "reset" || t.value !== void 0 && t.value !== null)) return;
      t = "" + e._wrapperState.initialValue, n || t === e.value || (e.value = t), e.defaultValue = t;
    }
    n = e.name, n !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, n !== "" && (e.name = n);
  }
  function Al(e, t, n) {
    (t !== "number" || ue(e.ownerDocument) !== e) && (n == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
  }
  var Bn = Array.isArray;
  function vn(e, t, n, r) {
    if (e = e.options, t) {
      t = {};
      for (var l = 0; l < n.length; l++) t["$" + n[l]] = true;
      for (n = 0; n < e.length; n++) l = t.hasOwnProperty("$" + e[n].value), e[n].selected !== l && (e[n].selected = l), l && r && (e[n].defaultSelected = true);
    } else {
      for (n = "" + oe(n), t = null, l = 0; l < e.length; l++) {
        if (e[l].value === n) {
          e[l].selected = true, r && (e[l].defaultSelected = true);
          return;
        }
        t !== null || e[l].disabled || (t = e[l]);
      }
      t !== null && (t.selected = true);
    }
  }
  function Ul(e, t) {
    if (t.dangerouslySetInnerHTML != null) throw Error(d(91));
    return O({}, t, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
  }
  function Wi(e, t) {
    var n = t.value;
    if (n == null) {
      if (n = t.children, t = t.defaultValue, n != null) {
        if (t != null) throw Error(d(92));
        if (Bn(n)) {
          if (1 < n.length) throw Error(d(93));
          n = n[0];
        }
        t = n;
      }
      t == null && (t = ""), n = t;
    }
    e._wrapperState = { initialValue: oe(n) };
  }
  function Vi(e, t) {
    var n = oe(t.value), r = oe(t.defaultValue);
    n != null && (n = "" + n, n !== e.value && (e.value = n), t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)), r != null && (e.defaultValue = "" + r);
  }
  function Hi(e) {
    var t = e.textContent;
    t === e._wrapperState.initialValue && t !== "" && t !== null && (e.value = t);
  }
  function Qi(e) {
    switch (e) {
      case "svg":
        return "http://www.w3.org/2000/svg";
      case "math":
        return "http://www.w3.org/1998/Math/MathML";
      default:
        return "http://www.w3.org/1999/xhtml";
    }
  }
  function $l(e, t) {
    return e == null || e === "http://www.w3.org/1999/xhtml" ? Qi(t) : e === "http://www.w3.org/2000/svg" && t === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
  }
  var zr, Ki = (function(e) {
    return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(t, n, r, l) {
      MSApp.execUnsafeLocalFunction(function() {
        return e(t, n, r, l);
      });
    } : e;
  })(function(e, t) {
    if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = t;
    else {
      for (zr = zr || document.createElement("div"), zr.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>", t = zr.firstChild; e.firstChild; ) e.removeChild(e.firstChild);
      for (; t.firstChild; ) e.appendChild(t.firstChild);
    }
  });
  function Wn(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var Vn = { animationIterationCount: true, aspectRatio: true, borderImageOutset: true, borderImageSlice: true, borderImageWidth: true, boxFlex: true, boxFlexGroup: true, boxOrdinalGroup: true, columnCount: true, columns: true, flex: true, flexGrow: true, flexPositive: true, flexShrink: true, flexNegative: true, flexOrder: true, gridArea: true, gridRow: true, gridRowEnd: true, gridRowSpan: true, gridRowStart: true, gridColumn: true, gridColumnEnd: true, gridColumnSpan: true, gridColumnStart: true, fontWeight: true, lineClamp: true, lineHeight: true, opacity: true, order: true, orphans: true, tabSize: true, widows: true, zIndex: true, zoom: true, fillOpacity: true, floodOpacity: true, stopOpacity: true, strokeDasharray: true, strokeDashoffset: true, strokeMiterlimit: true, strokeOpacity: true, strokeWidth: true }, Ha = ["Webkit", "ms", "Moz", "O"];
  Object.keys(Vn).forEach(function(e) {
    Ha.forEach(function(t) {
      t = t + e.charAt(0).toUpperCase() + e.substring(1), Vn[t] = Vn[e];
    });
  });
  function Yi(e, t, n) {
    return t == null || typeof t == "boolean" || t === "" ? "" : n || typeof t != "number" || t === 0 || Vn.hasOwnProperty(e) && Vn[e] ? ("" + t).trim() : t + "px";
  }
  function Gi(e, t) {
    e = e.style;
    for (var n in t) if (t.hasOwnProperty(n)) {
      var r = n.indexOf("--") === 0, l = Yi(n, t[n], r);
      n === "float" && (n = "cssFloat"), r ? e.setProperty(n, l) : e[n] = l;
    }
  }
  var Qa = O({ menuitem: true }, { area: true, base: true, br: true, col: true, embed: true, hr: true, img: true, input: true, keygen: true, link: true, meta: true, param: true, source: true, track: true, wbr: true });
  function Bl(e, t) {
    if (t) {
      if (Qa[e] && (t.children != null || t.dangerouslySetInnerHTML != null)) throw Error(d(137, e));
      if (t.dangerouslySetInnerHTML != null) {
        if (t.children != null) throw Error(d(60));
        if (typeof t.dangerouslySetInnerHTML != "object" || !("__html" in t.dangerouslySetInnerHTML)) throw Error(d(61));
      }
      if (t.style != null && typeof t.style != "object") throw Error(d(62));
    }
  }
  function Wl(e, t) {
    if (e.indexOf("-") === -1) return typeof t.is == "string";
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return false;
      default:
        return true;
    }
  }
  var Vl = null;
  function Hl(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var Ql = null, gn = null, yn = null;
  function Xi(e) {
    if (e = fr(e)) {
      if (typeof Ql != "function") throw Error(d(280));
      var t = e.stateNode;
      t && (t = Jr(t), Ql(e.stateNode, e.type, t));
    }
  }
  function Zi(e) {
    gn ? yn ? yn.push(e) : yn = [e] : gn = e;
  }
  function Ji() {
    if (gn) {
      var e = gn, t = yn;
      if (yn = gn = null, Xi(e), t) for (e = 0; e < t.length; e++) Xi(t[e]);
    }
  }
  function qi(e, t) {
    return e(t);
  }
  function bi() {
  }
  var Kl = false;
  function es(e, t, n) {
    if (Kl) return e(t, n);
    Kl = true;
    try {
      return qi(e, t, n);
    } finally {
      Kl = false, (gn !== null || yn !== null) && (bi(), Ji());
    }
  }
  function Hn(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var r = Jr(n);
    if (r === null) return null;
    n = r[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (r = !r.disabled) || (e = e.type, r = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !r;
        break e;
      default:
        e = false;
    }
    if (e) return null;
    if (n && typeof n != "function") throw Error(d(231, t, typeof n));
    return n;
  }
  var Yl = false;
  if (R) try {
    var Qn = {};
    Object.defineProperty(Qn, "passive", { get: function() {
      Yl = true;
    } }), window.addEventListener("test", Qn, Qn), window.removeEventListener("test", Qn, Qn);
  } catch {
    Yl = false;
  }
  function Ka(e, t, n, r, l, o, i, s, u) {
    var m = Array.prototype.slice.call(arguments, 3);
    try {
      t.apply(n, m);
    } catch (x) {
      this.onError(x);
    }
  }
  var Kn = false, Pr = null, Lr = false, Gl = null, Ya = { onError: function(e) {
    Kn = true, Pr = e;
  } };
  function Ga(e, t, n, r, l, o, i, s, u) {
    Kn = false, Pr = null, Ka.apply(Ya, arguments);
  }
  function Xa(e, t, n, r, l, o, i, s, u) {
    if (Ga.apply(this, arguments), Kn) {
      if (Kn) {
        var m = Pr;
        Kn = false, Pr = null;
      } else throw Error(d(198));
      Lr || (Lr = true, Gl = m);
    }
  }
  function tn(e) {
    var t = e, n = e;
    if (e.alternate) for (; t.return; ) t = t.return;
    else {
      e = t;
      do
        t = e, (t.flags & 4098) !== 0 && (n = t.return), e = t.return;
      while (e);
    }
    return t.tag === 3 ? n : null;
  }
  function ts(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function ns(e) {
    if (tn(e) !== e) throw Error(d(188));
  }
  function Za(e) {
    var t = e.alternate;
    if (!t) {
      if (t = tn(e), t === null) throw Error(d(188));
      return t !== e ? null : e;
    }
    for (var n = e, r = t; ; ) {
      var l = n.return;
      if (l === null) break;
      var o = l.alternate;
      if (o === null) {
        if (r = l.return, r !== null) {
          n = r;
          continue;
        }
        break;
      }
      if (l.child === o.child) {
        for (o = l.child; o; ) {
          if (o === n) return ns(l), e;
          if (o === r) return ns(l), t;
          o = o.sibling;
        }
        throw Error(d(188));
      }
      if (n.return !== r.return) n = l, r = o;
      else {
        for (var i = false, s = l.child; s; ) {
          if (s === n) {
            i = true, n = l, r = o;
            break;
          }
          if (s === r) {
            i = true, r = l, n = o;
            break;
          }
          s = s.sibling;
        }
        if (!i) {
          for (s = o.child; s; ) {
            if (s === n) {
              i = true, n = o, r = l;
              break;
            }
            if (s === r) {
              i = true, r = o, n = l;
              break;
            }
            s = s.sibling;
          }
          if (!i) throw Error(d(189));
        }
      }
      if (n.alternate !== r) throw Error(d(190));
    }
    if (n.tag !== 3) throw Error(d(188));
    return n.stateNode.current === n ? e : t;
  }
  function rs(e) {
    return e = Za(e), e !== null ? ls(e) : null;
  }
  function ls(e) {
    if (e.tag === 5 || e.tag === 6) return e;
    for (e = e.child; e !== null; ) {
      var t = ls(e);
      if (t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  var os = C.unstable_scheduleCallback, is = C.unstable_cancelCallback, Ja = C.unstable_shouldYield, qa = C.unstable_requestPaint, Ne = C.unstable_now, ba = C.unstable_getCurrentPriorityLevel, Xl = C.unstable_ImmediatePriority, ss = C.unstable_UserBlockingPriority, Tr = C.unstable_NormalPriority, ec = C.unstable_LowPriority, us = C.unstable_IdlePriority, Mr = null, Ct = null;
  function tc(e) {
    if (Ct && typeof Ct.onCommitFiberRoot == "function") try {
      Ct.onCommitFiberRoot(Mr, e, void 0, (e.current.flags & 128) === 128);
    } catch {
    }
  }
  var mt = Math.clz32 ? Math.clz32 : lc, nc = Math.log, rc = Math.LN2;
  function lc(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (nc(e) / rc | 0) | 0;
  }
  var Rr = 64, Or = 4194304;
  function Yn(e) {
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 4194240;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
      case 67108864:
        return e & 130023424;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 1073741824;
      default:
        return e;
    }
  }
  function Fr(e, t) {
    var n = e.pendingLanes;
    if (n === 0) return 0;
    var r = 0, l = e.suspendedLanes, o = e.pingedLanes, i = n & 268435455;
    if (i !== 0) {
      var s = i & ~l;
      s !== 0 ? r = Yn(s) : (o &= i, o !== 0 && (r = Yn(o)));
    } else i = n & ~l, i !== 0 ? r = Yn(i) : o !== 0 && (r = Yn(o));
    if (r === 0) return 0;
    if (t !== 0 && t !== r && (t & l) === 0 && (l = r & -r, o = t & -t, l >= o || l === 16 && (o & 4194240) !== 0)) return t;
    if ((r & 4) !== 0 && (r |= n & 16), t = e.entangledLanes, t !== 0) for (e = e.entanglements, t &= r; 0 < t; ) n = 31 - mt(t), l = 1 << n, r |= e[n], t &= ~l;
    return r;
  }
  function oc(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
        return t + 250;
      case 8:
      case 16:
      case 32:
      case 64:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
      case 67108864:
        return -1;
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function ic(e, t) {
    for (var n = e.suspendedLanes, r = e.pingedLanes, l = e.expirationTimes, o = e.pendingLanes; 0 < o; ) {
      var i = 31 - mt(o), s = 1 << i, u = l[i];
      u === -1 ? ((s & n) === 0 || (s & r) !== 0) && (l[i] = oc(s, t)) : u <= t && (e.expiredLanes |= s), o &= ~s;
    }
  }
  function Zl(e) {
    return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
  }
  function as() {
    var e = Rr;
    return Rr <<= 1, (Rr & 4194240) === 0 && (Rr = 64), e;
  }
  function Jl(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function Gn(e, t, n) {
    e.pendingLanes |= t, t !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, t = 31 - mt(t), e[t] = n;
  }
  function sc(e, t) {
    var n = e.pendingLanes & ~t;
    e.pendingLanes = t, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= t, e.mutableReadLanes &= t, e.entangledLanes &= t, t = e.entanglements;
    var r = e.eventTimes;
    for (e = e.expirationTimes; 0 < n; ) {
      var l = 31 - mt(n), o = 1 << l;
      t[l] = 0, r[l] = -1, e[l] = -1, n &= ~o;
    }
  }
  function ql(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var r = 31 - mt(n), l = 1 << r;
      l & t | e[r] & t && (e[r] |= t), n &= ~l;
    }
  }
  var fe = 0;
  function cs(e) {
    return e &= -e, 1 < e ? 4 < e ? (e & 268435455) !== 0 ? 16 : 536870912 : 4 : 1;
  }
  var fs, bl, ds, ps, hs, eo = false, Dr = [], Dt = null, It = null, At = null, Xn = /* @__PURE__ */ new Map(), Zn = /* @__PURE__ */ new Map(), Ut = [], uc = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
  function ms(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        Dt = null;
        break;
      case "dragenter":
      case "dragleave":
        It = null;
        break;
      case "mouseover":
      case "mouseout":
        At = null;
        break;
      case "pointerover":
      case "pointerout":
        Xn.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Zn.delete(t.pointerId);
    }
  }
  function Jn(e, t, n, r, l, o) {
    return e === null || e.nativeEvent !== o ? (e = { blockedOn: t, domEventName: n, eventSystemFlags: r, nativeEvent: o, targetContainers: [l] }, t !== null && (t = fr(t), t !== null && bl(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, l !== null && t.indexOf(l) === -1 && t.push(l), e);
  }
  function ac(e, t, n, r, l) {
    switch (t) {
      case "focusin":
        return Dt = Jn(Dt, e, t, n, r, l), true;
      case "dragenter":
        return It = Jn(It, e, t, n, r, l), true;
      case "mouseover":
        return At = Jn(At, e, t, n, r, l), true;
      case "pointerover":
        var o = l.pointerId;
        return Xn.set(o, Jn(Xn.get(o) || null, e, t, n, r, l)), true;
      case "gotpointercapture":
        return o = l.pointerId, Zn.set(o, Jn(Zn.get(o) || null, e, t, n, r, l)), true;
    }
    return false;
  }
  function vs(e) {
    var t = nn(e.target);
    if (t !== null) {
      var n = tn(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = ts(n), t !== null) {
            e.blockedOn = t, hs(e.priority, function() {
              ds(n);
            });
            return;
          }
        } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function Ir(e) {
    if (e.blockedOn !== null) return false;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = no(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var r = new n.constructor(n.type, n);
        Vl = r, n.target.dispatchEvent(r), Vl = null;
      } else return t = fr(n), t !== null && bl(t), e.blockedOn = n, false;
      t.shift();
    }
    return true;
  }
  function gs(e, t, n) {
    Ir(e) && n.delete(t);
  }
  function cc() {
    eo = false, Dt !== null && Ir(Dt) && (Dt = null), It !== null && Ir(It) && (It = null), At !== null && Ir(At) && (At = null), Xn.forEach(gs), Zn.forEach(gs);
  }
  function qn(e, t) {
    e.blockedOn === t && (e.blockedOn = null, eo || (eo = true, C.unstable_scheduleCallback(C.unstable_NormalPriority, cc)));
  }
  function bn(e) {
    function t(l) {
      return qn(l, e);
    }
    if (0 < Dr.length) {
      qn(Dr[0], e);
      for (var n = 1; n < Dr.length; n++) {
        var r = Dr[n];
        r.blockedOn === e && (r.blockedOn = null);
      }
    }
    for (Dt !== null && qn(Dt, e), It !== null && qn(It, e), At !== null && qn(At, e), Xn.forEach(t), Zn.forEach(t), n = 0; n < Ut.length; n++) r = Ut[n], r.blockedOn === e && (r.blockedOn = null);
    for (; 0 < Ut.length && (n = Ut[0], n.blockedOn === null); ) vs(n), n.blockedOn === null && Ut.shift();
  }
  var xn = ne.ReactCurrentBatchConfig, Ar = true;
  function fc(e, t, n, r) {
    var l = fe, o = xn.transition;
    xn.transition = null;
    try {
      fe = 1, to(e, t, n, r);
    } finally {
      fe = l, xn.transition = o;
    }
  }
  function dc(e, t, n, r) {
    var l = fe, o = xn.transition;
    xn.transition = null;
    try {
      fe = 4, to(e, t, n, r);
    } finally {
      fe = l, xn.transition = o;
    }
  }
  function to(e, t, n, r) {
    if (Ar) {
      var l = no(e, t, n, r);
      if (l === null) wo(e, t, r, Ur, n), ms(e, r);
      else if (ac(l, e, t, n, r)) r.stopPropagation();
      else if (ms(e, r), t & 4 && -1 < uc.indexOf(e)) {
        for (; l !== null; ) {
          var o = fr(l);
          if (o !== null && fs(o), o = no(e, t, n, r), o === null && wo(e, t, r, Ur, n), o === l) break;
          l = o;
        }
        l !== null && r.stopPropagation();
      } else wo(e, t, r, null, n);
    }
  }
  var Ur = null;
  function no(e, t, n, r) {
    if (Ur = null, e = Hl(r), e = nn(e), e !== null) if (t = tn(e), t === null) e = null;
    else if (n = t.tag, n === 13) {
      if (e = ts(t), e !== null) return e;
      e = null;
    } else if (n === 3) {
      if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
      e = null;
    } else t !== e && (e = null);
    return Ur = e, null;
  }
  function ys(e) {
    switch (e) {
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "resize":
      case "seeked":
      case "submit":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 1;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "scroll":
      case "toggle":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 4;
      case "message":
        switch (ba()) {
          case Xl:
            return 1;
          case ss:
            return 4;
          case Tr:
          case ec:
            return 16;
          case us:
            return 536870912;
          default:
            return 16;
        }
      default:
        return 16;
    }
  }
  var $t = null, ro = null, $r = null;
  function xs() {
    if ($r) return $r;
    var e, t = ro, n = t.length, r, l = "value" in $t ? $t.value : $t.textContent, o = l.length;
    for (e = 0; e < n && t[e] === l[e]; e++) ;
    var i = n - e;
    for (r = 1; r <= i && t[n - r] === l[o - r]; r++) ;
    return $r = l.slice(e, 1 < r ? 1 - r : void 0);
  }
  function Br(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Wr() {
    return true;
  }
  function ws() {
    return false;
  }
  function lt(e) {
    function t(n, r, l, o, i) {
      this._reactName = n, this._targetInst = l, this.type = r, this.nativeEvent = o, this.target = i, this.currentTarget = null;
      for (var s in e) e.hasOwnProperty(s) && (n = e[s], this[s] = n ? n(o) : o[s]);
      return this.isDefaultPrevented = (o.defaultPrevented != null ? o.defaultPrevented : o.returnValue === false) ? Wr : ws, this.isPropagationStopped = ws, this;
    }
    return O(t.prototype, { preventDefault: function() {
      this.defaultPrevented = true;
      var n = this.nativeEvent;
      n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = false), this.isDefaultPrevented = Wr);
    }, stopPropagation: function() {
      var n = this.nativeEvent;
      n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = true), this.isPropagationStopped = Wr);
    }, persist: function() {
    }, isPersistent: Wr }), t;
  }
  var wn = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
    return e.timeStamp || Date.now();
  }, defaultPrevented: 0, isTrusted: 0 }, lo = lt(wn), er = O({}, wn, { view: 0, detail: 0 }), pc = lt(er), oo, io, tr, Vr = O({}, er, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: uo, button: 0, buttons: 0, relatedTarget: function(e) {
    return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
  }, movementX: function(e) {
    return "movementX" in e ? e.movementX : (e !== tr && (tr && e.type === "mousemove" ? (oo = e.screenX - tr.screenX, io = e.screenY - tr.screenY) : io = oo = 0, tr = e), oo);
  }, movementY: function(e) {
    return "movementY" in e ? e.movementY : io;
  } }), ks = lt(Vr), hc = O({}, Vr, { dataTransfer: 0 }), mc = lt(hc), vc = O({}, er, { relatedTarget: 0 }), so = lt(vc), gc = O({}, wn, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), yc = lt(gc), xc = O({}, wn, { clipboardData: function(e) {
    return "clipboardData" in e ? e.clipboardData : window.clipboardData;
  } }), wc = lt(xc), kc = O({}, wn, { data: 0 }), Ss = lt(kc), Sc = { Esc: "Escape", Spacebar: " ", Left: "ArrowLeft", Up: "ArrowUp", Right: "ArrowRight", Down: "ArrowDown", Del: "Delete", Win: "OS", Menu: "ContextMenu", Apps: "ContextMenu", Scroll: "ScrollLock", MozPrintableKey: "Unidentified" }, Cc = { 8: "Backspace", 9: "Tab", 12: "Clear", 13: "Enter", 16: "Shift", 17: "Control", 18: "Alt", 19: "Pause", 20: "CapsLock", 27: "Escape", 32: " ", 33: "PageUp", 34: "PageDown", 35: "End", 36: "Home", 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown", 45: "Insert", 46: "Delete", 112: "F1", 113: "F2", 114: "F3", 115: "F4", 116: "F5", 117: "F6", 118: "F7", 119: "F8", 120: "F9", 121: "F10", 122: "F11", 123: "F12", 144: "NumLock", 145: "ScrollLock", 224: "Meta" }, Ec = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
  function Nc(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = Ec[e]) ? !!t[e] : false;
  }
  function uo() {
    return Nc;
  }
  var jc = O({}, er, { key: function(e) {
    if (e.key) {
      var t = Sc[e.key] || e.key;
      if (t !== "Unidentified") return t;
    }
    return e.type === "keypress" ? (e = Br(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Cc[e.keyCode] || "Unidentified" : "";
  }, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: uo, charCode: function(e) {
    return e.type === "keypress" ? Br(e) : 0;
  }, keyCode: function(e) {
    return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
  }, which: function(e) {
    return e.type === "keypress" ? Br(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
  } }), _c = lt(jc), zc = O({}, Vr, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), Cs = lt(zc), Pc = O({}, er, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: uo }), Lc = lt(Pc), Tc = O({}, wn, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), Mc = lt(Tc), Rc = O({}, Vr, { deltaX: function(e) {
    return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
  }, deltaY: function(e) {
    return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
  }, deltaZ: 0, deltaMode: 0 }), Oc = lt(Rc), Fc = [9, 13, 27, 32], ao = R && "CompositionEvent" in window, nr = null;
  R && "documentMode" in document && (nr = document.documentMode);
  var Dc = R && "TextEvent" in window && !nr, Es = R && (!ao || nr && 8 < nr && 11 >= nr), Ns = " ", js = false;
  function _s(e, t) {
    switch (e) {
      case "keyup":
        return Fc.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return true;
      default:
        return false;
    }
  }
  function zs(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var kn = false;
  function Ic(e, t) {
    switch (e) {
      case "compositionend":
        return zs(t);
      case "keypress":
        return t.which !== 32 ? null : (js = true, Ns);
      case "textInput":
        return e = t.data, e === Ns && js ? null : e;
      default:
        return null;
    }
  }
  function Ac(e, t) {
    if (kn) return e === "compositionend" || !ao && _s(e, t) ? (e = xs(), $r = ro = $t = null, kn = false, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length) return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return Es && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var Uc = { color: true, date: true, datetime: true, "datetime-local": true, email: true, month: true, number: true, password: true, range: true, search: true, tel: true, text: true, time: true, url: true, week: true };
  function Ps(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!Uc[e.type] : t === "textarea";
  }
  function Ls(e, t, n, r) {
    Zi(r), t = Gr(t, "onChange"), 0 < t.length && (n = new lo("onChange", "change", null, n, r), e.push({ event: n, listeners: t }));
  }
  var rr = null, lr = null;
  function $c(e) {
    Gs(e, 0);
  }
  function Hr(e) {
    var t = jn(e);
    if (X(t)) return e;
  }
  function Bc(e, t) {
    if (e === "change") return t;
  }
  var Ts = false;
  if (R) {
    var co;
    if (R) {
      var fo = "oninput" in document;
      if (!fo) {
        var Ms = document.createElement("div");
        Ms.setAttribute("oninput", "return;"), fo = typeof Ms.oninput == "function";
      }
      co = fo;
    } else co = false;
    Ts = co && (!document.documentMode || 9 < document.documentMode);
  }
  function Rs() {
    rr && (rr.detachEvent("onpropertychange", Os), lr = rr = null);
  }
  function Os(e) {
    if (e.propertyName === "value" && Hr(lr)) {
      var t = [];
      Ls(t, lr, e, Hl(e)), es($c, t);
    }
  }
  function Wc(e, t, n) {
    e === "focusin" ? (Rs(), rr = t, lr = n, rr.attachEvent("onpropertychange", Os)) : e === "focusout" && Rs();
  }
  function Vc(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown") return Hr(lr);
  }
  function Hc(e, t) {
    if (e === "click") return Hr(t);
  }
  function Qc(e, t) {
    if (e === "input" || e === "change") return Hr(t);
  }
  function Kc(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var vt = typeof Object.is == "function" ? Object.is : Kc;
  function or(e, t) {
    if (vt(e, t)) return true;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null) return false;
    var n = Object.keys(e), r = Object.keys(t);
    if (n.length !== r.length) return false;
    for (r = 0; r < n.length; r++) {
      var l = n[r];
      if (!k.call(t, l) || !vt(e[l], t[l])) return false;
    }
    return true;
  }
  function Fs(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Ds(e, t) {
    var n = Fs(e);
    e = 0;
    for (var r; n; ) {
      if (n.nodeType === 3) {
        if (r = e + n.textContent.length, e <= t && r >= t) return { node: n, offset: t - e };
        e = r;
      }
      e: {
        for (; n; ) {
          if (n.nextSibling) {
            n = n.nextSibling;
            break e;
          }
          n = n.parentNode;
        }
        n = void 0;
      }
      n = Fs(n);
    }
  }
  function Is(e, t) {
    return e && t ? e === t ? true : e && e.nodeType === 3 ? false : t && t.nodeType === 3 ? Is(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : false : false;
  }
  function As() {
    for (var e = window, t = ue(); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = false;
      }
      if (n) e = t.contentWindow;
      else break;
      t = ue(e.document);
    }
    return t;
  }
  function po(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  function Yc(e) {
    var t = As(), n = e.focusedElem, r = e.selectionRange;
    if (t !== n && n && n.ownerDocument && Is(n.ownerDocument.documentElement, n)) {
      if (r !== null && po(n)) {
        if (t = r.start, e = r.end, e === void 0 && (e = t), "selectionStart" in n) n.selectionStart = t, n.selectionEnd = Math.min(e, n.value.length);
        else if (e = (t = n.ownerDocument || document) && t.defaultView || window, e.getSelection) {
          e = e.getSelection();
          var l = n.textContent.length, o = Math.min(r.start, l);
          r = r.end === void 0 ? o : Math.min(r.end, l), !e.extend && o > r && (l = r, r = o, o = l), l = Ds(n, o);
          var i = Ds(n, r);
          l && i && (e.rangeCount !== 1 || e.anchorNode !== l.node || e.anchorOffset !== l.offset || e.focusNode !== i.node || e.focusOffset !== i.offset) && (t = t.createRange(), t.setStart(l.node, l.offset), e.removeAllRanges(), o > r ? (e.addRange(t), e.extend(i.node, i.offset)) : (t.setEnd(i.node, i.offset), e.addRange(t)));
        }
      }
      for (t = [], e = n; e = e.parentNode; ) e.nodeType === 1 && t.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
      for (typeof n.focus == "function" && n.focus(), n = 0; n < t.length; n++) e = t[n], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
    }
  }
  var Gc = R && "documentMode" in document && 11 >= document.documentMode, Sn = null, ho = null, ir = null, mo = false;
  function Us(e, t, n) {
    var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    mo || Sn == null || Sn !== ue(r) || (r = Sn, "selectionStart" in r && po(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), ir && or(ir, r) || (ir = r, r = Gr(ho, "onSelect"), 0 < r.length && (t = new lo("onSelect", "select", null, t, n), e.push({ event: t, listeners: r }), t.target = Sn)));
  }
  function Qr(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var Cn = { animationend: Qr("Animation", "AnimationEnd"), animationiteration: Qr("Animation", "AnimationIteration"), animationstart: Qr("Animation", "AnimationStart"), transitionend: Qr("Transition", "TransitionEnd") }, vo = {}, $s = {};
  R && ($s = document.createElement("div").style, "AnimationEvent" in window || (delete Cn.animationend.animation, delete Cn.animationiteration.animation, delete Cn.animationstart.animation), "TransitionEvent" in window || delete Cn.transitionend.transition);
  function Kr(e) {
    if (vo[e]) return vo[e];
    if (!Cn[e]) return e;
    var t = Cn[e], n;
    for (n in t) if (t.hasOwnProperty(n) && n in $s) return vo[e] = t[n];
    return e;
  }
  var Bs = Kr("animationend"), Ws = Kr("animationiteration"), Vs = Kr("animationstart"), Hs = Kr("transitionend"), Qs = /* @__PURE__ */ new Map(), Ks = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
  function Bt(e, t) {
    Qs.set(e, t), _(t, [e]);
  }
  for (var go = 0; go < Ks.length; go++) {
    var yo = Ks[go], Xc = yo.toLowerCase(), Zc = yo[0].toUpperCase() + yo.slice(1);
    Bt(Xc, "on" + Zc);
  }
  Bt(Bs, "onAnimationEnd"), Bt(Ws, "onAnimationIteration"), Bt(Vs, "onAnimationStart"), Bt("dblclick", "onDoubleClick"), Bt("focusin", "onFocus"), Bt("focusout", "onBlur"), Bt(Hs, "onTransitionEnd"), j("onMouseEnter", ["mouseout", "mouseover"]), j("onMouseLeave", ["mouseout", "mouseover"]), j("onPointerEnter", ["pointerout", "pointerover"]), j("onPointerLeave", ["pointerout", "pointerover"]), _("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), _("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), _("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]), _("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), _("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), _("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
  var sr = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Jc = new Set("cancel close invalid load scroll toggle".split(" ").concat(sr));
  function Ys(e, t, n) {
    var r = e.type || "unknown-event";
    e.currentTarget = n, Xa(r, t, void 0, e), e.currentTarget = null;
  }
  function Gs(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var r = e[n], l = r.event;
      r = r.listeners;
      e: {
        var o = void 0;
        if (t) for (var i = r.length - 1; 0 <= i; i--) {
          var s = r[i], u = s.instance, m = s.currentTarget;
          if (s = s.listener, u !== o && l.isPropagationStopped()) break e;
          Ys(l, s, m), o = u;
        }
        else for (i = 0; i < r.length; i++) {
          if (s = r[i], u = s.instance, m = s.currentTarget, s = s.listener, u !== o && l.isPropagationStopped()) break e;
          Ys(l, s, m), o = u;
        }
      }
    }
    if (Lr) throw e = Gl, Lr = false, Gl = null, e;
  }
  function ye(e, t) {
    var n = t[jo];
    n === void 0 && (n = t[jo] = /* @__PURE__ */ new Set());
    var r = e + "__bubble";
    n.has(r) || (Xs(t, e, 2, false), n.add(r));
  }
  function xo(e, t, n) {
    var r = 0;
    t && (r |= 4), Xs(n, e, r, t);
  }
  var Yr = "_reactListening" + Math.random().toString(36).slice(2);
  function ur(e) {
    if (!e[Yr]) {
      e[Yr] = true, L.forEach(function(n) {
        n !== "selectionchange" && (Jc.has(n) || xo(n, false, e), xo(n, true, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Yr] || (t[Yr] = true, xo("selectionchange", false, t));
    }
  }
  function Xs(e, t, n, r) {
    switch (ys(t)) {
      case 1:
        var l = fc;
        break;
      case 4:
        l = dc;
        break;
      default:
        l = to;
    }
    n = l.bind(null, t, n, e), l = void 0, !Yl || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (l = true), r ? l !== void 0 ? e.addEventListener(t, n, { capture: true, passive: l }) : e.addEventListener(t, n, true) : l !== void 0 ? e.addEventListener(t, n, { passive: l }) : e.addEventListener(t, n, false);
  }
  function wo(e, t, n, r, l) {
    var o = r;
    if ((t & 1) === 0 && (t & 2) === 0 && r !== null) e: for (; ; ) {
      if (r === null) return;
      var i = r.tag;
      if (i === 3 || i === 4) {
        var s = r.stateNode.containerInfo;
        if (s === l || s.nodeType === 8 && s.parentNode === l) break;
        if (i === 4) for (i = r.return; i !== null; ) {
          var u = i.tag;
          if ((u === 3 || u === 4) && (u = i.stateNode.containerInfo, u === l || u.nodeType === 8 && u.parentNode === l)) return;
          i = i.return;
        }
        for (; s !== null; ) {
          if (i = nn(s), i === null) return;
          if (u = i.tag, u === 5 || u === 6) {
            r = o = i;
            continue e;
          }
          s = s.parentNode;
        }
      }
      r = r.return;
    }
    es(function() {
      var m = o, x = Hl(n), S = [];
      e: {
        var y = Qs.get(e);
        if (y !== void 0) {
          var M = lo, D = e;
          switch (e) {
            case "keypress":
              if (Br(n) === 0) break e;
            case "keydown":
            case "keyup":
              M = _c;
              break;
            case "focusin":
              D = "focus", M = so;
              break;
            case "focusout":
              D = "blur", M = so;
              break;
            case "beforeblur":
            case "afterblur":
              M = so;
              break;
            case "click":
              if (n.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              M = ks;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              M = mc;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              M = Lc;
              break;
            case Bs:
            case Ws:
            case Vs:
              M = yc;
              break;
            case Hs:
              M = Mc;
              break;
            case "scroll":
              M = pc;
              break;
            case "wheel":
              M = Oc;
              break;
            case "copy":
            case "cut":
            case "paste":
              M = wc;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              M = Cs;
          }
          var I = (t & 4) !== 0, je = !I && e === "scroll", p = I ? y !== null ? y + "Capture" : null : y;
          I = [];
          for (var a = m, h; a !== null; ) {
            h = a;
            var E = h.stateNode;
            if (h.tag === 5 && E !== null && (h = E, p !== null && (E = Hn(a, p), E != null && I.push(ar(a, E, h)))), je) break;
            a = a.return;
          }
          0 < I.length && (y = new M(y, D, null, n, x), S.push({ event: y, listeners: I }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (y = e === "mouseover" || e === "pointerover", M = e === "mouseout" || e === "pointerout", y && n !== Vl && (D = n.relatedTarget || n.fromElement) && (nn(D) || D[zt])) break e;
          if ((M || y) && (y = x.window === x ? x : (y = x.ownerDocument) ? y.defaultView || y.parentWindow : window, M ? (D = n.relatedTarget || n.toElement, M = m, D = D ? nn(D) : null, D !== null && (je = tn(D), D !== je || D.tag !== 5 && D.tag !== 6) && (D = null)) : (M = null, D = m), M !== D)) {
            if (I = ks, E = "onMouseLeave", p = "onMouseEnter", a = "mouse", (e === "pointerout" || e === "pointerover") && (I = Cs, E = "onPointerLeave", p = "onPointerEnter", a = "pointer"), je = M == null ? y : jn(M), h = D == null ? y : jn(D), y = new I(E, a + "leave", M, n, x), y.target = je, y.relatedTarget = h, E = null, nn(x) === m && (I = new I(p, a + "enter", D, n, x), I.target = h, I.relatedTarget = je, E = I), je = E, M && D) t: {
              for (I = M, p = D, a = 0, h = I; h; h = En(h)) a++;
              for (h = 0, E = p; E; E = En(E)) h++;
              for (; 0 < a - h; ) I = En(I), a--;
              for (; 0 < h - a; ) p = En(p), h--;
              for (; a--; ) {
                if (I === p || p !== null && I === p.alternate) break t;
                I = En(I), p = En(p);
              }
              I = null;
            }
            else I = null;
            M !== null && Zs(S, y, M, I, false), D !== null && je !== null && Zs(S, je, D, I, true);
          }
        }
        e: {
          if (y = m ? jn(m) : window, M = y.nodeName && y.nodeName.toLowerCase(), M === "select" || M === "input" && y.type === "file") var A = Bc;
          else if (Ps(y)) if (Ts) A = Qc;
          else {
            A = Vc;
            var B = Wc;
          }
          else (M = y.nodeName) && M.toLowerCase() === "input" && (y.type === "checkbox" || y.type === "radio") && (A = Hc);
          if (A && (A = A(e, m))) {
            Ls(S, A, n, x);
            break e;
          }
          B && B(e, y, m), e === "focusout" && (B = y._wrapperState) && B.controlled && y.type === "number" && Al(y, "number", y.value);
        }
        switch (B = m ? jn(m) : window, e) {
          case "focusin":
            (Ps(B) || B.contentEditable === "true") && (Sn = B, ho = m, ir = null);
            break;
          case "focusout":
            ir = ho = Sn = null;
            break;
          case "mousedown":
            mo = true;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            mo = false, Us(S, n, x);
            break;
          case "selectionchange":
            if (Gc) break;
          case "keydown":
          case "keyup":
            Us(S, n, x);
        }
        var W;
        if (ao) e: {
          switch (e) {
            case "compositionstart":
              var Y = "onCompositionStart";
              break e;
            case "compositionend":
              Y = "onCompositionEnd";
              break e;
            case "compositionupdate":
              Y = "onCompositionUpdate";
              break e;
          }
          Y = void 0;
        }
        else kn ? _s(e, n) && (Y = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (Y = "onCompositionStart");
        Y && (Es && n.locale !== "ko" && (kn || Y !== "onCompositionStart" ? Y === "onCompositionEnd" && kn && (W = xs()) : ($t = x, ro = "value" in $t ? $t.value : $t.textContent, kn = true)), B = Gr(m, Y), 0 < B.length && (Y = new Ss(Y, e, null, n, x), S.push({ event: Y, listeners: B }), W ? Y.data = W : (W = zs(n), W !== null && (Y.data = W)))), (W = Dc ? Ic(e, n) : Ac(e, n)) && (m = Gr(m, "onBeforeInput"), 0 < m.length && (x = new Ss("onBeforeInput", "beforeinput", null, n, x), S.push({ event: x, listeners: m }), x.data = W));
      }
      Gs(S, t);
    });
  }
  function ar(e, t, n) {
    return { instance: e, listener: t, currentTarget: n };
  }
  function Gr(e, t) {
    for (var n = t + "Capture", r = []; e !== null; ) {
      var l = e, o = l.stateNode;
      l.tag === 5 && o !== null && (l = o, o = Hn(e, n), o != null && r.unshift(ar(e, o, l)), o = Hn(e, t), o != null && r.push(ar(e, o, l))), e = e.return;
    }
    return r;
  }
  function En(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5);
    return e || null;
  }
  function Zs(e, t, n, r, l) {
    for (var o = t._reactName, i = []; n !== null && n !== r; ) {
      var s = n, u = s.alternate, m = s.stateNode;
      if (u !== null && u === r) break;
      s.tag === 5 && m !== null && (s = m, l ? (u = Hn(n, o), u != null && i.unshift(ar(n, u, s))) : l || (u = Hn(n, o), u != null && i.push(ar(n, u, s)))), n = n.return;
    }
    i.length !== 0 && e.push({ event: t, listeners: i });
  }
  var qc = /\r\n?/g, bc = /\u0000|\uFFFD/g;
  function Js(e) {
    return (typeof e == "string" ? e : "" + e).replace(qc, `
`).replace(bc, "");
  }
  function Xr(e, t, n) {
    if (t = Js(t), Js(e) !== t && n) throw Error(d(425));
  }
  function Zr() {
  }
  var ko = null, So = null;
  function Co(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var Eo = typeof setTimeout == "function" ? setTimeout : void 0, ef = typeof clearTimeout == "function" ? clearTimeout : void 0, qs = typeof Promise == "function" ? Promise : void 0, tf = typeof queueMicrotask == "function" ? queueMicrotask : typeof qs < "u" ? function(e) {
    return qs.resolve(null).then(e).catch(nf);
  } : Eo;
  function nf(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function No(e, t) {
    var n = t, r = 0;
    do {
      var l = n.nextSibling;
      if (e.removeChild(n), l && l.nodeType === 8) if (n = l.data, n === "/$") {
        if (r === 0) {
          e.removeChild(l), bn(t);
          return;
        }
        r--;
      } else n !== "$" && n !== "$?" && n !== "$!" || r++;
      n = l;
    } while (n);
    bn(t);
  }
  function Wt(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = e.data, t === "$" || t === "$!" || t === "$?") break;
        if (t === "/$") return null;
      }
    }
    return e;
  }
  function bs(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "$" || n === "$!" || n === "$?") {
          if (t === 0) return e;
          t--;
        } else n === "/$" && t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  var Nn = Math.random().toString(36).slice(2), Et = "__reactFiber$" + Nn, cr = "__reactProps$" + Nn, zt = "__reactContainer$" + Nn, jo = "__reactEvents$" + Nn, rf = "__reactListeners$" + Nn, lf = "__reactHandles$" + Nn;
  function nn(e) {
    var t = e[Et];
    if (t) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[zt] || n[Et]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = bs(e); e !== null; ) {
          if (n = e[Et]) return n;
          e = bs(e);
        }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function fr(e) {
    return e = e[Et] || e[zt], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
  }
  function jn(e) {
    if (e.tag === 5 || e.tag === 6) return e.stateNode;
    throw Error(d(33));
  }
  function Jr(e) {
    return e[cr] || null;
  }
  var _o = [], _n = -1;
  function Vt(e) {
    return { current: e };
  }
  function xe(e) {
    0 > _n || (e.current = _o[_n], _o[_n] = null, _n--);
  }
  function ve(e, t) {
    _n++, _o[_n] = e.current, e.current = t;
  }
  var Ht = {}, We = Vt(Ht), Je = Vt(false), rn = Ht;
  function zn(e, t) {
    var n = e.type.contextTypes;
    if (!n) return Ht;
    var r = e.stateNode;
    if (r && r.__reactInternalMemoizedUnmaskedChildContext === t) return r.__reactInternalMemoizedMaskedChildContext;
    var l = {}, o;
    for (o in n) l[o] = t[o];
    return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = t, e.__reactInternalMemoizedMaskedChildContext = l), l;
  }
  function qe(e) {
    return e = e.childContextTypes, e != null;
  }
  function qr() {
    xe(Je), xe(We);
  }
  function eu(e, t, n) {
    if (We.current !== Ht) throw Error(d(168));
    ve(We, t), ve(Je, n);
  }
  function tu(e, t, n) {
    var r = e.stateNode;
    if (t = t.childContextTypes, typeof r.getChildContext != "function") return n;
    r = r.getChildContext();
    for (var l in r) if (!(l in t)) throw Error(d(108, pe(e) || "Unknown", l));
    return O({}, n, r);
  }
  function br(e) {
    return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || Ht, rn = We.current, ve(We, e), ve(Je, Je.current), true;
  }
  function nu(e, t, n) {
    var r = e.stateNode;
    if (!r) throw Error(d(169));
    n ? (e = tu(e, t, rn), r.__reactInternalMemoizedMergedChildContext = e, xe(Je), xe(We), ve(We, e)) : xe(Je), ve(Je, n);
  }
  var Pt = null, el = false, zo = false;
  function ru(e) {
    Pt === null ? Pt = [e] : Pt.push(e);
  }
  function of(e) {
    el = true, ru(e);
  }
  function Qt() {
    if (!zo && Pt !== null) {
      zo = true;
      var e = 0, t = fe;
      try {
        var n = Pt;
        for (fe = 1; e < n.length; e++) {
          var r = n[e];
          do
            r = r(true);
          while (r !== null);
        }
        Pt = null, el = false;
      } catch (l) {
        throw Pt !== null && (Pt = Pt.slice(e + 1)), os(Xl, Qt), l;
      } finally {
        fe = t, zo = false;
      }
    }
    return null;
  }
  var Pn = [], Ln = 0, tl = null, nl = 0, at = [], ct = 0, ln = null, Lt = 1, Tt = "";
  function on(e, t) {
    Pn[Ln++] = nl, Pn[Ln++] = tl, tl = e, nl = t;
  }
  function lu(e, t, n) {
    at[ct++] = Lt, at[ct++] = Tt, at[ct++] = ln, ln = e;
    var r = Lt;
    e = Tt;
    var l = 32 - mt(r) - 1;
    r &= ~(1 << l), n += 1;
    var o = 32 - mt(t) + l;
    if (30 < o) {
      var i = l - l % 5;
      o = (r & (1 << i) - 1).toString(32), r >>= i, l -= i, Lt = 1 << 32 - mt(t) + l | n << l | r, Tt = o + e;
    } else Lt = 1 << o | n << l | r, Tt = e;
  }
  function Po(e) {
    e.return !== null && (on(e, 1), lu(e, 1, 0));
  }
  function Lo(e) {
    for (; e === tl; ) tl = Pn[--Ln], Pn[Ln] = null, nl = Pn[--Ln], Pn[Ln] = null;
    for (; e === ln; ) ln = at[--ct], at[ct] = null, Tt = at[--ct], at[ct] = null, Lt = at[--ct], at[ct] = null;
  }
  var ot = null, it = null, we = false, gt = null;
  function ou(e, t) {
    var n = ht(5, null, null, 0);
    n.elementType = "DELETED", n.stateNode = t, n.return = e, t = e.deletions, t === null ? (e.deletions = [n], e.flags |= 16) : t.push(n);
  }
  function iu(e, t) {
    switch (e.tag) {
      case 5:
        var n = e.type;
        return t = t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase() ? null : t, t !== null ? (e.stateNode = t, ot = e, it = Wt(t.firstChild), true) : false;
      case 6:
        return t = e.pendingProps === "" || t.nodeType !== 3 ? null : t, t !== null ? (e.stateNode = t, ot = e, it = null, true) : false;
      case 13:
        return t = t.nodeType !== 8 ? null : t, t !== null ? (n = ln !== null ? { id: Lt, overflow: Tt } : null, e.memoizedState = { dehydrated: t, treeContext: n, retryLane: 1073741824 }, n = ht(18, null, null, 0), n.stateNode = t, n.return = e, e.child = n, ot = e, it = null, true) : false;
      default:
        return false;
    }
  }
  function To(e) {
    return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
  }
  function Mo(e) {
    if (we) {
      var t = it;
      if (t) {
        var n = t;
        if (!iu(e, t)) {
          if (To(e)) throw Error(d(418));
          t = Wt(n.nextSibling);
          var r = ot;
          t && iu(e, t) ? ou(r, n) : (e.flags = e.flags & -4097 | 2, we = false, ot = e);
        }
      } else {
        if (To(e)) throw Error(d(418));
        e.flags = e.flags & -4097 | 2, we = false, ot = e;
      }
    }
  }
  function su(e) {
    for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13; ) e = e.return;
    ot = e;
  }
  function rl(e) {
    if (e !== ot) return false;
    if (!we) return su(e), we = true, false;
    var t;
    if ((t = e.tag !== 3) && !(t = e.tag !== 5) && (t = e.type, t = t !== "head" && t !== "body" && !Co(e.type, e.memoizedProps)), t && (t = it)) {
      if (To(e)) throw uu(), Error(d(418));
      for (; t; ) ou(e, t), t = Wt(t.nextSibling);
    }
    if (su(e), e.tag === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(d(317));
      e: {
        for (e = e.nextSibling, t = 0; e; ) {
          if (e.nodeType === 8) {
            var n = e.data;
            if (n === "/$") {
              if (t === 0) {
                it = Wt(e.nextSibling);
                break e;
              }
              t--;
            } else n !== "$" && n !== "$!" && n !== "$?" || t++;
          }
          e = e.nextSibling;
        }
        it = null;
      }
    } else it = ot ? Wt(e.stateNode.nextSibling) : null;
    return true;
  }
  function uu() {
    for (var e = it; e; ) e = Wt(e.nextSibling);
  }
  function Tn() {
    it = ot = null, we = false;
  }
  function Ro(e) {
    gt === null ? gt = [e] : gt.push(e);
  }
  var sf = ne.ReactCurrentBatchConfig;
  function dr(e, t, n) {
    if (e = n.ref, e !== null && typeof e != "function" && typeof e != "object") {
      if (n._owner) {
        if (n = n._owner, n) {
          if (n.tag !== 1) throw Error(d(309));
          var r = n.stateNode;
        }
        if (!r) throw Error(d(147, e));
        var l = r, o = "" + e;
        return t !== null && t.ref !== null && typeof t.ref == "function" && t.ref._stringRef === o ? t.ref : (t = function(i) {
          var s = l.refs;
          i === null ? delete s[o] : s[o] = i;
        }, t._stringRef = o, t);
      }
      if (typeof e != "string") throw Error(d(284));
      if (!n._owner) throw Error(d(290, e));
    }
    return e;
  }
  function ll(e, t) {
    throw e = Object.prototype.toString.call(t), Error(d(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
  }
  function au(e) {
    var t = e._init;
    return t(e._payload);
  }
  function cu(e) {
    function t(p, a) {
      if (e) {
        var h = p.deletions;
        h === null ? (p.deletions = [a], p.flags |= 16) : h.push(a);
      }
    }
    function n(p, a) {
      if (!e) return null;
      for (; a !== null; ) t(p, a), a = a.sibling;
      return null;
    }
    function r(p, a) {
      for (p = /* @__PURE__ */ new Map(); a !== null; ) a.key !== null ? p.set(a.key, a) : p.set(a.index, a), a = a.sibling;
      return p;
    }
    function l(p, a) {
      return p = bt(p, a), p.index = 0, p.sibling = null, p;
    }
    function o(p, a, h) {
      return p.index = h, e ? (h = p.alternate, h !== null ? (h = h.index, h < a ? (p.flags |= 2, a) : h) : (p.flags |= 2, a)) : (p.flags |= 1048576, a);
    }
    function i(p) {
      return e && p.alternate === null && (p.flags |= 2), p;
    }
    function s(p, a, h, E) {
      return a === null || a.tag !== 6 ? (a = Ei(h, p.mode, E), a.return = p, a) : (a = l(a, h), a.return = p, a);
    }
    function u(p, a, h, E) {
      var A = h.type;
      return A === de ? x(p, a, h.props.children, E, h.key) : a !== null && (a.elementType === A || typeof A == "object" && A !== null && A.$$typeof === Ie && au(A) === a.type) ? (E = l(a, h.props), E.ref = dr(p, a, h), E.return = p, E) : (E = zl(h.type, h.key, h.props, null, p.mode, E), E.ref = dr(p, a, h), E.return = p, E);
    }
    function m(p, a, h, E) {
      return a === null || a.tag !== 4 || a.stateNode.containerInfo !== h.containerInfo || a.stateNode.implementation !== h.implementation ? (a = Ni(h, p.mode, E), a.return = p, a) : (a = l(a, h.children || []), a.return = p, a);
    }
    function x(p, a, h, E, A) {
      return a === null || a.tag !== 7 ? (a = hn(h, p.mode, E, A), a.return = p, a) : (a = l(a, h), a.return = p, a);
    }
    function S(p, a, h) {
      if (typeof a == "string" && a !== "" || typeof a == "number") return a = Ei("" + a, p.mode, h), a.return = p, a;
      if (typeof a == "object" && a !== null) {
        switch (a.$$typeof) {
          case ee:
            return h = zl(a.type, a.key, a.props, null, p.mode, h), h.ref = dr(p, null, a), h.return = p, h;
          case ce:
            return a = Ni(a, p.mode, h), a.return = p, a;
          case Ie:
            var E = a._init;
            return S(p, E(a._payload), h);
        }
        if (Bn(a) || H(a)) return a = hn(a, p.mode, h, null), a.return = p, a;
        ll(p, a);
      }
      return null;
    }
    function y(p, a, h, E) {
      var A = a !== null ? a.key : null;
      if (typeof h == "string" && h !== "" || typeof h == "number") return A !== null ? null : s(p, a, "" + h, E);
      if (typeof h == "object" && h !== null) {
        switch (h.$$typeof) {
          case ee:
            return h.key === A ? u(p, a, h, E) : null;
          case ce:
            return h.key === A ? m(p, a, h, E) : null;
          case Ie:
            return A = h._init, y(p, a, A(h._payload), E);
        }
        if (Bn(h) || H(h)) return A !== null ? null : x(p, a, h, E, null);
        ll(p, h);
      }
      return null;
    }
    function M(p, a, h, E, A) {
      if (typeof E == "string" && E !== "" || typeof E == "number") return p = p.get(h) || null, s(a, p, "" + E, A);
      if (typeof E == "object" && E !== null) {
        switch (E.$$typeof) {
          case ee:
            return p = p.get(E.key === null ? h : E.key) || null, u(a, p, E, A);
          case ce:
            return p = p.get(E.key === null ? h : E.key) || null, m(a, p, E, A);
          case Ie:
            var B = E._init;
            return M(p, a, h, B(E._payload), A);
        }
        if (Bn(E) || H(E)) return p = p.get(h) || null, x(a, p, E, A, null);
        ll(a, E);
      }
      return null;
    }
    function D(p, a, h, E) {
      for (var A = null, B = null, W = a, Y = a = 0, Fe = null; W !== null && Y < h.length; Y++) {
        W.index > Y ? (Fe = W, W = null) : Fe = W.sibling;
        var ae = y(p, W, h[Y], E);
        if (ae === null) {
          W === null && (W = Fe);
          break;
        }
        e && W && ae.alternate === null && t(p, W), a = o(ae, a, Y), B === null ? A = ae : B.sibling = ae, B = ae, W = Fe;
      }
      if (Y === h.length) return n(p, W), we && on(p, Y), A;
      if (W === null) {
        for (; Y < h.length; Y++) W = S(p, h[Y], E), W !== null && (a = o(W, a, Y), B === null ? A = W : B.sibling = W, B = W);
        return we && on(p, Y), A;
      }
      for (W = r(p, W); Y < h.length; Y++) Fe = M(W, p, Y, h[Y], E), Fe !== null && (e && Fe.alternate !== null && W.delete(Fe.key === null ? Y : Fe.key), a = o(Fe, a, Y), B === null ? A = Fe : B.sibling = Fe, B = Fe);
      return e && W.forEach(function(en) {
        return t(p, en);
      }), we && on(p, Y), A;
    }
    function I(p, a, h, E) {
      var A = H(h);
      if (typeof A != "function") throw Error(d(150));
      if (h = A.call(h), h == null) throw Error(d(151));
      for (var B = A = null, W = a, Y = a = 0, Fe = null, ae = h.next(); W !== null && !ae.done; Y++, ae = h.next()) {
        W.index > Y ? (Fe = W, W = null) : Fe = W.sibling;
        var en = y(p, W, ae.value, E);
        if (en === null) {
          W === null && (W = Fe);
          break;
        }
        e && W && en.alternate === null && t(p, W), a = o(en, a, Y), B === null ? A = en : B.sibling = en, B = en, W = Fe;
      }
      if (ae.done) return n(p, W), we && on(p, Y), A;
      if (W === null) {
        for (; !ae.done; Y++, ae = h.next()) ae = S(p, ae.value, E), ae !== null && (a = o(ae, a, Y), B === null ? A = ae : B.sibling = ae, B = ae);
        return we && on(p, Y), A;
      }
      for (W = r(p, W); !ae.done; Y++, ae = h.next()) ae = M(W, p, Y, ae.value, E), ae !== null && (e && ae.alternate !== null && W.delete(ae.key === null ? Y : ae.key), a = o(ae, a, Y), B === null ? A = ae : B.sibling = ae, B = ae);
      return e && W.forEach(function($f) {
        return t(p, $f);
      }), we && on(p, Y), A;
    }
    function je(p, a, h, E) {
      if (typeof h == "object" && h !== null && h.type === de && h.key === null && (h = h.props.children), typeof h == "object" && h !== null) {
        switch (h.$$typeof) {
          case ee:
            e: {
              for (var A = h.key, B = a; B !== null; ) {
                if (B.key === A) {
                  if (A = h.type, A === de) {
                    if (B.tag === 7) {
                      n(p, B.sibling), a = l(B, h.props.children), a.return = p, p = a;
                      break e;
                    }
                  } else if (B.elementType === A || typeof A == "object" && A !== null && A.$$typeof === Ie && au(A) === B.type) {
                    n(p, B.sibling), a = l(B, h.props), a.ref = dr(p, B, h), a.return = p, p = a;
                    break e;
                  }
                  n(p, B);
                  break;
                } else t(p, B);
                B = B.sibling;
              }
              h.type === de ? (a = hn(h.props.children, p.mode, E, h.key), a.return = p, p = a) : (E = zl(h.type, h.key, h.props, null, p.mode, E), E.ref = dr(p, a, h), E.return = p, p = E);
            }
            return i(p);
          case ce:
            e: {
              for (B = h.key; a !== null; ) {
                if (a.key === B) if (a.tag === 4 && a.stateNode.containerInfo === h.containerInfo && a.stateNode.implementation === h.implementation) {
                  n(p, a.sibling), a = l(a, h.children || []), a.return = p, p = a;
                  break e;
                } else {
                  n(p, a);
                  break;
                }
                else t(p, a);
                a = a.sibling;
              }
              a = Ni(h, p.mode, E), a.return = p, p = a;
            }
            return i(p);
          case Ie:
            return B = h._init, je(p, a, B(h._payload), E);
        }
        if (Bn(h)) return D(p, a, h, E);
        if (H(h)) return I(p, a, h, E);
        ll(p, h);
      }
      return typeof h == "string" && h !== "" || typeof h == "number" ? (h = "" + h, a !== null && a.tag === 6 ? (n(p, a.sibling), a = l(a, h), a.return = p, p = a) : (n(p, a), a = Ei(h, p.mode, E), a.return = p, p = a), i(p)) : n(p, a);
    }
    return je;
  }
  var Mn = cu(true), fu = cu(false), ol = Vt(null), il = null, Rn = null, Oo = null;
  function Fo() {
    Oo = Rn = il = null;
  }
  function Do(e) {
    var t = ol.current;
    xe(ol), e._currentValue = t;
  }
  function Io(e, t, n) {
    for (; e !== null; ) {
      var r = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function On(e, t) {
    il = e, Oo = Rn = null, e = e.dependencies, e !== null && e.firstContext !== null && ((e.lanes & t) !== 0 && (be = true), e.firstContext = null);
  }
  function ft(e) {
    var t = e._currentValue;
    if (Oo !== e) if (e = { context: e, memoizedValue: t, next: null }, Rn === null) {
      if (il === null) throw Error(d(308));
      Rn = e, il.dependencies = { lanes: 0, firstContext: e };
    } else Rn = Rn.next = e;
    return t;
  }
  var sn = null;
  function Ao(e) {
    sn === null ? sn = [e] : sn.push(e);
  }
  function du(e, t, n, r) {
    var l = t.interleaved;
    return l === null ? (n.next = n, Ao(t)) : (n.next = l.next, l.next = n), t.interleaved = n, Mt(e, r);
  }
  function Mt(e, t) {
    e.lanes |= t;
    var n = e.alternate;
    for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null; ) e.childLanes |= t, n = e.alternate, n !== null && (n.childLanes |= t), n = e, e = e.return;
    return n.tag === 3 ? n.stateNode : null;
  }
  var Kt = false;
  function Uo(e) {
    e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
  }
  function pu(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
  }
  function Rt(e, t) {
    return { eventTime: e, lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function Yt(e, t, n) {
    var r = e.updateQueue;
    if (r === null) return null;
    if (r = r.shared, (se & 2) !== 0) {
      var l = r.pending;
      return l === null ? t.next = t : (t.next = l.next, l.next = t), r.pending = t, Mt(e, n);
    }
    return l = r.interleaved, l === null ? (t.next = t, Ao(r)) : (t.next = l.next, l.next = t), r.interleaved = t, Mt(e, n);
  }
  function sl(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194240) !== 0)) {
      var r = t.lanes;
      r &= e.pendingLanes, n |= r, t.lanes = n, ql(e, n);
    }
  }
  function hu(e, t) {
    var n = e.updateQueue, r = e.alternate;
    if (r !== null && (r = r.updateQueue, n === r)) {
      var l = null, o = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var i = { eventTime: n.eventTime, lane: n.lane, tag: n.tag, payload: n.payload, callback: n.callback, next: null };
          o === null ? l = o = i : o = o.next = i, n = n.next;
        } while (n !== null);
        o === null ? l = o = t : o = o.next = t;
      } else l = o = t;
      n = { baseState: r.baseState, firstBaseUpdate: l, lastBaseUpdate: o, shared: r.shared, effects: r.effects }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  function ul(e, t, n, r) {
    var l = e.updateQueue;
    Kt = false;
    var o = l.firstBaseUpdate, i = l.lastBaseUpdate, s = l.shared.pending;
    if (s !== null) {
      l.shared.pending = null;
      var u = s, m = u.next;
      u.next = null, i === null ? o = m : i.next = m, i = u;
      var x = e.alternate;
      x !== null && (x = x.updateQueue, s = x.lastBaseUpdate, s !== i && (s === null ? x.firstBaseUpdate = m : s.next = m, x.lastBaseUpdate = u));
    }
    if (o !== null) {
      var S = l.baseState;
      i = 0, x = m = u = null, s = o;
      do {
        var y = s.lane, M = s.eventTime;
        if ((r & y) === y) {
          x !== null && (x = x.next = { eventTime: M, lane: 0, tag: s.tag, payload: s.payload, callback: s.callback, next: null });
          e: {
            var D = e, I = s;
            switch (y = t, M = n, I.tag) {
              case 1:
                if (D = I.payload, typeof D == "function") {
                  S = D.call(M, S, y);
                  break e;
                }
                S = D;
                break e;
              case 3:
                D.flags = D.flags & -65537 | 128;
              case 0:
                if (D = I.payload, y = typeof D == "function" ? D.call(M, S, y) : D, y == null) break e;
                S = O({}, S, y);
                break e;
              case 2:
                Kt = true;
            }
          }
          s.callback !== null && s.lane !== 0 && (e.flags |= 64, y = l.effects, y === null ? l.effects = [s] : y.push(s));
        } else M = { eventTime: M, lane: y, tag: s.tag, payload: s.payload, callback: s.callback, next: null }, x === null ? (m = x = M, u = S) : x = x.next = M, i |= y;
        if (s = s.next, s === null) {
          if (s = l.shared.pending, s === null) break;
          y = s, s = y.next, y.next = null, l.lastBaseUpdate = y, l.shared.pending = null;
        }
      } while (true);
      if (x === null && (u = S), l.baseState = u, l.firstBaseUpdate = m, l.lastBaseUpdate = x, t = l.shared.interleaved, t !== null) {
        l = t;
        do
          i |= l.lane, l = l.next;
        while (l !== t);
      } else o === null && (l.shared.lanes = 0);
      cn |= i, e.lanes = i, e.memoizedState = S;
    }
  }
  function mu(e, t, n) {
    if (e = t.effects, t.effects = null, e !== null) for (t = 0; t < e.length; t++) {
      var r = e[t], l = r.callback;
      if (l !== null) {
        if (r.callback = null, r = n, typeof l != "function") throw Error(d(191, l));
        l.call(r);
      }
    }
  }
  var pr = {}, Nt = Vt(pr), hr = Vt(pr), mr = Vt(pr);
  function un(e) {
    if (e === pr) throw Error(d(174));
    return e;
  }
  function $o(e, t) {
    switch (ve(mr, t), ve(hr, e), ve(Nt, pr), e = t.nodeType, e) {
      case 9:
      case 11:
        t = (t = t.documentElement) ? t.namespaceURI : $l(null, "");
        break;
      default:
        e = e === 8 ? t.parentNode : t, t = e.namespaceURI || null, e = e.tagName, t = $l(t, e);
    }
    xe(Nt), ve(Nt, t);
  }
  function Fn() {
    xe(Nt), xe(hr), xe(mr);
  }
  function vu(e) {
    un(mr.current);
    var t = un(Nt.current), n = $l(t, e.type);
    t !== n && (ve(hr, e), ve(Nt, n));
  }
  function Bo(e) {
    hr.current === e && (xe(Nt), xe(hr));
  }
  var ke = Vt(0);
  function al(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || n.data === "$?" || n.data === "$!")) return t;
      } else if (t.tag === 19 && t.memoizedProps.revealOrder !== void 0) {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var Wo = [];
  function Vo() {
    for (var e = 0; e < Wo.length; e++) Wo[e]._workInProgressVersionPrimary = null;
    Wo.length = 0;
  }
  var cl = ne.ReactCurrentDispatcher, Ho = ne.ReactCurrentBatchConfig, an = 0, Se = null, Le = null, Re = null, fl = false, vr = false, gr = 0, uf = 0;
  function Ve() {
    throw Error(d(321));
  }
  function Qo(e, t) {
    if (t === null) return false;
    for (var n = 0; n < t.length && n < e.length; n++) if (!vt(e[n], t[n])) return false;
    return true;
  }
  function Ko(e, t, n, r, l, o) {
    if (an = o, Se = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, cl.current = e === null || e.memoizedState === null ? df : pf, e = n(r, l), vr) {
      o = 0;
      do {
        if (vr = false, gr = 0, 25 <= o) throw Error(d(301));
        o += 1, Re = Le = null, t.updateQueue = null, cl.current = hf, e = n(r, l);
      } while (vr);
    }
    if (cl.current = hl, t = Le !== null && Le.next !== null, an = 0, Re = Le = Se = null, fl = false, t) throw Error(d(300));
    return e;
  }
  function Yo() {
    var e = gr !== 0;
    return gr = 0, e;
  }
  function jt() {
    var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return Re === null ? Se.memoizedState = Re = e : Re = Re.next = e, Re;
  }
  function dt() {
    if (Le === null) {
      var e = Se.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Le.next;
    var t = Re === null ? Se.memoizedState : Re.next;
    if (t !== null) Re = t, Le = e;
    else {
      if (e === null) throw Error(d(310));
      Le = e, e = { memoizedState: Le.memoizedState, baseState: Le.baseState, baseQueue: Le.baseQueue, queue: Le.queue, next: null }, Re === null ? Se.memoizedState = Re = e : Re = Re.next = e;
    }
    return Re;
  }
  function yr(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Go(e) {
    var t = dt(), n = t.queue;
    if (n === null) throw Error(d(311));
    n.lastRenderedReducer = e;
    var r = Le, l = r.baseQueue, o = n.pending;
    if (o !== null) {
      if (l !== null) {
        var i = l.next;
        l.next = o.next, o.next = i;
      }
      r.baseQueue = l = o, n.pending = null;
    }
    if (l !== null) {
      o = l.next, r = r.baseState;
      var s = i = null, u = null, m = o;
      do {
        var x = m.lane;
        if ((an & x) === x) u !== null && (u = u.next = { lane: 0, action: m.action, hasEagerState: m.hasEagerState, eagerState: m.eagerState, next: null }), r = m.hasEagerState ? m.eagerState : e(r, m.action);
        else {
          var S = { lane: x, action: m.action, hasEagerState: m.hasEagerState, eagerState: m.eagerState, next: null };
          u === null ? (s = u = S, i = r) : u = u.next = S, Se.lanes |= x, cn |= x;
        }
        m = m.next;
      } while (m !== null && m !== o);
      u === null ? i = r : u.next = s, vt(r, t.memoizedState) || (be = true), t.memoizedState = r, t.baseState = i, t.baseQueue = u, n.lastRenderedState = r;
    }
    if (e = n.interleaved, e !== null) {
      l = e;
      do
        o = l.lane, Se.lanes |= o, cn |= o, l = l.next;
      while (l !== e);
    } else l === null && (n.lanes = 0);
    return [t.memoizedState, n.dispatch];
  }
  function Xo(e) {
    var t = dt(), n = t.queue;
    if (n === null) throw Error(d(311));
    n.lastRenderedReducer = e;
    var r = n.dispatch, l = n.pending, o = t.memoizedState;
    if (l !== null) {
      n.pending = null;
      var i = l = l.next;
      do
        o = e(o, i.action), i = i.next;
      while (i !== l);
      vt(o, t.memoizedState) || (be = true), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
    }
    return [o, r];
  }
  function gu() {
  }
  function yu(e, t) {
    var n = Se, r = dt(), l = t(), o = !vt(r.memoizedState, l);
    if (o && (r.memoizedState = l, be = true), r = r.queue, Zo(ku.bind(null, n, r, e), [e]), r.getSnapshot !== t || o || Re !== null && Re.memoizedState.tag & 1) {
      if (n.flags |= 2048, xr(9, wu.bind(null, n, r, l, t), void 0, null), Oe === null) throw Error(d(349));
      (an & 30) !== 0 || xu(n, t, l);
    }
    return l;
  }
  function xu(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = Se.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, Se.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function wu(e, t, n, r) {
    t.value = n, t.getSnapshot = r, Su(t) && Cu(e);
  }
  function ku(e, t, n) {
    return n(function() {
      Su(t) && Cu(e);
    });
  }
  function Su(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !vt(e, n);
    } catch {
      return true;
    }
  }
  function Cu(e) {
    var t = Mt(e, 1);
    t !== null && kt(t, e, 1, -1);
  }
  function Eu(e) {
    var t = jt();
    return typeof e == "function" && (e = e()), t.memoizedState = t.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: yr, lastRenderedState: e }, t.queue = e, e = e.dispatch = ff.bind(null, Se, e), [t.memoizedState, e];
  }
  function xr(e, t, n, r) {
    return e = { tag: e, create: t, destroy: n, deps: r, next: null }, t = Se.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, Se.updateQueue = t, t.lastEffect = e.next = e) : (n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e)), e;
  }
  function Nu() {
    return dt().memoizedState;
  }
  function dl(e, t, n, r) {
    var l = jt();
    Se.flags |= e, l.memoizedState = xr(1 | t, n, void 0, r === void 0 ? null : r);
  }
  function pl(e, t, n, r) {
    var l = dt();
    r = r === void 0 ? null : r;
    var o = void 0;
    if (Le !== null) {
      var i = Le.memoizedState;
      if (o = i.destroy, r !== null && Qo(r, i.deps)) {
        l.memoizedState = xr(t, n, o, r);
        return;
      }
    }
    Se.flags |= e, l.memoizedState = xr(1 | t, n, o, r);
  }
  function ju(e, t) {
    return dl(8390656, 8, e, t);
  }
  function Zo(e, t) {
    return pl(2048, 8, e, t);
  }
  function _u(e, t) {
    return pl(4, 2, e, t);
  }
  function zu(e, t) {
    return pl(4, 4, e, t);
  }
  function Pu(e, t) {
    if (typeof t == "function") return e = e(), t(e), function() {
      t(null);
    };
    if (t != null) return e = e(), t.current = e, function() {
      t.current = null;
    };
  }
  function Lu(e, t, n) {
    return n = n != null ? n.concat([e]) : null, pl(4, 4, Pu.bind(null, t, e), n);
  }
  function Jo() {
  }
  function Tu(e, t) {
    var n = dt();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Qo(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
  }
  function Mu(e, t) {
    var n = dt();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Qo(t, r[1]) ? r[0] : (e = e(), n.memoizedState = [e, t], e);
  }
  function Ru(e, t, n) {
    return (an & 21) === 0 ? (e.baseState && (e.baseState = false, be = true), e.memoizedState = n) : (vt(n, t) || (n = as(), Se.lanes |= n, cn |= n, e.baseState = true), t);
  }
  function af(e, t) {
    var n = fe;
    fe = n !== 0 && 4 > n ? n : 4, e(true);
    var r = Ho.transition;
    Ho.transition = {};
    try {
      e(false), t();
    } finally {
      fe = n, Ho.transition = r;
    }
  }
  function Ou() {
    return dt().memoizedState;
  }
  function cf(e, t, n) {
    var r = Jt(e);
    if (n = { lane: r, action: n, hasEagerState: false, eagerState: null, next: null }, Fu(e)) Du(t, n);
    else if (n = du(e, t, n, r), n !== null) {
      var l = Xe();
      kt(n, e, r, l), Iu(n, t, r);
    }
  }
  function ff(e, t, n) {
    var r = Jt(e), l = { lane: r, action: n, hasEagerState: false, eagerState: null, next: null };
    if (Fu(e)) Du(t, l);
    else {
      var o = e.alternate;
      if (e.lanes === 0 && (o === null || o.lanes === 0) && (o = t.lastRenderedReducer, o !== null)) try {
        var i = t.lastRenderedState, s = o(i, n);
        if (l.hasEagerState = true, l.eagerState = s, vt(s, i)) {
          var u = t.interleaved;
          u === null ? (l.next = l, Ao(t)) : (l.next = u.next, u.next = l), t.interleaved = l;
          return;
        }
      } catch {
      } finally {
      }
      n = du(e, t, l, r), n !== null && (l = Xe(), kt(n, e, r, l), Iu(n, t, r));
    }
  }
  function Fu(e) {
    var t = e.alternate;
    return e === Se || t !== null && t === Se;
  }
  function Du(e, t) {
    vr = fl = true;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function Iu(e, t, n) {
    if ((n & 4194240) !== 0) {
      var r = t.lanes;
      r &= e.pendingLanes, n |= r, t.lanes = n, ql(e, n);
    }
  }
  var hl = { readContext: ft, useCallback: Ve, useContext: Ve, useEffect: Ve, useImperativeHandle: Ve, useInsertionEffect: Ve, useLayoutEffect: Ve, useMemo: Ve, useReducer: Ve, useRef: Ve, useState: Ve, useDebugValue: Ve, useDeferredValue: Ve, useTransition: Ve, useMutableSource: Ve, useSyncExternalStore: Ve, useId: Ve, unstable_isNewReconciler: false }, df = { readContext: ft, useCallback: function(e, t) {
    return jt().memoizedState = [e, t === void 0 ? null : t], e;
  }, useContext: ft, useEffect: ju, useImperativeHandle: function(e, t, n) {
    return n = n != null ? n.concat([e]) : null, dl(4194308, 4, Pu.bind(null, t, e), n);
  }, useLayoutEffect: function(e, t) {
    return dl(4194308, 4, e, t);
  }, useInsertionEffect: function(e, t) {
    return dl(4, 2, e, t);
  }, useMemo: function(e, t) {
    var n = jt();
    return t = t === void 0 ? null : t, e = e(), n.memoizedState = [e, t], e;
  }, useReducer: function(e, t, n) {
    var r = jt();
    return t = n !== void 0 ? n(t) : t, r.memoizedState = r.baseState = t, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: t }, r.queue = e, e = e.dispatch = cf.bind(null, Se, e), [r.memoizedState, e];
  }, useRef: function(e) {
    var t = jt();
    return e = { current: e }, t.memoizedState = e;
  }, useState: Eu, useDebugValue: Jo, useDeferredValue: function(e) {
    return jt().memoizedState = e;
  }, useTransition: function() {
    var e = Eu(false), t = e[0];
    return e = af.bind(null, e[1]), jt().memoizedState = e, [t, e];
  }, useMutableSource: function() {
  }, useSyncExternalStore: function(e, t, n) {
    var r = Se, l = jt();
    if (we) {
      if (n === void 0) throw Error(d(407));
      n = n();
    } else {
      if (n = t(), Oe === null) throw Error(d(349));
      (an & 30) !== 0 || xu(r, t, n);
    }
    l.memoizedState = n;
    var o = { value: n, getSnapshot: t };
    return l.queue = o, ju(ku.bind(null, r, o, e), [e]), r.flags |= 2048, xr(9, wu.bind(null, r, o, n, t), void 0, null), n;
  }, useId: function() {
    var e = jt(), t = Oe.identifierPrefix;
    if (we) {
      var n = Tt, r = Lt;
      n = (r & ~(1 << 32 - mt(r) - 1)).toString(32) + n, t = ":" + t + "R" + n, n = gr++, 0 < n && (t += "H" + n.toString(32)), t += ":";
    } else n = uf++, t = ":" + t + "r" + n.toString(32) + ":";
    return e.memoizedState = t;
  }, unstable_isNewReconciler: false }, pf = { readContext: ft, useCallback: Tu, useContext: ft, useEffect: Zo, useImperativeHandle: Lu, useInsertionEffect: _u, useLayoutEffect: zu, useMemo: Mu, useReducer: Go, useRef: Nu, useState: function() {
    return Go(yr);
  }, useDebugValue: Jo, useDeferredValue: function(e) {
    var t = dt();
    return Ru(t, Le.memoizedState, e);
  }, useTransition: function() {
    var e = Go(yr)[0], t = dt().memoizedState;
    return [e, t];
  }, useMutableSource: gu, useSyncExternalStore: yu, useId: Ou, unstable_isNewReconciler: false }, hf = { readContext: ft, useCallback: Tu, useContext: ft, useEffect: Zo, useImperativeHandle: Lu, useInsertionEffect: _u, useLayoutEffect: zu, useMemo: Mu, useReducer: Xo, useRef: Nu, useState: function() {
    return Xo(yr);
  }, useDebugValue: Jo, useDeferredValue: function(e) {
    var t = dt();
    return Le === null ? t.memoizedState = e : Ru(t, Le.memoizedState, e);
  }, useTransition: function() {
    var e = Xo(yr)[0], t = dt().memoizedState;
    return [e, t];
  }, useMutableSource: gu, useSyncExternalStore: yu, useId: Ou, unstable_isNewReconciler: false };
  function yt(e, t) {
    if (e && e.defaultProps) {
      t = O({}, t), e = e.defaultProps;
      for (var n in e) t[n] === void 0 && (t[n] = e[n]);
      return t;
    }
    return t;
  }
  function qo(e, t, n, r) {
    t = e.memoizedState, n = n(r, t), n = n == null ? t : O({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var ml = { isMounted: function(e) {
    return (e = e._reactInternals) ? tn(e) === e : false;
  }, enqueueSetState: function(e, t, n) {
    e = e._reactInternals;
    var r = Xe(), l = Jt(e), o = Rt(r, l);
    o.payload = t, n != null && (o.callback = n), t = Yt(e, o, l), t !== null && (kt(t, e, l, r), sl(t, e, l));
  }, enqueueReplaceState: function(e, t, n) {
    e = e._reactInternals;
    var r = Xe(), l = Jt(e), o = Rt(r, l);
    o.tag = 1, o.payload = t, n != null && (o.callback = n), t = Yt(e, o, l), t !== null && (kt(t, e, l, r), sl(t, e, l));
  }, enqueueForceUpdate: function(e, t) {
    e = e._reactInternals;
    var n = Xe(), r = Jt(e), l = Rt(n, r);
    l.tag = 2, t != null && (l.callback = t), t = Yt(e, l, r), t !== null && (kt(t, e, r, n), sl(t, e, r));
  } };
  function Au(e, t, n, r, l, o, i) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, o, i) : t.prototype && t.prototype.isPureReactComponent ? !or(n, r) || !or(l, o) : true;
  }
  function Uu(e, t, n) {
    var r = false, l = Ht, o = t.contextType;
    return typeof o == "object" && o !== null ? o = ft(o) : (l = qe(t) ? rn : We.current, r = t.contextTypes, o = (r = r != null) ? zn(e, l) : Ht), t = new t(n, o), e.memoizedState = t.state !== null && t.state !== void 0 ? t.state : null, t.updater = ml, e.stateNode = t, t._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = l, e.__reactInternalMemoizedMaskedChildContext = o), t;
  }
  function $u(e, t, n, r) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && ml.enqueueReplaceState(t, t.state, null);
  }
  function bo(e, t, n, r) {
    var l = e.stateNode;
    l.props = n, l.state = e.memoizedState, l.refs = {}, Uo(e);
    var o = t.contextType;
    typeof o == "object" && o !== null ? l.context = ft(o) : (o = qe(t) ? rn : We.current, l.context = zn(e, o)), l.state = e.memoizedState, o = t.getDerivedStateFromProps, typeof o == "function" && (qo(e, t, o, n), l.state = e.memoizedState), typeof t.getDerivedStateFromProps == "function" || typeof l.getSnapshotBeforeUpdate == "function" || typeof l.UNSAFE_componentWillMount != "function" && typeof l.componentWillMount != "function" || (t = l.state, typeof l.componentWillMount == "function" && l.componentWillMount(), typeof l.UNSAFE_componentWillMount == "function" && l.UNSAFE_componentWillMount(), t !== l.state && ml.enqueueReplaceState(l, l.state, null), ul(e, n, l, r), l.state = e.memoizedState), typeof l.componentDidMount == "function" && (e.flags |= 4194308);
  }
  function Dn(e, t) {
    try {
      var n = "", r = t;
      do
        n += J(r), r = r.return;
      while (r);
      var l = n;
    } catch (o) {
      l = `
Error generating stack: ` + o.message + `
` + o.stack;
    }
    return { value: e, source: t, stack: l, digest: null };
  }
  function ei(e, t, n) {
    return { value: e, source: null, stack: n ?? null, digest: t ?? null };
  }
  function ti(e, t) {
    try {
      console.error(t.value);
    } catch (n) {
      setTimeout(function() {
        throw n;
      });
    }
  }
  var mf = typeof WeakMap == "function" ? WeakMap : Map;
  function Bu(e, t, n) {
    n = Rt(-1, n), n.tag = 3, n.payload = { element: null };
    var r = t.value;
    return n.callback = function() {
      Sl || (Sl = true, vi = r), ti(e, t);
    }, n;
  }
  function Wu(e, t, n) {
    n = Rt(-1, n), n.tag = 3;
    var r = e.type.getDerivedStateFromError;
    if (typeof r == "function") {
      var l = t.value;
      n.payload = function() {
        return r(l);
      }, n.callback = function() {
        ti(e, t);
      };
    }
    var o = e.stateNode;
    return o !== null && typeof o.componentDidCatch == "function" && (n.callback = function() {
      ti(e, t), typeof r != "function" && (Xt === null ? Xt = /* @__PURE__ */ new Set([this]) : Xt.add(this));
      var i = t.stack;
      this.componentDidCatch(t.value, { componentStack: i !== null ? i : "" });
    }), n;
  }
  function Vu(e, t, n) {
    var r = e.pingCache;
    if (r === null) {
      r = e.pingCache = new mf();
      var l = /* @__PURE__ */ new Set();
      r.set(t, l);
    } else l = r.get(t), l === void 0 && (l = /* @__PURE__ */ new Set(), r.set(t, l));
    l.has(n) || (l.add(n), e = Pf.bind(null, e, t, n), t.then(e, e));
  }
  function Hu(e) {
    do {
      var t;
      if ((t = e.tag === 13) && (t = e.memoizedState, t = t !== null ? t.dehydrated !== null : true), t) return e;
      e = e.return;
    } while (e !== null);
    return null;
  }
  function Qu(e, t, n, r, l) {
    return (e.mode & 1) === 0 ? (e === t ? e.flags |= 65536 : (e.flags |= 128, n.flags |= 131072, n.flags &= -52805, n.tag === 1 && (n.alternate === null ? n.tag = 17 : (t = Rt(-1, 1), t.tag = 2, Yt(n, t, 1))), n.lanes |= 1), e) : (e.flags |= 65536, e.lanes = l, e);
  }
  var vf = ne.ReactCurrentOwner, be = false;
  function Ge(e, t, n, r) {
    t.child = e === null ? fu(t, null, n, r) : Mn(t, e.child, n, r);
  }
  function Ku(e, t, n, r, l) {
    n = n.render;
    var o = t.ref;
    return On(t, l), r = Ko(e, t, n, r, o, l), n = Yo(), e !== null && !be ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l, Ot(e, t, l)) : (we && n && Po(t), t.flags |= 1, Ge(e, t, r, l), t.child);
  }
  function Yu(e, t, n, r, l) {
    if (e === null) {
      var o = n.type;
      return typeof o == "function" && !Ci(o) && o.defaultProps === void 0 && n.compare === null && n.defaultProps === void 0 ? (t.tag = 15, t.type = o, Gu(e, t, o, r, l)) : (e = zl(n.type, null, r, t, t.mode, l), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (o = e.child, (e.lanes & l) === 0) {
      var i = o.memoizedProps;
      if (n = n.compare, n = n !== null ? n : or, n(i, r) && e.ref === t.ref) return Ot(e, t, l);
    }
    return t.flags |= 1, e = bt(o, r), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Gu(e, t, n, r, l) {
    if (e !== null) {
      var o = e.memoizedProps;
      if (or(o, r) && e.ref === t.ref) if (be = false, t.pendingProps = r = o, (e.lanes & l) !== 0) (e.flags & 131072) !== 0 && (be = true);
      else return t.lanes = e.lanes, Ot(e, t, l);
    }
    return ni(e, t, n, r, l);
  }
  function Xu(e, t, n) {
    var r = t.pendingProps, l = r.children, o = e !== null ? e.memoizedState : null;
    if (r.mode === "hidden") if ((t.mode & 1) === 0) t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, ve(An, st), st |= n;
    else {
      if ((n & 1073741824) === 0) return e = o !== null ? o.baseLanes | n : n, t.lanes = t.childLanes = 1073741824, t.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, t.updateQueue = null, ve(An, st), st |= e, null;
      t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = o !== null ? o.baseLanes : n, ve(An, st), st |= r;
    }
    else o !== null ? (r = o.baseLanes | n, t.memoizedState = null) : r = n, ve(An, st), st |= r;
    return Ge(e, t, l, n), t.child;
  }
  function Zu(e, t) {
    var n = t.ref;
    (e === null && n !== null || e !== null && e.ref !== n) && (t.flags |= 512, t.flags |= 2097152);
  }
  function ni(e, t, n, r, l) {
    var o = qe(n) ? rn : We.current;
    return o = zn(t, o), On(t, l), n = Ko(e, t, n, r, o, l), r = Yo(), e !== null && !be ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l, Ot(e, t, l)) : (we && r && Po(t), t.flags |= 1, Ge(e, t, n, l), t.child);
  }
  function Ju(e, t, n, r, l) {
    if (qe(n)) {
      var o = true;
      br(t);
    } else o = false;
    if (On(t, l), t.stateNode === null) gl(e, t), Uu(t, n, r), bo(t, n, r, l), r = true;
    else if (e === null) {
      var i = t.stateNode, s = t.memoizedProps;
      i.props = s;
      var u = i.context, m = n.contextType;
      typeof m == "object" && m !== null ? m = ft(m) : (m = qe(n) ? rn : We.current, m = zn(t, m));
      var x = n.getDerivedStateFromProps, S = typeof x == "function" || typeof i.getSnapshotBeforeUpdate == "function";
      S || typeof i.UNSAFE_componentWillReceiveProps != "function" && typeof i.componentWillReceiveProps != "function" || (s !== r || u !== m) && $u(t, i, r, m), Kt = false;
      var y = t.memoizedState;
      i.state = y, ul(t, r, i, l), u = t.memoizedState, s !== r || y !== u || Je.current || Kt ? (typeof x == "function" && (qo(t, n, x, r), u = t.memoizedState), (s = Kt || Au(t, n, s, r, y, u, m)) ? (S || typeof i.UNSAFE_componentWillMount != "function" && typeof i.componentWillMount != "function" || (typeof i.componentWillMount == "function" && i.componentWillMount(), typeof i.UNSAFE_componentWillMount == "function" && i.UNSAFE_componentWillMount()), typeof i.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof i.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = u), i.props = r, i.state = u, i.context = m, r = s) : (typeof i.componentDidMount == "function" && (t.flags |= 4194308), r = false);
    } else {
      i = t.stateNode, pu(e, t), s = t.memoizedProps, m = t.type === t.elementType ? s : yt(t.type, s), i.props = m, S = t.pendingProps, y = i.context, u = n.contextType, typeof u == "object" && u !== null ? u = ft(u) : (u = qe(n) ? rn : We.current, u = zn(t, u));
      var M = n.getDerivedStateFromProps;
      (x = typeof M == "function" || typeof i.getSnapshotBeforeUpdate == "function") || typeof i.UNSAFE_componentWillReceiveProps != "function" && typeof i.componentWillReceiveProps != "function" || (s !== S || y !== u) && $u(t, i, r, u), Kt = false, y = t.memoizedState, i.state = y, ul(t, r, i, l);
      var D = t.memoizedState;
      s !== S || y !== D || Je.current || Kt ? (typeof M == "function" && (qo(t, n, M, r), D = t.memoizedState), (m = Kt || Au(t, n, m, r, y, D, u) || false) ? (x || typeof i.UNSAFE_componentWillUpdate != "function" && typeof i.componentWillUpdate != "function" || (typeof i.componentWillUpdate == "function" && i.componentWillUpdate(r, D, u), typeof i.UNSAFE_componentWillUpdate == "function" && i.UNSAFE_componentWillUpdate(r, D, u)), typeof i.componentDidUpdate == "function" && (t.flags |= 4), typeof i.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof i.componentDidUpdate != "function" || s === e.memoizedProps && y === e.memoizedState || (t.flags |= 4), typeof i.getSnapshotBeforeUpdate != "function" || s === e.memoizedProps && y === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = D), i.props = r, i.state = D, i.context = u, r = m) : (typeof i.componentDidUpdate != "function" || s === e.memoizedProps && y === e.memoizedState || (t.flags |= 4), typeof i.getSnapshotBeforeUpdate != "function" || s === e.memoizedProps && y === e.memoizedState || (t.flags |= 1024), r = false);
    }
    return ri(e, t, n, r, o, l);
  }
  function ri(e, t, n, r, l, o) {
    Zu(e, t);
    var i = (t.flags & 128) !== 0;
    if (!r && !i) return l && nu(t, n, false), Ot(e, t, o);
    r = t.stateNode, vf.current = t;
    var s = i && typeof n.getDerivedStateFromError != "function" ? null : r.render();
    return t.flags |= 1, e !== null && i ? (t.child = Mn(t, e.child, null, o), t.child = Mn(t, null, s, o)) : Ge(e, t, s, o), t.memoizedState = r.state, l && nu(t, n, true), t.child;
  }
  function qu(e) {
    var t = e.stateNode;
    t.pendingContext ? eu(e, t.pendingContext, t.pendingContext !== t.context) : t.context && eu(e, t.context, false), $o(e, t.containerInfo);
  }
  function bu(e, t, n, r, l) {
    return Tn(), Ro(l), t.flags |= 256, Ge(e, t, n, r), t.child;
  }
  var li = { dehydrated: null, treeContext: null, retryLane: 0 };
  function oi(e) {
    return { baseLanes: e, cachePool: null, transitions: null };
  }
  function ea(e, t, n) {
    var r = t.pendingProps, l = ke.current, o = false, i = (t.flags & 128) !== 0, s;
    if ((s = i) || (s = e !== null && e.memoizedState === null ? false : (l & 2) !== 0), s ? (o = true, t.flags &= -129) : (e === null || e.memoizedState !== null) && (l |= 1), ve(ke, l & 1), e === null) return Mo(t), e = t.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? ((t.mode & 1) === 0 ? t.lanes = 1 : e.data === "$!" ? t.lanes = 8 : t.lanes = 1073741824, null) : (i = r.children, e = r.fallback, o ? (r = t.mode, o = t.child, i = { mode: "hidden", children: i }, (r & 1) === 0 && o !== null ? (o.childLanes = 0, o.pendingProps = i) : o = Pl(i, r, 0, null), e = hn(e, r, n, null), o.return = t, e.return = t, o.sibling = e, t.child = o, t.child.memoizedState = oi(n), t.memoizedState = li, e) : ii(t, i));
    if (l = e.memoizedState, l !== null && (s = l.dehydrated, s !== null)) return gf(e, t, i, r, s, l, n);
    if (o) {
      o = r.fallback, i = t.mode, l = e.child, s = l.sibling;
      var u = { mode: "hidden", children: r.children };
      return (i & 1) === 0 && t.child !== l ? (r = t.child, r.childLanes = 0, r.pendingProps = u, t.deletions = null) : (r = bt(l, u), r.subtreeFlags = l.subtreeFlags & 14680064), s !== null ? o = bt(s, o) : (o = hn(o, i, n, null), o.flags |= 2), o.return = t, r.return = t, r.sibling = o, t.child = r, r = o, o = t.child, i = e.child.memoizedState, i = i === null ? oi(n) : { baseLanes: i.baseLanes | n, cachePool: null, transitions: i.transitions }, o.memoizedState = i, o.childLanes = e.childLanes & ~n, t.memoizedState = li, r;
    }
    return o = e.child, e = o.sibling, r = bt(o, { mode: "visible", children: r.children }), (t.mode & 1) === 0 && (r.lanes = n), r.return = t, r.sibling = null, e !== null && (n = t.deletions, n === null ? (t.deletions = [e], t.flags |= 16) : n.push(e)), t.child = r, t.memoizedState = null, r;
  }
  function ii(e, t) {
    return t = Pl({ mode: "visible", children: t }, e.mode, 0, null), t.return = e, e.child = t;
  }
  function vl(e, t, n, r) {
    return r !== null && Ro(r), Mn(t, e.child, null, n), e = ii(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
  }
  function gf(e, t, n, r, l, o, i) {
    if (n) return t.flags & 256 ? (t.flags &= -257, r = ei(Error(d(422))), vl(e, t, i, r)) : t.memoizedState !== null ? (t.child = e.child, t.flags |= 128, null) : (o = r.fallback, l = t.mode, r = Pl({ mode: "visible", children: r.children }, l, 0, null), o = hn(o, l, i, null), o.flags |= 2, r.return = t, o.return = t, r.sibling = o, t.child = r, (t.mode & 1) !== 0 && Mn(t, e.child, null, i), t.child.memoizedState = oi(i), t.memoizedState = li, o);
    if ((t.mode & 1) === 0) return vl(e, t, i, null);
    if (l.data === "$!") {
      if (r = l.nextSibling && l.nextSibling.dataset, r) var s = r.dgst;
      return r = s, o = Error(d(419)), r = ei(o, r, void 0), vl(e, t, i, r);
    }
    if (s = (i & e.childLanes) !== 0, be || s) {
      if (r = Oe, r !== null) {
        switch (i & -i) {
          case 4:
            l = 2;
            break;
          case 16:
            l = 8;
            break;
          case 64:
          case 128:
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
          case 67108864:
            l = 32;
            break;
          case 536870912:
            l = 268435456;
            break;
          default:
            l = 0;
        }
        l = (l & (r.suspendedLanes | i)) !== 0 ? 0 : l, l !== 0 && l !== o.retryLane && (o.retryLane = l, Mt(e, l), kt(r, e, l, -1));
      }
      return Si(), r = ei(Error(d(421))), vl(e, t, i, r);
    }
    return l.data === "$?" ? (t.flags |= 128, t.child = e.child, t = Lf.bind(null, e), l._reactRetry = t, null) : (e = o.treeContext, it = Wt(l.nextSibling), ot = t, we = true, gt = null, e !== null && (at[ct++] = Lt, at[ct++] = Tt, at[ct++] = ln, Lt = e.id, Tt = e.overflow, ln = t), t = ii(t, r.children), t.flags |= 4096, t);
  }
  function ta(e, t, n) {
    e.lanes |= t;
    var r = e.alternate;
    r !== null && (r.lanes |= t), Io(e.return, t, n);
  }
  function si(e, t, n, r, l) {
    var o = e.memoizedState;
    o === null ? e.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: r, tail: n, tailMode: l } : (o.isBackwards = t, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = n, o.tailMode = l);
  }
  function na(e, t, n) {
    var r = t.pendingProps, l = r.revealOrder, o = r.tail;
    if (Ge(e, t, r.children, n), r = ke.current, (r & 2) !== 0) r = r & 1 | 2, t.flags |= 128;
    else {
      if (e !== null && (e.flags & 128) !== 0) e: for (e = t.child; e !== null; ) {
        if (e.tag === 13) e.memoizedState !== null && ta(e, n, t);
        else if (e.tag === 19) ta(e, n, t);
        else if (e.child !== null) {
          e.child.return = e, e = e.child;
          continue;
        }
        if (e === t) break e;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t) break e;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
      r &= 1;
    }
    if (ve(ke, r), (t.mode & 1) === 0) t.memoizedState = null;
    else switch (l) {
      case "forwards":
        for (n = t.child, l = null; n !== null; ) e = n.alternate, e !== null && al(e) === null && (l = n), n = n.sibling;
        n = l, n === null ? (l = t.child, t.child = null) : (l = n.sibling, n.sibling = null), si(t, false, l, n, o);
        break;
      case "backwards":
        for (n = null, l = t.child, t.child = null; l !== null; ) {
          if (e = l.alternate, e !== null && al(e) === null) {
            t.child = l;
            break;
          }
          e = l.sibling, l.sibling = n, n = l, l = e;
        }
        si(t, true, n, null, o);
        break;
      case "together":
        si(t, false, null, null, void 0);
        break;
      default:
        t.memoizedState = null;
    }
    return t.child;
  }
  function gl(e, t) {
    (t.mode & 1) === 0 && e !== null && (e.alternate = null, t.alternate = null, t.flags |= 2);
  }
  function Ot(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), cn |= t.lanes, (n & t.childLanes) === 0) return null;
    if (e !== null && t.child !== e.child) throw Error(d(153));
    if (t.child !== null) {
      for (e = t.child, n = bt(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; ) e = e.sibling, n = n.sibling = bt(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function yf(e, t, n) {
    switch (t.tag) {
      case 3:
        qu(t), Tn();
        break;
      case 5:
        vu(t);
        break;
      case 1:
        qe(t.type) && br(t);
        break;
      case 4:
        $o(t, t.stateNode.containerInfo);
        break;
      case 10:
        var r = t.type._context, l = t.memoizedProps.value;
        ve(ol, r._currentValue), r._currentValue = l;
        break;
      case 13:
        if (r = t.memoizedState, r !== null) return r.dehydrated !== null ? (ve(ke, ke.current & 1), t.flags |= 128, null) : (n & t.child.childLanes) !== 0 ? ea(e, t, n) : (ve(ke, ke.current & 1), e = Ot(e, t, n), e !== null ? e.sibling : null);
        ve(ke, ke.current & 1);
        break;
      case 19:
        if (r = (n & t.childLanes) !== 0, (e.flags & 128) !== 0) {
          if (r) return na(e, t, n);
          t.flags |= 128;
        }
        if (l = t.memoizedState, l !== null && (l.rendering = null, l.tail = null, l.lastEffect = null), ve(ke, ke.current), r) break;
        return null;
      case 22:
      case 23:
        return t.lanes = 0, Xu(e, t, n);
    }
    return Ot(e, t, n);
  }
  var ra, ui, la, oa;
  ra = function(e, t) {
    for (var n = t.child; n !== null; ) {
      if (n.tag === 5 || n.tag === 6) e.appendChild(n.stateNode);
      else if (n.tag !== 4 && n.child !== null) {
        n.child.return = n, n = n.child;
        continue;
      }
      if (n === t) break;
      for (; n.sibling === null; ) {
        if (n.return === null || n.return === t) return;
        n = n.return;
      }
      n.sibling.return = n.return, n = n.sibling;
    }
  }, ui = function() {
  }, la = function(e, t, n, r) {
    var l = e.memoizedProps;
    if (l !== r) {
      e = t.stateNode, un(Nt.current);
      var o = null;
      switch (n) {
        case "input":
          l = ie(e, l), r = ie(e, r), o = [];
          break;
        case "select":
          l = O({}, l, { value: void 0 }), r = O({}, r, { value: void 0 }), o = [];
          break;
        case "textarea":
          l = Ul(e, l), r = Ul(e, r), o = [];
          break;
        default:
          typeof l.onClick != "function" && typeof r.onClick == "function" && (e.onclick = Zr);
      }
      Bl(n, r);
      var i;
      n = null;
      for (m in l) if (!r.hasOwnProperty(m) && l.hasOwnProperty(m) && l[m] != null) if (m === "style") {
        var s = l[m];
        for (i in s) s.hasOwnProperty(i) && (n || (n = {}), n[i] = "");
      } else m !== "dangerouslySetInnerHTML" && m !== "children" && m !== "suppressContentEditableWarning" && m !== "suppressHydrationWarning" && m !== "autoFocus" && (N.hasOwnProperty(m) ? o || (o = []) : (o = o || []).push(m, null));
      for (m in r) {
        var u = r[m];
        if (s = l != null ? l[m] : void 0, r.hasOwnProperty(m) && u !== s && (u != null || s != null)) if (m === "style") if (s) {
          for (i in s) !s.hasOwnProperty(i) || u && u.hasOwnProperty(i) || (n || (n = {}), n[i] = "");
          for (i in u) u.hasOwnProperty(i) && s[i] !== u[i] && (n || (n = {}), n[i] = u[i]);
        } else n || (o || (o = []), o.push(m, n)), n = u;
        else m === "dangerouslySetInnerHTML" ? (u = u ? u.__html : void 0, s = s ? s.__html : void 0, u != null && s !== u && (o = o || []).push(m, u)) : m === "children" ? typeof u != "string" && typeof u != "number" || (o = o || []).push(m, "" + u) : m !== "suppressContentEditableWarning" && m !== "suppressHydrationWarning" && (N.hasOwnProperty(m) ? (u != null && m === "onScroll" && ye("scroll", e), o || s === u || (o = [])) : (o = o || []).push(m, u));
      }
      n && (o = o || []).push("style", n);
      var m = o;
      (t.updateQueue = m) && (t.flags |= 4);
    }
  }, oa = function(e, t, n, r) {
    n !== r && (t.flags |= 4);
  };
  function wr(e, t) {
    if (!we) switch (e.tailMode) {
      case "hidden":
        t = e.tail;
        for (var n = null; t !== null; ) t.alternate !== null && (n = t), t = t.sibling;
        n === null ? e.tail = null : n.sibling = null;
        break;
      case "collapsed":
        n = e.tail;
        for (var r = null; n !== null; ) n.alternate !== null && (r = n), n = n.sibling;
        r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
    }
  }
  function He(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
    if (t) for (var l = e.child; l !== null; ) n |= l.lanes | l.childLanes, r |= l.subtreeFlags & 14680064, r |= l.flags & 14680064, l.return = e, l = l.sibling;
    else for (l = e.child; l !== null; ) n |= l.lanes | l.childLanes, r |= l.subtreeFlags, r |= l.flags, l.return = e, l = l.sibling;
    return e.subtreeFlags |= r, e.childLanes = n, t;
  }
  function xf(e, t, n) {
    var r = t.pendingProps;
    switch (Lo(t), t.tag) {
      case 2:
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return He(t), null;
      case 1:
        return qe(t.type) && qr(), He(t), null;
      case 3:
        return r = t.stateNode, Fn(), xe(Je), xe(We), Vo(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (rl(t) ? t.flags |= 4 : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, gt !== null && (xi(gt), gt = null))), ui(e, t), He(t), null;
      case 5:
        Bo(t);
        var l = un(mr.current);
        if (n = t.type, e !== null && t.stateNode != null) la(e, t, n, r, l), e.ref !== t.ref && (t.flags |= 512, t.flags |= 2097152);
        else {
          if (!r) {
            if (t.stateNode === null) throw Error(d(166));
            return He(t), null;
          }
          if (e = un(Nt.current), rl(t)) {
            r = t.stateNode, n = t.type;
            var o = t.memoizedProps;
            switch (r[Et] = t, r[cr] = o, e = (t.mode & 1) !== 0, n) {
              case "dialog":
                ye("cancel", r), ye("close", r);
                break;
              case "iframe":
              case "object":
              case "embed":
                ye("load", r);
                break;
              case "video":
              case "audio":
                for (l = 0; l < sr.length; l++) ye(sr[l], r);
                break;
              case "source":
                ye("error", r);
                break;
              case "img":
              case "image":
              case "link":
                ye("error", r), ye("load", r);
                break;
              case "details":
                ye("toggle", r);
                break;
              case "input":
                Me(r, o), ye("invalid", r);
                break;
              case "select":
                r._wrapperState = { wasMultiple: !!o.multiple }, ye("invalid", r);
                break;
              case "textarea":
                Wi(r, o), ye("invalid", r);
            }
            Bl(n, o), l = null;
            for (var i in o) if (o.hasOwnProperty(i)) {
              var s = o[i];
              i === "children" ? typeof s == "string" ? r.textContent !== s && (o.suppressHydrationWarning !== true && Xr(r.textContent, s, e), l = ["children", s]) : typeof s == "number" && r.textContent !== "" + s && (o.suppressHydrationWarning !== true && Xr(r.textContent, s, e), l = ["children", "" + s]) : N.hasOwnProperty(i) && s != null && i === "onScroll" && ye("scroll", r);
            }
            switch (n) {
              case "input":
                w(r), Bi(r, o, true);
                break;
              case "textarea":
                w(r), Hi(r);
                break;
              case "select":
              case "option":
                break;
              default:
                typeof o.onClick == "function" && (r.onclick = Zr);
            }
            r = l, t.updateQueue = r, r !== null && (t.flags |= 4);
          } else {
            i = l.nodeType === 9 ? l : l.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = Qi(n)), e === "http://www.w3.org/1999/xhtml" ? n === "script" ? (e = i.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = i.createElement(n, { is: r.is }) : (e = i.createElement(n), n === "select" && (i = e, r.multiple ? i.multiple = true : r.size && (i.size = r.size))) : e = i.createElementNS(e, n), e[Et] = t, e[cr] = r, ra(e, t, false, false), t.stateNode = e;
            e: {
              switch (i = Wl(n, r), n) {
                case "dialog":
                  ye("cancel", e), ye("close", e), l = r;
                  break;
                case "iframe":
                case "object":
                case "embed":
                  ye("load", e), l = r;
                  break;
                case "video":
                case "audio":
                  for (l = 0; l < sr.length; l++) ye(sr[l], e);
                  l = r;
                  break;
                case "source":
                  ye("error", e), l = r;
                  break;
                case "img":
                case "image":
                case "link":
                  ye("error", e), ye("load", e), l = r;
                  break;
                case "details":
                  ye("toggle", e), l = r;
                  break;
                case "input":
                  Me(e, r), l = ie(e, r), ye("invalid", e);
                  break;
                case "option":
                  l = r;
                  break;
                case "select":
                  e._wrapperState = { wasMultiple: !!r.multiple }, l = O({}, r, { value: void 0 }), ye("invalid", e);
                  break;
                case "textarea":
                  Wi(e, r), l = Ul(e, r), ye("invalid", e);
                  break;
                default:
                  l = r;
              }
              Bl(n, l), s = l;
              for (o in s) if (s.hasOwnProperty(o)) {
                var u = s[o];
                o === "style" ? Gi(e, u) : o === "dangerouslySetInnerHTML" ? (u = u ? u.__html : void 0, u != null && Ki(e, u)) : o === "children" ? typeof u == "string" ? (n !== "textarea" || u !== "") && Wn(e, u) : typeof u == "number" && Wn(e, "" + u) : o !== "suppressContentEditableWarning" && o !== "suppressHydrationWarning" && o !== "autoFocus" && (N.hasOwnProperty(o) ? u != null && o === "onScroll" && ye("scroll", e) : u != null && $(e, o, u, i));
              }
              switch (n) {
                case "input":
                  w(e), Bi(e, r, false);
                  break;
                case "textarea":
                  w(e), Hi(e);
                  break;
                case "option":
                  r.value != null && e.setAttribute("value", "" + oe(r.value));
                  break;
                case "select":
                  e.multiple = !!r.multiple, o = r.value, o != null ? vn(e, !!r.multiple, o, false) : r.defaultValue != null && vn(e, !!r.multiple, r.defaultValue, true);
                  break;
                default:
                  typeof l.onClick == "function" && (e.onclick = Zr);
              }
              switch (n) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  r = !!r.autoFocus;
                  break e;
                case "img":
                  r = true;
                  break e;
                default:
                  r = false;
              }
            }
            r && (t.flags |= 4);
          }
          t.ref !== null && (t.flags |= 512, t.flags |= 2097152);
        }
        return He(t), null;
      case 6:
        if (e && t.stateNode != null) oa(e, t, e.memoizedProps, r);
        else {
          if (typeof r != "string" && t.stateNode === null) throw Error(d(166));
          if (n = un(mr.current), un(Nt.current), rl(t)) {
            if (r = t.stateNode, n = t.memoizedProps, r[Et] = t, (o = r.nodeValue !== n) && (e = ot, e !== null)) switch (e.tag) {
              case 3:
                Xr(r.nodeValue, n, (e.mode & 1) !== 0);
                break;
              case 5:
                e.memoizedProps.suppressHydrationWarning !== true && Xr(r.nodeValue, n, (e.mode & 1) !== 0);
            }
            o && (t.flags |= 4);
          } else r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r), r[Et] = t, t.stateNode = r;
        }
        return He(t), null;
      case 13:
        if (xe(ke), r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (we && it !== null && (t.mode & 1) !== 0 && (t.flags & 128) === 0) uu(), Tn(), t.flags |= 98560, o = false;
          else if (o = rl(t), r !== null && r.dehydrated !== null) {
            if (e === null) {
              if (!o) throw Error(d(318));
              if (o = t.memoizedState, o = o !== null ? o.dehydrated : null, !o) throw Error(d(317));
              o[Et] = t;
            } else Tn(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            He(t), o = false;
          } else gt !== null && (xi(gt), gt = null), o = true;
          if (!o) return t.flags & 65536 ? t : null;
        }
        return (t.flags & 128) !== 0 ? (t.lanes = n, t) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (t.child.flags |= 8192, (t.mode & 1) !== 0 && (e === null || (ke.current & 1) !== 0 ? Te === 0 && (Te = 3) : Si())), t.updateQueue !== null && (t.flags |= 4), He(t), null);
      case 4:
        return Fn(), ui(e, t), e === null && ur(t.stateNode.containerInfo), He(t), null;
      case 10:
        return Do(t.type._context), He(t), null;
      case 17:
        return qe(t.type) && qr(), He(t), null;
      case 19:
        if (xe(ke), o = t.memoizedState, o === null) return He(t), null;
        if (r = (t.flags & 128) !== 0, i = o.rendering, i === null) if (r) wr(o, false);
        else {
          if (Te !== 0 || e !== null && (e.flags & 128) !== 0) for (e = t.child; e !== null; ) {
            if (i = al(e), i !== null) {
              for (t.flags |= 128, wr(o, false), r = i.updateQueue, r !== null && (t.updateQueue = r, t.flags |= 4), t.subtreeFlags = 0, r = n, n = t.child; n !== null; ) o = n, e = r, o.flags &= 14680066, i = o.alternate, i === null ? (o.childLanes = 0, o.lanes = e, o.child = null, o.subtreeFlags = 0, o.memoizedProps = null, o.memoizedState = null, o.updateQueue = null, o.dependencies = null, o.stateNode = null) : (o.childLanes = i.childLanes, o.lanes = i.lanes, o.child = i.child, o.subtreeFlags = 0, o.deletions = null, o.memoizedProps = i.memoizedProps, o.memoizedState = i.memoizedState, o.updateQueue = i.updateQueue, o.type = i.type, e = i.dependencies, o.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), n = n.sibling;
              return ve(ke, ke.current & 1 | 2), t.child;
            }
            e = e.sibling;
          }
          o.tail !== null && Ne() > Un && (t.flags |= 128, r = true, wr(o, false), t.lanes = 4194304);
        }
        else {
          if (!r) if (e = al(i), e !== null) {
            if (t.flags |= 128, r = true, n = e.updateQueue, n !== null && (t.updateQueue = n, t.flags |= 4), wr(o, true), o.tail === null && o.tailMode === "hidden" && !i.alternate && !we) return He(t), null;
          } else 2 * Ne() - o.renderingStartTime > Un && n !== 1073741824 && (t.flags |= 128, r = true, wr(o, false), t.lanes = 4194304);
          o.isBackwards ? (i.sibling = t.child, t.child = i) : (n = o.last, n !== null ? n.sibling = i : t.child = i, o.last = i);
        }
        return o.tail !== null ? (t = o.tail, o.rendering = t, o.tail = t.sibling, o.renderingStartTime = Ne(), t.sibling = null, n = ke.current, ve(ke, r ? n & 1 | 2 : n & 1), t) : (He(t), null);
      case 22:
      case 23:
        return ki(), r = t.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (t.flags |= 8192), r && (t.mode & 1) !== 0 ? (st & 1073741824) !== 0 && (He(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : He(t), null;
      case 24:
        return null;
      case 25:
        return null;
    }
    throw Error(d(156, t.tag));
  }
  function wf(e, t) {
    switch (Lo(t), t.tag) {
      case 1:
        return qe(t.type) && qr(), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return Fn(), xe(Je), xe(We), Vo(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 5:
        return Bo(t), null;
      case 13:
        if (xe(ke), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null) throw Error(d(340));
          Tn();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return xe(ke), null;
      case 4:
        return Fn(), null;
      case 10:
        return Do(t.type._context), null;
      case 22:
      case 23:
        return ki(), null;
      case 24:
        return null;
      default:
        return null;
    }
  }
  var yl = false, Qe = false, kf = typeof WeakSet == "function" ? WeakSet : Set, F = null;
  function In(e, t) {
    var n = e.ref;
    if (n !== null) if (typeof n == "function") try {
      n(null);
    } catch (r) {
      Ce(e, t, r);
    }
    else n.current = null;
  }
  function ai(e, t, n) {
    try {
      n();
    } catch (r) {
      Ce(e, t, r);
    }
  }
  var ia = false;
  function Sf(e, t) {
    if (ko = Ar, e = As(), po(e)) {
      if ("selectionStart" in e) var n = { start: e.selectionStart, end: e.selectionEnd };
      else e: {
        n = (n = e.ownerDocument) && n.defaultView || window;
        var r = n.getSelection && n.getSelection();
        if (r && r.rangeCount !== 0) {
          n = r.anchorNode;
          var l = r.anchorOffset, o = r.focusNode;
          r = r.focusOffset;
          try {
            n.nodeType, o.nodeType;
          } catch {
            n = null;
            break e;
          }
          var i = 0, s = -1, u = -1, m = 0, x = 0, S = e, y = null;
          t: for (; ; ) {
            for (var M; S !== n || l !== 0 && S.nodeType !== 3 || (s = i + l), S !== o || r !== 0 && S.nodeType !== 3 || (u = i + r), S.nodeType === 3 && (i += S.nodeValue.length), (M = S.firstChild) !== null; ) y = S, S = M;
            for (; ; ) {
              if (S === e) break t;
              if (y === n && ++m === l && (s = i), y === o && ++x === r && (u = i), (M = S.nextSibling) !== null) break;
              S = y, y = S.parentNode;
            }
            S = M;
          }
          n = s === -1 || u === -1 ? null : { start: s, end: u };
        } else n = null;
      }
      n = n || { start: 0, end: 0 };
    } else n = null;
    for (So = { focusedElem: e, selectionRange: n }, Ar = false, F = t; F !== null; ) if (t = F, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null) e.return = t, F = e;
    else for (; F !== null; ) {
      t = F;
      try {
        var D = t.alternate;
        if ((t.flags & 1024) !== 0) switch (t.tag) {
          case 0:
          case 11:
          case 15:
            break;
          case 1:
            if (D !== null) {
              var I = D.memoizedProps, je = D.memoizedState, p = t.stateNode, a = p.getSnapshotBeforeUpdate(t.elementType === t.type ? I : yt(t.type, I), je);
              p.__reactInternalSnapshotBeforeUpdate = a;
            }
            break;
          case 3:
            var h = t.stateNode.containerInfo;
            h.nodeType === 1 ? h.textContent = "" : h.nodeType === 9 && h.documentElement && h.removeChild(h.documentElement);
            break;
          case 5:
          case 6:
          case 4:
          case 17:
            break;
          default:
            throw Error(d(163));
        }
      } catch (E) {
        Ce(t, t.return, E);
      }
      if (e = t.sibling, e !== null) {
        e.return = t.return, F = e;
        break;
      }
      F = t.return;
    }
    return D = ia, ia = false, D;
  }
  function kr(e, t, n) {
    var r = t.updateQueue;
    if (r = r !== null ? r.lastEffect : null, r !== null) {
      var l = r = r.next;
      do {
        if ((l.tag & e) === e) {
          var o = l.destroy;
          l.destroy = void 0, o !== void 0 && ai(t, n, o);
        }
        l = l.next;
      } while (l !== r);
    }
  }
  function xl(e, t) {
    if (t = t.updateQueue, t = t !== null ? t.lastEffect : null, t !== null) {
      var n = t = t.next;
      do {
        if ((n.tag & e) === e) {
          var r = n.create;
          n.destroy = r();
        }
        n = n.next;
      } while (n !== t);
    }
  }
  function ci(e) {
    var t = e.ref;
    if (t !== null) {
      var n = e.stateNode;
      switch (e.tag) {
        case 5:
          e = n;
          break;
        default:
          e = n;
      }
      typeof t == "function" ? t(e) : t.current = e;
    }
  }
  function sa(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, sa(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && (delete t[Et], delete t[cr], delete t[jo], delete t[rf], delete t[lf])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  function ua(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 4;
  }
  function aa(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || ua(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function fi(e, t, n) {
    var r = e.tag;
    if (r === 5 || r === 6) e = e.stateNode, t ? n.nodeType === 8 ? n.parentNode.insertBefore(e, t) : n.insertBefore(e, t) : (n.nodeType === 8 ? (t = n.parentNode, t.insertBefore(e, n)) : (t = n, t.appendChild(e)), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = Zr));
    else if (r !== 4 && (e = e.child, e !== null)) for (fi(e, t, n), e = e.sibling; e !== null; ) fi(e, t, n), e = e.sibling;
  }
  function di(e, t, n) {
    var r = e.tag;
    if (r === 5 || r === 6) e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
    else if (r !== 4 && (e = e.child, e !== null)) for (di(e, t, n), e = e.sibling; e !== null; ) di(e, t, n), e = e.sibling;
  }
  var Ae = null, xt = false;
  function Gt(e, t, n) {
    for (n = n.child; n !== null; ) ca(e, t, n), n = n.sibling;
  }
  function ca(e, t, n) {
    if (Ct && typeof Ct.onCommitFiberUnmount == "function") try {
      Ct.onCommitFiberUnmount(Mr, n);
    } catch {
    }
    switch (n.tag) {
      case 5:
        Qe || In(n, t);
      case 6:
        var r = Ae, l = xt;
        Ae = null, Gt(e, t, n), Ae = r, xt = l, Ae !== null && (xt ? (e = Ae, n = n.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(n) : e.removeChild(n)) : Ae.removeChild(n.stateNode));
        break;
      case 18:
        Ae !== null && (xt ? (e = Ae, n = n.stateNode, e.nodeType === 8 ? No(e.parentNode, n) : e.nodeType === 1 && No(e, n), bn(e)) : No(Ae, n.stateNode));
        break;
      case 4:
        r = Ae, l = xt, Ae = n.stateNode.containerInfo, xt = true, Gt(e, t, n), Ae = r, xt = l;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        if (!Qe && (r = n.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
          l = r = r.next;
          do {
            var o = l, i = o.destroy;
            o = o.tag, i !== void 0 && ((o & 2) !== 0 || (o & 4) !== 0) && ai(n, t, i), l = l.next;
          } while (l !== r);
        }
        Gt(e, t, n);
        break;
      case 1:
        if (!Qe && (In(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function")) try {
          r.props = n.memoizedProps, r.state = n.memoizedState, r.componentWillUnmount();
        } catch (s) {
          Ce(n, t, s);
        }
        Gt(e, t, n);
        break;
      case 21:
        Gt(e, t, n);
        break;
      case 22:
        n.mode & 1 ? (Qe = (r = Qe) || n.memoizedState !== null, Gt(e, t, n), Qe = r) : Gt(e, t, n);
        break;
      default:
        Gt(e, t, n);
    }
  }
  function fa(e) {
    var t = e.updateQueue;
    if (t !== null) {
      e.updateQueue = null;
      var n = e.stateNode;
      n === null && (n = e.stateNode = new kf()), t.forEach(function(r) {
        var l = Tf.bind(null, e, r);
        n.has(r) || (n.add(r), r.then(l, l));
      });
    }
  }
  function wt(e, t) {
    var n = t.deletions;
    if (n !== null) for (var r = 0; r < n.length; r++) {
      var l = n[r];
      try {
        var o = e, i = t, s = i;
        e: for (; s !== null; ) {
          switch (s.tag) {
            case 5:
              Ae = s.stateNode, xt = false;
              break e;
            case 3:
              Ae = s.stateNode.containerInfo, xt = true;
              break e;
            case 4:
              Ae = s.stateNode.containerInfo, xt = true;
              break e;
          }
          s = s.return;
        }
        if (Ae === null) throw Error(d(160));
        ca(o, i, l), Ae = null, xt = false;
        var u = l.alternate;
        u !== null && (u.return = null), l.return = null;
      } catch (m) {
        Ce(l, t, m);
      }
    }
    if (t.subtreeFlags & 12854) for (t = t.child; t !== null; ) da(t, e), t = t.sibling;
  }
  function da(e, t) {
    var n = e.alternate, r = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (wt(t, e), _t(e), r & 4) {
          try {
            kr(3, e, e.return), xl(3, e);
          } catch (I) {
            Ce(e, e.return, I);
          }
          try {
            kr(5, e, e.return);
          } catch (I) {
            Ce(e, e.return, I);
          }
        }
        break;
      case 1:
        wt(t, e), _t(e), r & 512 && n !== null && In(n, n.return);
        break;
      case 5:
        if (wt(t, e), _t(e), r & 512 && n !== null && In(n, n.return), e.flags & 32) {
          var l = e.stateNode;
          try {
            Wn(l, "");
          } catch (I) {
            Ce(e, e.return, I);
          }
        }
        if (r & 4 && (l = e.stateNode, l != null)) {
          var o = e.memoizedProps, i = n !== null ? n.memoizedProps : o, s = e.type, u = e.updateQueue;
          if (e.updateQueue = null, u !== null) try {
            s === "input" && o.type === "radio" && o.name != null && ze(l, o), Wl(s, i);
            var m = Wl(s, o);
            for (i = 0; i < u.length; i += 2) {
              var x = u[i], S = u[i + 1];
              x === "style" ? Gi(l, S) : x === "dangerouslySetInnerHTML" ? Ki(l, S) : x === "children" ? Wn(l, S) : $(l, x, S, m);
            }
            switch (s) {
              case "input":
                mn(l, o);
                break;
              case "textarea":
                Vi(l, o);
                break;
              case "select":
                var y = l._wrapperState.wasMultiple;
                l._wrapperState.wasMultiple = !!o.multiple;
                var M = o.value;
                M != null ? vn(l, !!o.multiple, M, false) : y !== !!o.multiple && (o.defaultValue != null ? vn(l, !!o.multiple, o.defaultValue, true) : vn(l, !!o.multiple, o.multiple ? [] : "", false));
            }
            l[cr] = o;
          } catch (I) {
            Ce(e, e.return, I);
          }
        }
        break;
      case 6:
        if (wt(t, e), _t(e), r & 4) {
          if (e.stateNode === null) throw Error(d(162));
          l = e.stateNode, o = e.memoizedProps;
          try {
            l.nodeValue = o;
          } catch (I) {
            Ce(e, e.return, I);
          }
        }
        break;
      case 3:
        if (wt(t, e), _t(e), r & 4 && n !== null && n.memoizedState.isDehydrated) try {
          bn(t.containerInfo);
        } catch (I) {
          Ce(e, e.return, I);
        }
        break;
      case 4:
        wt(t, e), _t(e);
        break;
      case 13:
        wt(t, e), _t(e), l = e.child, l.flags & 8192 && (o = l.memoizedState !== null, l.stateNode.isHidden = o, !o || l.alternate !== null && l.alternate.memoizedState !== null || (mi = Ne())), r & 4 && fa(e);
        break;
      case 22:
        if (x = n !== null && n.memoizedState !== null, e.mode & 1 ? (Qe = (m = Qe) || x, wt(t, e), Qe = m) : wt(t, e), _t(e), r & 8192) {
          if (m = e.memoizedState !== null, (e.stateNode.isHidden = m) && !x && (e.mode & 1) !== 0) for (F = e, x = e.child; x !== null; ) {
            for (S = F = x; F !== null; ) {
              switch (y = F, M = y.child, y.tag) {
                case 0:
                case 11:
                case 14:
                case 15:
                  kr(4, y, y.return);
                  break;
                case 1:
                  In(y, y.return);
                  var D = y.stateNode;
                  if (typeof D.componentWillUnmount == "function") {
                    r = y, n = y.return;
                    try {
                      t = r, D.props = t.memoizedProps, D.state = t.memoizedState, D.componentWillUnmount();
                    } catch (I) {
                      Ce(r, n, I);
                    }
                  }
                  break;
                case 5:
                  In(y, y.return);
                  break;
                case 22:
                  if (y.memoizedState !== null) {
                    ma(S);
                    continue;
                  }
              }
              M !== null ? (M.return = y, F = M) : ma(S);
            }
            x = x.sibling;
          }
          e: for (x = null, S = e; ; ) {
            if (S.tag === 5) {
              if (x === null) {
                x = S;
                try {
                  l = S.stateNode, m ? (o = l.style, typeof o.setProperty == "function" ? o.setProperty("display", "none", "important") : o.display = "none") : (s = S.stateNode, u = S.memoizedProps.style, i = u != null && u.hasOwnProperty("display") ? u.display : null, s.style.display = Yi("display", i));
                } catch (I) {
                  Ce(e, e.return, I);
                }
              }
            } else if (S.tag === 6) {
              if (x === null) try {
                S.stateNode.nodeValue = m ? "" : S.memoizedProps;
              } catch (I) {
                Ce(e, e.return, I);
              }
            } else if ((S.tag !== 22 && S.tag !== 23 || S.memoizedState === null || S === e) && S.child !== null) {
              S.child.return = S, S = S.child;
              continue;
            }
            if (S === e) break e;
            for (; S.sibling === null; ) {
              if (S.return === null || S.return === e) break e;
              x === S && (x = null), S = S.return;
            }
            x === S && (x = null), S.sibling.return = S.return, S = S.sibling;
          }
        }
        break;
      case 19:
        wt(t, e), _t(e), r & 4 && fa(e);
        break;
      case 21:
        break;
      default:
        wt(t, e), _t(e);
    }
  }
  function _t(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        e: {
          for (var n = e.return; n !== null; ) {
            if (ua(n)) {
              var r = n;
              break e;
            }
            n = n.return;
          }
          throw Error(d(160));
        }
        switch (r.tag) {
          case 5:
            var l = r.stateNode;
            r.flags & 32 && (Wn(l, ""), r.flags &= -33);
            var o = aa(e);
            di(e, o, l);
            break;
          case 3:
          case 4:
            var i = r.stateNode.containerInfo, s = aa(e);
            fi(e, s, i);
            break;
          default:
            throw Error(d(161));
        }
      } catch (u) {
        Ce(e, e.return, u);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Cf(e, t, n) {
    F = e, pa(e);
  }
  function pa(e, t, n) {
    for (var r = (e.mode & 1) !== 0; F !== null; ) {
      var l = F, o = l.child;
      if (l.tag === 22 && r) {
        var i = l.memoizedState !== null || yl;
        if (!i) {
          var s = l.alternate, u = s !== null && s.memoizedState !== null || Qe;
          s = yl;
          var m = Qe;
          if (yl = i, (Qe = u) && !m) for (F = l; F !== null; ) i = F, u = i.child, i.tag === 22 && i.memoizedState !== null ? va(l) : u !== null ? (u.return = i, F = u) : va(l);
          for (; o !== null; ) F = o, pa(o), o = o.sibling;
          F = l, yl = s, Qe = m;
        }
        ha(e);
      } else (l.subtreeFlags & 8772) !== 0 && o !== null ? (o.return = l, F = o) : ha(e);
    }
  }
  function ha(e) {
    for (; F !== null; ) {
      var t = F;
      if ((t.flags & 8772) !== 0) {
        var n = t.alternate;
        try {
          if ((t.flags & 8772) !== 0) switch (t.tag) {
            case 0:
            case 11:
            case 15:
              Qe || xl(5, t);
              break;
            case 1:
              var r = t.stateNode;
              if (t.flags & 4 && !Qe) if (n === null) r.componentDidMount();
              else {
                var l = t.elementType === t.type ? n.memoizedProps : yt(t.type, n.memoizedProps);
                r.componentDidUpdate(l, n.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
              }
              var o = t.updateQueue;
              o !== null && mu(t, o, r);
              break;
            case 3:
              var i = t.updateQueue;
              if (i !== null) {
                if (n = null, t.child !== null) switch (t.child.tag) {
                  case 5:
                    n = t.child.stateNode;
                    break;
                  case 1:
                    n = t.child.stateNode;
                }
                mu(t, i, n);
              }
              break;
            case 5:
              var s = t.stateNode;
              if (n === null && t.flags & 4) {
                n = s;
                var u = t.memoizedProps;
                switch (t.type) {
                  case "button":
                  case "input":
                  case "select":
                  case "textarea":
                    u.autoFocus && n.focus();
                    break;
                  case "img":
                    u.src && (n.src = u.src);
                }
              }
              break;
            case 6:
              break;
            case 4:
              break;
            case 12:
              break;
            case 13:
              if (t.memoizedState === null) {
                var m = t.alternate;
                if (m !== null) {
                  var x = m.memoizedState;
                  if (x !== null) {
                    var S = x.dehydrated;
                    S !== null && bn(S);
                  }
                }
              }
              break;
            case 19:
            case 17:
            case 21:
            case 22:
            case 23:
            case 25:
              break;
            default:
              throw Error(d(163));
          }
          Qe || t.flags & 512 && ci(t);
        } catch (y) {
          Ce(t, t.return, y);
        }
      }
      if (t === e) {
        F = null;
        break;
      }
      if (n = t.sibling, n !== null) {
        n.return = t.return, F = n;
        break;
      }
      F = t.return;
    }
  }
  function ma(e) {
    for (; F !== null; ) {
      var t = F;
      if (t === e) {
        F = null;
        break;
      }
      var n = t.sibling;
      if (n !== null) {
        n.return = t.return, F = n;
        break;
      }
      F = t.return;
    }
  }
  function va(e) {
    for (; F !== null; ) {
      var t = F;
      try {
        switch (t.tag) {
          case 0:
          case 11:
          case 15:
            var n = t.return;
            try {
              xl(4, t);
            } catch (u) {
              Ce(t, n, u);
            }
            break;
          case 1:
            var r = t.stateNode;
            if (typeof r.componentDidMount == "function") {
              var l = t.return;
              try {
                r.componentDidMount();
              } catch (u) {
                Ce(t, l, u);
              }
            }
            var o = t.return;
            try {
              ci(t);
            } catch (u) {
              Ce(t, o, u);
            }
            break;
          case 5:
            var i = t.return;
            try {
              ci(t);
            } catch (u) {
              Ce(t, i, u);
            }
        }
      } catch (u) {
        Ce(t, t.return, u);
      }
      if (t === e) {
        F = null;
        break;
      }
      var s = t.sibling;
      if (s !== null) {
        s.return = t.return, F = s;
        break;
      }
      F = t.return;
    }
  }
  var Ef = Math.ceil, wl = ne.ReactCurrentDispatcher, pi = ne.ReactCurrentOwner, pt = ne.ReactCurrentBatchConfig, se = 0, Oe = null, Pe = null, Ue = 0, st = 0, An = Vt(0), Te = 0, Sr = null, cn = 0, kl = 0, hi = 0, Cr = null, et = null, mi = 0, Un = 1 / 0, Ft = null, Sl = false, vi = null, Xt = null, Cl = false, Zt = null, El = 0, Er = 0, gi = null, Nl = -1, jl = 0;
  function Xe() {
    return (se & 6) !== 0 ? Ne() : Nl !== -1 ? Nl : Nl = Ne();
  }
  function Jt(e) {
    return (e.mode & 1) === 0 ? 1 : (se & 2) !== 0 && Ue !== 0 ? Ue & -Ue : sf.transition !== null ? (jl === 0 && (jl = as()), jl) : (e = fe, e !== 0 || (e = window.event, e = e === void 0 ? 16 : ys(e.type)), e);
  }
  function kt(e, t, n, r) {
    if (50 < Er) throw Er = 0, gi = null, Error(d(185));
    Gn(e, n, r), ((se & 2) === 0 || e !== Oe) && (e === Oe && ((se & 2) === 0 && (kl |= n), Te === 4 && qt(e, Ue)), tt(e, r), n === 1 && se === 0 && (t.mode & 1) === 0 && (Un = Ne() + 500, el && Qt()));
  }
  function tt(e, t) {
    var n = e.callbackNode;
    ic(e, t);
    var r = Fr(e, e === Oe ? Ue : 0);
    if (r === 0) n !== null && is(n), e.callbackNode = null, e.callbackPriority = 0;
    else if (t = r & -r, e.callbackPriority !== t) {
      if (n != null && is(n), t === 1) e.tag === 0 ? of(ya.bind(null, e)) : ru(ya.bind(null, e)), tf(function() {
        (se & 6) === 0 && Qt();
      }), n = null;
      else {
        switch (cs(r)) {
          case 1:
            n = Xl;
            break;
          case 4:
            n = ss;
            break;
          case 16:
            n = Tr;
            break;
          case 536870912:
            n = us;
            break;
          default:
            n = Tr;
        }
        n = ja(n, ga.bind(null, e));
      }
      e.callbackPriority = t, e.callbackNode = n;
    }
  }
  function ga(e, t) {
    if (Nl = -1, jl = 0, (se & 6) !== 0) throw Error(d(327));
    var n = e.callbackNode;
    if ($n() && e.callbackNode !== n) return null;
    var r = Fr(e, e === Oe ? Ue : 0);
    if (r === 0) return null;
    if ((r & 30) !== 0 || (r & e.expiredLanes) !== 0 || t) t = _l(e, r);
    else {
      t = r;
      var l = se;
      se |= 2;
      var o = wa();
      (Oe !== e || Ue !== t) && (Ft = null, Un = Ne() + 500, dn(e, t));
      do
        try {
          _f();
          break;
        } catch (s) {
          xa(e, s);
        }
      while (true);
      Fo(), wl.current = o, se = l, Pe !== null ? t = 0 : (Oe = null, Ue = 0, t = Te);
    }
    if (t !== 0) {
      if (t === 2 && (l = Zl(e), l !== 0 && (r = l, t = yi(e, l))), t === 1) throw n = Sr, dn(e, 0), qt(e, r), tt(e, Ne()), n;
      if (t === 6) qt(e, r);
      else {
        if (l = e.current.alternate, (r & 30) === 0 && !Nf(l) && (t = _l(e, r), t === 2 && (o = Zl(e), o !== 0 && (r = o, t = yi(e, o))), t === 1)) throw n = Sr, dn(e, 0), qt(e, r), tt(e, Ne()), n;
        switch (e.finishedWork = l, e.finishedLanes = r, t) {
          case 0:
          case 1:
            throw Error(d(345));
          case 2:
            pn(e, et, Ft);
            break;
          case 3:
            if (qt(e, r), (r & 130023424) === r && (t = mi + 500 - Ne(), 10 < t)) {
              if (Fr(e, 0) !== 0) break;
              if (l = e.suspendedLanes, (l & r) !== r) {
                Xe(), e.pingedLanes |= e.suspendedLanes & l;
                break;
              }
              e.timeoutHandle = Eo(pn.bind(null, e, et, Ft), t);
              break;
            }
            pn(e, et, Ft);
            break;
          case 4:
            if (qt(e, r), (r & 4194240) === r) break;
            for (t = e.eventTimes, l = -1; 0 < r; ) {
              var i = 31 - mt(r);
              o = 1 << i, i = t[i], i > l && (l = i), r &= ~o;
            }
            if (r = l, r = Ne() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * Ef(r / 1960)) - r, 10 < r) {
              e.timeoutHandle = Eo(pn.bind(null, e, et, Ft), r);
              break;
            }
            pn(e, et, Ft);
            break;
          case 5:
            pn(e, et, Ft);
            break;
          default:
            throw Error(d(329));
        }
      }
    }
    return tt(e, Ne()), e.callbackNode === n ? ga.bind(null, e) : null;
  }
  function yi(e, t) {
    var n = Cr;
    return e.current.memoizedState.isDehydrated && (dn(e, t).flags |= 256), e = _l(e, t), e !== 2 && (t = et, et = n, t !== null && xi(t)), e;
  }
  function xi(e) {
    et === null ? et = e : et.push.apply(et, e);
  }
  function Nf(e) {
    for (var t = e; ; ) {
      if (t.flags & 16384) {
        var n = t.updateQueue;
        if (n !== null && (n = n.stores, n !== null)) for (var r = 0; r < n.length; r++) {
          var l = n[r], o = l.getSnapshot;
          l = l.value;
          try {
            if (!vt(o(), l)) return false;
          } catch {
            return false;
          }
        }
      }
      if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
      else {
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return true;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return true;
  }
  function qt(e, t) {
    for (t &= ~hi, t &= ~kl, e.suspendedLanes |= t, e.pingedLanes &= ~t, e = e.expirationTimes; 0 < t; ) {
      var n = 31 - mt(t), r = 1 << n;
      e[n] = -1, t &= ~r;
    }
  }
  function ya(e) {
    if ((se & 6) !== 0) throw Error(d(327));
    $n();
    var t = Fr(e, 0);
    if ((t & 1) === 0) return tt(e, Ne()), null;
    var n = _l(e, t);
    if (e.tag !== 0 && n === 2) {
      var r = Zl(e);
      r !== 0 && (t = r, n = yi(e, r));
    }
    if (n === 1) throw n = Sr, dn(e, 0), qt(e, t), tt(e, Ne()), n;
    if (n === 6) throw Error(d(345));
    return e.finishedWork = e.current.alternate, e.finishedLanes = t, pn(e, et, Ft), tt(e, Ne()), null;
  }
  function wi(e, t) {
    var n = se;
    se |= 1;
    try {
      return e(t);
    } finally {
      se = n, se === 0 && (Un = Ne() + 500, el && Qt());
    }
  }
  function fn(e) {
    Zt !== null && Zt.tag === 0 && (se & 6) === 0 && $n();
    var t = se;
    se |= 1;
    var n = pt.transition, r = fe;
    try {
      if (pt.transition = null, fe = 1, e) return e();
    } finally {
      fe = r, pt.transition = n, se = t, (se & 6) === 0 && Qt();
    }
  }
  function ki() {
    st = An.current, xe(An);
  }
  function dn(e, t) {
    e.finishedWork = null, e.finishedLanes = 0;
    var n = e.timeoutHandle;
    if (n !== -1 && (e.timeoutHandle = -1, ef(n)), Pe !== null) for (n = Pe.return; n !== null; ) {
      var r = n;
      switch (Lo(r), r.tag) {
        case 1:
          r = r.type.childContextTypes, r != null && qr();
          break;
        case 3:
          Fn(), xe(Je), xe(We), Vo();
          break;
        case 5:
          Bo(r);
          break;
        case 4:
          Fn();
          break;
        case 13:
          xe(ke);
          break;
        case 19:
          xe(ke);
          break;
        case 10:
          Do(r.type._context);
          break;
        case 22:
        case 23:
          ki();
      }
      n = n.return;
    }
    if (Oe = e, Pe = e = bt(e.current, null), Ue = st = t, Te = 0, Sr = null, hi = kl = cn = 0, et = Cr = null, sn !== null) {
      for (t = 0; t < sn.length; t++) if (n = sn[t], r = n.interleaved, r !== null) {
        n.interleaved = null;
        var l = r.next, o = n.pending;
        if (o !== null) {
          var i = o.next;
          o.next = l, r.next = i;
        }
        n.pending = r;
      }
      sn = null;
    }
    return e;
  }
  function xa(e, t) {
    do {
      var n = Pe;
      try {
        if (Fo(), cl.current = hl, fl) {
          for (var r = Se.memoizedState; r !== null; ) {
            var l = r.queue;
            l !== null && (l.pending = null), r = r.next;
          }
          fl = false;
        }
        if (an = 0, Re = Le = Se = null, vr = false, gr = 0, pi.current = null, n === null || n.return === null) {
          Te = 1, Sr = t, Pe = null;
          break;
        }
        e: {
          var o = e, i = n.return, s = n, u = t;
          if (t = Ue, s.flags |= 32768, u !== null && typeof u == "object" && typeof u.then == "function") {
            var m = u, x = s, S = x.tag;
            if ((x.mode & 1) === 0 && (S === 0 || S === 11 || S === 15)) {
              var y = x.alternate;
              y ? (x.updateQueue = y.updateQueue, x.memoizedState = y.memoizedState, x.lanes = y.lanes) : (x.updateQueue = null, x.memoizedState = null);
            }
            var M = Hu(i);
            if (M !== null) {
              M.flags &= -257, Qu(M, i, s, o, t), M.mode & 1 && Vu(o, m, t), t = M, u = m;
              var D = t.updateQueue;
              if (D === null) {
                var I = /* @__PURE__ */ new Set();
                I.add(u), t.updateQueue = I;
              } else D.add(u);
              break e;
            } else {
              if ((t & 1) === 0) {
                Vu(o, m, t), Si();
                break e;
              }
              u = Error(d(426));
            }
          } else if (we && s.mode & 1) {
            var je = Hu(i);
            if (je !== null) {
              (je.flags & 65536) === 0 && (je.flags |= 256), Qu(je, i, s, o, t), Ro(Dn(u, s));
              break e;
            }
          }
          o = u = Dn(u, s), Te !== 4 && (Te = 2), Cr === null ? Cr = [o] : Cr.push(o), o = i;
          do {
            switch (o.tag) {
              case 3:
                o.flags |= 65536, t &= -t, o.lanes |= t;
                var p = Bu(o, u, t);
                hu(o, p);
                break e;
              case 1:
                s = u;
                var a = o.type, h = o.stateNode;
                if ((o.flags & 128) === 0 && (typeof a.getDerivedStateFromError == "function" || h !== null && typeof h.componentDidCatch == "function" && (Xt === null || !Xt.has(h)))) {
                  o.flags |= 65536, t &= -t, o.lanes |= t;
                  var E = Wu(o, s, t);
                  hu(o, E);
                  break e;
                }
            }
            o = o.return;
          } while (o !== null);
        }
        Sa(n);
      } catch (A) {
        t = A, Pe === n && n !== null && (Pe = n = n.return);
        continue;
      }
      break;
    } while (true);
  }
  function wa() {
    var e = wl.current;
    return wl.current = hl, e === null ? hl : e;
  }
  function Si() {
    (Te === 0 || Te === 3 || Te === 2) && (Te = 4), Oe === null || (cn & 268435455) === 0 && (kl & 268435455) === 0 || qt(Oe, Ue);
  }
  function _l(e, t) {
    var n = se;
    se |= 2;
    var r = wa();
    (Oe !== e || Ue !== t) && (Ft = null, dn(e, t));
    do
      try {
        jf();
        break;
      } catch (l) {
        xa(e, l);
      }
    while (true);
    if (Fo(), se = n, wl.current = r, Pe !== null) throw Error(d(261));
    return Oe = null, Ue = 0, Te;
  }
  function jf() {
    for (; Pe !== null; ) ka(Pe);
  }
  function _f() {
    for (; Pe !== null && !Ja(); ) ka(Pe);
  }
  function ka(e) {
    var t = Na(e.alternate, e, st);
    e.memoizedProps = e.pendingProps, t === null ? Sa(e) : Pe = t, pi.current = null;
  }
  function Sa(e) {
    var t = e;
    do {
      var n = t.alternate;
      if (e = t.return, (t.flags & 32768) === 0) {
        if (n = xf(n, t, st), n !== null) {
          Pe = n;
          return;
        }
      } else {
        if (n = wf(n, t), n !== null) {
          n.flags &= 32767, Pe = n;
          return;
        }
        if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
        else {
          Te = 6, Pe = null;
          return;
        }
      }
      if (t = t.sibling, t !== null) {
        Pe = t;
        return;
      }
      Pe = t = e;
    } while (t !== null);
    Te === 0 && (Te = 5);
  }
  function pn(e, t, n) {
    var r = fe, l = pt.transition;
    try {
      pt.transition = null, fe = 1, zf(e, t, n, r);
    } finally {
      pt.transition = l, fe = r;
    }
    return null;
  }
  function zf(e, t, n, r) {
    do
      $n();
    while (Zt !== null);
    if ((se & 6) !== 0) throw Error(d(327));
    n = e.finishedWork;
    var l = e.finishedLanes;
    if (n === null) return null;
    if (e.finishedWork = null, e.finishedLanes = 0, n === e.current) throw Error(d(177));
    e.callbackNode = null, e.callbackPriority = 0;
    var o = n.lanes | n.childLanes;
    if (sc(e, o), e === Oe && (Pe = Oe = null, Ue = 0), (n.subtreeFlags & 2064) === 0 && (n.flags & 2064) === 0 || Cl || (Cl = true, ja(Tr, function() {
      return $n(), null;
    })), o = (n.flags & 15990) !== 0, (n.subtreeFlags & 15990) !== 0 || o) {
      o = pt.transition, pt.transition = null;
      var i = fe;
      fe = 1;
      var s = se;
      se |= 4, pi.current = null, Sf(e, n), da(n, e), Yc(So), Ar = !!ko, So = ko = null, e.current = n, Cf(n), qa(), se = s, fe = i, pt.transition = o;
    } else e.current = n;
    if (Cl && (Cl = false, Zt = e, El = l), o = e.pendingLanes, o === 0 && (Xt = null), tc(n.stateNode), tt(e, Ne()), t !== null) for (r = e.onRecoverableError, n = 0; n < t.length; n++) l = t[n], r(l.value, { componentStack: l.stack, digest: l.digest });
    if (Sl) throw Sl = false, e = vi, vi = null, e;
    return (El & 1) !== 0 && e.tag !== 0 && $n(), o = e.pendingLanes, (o & 1) !== 0 ? e === gi ? Er++ : (Er = 0, gi = e) : Er = 0, Qt(), null;
  }
  function $n() {
    if (Zt !== null) {
      var e = cs(El), t = pt.transition, n = fe;
      try {
        if (pt.transition = null, fe = 16 > e ? 16 : e, Zt === null) var r = false;
        else {
          if (e = Zt, Zt = null, El = 0, (se & 6) !== 0) throw Error(d(331));
          var l = se;
          for (se |= 4, F = e.current; F !== null; ) {
            var o = F, i = o.child;
            if ((F.flags & 16) !== 0) {
              var s = o.deletions;
              if (s !== null) {
                for (var u = 0; u < s.length; u++) {
                  var m = s[u];
                  for (F = m; F !== null; ) {
                    var x = F;
                    switch (x.tag) {
                      case 0:
                      case 11:
                      case 15:
                        kr(8, x, o);
                    }
                    var S = x.child;
                    if (S !== null) S.return = x, F = S;
                    else for (; F !== null; ) {
                      x = F;
                      var y = x.sibling, M = x.return;
                      if (sa(x), x === m) {
                        F = null;
                        break;
                      }
                      if (y !== null) {
                        y.return = M, F = y;
                        break;
                      }
                      F = M;
                    }
                  }
                }
                var D = o.alternate;
                if (D !== null) {
                  var I = D.child;
                  if (I !== null) {
                    D.child = null;
                    do {
                      var je = I.sibling;
                      I.sibling = null, I = je;
                    } while (I !== null);
                  }
                }
                F = o;
              }
            }
            if ((o.subtreeFlags & 2064) !== 0 && i !== null) i.return = o, F = i;
            else e: for (; F !== null; ) {
              if (o = F, (o.flags & 2048) !== 0) switch (o.tag) {
                case 0:
                case 11:
                case 15:
                  kr(9, o, o.return);
              }
              var p = o.sibling;
              if (p !== null) {
                p.return = o.return, F = p;
                break e;
              }
              F = o.return;
            }
          }
          var a = e.current;
          for (F = a; F !== null; ) {
            i = F;
            var h = i.child;
            if ((i.subtreeFlags & 2064) !== 0 && h !== null) h.return = i, F = h;
            else e: for (i = a; F !== null; ) {
              if (s = F, (s.flags & 2048) !== 0) try {
                switch (s.tag) {
                  case 0:
                  case 11:
                  case 15:
                    xl(9, s);
                }
              } catch (A) {
                Ce(s, s.return, A);
              }
              if (s === i) {
                F = null;
                break e;
              }
              var E = s.sibling;
              if (E !== null) {
                E.return = s.return, F = E;
                break e;
              }
              F = s.return;
            }
          }
          if (se = l, Qt(), Ct && typeof Ct.onPostCommitFiberRoot == "function") try {
            Ct.onPostCommitFiberRoot(Mr, e);
          } catch {
          }
          r = true;
        }
        return r;
      } finally {
        fe = n, pt.transition = t;
      }
    }
    return false;
  }
  function Ca(e, t, n) {
    t = Dn(n, t), t = Bu(e, t, 1), e = Yt(e, t, 1), t = Xe(), e !== null && (Gn(e, 1, t), tt(e, t));
  }
  function Ce(e, t, n) {
    if (e.tag === 3) Ca(e, e, n);
    else for (; t !== null; ) {
      if (t.tag === 3) {
        Ca(t, e, n);
        break;
      } else if (t.tag === 1) {
        var r = t.stateNode;
        if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (Xt === null || !Xt.has(r))) {
          e = Dn(n, e), e = Wu(t, e, 1), t = Yt(t, e, 1), e = Xe(), t !== null && (Gn(t, 1, e), tt(t, e));
          break;
        }
      }
      t = t.return;
    }
  }
  function Pf(e, t, n) {
    var r = e.pingCache;
    r !== null && r.delete(t), t = Xe(), e.pingedLanes |= e.suspendedLanes & n, Oe === e && (Ue & n) === n && (Te === 4 || Te === 3 && (Ue & 130023424) === Ue && 500 > Ne() - mi ? dn(e, 0) : hi |= n), tt(e, t);
  }
  function Ea(e, t) {
    t === 0 && ((e.mode & 1) === 0 ? t = 1 : (t = Or, Or <<= 1, (Or & 130023424) === 0 && (Or = 4194304)));
    var n = Xe();
    e = Mt(e, t), e !== null && (Gn(e, t, n), tt(e, n));
  }
  function Lf(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), Ea(e, n);
  }
  function Tf(e, t) {
    var n = 0;
    switch (e.tag) {
      case 13:
        var r = e.stateNode, l = e.memoizedState;
        l !== null && (n = l.retryLane);
        break;
      case 19:
        r = e.stateNode;
        break;
      default:
        throw Error(d(314));
    }
    r !== null && r.delete(t), Ea(e, n);
  }
  var Na;
  Na = function(e, t, n) {
    if (e !== null) if (e.memoizedProps !== t.pendingProps || Je.current) be = true;
    else {
      if ((e.lanes & n) === 0 && (t.flags & 128) === 0) return be = false, yf(e, t, n);
      be = (e.flags & 131072) !== 0;
    }
    else be = false, we && (t.flags & 1048576) !== 0 && lu(t, nl, t.index);
    switch (t.lanes = 0, t.tag) {
      case 2:
        var r = t.type;
        gl(e, t), e = t.pendingProps;
        var l = zn(t, We.current);
        On(t, n), l = Ko(null, t, r, e, l, n);
        var o = Yo();
        return t.flags |= 1, typeof l == "object" && l !== null && typeof l.render == "function" && l.$$typeof === void 0 ? (t.tag = 1, t.memoizedState = null, t.updateQueue = null, qe(r) ? (o = true, br(t)) : o = false, t.memoizedState = l.state !== null && l.state !== void 0 ? l.state : null, Uo(t), l.updater = ml, t.stateNode = l, l._reactInternals = t, bo(t, r, e, n), t = ri(null, t, r, true, o, n)) : (t.tag = 0, we && o && Po(t), Ge(null, t, l, n), t = t.child), t;
      case 16:
        r = t.elementType;
        e: {
          switch (gl(e, t), e = t.pendingProps, l = r._init, r = l(r._payload), t.type = r, l = t.tag = Rf(r), e = yt(r, e), l) {
            case 0:
              t = ni(null, t, r, e, n);
              break e;
            case 1:
              t = Ju(null, t, r, e, n);
              break e;
            case 11:
              t = Ku(null, t, r, e, n);
              break e;
            case 14:
              t = Yu(null, t, r, yt(r.type, e), n);
              break e;
          }
          throw Error(d(306, r, ""));
        }
        return t;
      case 0:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : yt(r, l), ni(e, t, r, l, n);
      case 1:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : yt(r, l), Ju(e, t, r, l, n);
      case 3:
        e: {
          if (qu(t), e === null) throw Error(d(387));
          r = t.pendingProps, o = t.memoizedState, l = o.element, pu(e, t), ul(t, r, null, n);
          var i = t.memoizedState;
          if (r = i.element, o.isDehydrated) if (o = { element: r, isDehydrated: false, cache: i.cache, pendingSuspenseBoundaries: i.pendingSuspenseBoundaries, transitions: i.transitions }, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
            l = Dn(Error(d(423)), t), t = bu(e, t, r, n, l);
            break e;
          } else if (r !== l) {
            l = Dn(Error(d(424)), t), t = bu(e, t, r, n, l);
            break e;
          } else for (it = Wt(t.stateNode.containerInfo.firstChild), ot = t, we = true, gt = null, n = fu(t, null, r, n), t.child = n; n; ) n.flags = n.flags & -3 | 4096, n = n.sibling;
          else {
            if (Tn(), r === l) {
              t = Ot(e, t, n);
              break e;
            }
            Ge(e, t, r, n);
          }
          t = t.child;
        }
        return t;
      case 5:
        return vu(t), e === null && Mo(t), r = t.type, l = t.pendingProps, o = e !== null ? e.memoizedProps : null, i = l.children, Co(r, l) ? i = null : o !== null && Co(r, o) && (t.flags |= 32), Zu(e, t), Ge(e, t, i, n), t.child;
      case 6:
        return e === null && Mo(t), null;
      case 13:
        return ea(e, t, n);
      case 4:
        return $o(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = Mn(t, null, r, n) : Ge(e, t, r, n), t.child;
      case 11:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : yt(r, l), Ku(e, t, r, l, n);
      case 7:
        return Ge(e, t, t.pendingProps, n), t.child;
      case 8:
        return Ge(e, t, t.pendingProps.children, n), t.child;
      case 12:
        return Ge(e, t, t.pendingProps.children, n), t.child;
      case 10:
        e: {
          if (r = t.type._context, l = t.pendingProps, o = t.memoizedProps, i = l.value, ve(ol, r._currentValue), r._currentValue = i, o !== null) if (vt(o.value, i)) {
            if (o.children === l.children && !Je.current) {
              t = Ot(e, t, n);
              break e;
            }
          } else for (o = t.child, o !== null && (o.return = t); o !== null; ) {
            var s = o.dependencies;
            if (s !== null) {
              i = o.child;
              for (var u = s.firstContext; u !== null; ) {
                if (u.context === r) {
                  if (o.tag === 1) {
                    u = Rt(-1, n & -n), u.tag = 2;
                    var m = o.updateQueue;
                    if (m !== null) {
                      m = m.shared;
                      var x = m.pending;
                      x === null ? u.next = u : (u.next = x.next, x.next = u), m.pending = u;
                    }
                  }
                  o.lanes |= n, u = o.alternate, u !== null && (u.lanes |= n), Io(o.return, n, t), s.lanes |= n;
                  break;
                }
                u = u.next;
              }
            } else if (o.tag === 10) i = o.type === t.type ? null : o.child;
            else if (o.tag === 18) {
              if (i = o.return, i === null) throw Error(d(341));
              i.lanes |= n, s = i.alternate, s !== null && (s.lanes |= n), Io(i, n, t), i = o.sibling;
            } else i = o.child;
            if (i !== null) i.return = o;
            else for (i = o; i !== null; ) {
              if (i === t) {
                i = null;
                break;
              }
              if (o = i.sibling, o !== null) {
                o.return = i.return, i = o;
                break;
              }
              i = i.return;
            }
            o = i;
          }
          Ge(e, t, l.children, n), t = t.child;
        }
        return t;
      case 9:
        return l = t.type, r = t.pendingProps.children, On(t, n), l = ft(l), r = r(l), t.flags |= 1, Ge(e, t, r, n), t.child;
      case 14:
        return r = t.type, l = yt(r, t.pendingProps), l = yt(r.type, l), Yu(e, t, r, l, n);
      case 15:
        return Gu(e, t, t.type, t.pendingProps, n);
      case 17:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : yt(r, l), gl(e, t), t.tag = 1, qe(r) ? (e = true, br(t)) : e = false, On(t, n), Uu(t, r, l), bo(t, r, l, n), ri(null, t, r, true, e, n);
      case 19:
        return na(e, t, n);
      case 22:
        return Xu(e, t, n);
    }
    throw Error(d(156, t.tag));
  };
  function ja(e, t) {
    return os(e, t);
  }
  function Mf(e, t, n, r) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function ht(e, t, n, r) {
    return new Mf(e, t, n, r);
  }
  function Ci(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function Rf(e) {
    if (typeof e == "function") return Ci(e) ? 1 : 0;
    if (e != null) {
      if (e = e.$$typeof, e === ut) return 11;
      if (e === _e) return 14;
    }
    return 2;
  }
  function bt(e, t) {
    var n = e.alternate;
    return n === null ? (n = ht(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 14680064, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n;
  }
  function zl(e, t, n, r, l, o) {
    var i = 2;
    if (r = e, typeof e == "function") Ci(e) && (i = 1);
    else if (typeof e == "string") i = 5;
    else e: switch (e) {
      case de:
        return hn(n.children, l, o, t);
      case he:
        i = 8, l |= 8;
        break;
      case Ze:
        return e = ht(12, n, t, l | 2), e.elementType = Ze, e.lanes = o, e;
      case $e:
        return e = ht(13, n, t, l), e.elementType = $e, e.lanes = o, e;
      case Ye:
        return e = ht(19, n, t, l), e.elementType = Ye, e.lanes = o, e;
      case ge:
        return Pl(n, l, o, t);
      default:
        if (typeof e == "object" && e !== null) switch (e.$$typeof) {
          case Ke:
            i = 10;
            break e;
          case St:
            i = 9;
            break e;
          case ut:
            i = 11;
            break e;
          case _e:
            i = 14;
            break e;
          case Ie:
            i = 16, r = null;
            break e;
        }
        throw Error(d(130, e == null ? e : typeof e, ""));
    }
    return t = ht(i, n, t, l), t.elementType = e, t.type = r, t.lanes = o, t;
  }
  function hn(e, t, n, r) {
    return e = ht(7, e, r, t), e.lanes = n, e;
  }
  function Pl(e, t, n, r) {
    return e = ht(22, e, r, t), e.elementType = ge, e.lanes = n, e.stateNode = { isHidden: false }, e;
  }
  function Ei(e, t, n) {
    return e = ht(6, e, null, t), e.lanes = n, e;
  }
  function Ni(e, t, n) {
    return t = ht(4, e.children !== null ? e.children : [], e.key, t), t.lanes = n, t.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, t;
  }
  function Of(e, t, n, r, l) {
    this.tag = t, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = Jl(0), this.expirationTimes = Jl(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Jl(0), this.identifierPrefix = r, this.onRecoverableError = l, this.mutableSourceEagerHydrationData = null;
  }
  function ji(e, t, n, r, l, o, i, s, u) {
    return e = new Of(e, t, n, s, u), t === 1 ? (t = 1, o === true && (t |= 8)) : t = 0, o = ht(3, null, null, t), e.current = o, o.stateNode = e, o.memoizedState = { element: r, isDehydrated: n, cache: null, transitions: null, pendingSuspenseBoundaries: null }, Uo(o), e;
  }
  function Ff(e, t, n) {
    var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return { $$typeof: ce, key: r == null ? null : "" + r, children: e, containerInfo: t, implementation: n };
  }
  function _a(e) {
    if (!e) return Ht;
    e = e._reactInternals;
    e: {
      if (tn(e) !== e || e.tag !== 1) throw Error(d(170));
      var t = e;
      do {
        switch (t.tag) {
          case 3:
            t = t.stateNode.context;
            break e;
          case 1:
            if (qe(t.type)) {
              t = t.stateNode.__reactInternalMemoizedMergedChildContext;
              break e;
            }
        }
        t = t.return;
      } while (t !== null);
      throw Error(d(171));
    }
    if (e.tag === 1) {
      var n = e.type;
      if (qe(n)) return tu(e, n, t);
    }
    return t;
  }
  function za(e, t, n, r, l, o, i, s, u) {
    return e = ji(n, r, true, e, l, o, i, s, u), e.context = _a(null), n = e.current, r = Xe(), l = Jt(n), o = Rt(r, l), o.callback = t ?? null, Yt(n, o, l), e.current.lanes = l, Gn(e, l, r), tt(e, r), e;
  }
  function Ll(e, t, n, r) {
    var l = t.current, o = Xe(), i = Jt(l);
    return n = _a(n), t.context === null ? t.context = n : t.pendingContext = n, t = Rt(o, i), t.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (t.callback = r), e = Yt(l, t, i), e !== null && (kt(e, l, i, o), sl(e, l, i)), i;
  }
  function Tl(e) {
    if (e = e.current, !e.child) return null;
    switch (e.child.tag) {
      case 5:
        return e.child.stateNode;
      default:
        return e.child.stateNode;
    }
  }
  function Pa(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function _i(e, t) {
    Pa(e, t), (e = e.alternate) && Pa(e, t);
  }
  function Df() {
    return null;
  }
  var La = typeof reportError == "function" ? reportError : function(e) {
    console.error(e);
  };
  function zi(e) {
    this._internalRoot = e;
  }
  Ml.prototype.render = zi.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(d(409));
    Ll(e, t, null, null);
  }, Ml.prototype.unmount = zi.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      fn(function() {
        Ll(null, e, null, null);
      }), t[zt] = null;
    }
  };
  function Ml(e) {
    this._internalRoot = e;
  }
  Ml.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = ps();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < Ut.length && t !== 0 && t < Ut[n].priority; n++) ;
      Ut.splice(n, 0, e), n === 0 && vs(e);
    }
  };
  function Pi(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function Rl(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
  }
  function Ta() {
  }
  function If(e, t, n, r, l) {
    if (l) {
      if (typeof r == "function") {
        var o = r;
        r = function() {
          var m = Tl(i);
          o.call(m);
        };
      }
      var i = za(t, r, e, 0, null, false, false, "", Ta);
      return e._reactRootContainer = i, e[zt] = i.current, ur(e.nodeType === 8 ? e.parentNode : e), fn(), i;
    }
    for (; l = e.lastChild; ) e.removeChild(l);
    if (typeof r == "function") {
      var s = r;
      r = function() {
        var m = Tl(u);
        s.call(m);
      };
    }
    var u = ji(e, 0, false, null, null, false, false, "", Ta);
    return e._reactRootContainer = u, e[zt] = u.current, ur(e.nodeType === 8 ? e.parentNode : e), fn(function() {
      Ll(t, u, n, r);
    }), u;
  }
  function Ol(e, t, n, r, l) {
    var o = n._reactRootContainer;
    if (o) {
      var i = o;
      if (typeof l == "function") {
        var s = l;
        l = function() {
          var u = Tl(i);
          s.call(u);
        };
      }
      Ll(t, i, e, l);
    } else i = If(n, t, e, l, r);
    return Tl(i);
  }
  fs = function(e) {
    switch (e.tag) {
      case 3:
        var t = e.stateNode;
        if (t.current.memoizedState.isDehydrated) {
          var n = Yn(t.pendingLanes);
          n !== 0 && (ql(t, n | 1), tt(t, Ne()), (se & 6) === 0 && (Un = Ne() + 500, Qt()));
        }
        break;
      case 13:
        fn(function() {
          var r = Mt(e, 1);
          if (r !== null) {
            var l = Xe();
            kt(r, e, 1, l);
          }
        }), _i(e, 1);
    }
  }, bl = function(e) {
    if (e.tag === 13) {
      var t = Mt(e, 134217728);
      if (t !== null) {
        var n = Xe();
        kt(t, e, 134217728, n);
      }
      _i(e, 134217728);
    }
  }, ds = function(e) {
    if (e.tag === 13) {
      var t = Jt(e), n = Mt(e, t);
      if (n !== null) {
        var r = Xe();
        kt(n, e, t, r);
      }
      _i(e, t);
    }
  }, ps = function() {
    return fe;
  }, hs = function(e, t) {
    var n = fe;
    try {
      return fe = e, t();
    } finally {
      fe = n;
    }
  }, Ql = function(e, t, n) {
    switch (t) {
      case "input":
        if (mn(e, n), t = n.name, n.type === "radio" && t != null) {
          for (n = e; n.parentNode; ) n = n.parentNode;
          for (n = n.querySelectorAll("input[name=" + JSON.stringify("" + t) + '][type="radio"]'), t = 0; t < n.length; t++) {
            var r = n[t];
            if (r !== e && r.form === e.form) {
              var l = Jr(r);
              if (!l) throw Error(d(90));
              X(r), mn(r, l);
            }
          }
        }
        break;
      case "textarea":
        Vi(e, n);
        break;
      case "select":
        t = n.value, t != null && vn(e, !!n.multiple, t, false);
    }
  }, qi = wi, bi = fn;
  var Af = { usingClientEntryPoint: false, Events: [fr, jn, Jr, Zi, Ji, wi] }, Nr = { findFiberByHostInstance: nn, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, Uf = { bundleType: Nr.bundleType, version: Nr.version, rendererPackageName: Nr.rendererPackageName, rendererConfig: Nr.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: ne.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
    return e = rs(e), e === null ? null : e.stateNode;
  }, findFiberByHostInstance: Nr.findFiberByHostInstance || Df, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Fl = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Fl.isDisabled && Fl.supportsFiber) try {
      Mr = Fl.inject(Uf), Ct = Fl;
    } catch {
    }
  }
  return nt.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Af, nt.createPortal = function(e, t) {
    var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!Pi(t)) throw Error(d(200));
    return Ff(e, t, null, n);
  }, nt.createRoot = function(e, t) {
    if (!Pi(e)) throw Error(d(299));
    var n = false, r = "", l = La;
    return t != null && (t.unstable_strictMode === true && (n = true), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onRecoverableError !== void 0 && (l = t.onRecoverableError)), t = ji(e, 1, false, null, null, n, false, r, l), e[zt] = t.current, ur(e.nodeType === 8 ? e.parentNode : e), new zi(t);
  }, nt.findDOMNode = function(e) {
    if (e == null) return null;
    if (e.nodeType === 1) return e;
    var t = e._reactInternals;
    if (t === void 0) throw typeof e.render == "function" ? Error(d(188)) : (e = Object.keys(e).join(","), Error(d(268, e)));
    return e = rs(t), e = e === null ? null : e.stateNode, e;
  }, nt.flushSync = function(e) {
    return fn(e);
  }, nt.hydrate = function(e, t, n) {
    if (!Rl(t)) throw Error(d(200));
    return Ol(null, e, t, true, n);
  }, nt.hydrateRoot = function(e, t, n) {
    if (!Pi(e)) throw Error(d(405));
    var r = n != null && n.hydratedSources || null, l = false, o = "", i = La;
    if (n != null && (n.unstable_strictMode === true && (l = true), n.identifierPrefix !== void 0 && (o = n.identifierPrefix), n.onRecoverableError !== void 0 && (i = n.onRecoverableError)), t = za(t, null, e, 1, n ?? null, l, false, o, i), e[zt] = t.current, ur(e), r) for (e = 0; e < r.length; e++) n = r[e], l = n._getVersion, l = l(n._source), t.mutableSourceEagerHydrationData == null ? t.mutableSourceEagerHydrationData = [n, l] : t.mutableSourceEagerHydrationData.push(n, l);
    return new Ml(t);
  }, nt.render = function(e, t, n) {
    if (!Rl(t)) throw Error(d(200));
    return Ol(null, e, t, false, n);
  }, nt.unmountComponentAtNode = function(e) {
    if (!Rl(e)) throw Error(d(40));
    return e._reactRootContainer ? (fn(function() {
      Ol(null, null, e, false, function() {
        e._reactRootContainer = null, e[zt] = null;
      });
    }), true) : false;
  }, nt.unstable_batchedUpdates = wi, nt.unstable_renderSubtreeIntoContainer = function(e, t, n, r) {
    if (!Rl(n)) throw Error(d(200));
    if (e == null || e._reactInternals === void 0) throw Error(d(38));
    return Ol(e, t, n, false, r);
  }, nt.version = "18.3.1-next-f1338f8080-20240426", nt;
}
var Ua;
function Gf() {
  if (Ua) return Mi.exports;
  Ua = 1;
  function v() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function")) try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(v);
    } catch (C) {
      console.error(C);
    }
  }
  return v(), Mi.exports = Yf(), Mi.exports;
}
var $a;
function Xf() {
  if ($a) return Dl;
  $a = 1;
  var v = Gf();
  return Dl.createRoot = v.createRoot, Dl.hydrateRoot = v.hydrateRoot, Dl;
}
var Zf = Xf();
const Jf = Wa(Zf), Ii = { colors: {}, spacing: [], fontSizes: [], radii: [] }, qf = { inspectEnabled: false, gridBase: 8, theme: DEFAULT_THEME, heatmap: false, a11y: false, contrastLevel: "AA", quickKeys: true };
async function Va() {
  const { settings: v } = await chrome.storage.local.get("settings");
  return { ...qf, ...v ?? {} };
}
async function bf(v) {
  const C = { ...await Va(), ...v };
  return await chrome.storage.local.set({ settings: C }), C;
}
function referenceFingerprint(reference){
  return JSON.stringify([Object.entries(reference.colors||{}).sort(([a],[b])=>a.localeCompare(b)),reference.fontSizes,reference.spacing,reference.radii,Object.entries(reference.baseline||{}).sort(([a],[b])=>a.localeCompare(b))]);
}
function referenceChoiceKey(reference){
  return JSON.stringify([reference.baseline?.name,Object.entries(reference.colors||{}).sort(),reference.fontSizes,reference.spacing,reference.radii]);
}
function ReferenceMenu({references,current,onSelect,onDelete,disabled=false,initial=false}){
  const [open,setOpen]=De.useState(false),root=De.useRef(null),trigger=De.useRef(null);
  De.useEffect(()=>{
    const dismiss=event=>{if(!root.current?.contains(event.target))setOpen(false);};
    document.addEventListener('pointerdown',dismiss);return()=>document.removeEventListener('pointerdown',dismiss);
  },[]);
  const label=reference=>reference.baseline.name||new URL(reference.baseline.sourceOrigin||reference.baseline.origin).host;
  const deleteButton=(reference,menu=false)=>c.jsxs('button',{type:'button',role:menu?'menuitem':undefined,className:'icon-action reference-delete',disabled,title:'Delete '+label(reference),'aria-label':'Delete '+label(reference),onClick:()=>{setOpen(false);onDelete(reference);},children:[c.jsx(Icon,{name:'trash-2',size:14}),c.jsx('span',{className:'control-tooltip',role:'tooltip',children:'Delete '+label(reference)})]});
  if(references.length===1){
    const reference=references[0];
    return c.jsxs('div',{className:'single-reference',children:[current?c.jsx('strong',{children:label(reference)}):c.jsxs('button',{type:'button',className:'action action-secondary single-reference-use',disabled,onClick:()=>onSelect(reference),'aria-label':'Use '+label(reference),children:[c.jsx(Icon,{name:'braces'}),c.jsxs('span',{children:[c.jsx('strong',{children:label(reference)}),c.jsx('small',{children:new URL(reference.baseline.sourceOrigin||reference.baseline.origin).host})]}),c.jsx(Icon,{name:'check',size:14})]}),!current&&onDelete?deleteButton(reference):null]});
  }
  const focusOption=direction=>{const options=[...root.current.querySelectorAll('[role=menuitem]')];const index=options.indexOf(document.activeElement);options[index<0?(direction>0?0:options.length-1):(index+direction+options.length)%options.length]?.focus();};
  return c.jsxs('div',{className:'reference-menu',ref:root,onKeyDown:event=>{
    if(event.key==='Escape'){setOpen(false);trigger.current?.focus();}
    if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();if(!open){setOpen(true);requestAnimationFrame(()=>focusOption(event.key==='ArrowDown'?1:-1));}else focusOption(event.key==='ArrowDown'?1:-1);}
  },children:[
    c.jsxs('button',{ref:trigger,type:'button','aria-label':'Choose saved reference','aria-expanded':open,'aria-haspopup':'menu',disabled:disabled||!references.length,className:initial?'action action-secondary reference-menu-trigger':'reference-menu-trigger',onClick:()=>setOpen(value=>!value),children:[initial?c.jsx(Icon,{name:'braces'}):null,c.jsx('span',{children:initial?'Use saved reference':current?label(current):'Choose reference'}),c.jsx(Icon,{name:'chevron-down',size:14})]}),
    open?c.jsx('div',{className:'reference-menu-options',role:'menu','aria-label':'Saved references',children:references.map(reference=>c.jsxs('div',{role:'none',className:'reference-option-row',children:[
      c.jsxs('button',{type:'button',role:'menuitem','aria-label':'Use '+label(reference),className:'reference-menu-option',onClick:()=>{setOpen(false);trigger.current?.focus();onSelect(reference);},children:[c.jsxs('span',{children:[c.jsx('strong',{children:label(reference)}),c.jsx('small',{children:new URL(reference.baseline.sourceOrigin||reference.baseline.origin).host})]}),c.jsx(Icon,{name:'check',size:14,className:current&&referenceChoiceKey(current)===referenceChoiceKey(reference)?'reference-selected':''})]}),
      onDelete?deleteButton(reference,true):null
    ]},referenceChoiceKey(reference)))}):null
  ]});
}
async function currentOrigin() {
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  try { const url=new URL(tab?.url); return /^https?:$/.test(url.protocol)?url.origin:null; } catch { return null; }
}
async function Fi() {
  const origin=await currentOrigin(), data={...await chrome.storage.local.get('specter-site-references'),...await chrome.storage.local.get('tokens')};
  const saved=origin&&data['specter-site-references']?.[origin];
  const legacy=data.tokens?.baseline?.approved&&data.tokens.baseline.origin===origin?data.tokens:null;
  return { ...Ii, ...(saved||legacy||{}) };
}
async function Di(v) {
  const save=async()=>{
  const origin=await currentOrigin(); if(!origin)throw new Error('Open a normal website first.');
  if(v.baseline && v.baseline.origin!==origin)throw new Error('Site changed. Reopen Specter.');
  const data={...await chrome.storage.local.get('specter-site-references'),...await chrome.storage.local.get('tokens')};
  const all={...(data['specter-site-references']||{})};
  const oldReference=data.tokens;
  if(oldReference?.baseline?.approved&&oldReference.baseline.origin!==origin&&!all[oldReference.baseline.origin])all[oldReference.baseline.origin]=oldReference;
  if(v.baseline?.approved&&v.baseline.origin===origin){
    if(new TextEncoder().encode(JSON.stringify(v)).length>262144)throw new Error('Reference is too large. Keep it below 256 KB.');
    if(!all[origin]&&Object.keys(all).length>=4)throw new Error('4 saved site references reached. Remove an existing reference before adding another site.');
    all[origin]=v;
  }else delete all[origin];
  const legacy=data.tokens?.baseline?.origin===origin?Ii:data.tokens;
  await chrome.storage.local.set({'specter-site-references':all,...(legacy!==undefined?{tokens:legacy}:{})});

  };
  return navigator.locks?.request?navigator.locks.request('specter-references',save):save();
}

function ed(v, rootSize = 16) {
  const C = v.trim();
  let d = null;
  return C.endsWith("rem") ? d = parseFloat(C) * rootSize : (C.endsWith("px") || /^[\d.]+$/.test(C)) && (d = parseFloat(C)), d == null || isNaN(d) ? null : Math.round(d * 100) / 100;
}
function td(v, rootSize = 16) {
  const C = { colors: {}, spacing: [], fontSizes: [], radii: [] }, d = /(--)?([\w-]+)\s*:\s*([^;\n}{]+)/g;
  const declarations=new Map(Array.from(v.matchAll(new RegExp(d.source,'g')), match=>[(match[1]||'')+match[2],match[3].trim()]));
  function resolveAlias(value){
    const seen=new Set();
    while(value.startsWith('var(')){
      const name=/^var\(\s*(--[\w-]+)\s*\)$/.exec(value)?.[1];
      if(!name||seen.has(name)||!declarations.has(name))return '';
      seen.add(name);
      value=declarations.get(name);
    }
    return value;
  }
  let L;
  for (; L = d.exec(v); ) {
    const _ = L[2].toLowerCase(), j = resolveAlias(L[3].trim());
    if (!j || j.startsWith("var(")) continue;
    if (nd(j)) {
      C.colors[(L[1] ? "--" : "") + _] = Ui(j);
      continue;
    }
    const R = ed(j,rootSize);
    R != null && (_.startsWith("color") || (_.includes("spac") || _.includes("gap") || _.includes("pad") || _.includes("margin") ? C.spacing.push(R) : _.includes("font-size") || _.includes("text-size") || _.includes("size-body") || _.includes("size-heading") || /\bfs\b/.test(_) ? C.fontSizes.push(R) : (_.includes("radi") || _.includes("round") || _.includes("corner")) && C.radii.push(R)));
  }
  const N = (_) => Array.from(new Set(_)).sort((j, R) => j - R);
  return C.spacing = N(C.spacing), C.fontSizes = N(C.fontSizes), C.radii = N(C.radii), C;
}
function Ba(v, rootSize = 16) {
  const C = v.trim();
  if (!(C.startsWith("{") || C.startsWith("["))) return td(v,rootSize);
  const d = JSON.parse(v), L = { colors: {}, spacing: [], fontSizes: [], radii: [] }, N = (j) => {
    return ed(String(j),rootSize);
  };
  if (d.colors || d.spacing || d.fontSizes || d.radii) {
    if (d.colors) for (const j in d.colors) L.colors[j] = Ui(d.colors[j]);
    return L.spacing = (d.spacing ?? []).map(N).filter((j) => j != null), L.fontSizes = (d.fontSizes ?? []).map(N).filter((j) => j != null), L.radii = (d.radii ?? []).map(N).filter((j) => j != null), L;
  }
  const _ = (j, R = []) => {
    for (const k in j) {
      const K = j[k], le = [...R, k.toLowerCase()], Q = le.join("."), V = K && typeof K == "object" && "value" in K ? K.value : K;
      if (V && typeof V == "object") {
        _(V, le);
        continue;
      }
      if (typeof V == "string" && /^#|rgb/.test(V)) L.colors[le.join("/")] = Ui(V);
      else if (Q.includes("space") || Q.includes("spacing") || Q.includes("gap")) {
        const q = N(V);
        q != null && L.spacing.push(q);
      } else if (Q.includes("font") && Q.includes("size")) {
        const q = N(V);
        q != null && L.fontSizes.push(q);
      } else if (Q.includes("radi") || Q.includes("round")) {
        const q = N(V);
        q != null && L.radii.push(q);
      }
    }
  };
  return _(d), L;
}
const Ai = { white: "#ffffff", black: "#000000", red: "#ff0000", green: "#008000", blue: "#0000ff", yellow: "#ffff00", orange: "#ffa500", purple: "#800080", gray: "#808080", grey: "#808080", silver: "#c0c0c0", transparent: "#00000000", pink: "#ffc0cb", cyan: "#00ffff", magenta: "#ff00ff", lime: "#00ff00", teal: "#008080", navy: "#000080", maroon: "#800000", olive: "#808000", slategray: "#708090", indigo: "#4b0082", violet: "#ee82ee", gold: "#ffd700" };
function nd(v) {
  const C = v.trim().toLowerCase();
  return /^#?[0-9a-f]{3,8}$/.test(C) || /^rgba?\(|^hsla?\(/.test(C) || C in Ai;
}
function Ui(v) {
  if (v = v.trim().toLowerCase(), v in Ai) return Ai[v];
  const C = v.match(/^#?([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (C) {
    let L = C[1];
    return L.length === 3 && (L = L.split("").map((N) => N + N).join("")), "#" + L;
  }
  const d = v.match(/rgba?\(([^)]+)\)/);
  if (d) {
    if (d[1].split(/[ ,/]+/).filter(Boolean).length > 3) return v;
    const [L, N, _] = d[1].split(/[ ,/]+/).map((j) => parseInt(j.trim(), 10));
    if ([L, N, _].every((j) => !isNaN(j))) return "#" + [L, N, _].map((j) => j.toString(16).padStart(2, "0")).join("");
  }
  return v;
}
function rd(v, C) {
  const d = /* @__PURE__ */ new Set(), L = /* @__PURE__ */ new Set(), N = /* @__PURE__ */ new Set(), _ = document.querySelectorAll("body *"), j = Math.min(_.length, 5e3);
  for (let z = 0; z < j; z++) {
    const $ = getComputedStyle(_[z]);
    $.color && d.add($.color), $.fontSize && L.add($.fontSize), $.fontFamily && N.add($.fontFamily.split(",")[0].replace(/["']/g, "").trim());
  }
  const R = performance.getEntriesByType("navigation")[0], K = performance.getEntriesByType("paint").find((z) => z.name === "first-contentful-paint"), le = performance.getEntriesByType("resource"), Q = le.reduce((z, $) => z + ($.transferSize || 0), 0), V = le.map((z) => ({ name: z.name.split("/").pop().split("?")[0] || z.name, ms: Math.round(z.duration), kind: z.initiatorType })).sort((z, $) => $.ms - z.ms).slice(0, 4), q = (z) => Math.round(parseFloat(z) || 0), Ee = (z) => {
    if (!z) return "#000000";
    if (z[0] === "#") return z.length === 4 ? "#" + z.slice(1).split("").map((ee) => ee + ee).join("").toLowerCase() : z.slice(0, 7).toLowerCase();
    const $ = z.match(/rgba?\(([^)]+)\)/i);
    return $ ? "#" + $[1].split(",").map((ee) => parseFloat(ee)).slice(0, 3).map((ee) => Math.round(ee).toString(16).padStart(2, "0")).join("") : z.toLowerCase();
  }, te = Array.from(d).map((z) => Ee(z)), T = Array.from(L).map(q).sort((z, $) => z - $);
  let U = null;
  if (v && v.length) {
    const z = new Set(v.map(Ee)), $ = new Set(C || []), ne = te.filter((ce) => !z.has(ce)), ee = T.filter((ce) => !(!$.size || $.has(ce)));
    U = { colorPct: Math.round((te.length - ne.length) / Math.max(1, te.length) * 100), sizePct: $.size ? Math.round((T.length - ee.length) / Math.max(1, T.length) * 100) : 100, offColors: ne, offSizes: ee };
  }
  return { loadMs: R ? Math.round(R.loadEventEnd - R.startTime) : null, domMs: R ? Math.round(R.domContentLoadedEventEnd - R.startTime) : null, fcpMs: K ? Math.round(K.startTime) : null, requests: le.length, weightKb: Math.round(Q / 1024), slowest: V, colors: te, fontSizes: T, families: Array.from(N), elements: _.length, fidelity: U };
}
function ld() {
  const v = /* @__PURE__ */ new Set();
  for (const L of Array.from(document.styleSheets)) {
    let N;
    try {
      N = L.cssRules;
    } catch {
      continue;
    }
    const _ = (j) => {
      for (const R of Array.from(j)) {
        if (R.style) for (let k = 0; k < R.style.length; k++) {
          const K = R.style[k];
          K && K.startsWith("--") && v.add(K);
        }
        R.cssRules && _(R.cssRules);
      }
    };
    _(N);
  }
  const C = getComputedStyle(document.documentElement), d = [];
  return v.forEach((L) => {
    const N = C.getPropertyValue(L).trim();
    N && d.push(`${L}: ${N};`);
  }), d.join(`
`);
}
function od(v, C) {
  const d = new Set(v), L = new Set(C), N = (T) => {
    if (!T) return "#000000";
    if (T[0] === "#") return T.length === 4 ? "#" + T.slice(1).split("").map(($) => $ + $).join("").toLowerCase() : T.slice(0, 7).toLowerCase();
    const U = T.match(/rgba?\(([^)]+)\)/i);
    return U ? "#" + U[1].split(",").map(($) => parseFloat($)).slice(0, 3).map(($) => Math.round($).toString(16).padStart(2, "0")).join("") : T.toLowerCase();
  }, _ = (T) => {
    const U = T.replace("#", "");
    return [0, 2, 4].map((z) => parseInt(U.slice(z, z + 2), 16));
  }, j = (T) => {
    const U = (z) => (z /= 255, z <= 0.03928 ? z / 12.92 : Math.pow((z + 0.055) / 1.055, 2.4));
    return 0.2126 * U(T[0]) + 0.7152 * U(T[1]) + 0.0722 * U(T[2]);
  }, R = (T, U) => {
    const z = j(_(T)), $ = j(_(U)), ne = Math.max(z, $), ee = Math.min(z, $);
    return (ne + 0.05) / (ee + 0.05);
  }, k = (T) => {
    let U = T;
    for (; U; ) {
      const z = getComputedStyle(U).backgroundColor;
      if (z && !/rgba?\(0, 0, 0, 0\)|transparent/.test(z)) return N(z);
      U = U.parentElement;
    }
    return "#ffffff";
  }, K = (T) => {
    for (const U of Array.from(T.childNodes)) if (U.nodeType === 3 && U.textContent && U.textContent.trim()) return true;
    return false;
  }, le = (T) => {
    if (T.id) return "#" + T.id;
    const U = T.tagName.toLowerCase(), z = (T.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((ee) => "." + ee).join("");
    let $ = U + z;
    const ne = T.parentElement;
    if (ne) {
      const ee = Array.from(ne.children).filter((ce) => ce.tagName === T.tagName);
      ee.length > 1 && ($ += `:nth-of-type(${ee.indexOf(T) + 1})`);
    }
    return $;
  }, Q = [], V = /* @__PURE__ */ new Set(), q = (T, U, z, $) => {
    if (Q.length >= 300) return;
    const ne = T + le(z) + $;
    V.has(ne) || (V.add(ne), Q.push({ type: T, sev: U, sel: le(z), detail: $ }));
  }, Ee = document.querySelectorAll("body *"), te = Math.min(Ee.length, 4e3);
  for (let T = 0; T < te; T++) {
    const U = Ee[T], z = getComputedStyle(U);
    if (z.visibility === "hidden" || z.display === "none") continue;
    const $ = U.tagName.toLowerCase(), ne = z.backgroundColor, ee = ne && !/rgba?\(0, 0, 0, 0\)|transparent/.test(ne);
    if (d.size && ee && !d.has(N(ne)) && q("color", "med", U, N(ne) + " (background)"), K(U)) {
      const ce = N(z.color);
      d.size && !d.has(ce) && q("color", "med", U, ce + " (text)");
      const de = Math.round(parseFloat(z.fontSize) || 0);
      L.size && !L.has(de) && q("size", "low", U, de + "px font-size");
      const he = k(U), Ze = R(ce, he), Ke = de >= 24 || de >= 18.66 && (parseInt(z.fontWeight) || 400) >= 700 ? 3 : 4.5;
      Ze < Ke && q("contrast", "high", U, Ze.toFixed(2) + ":1 (" + ce + " on " + he + ", needs " + Ke + ")");
    }
    if ($ === "img" && U.getAttribute("alt") == null && q("a11y", "high", U, "image missing alt"), $ === "button" || $ === "a" || U.getAttribute("role") === "button") {
      (U.getAttribute("aria-label") || U.getAttribute("title") || U.textContent || "").trim() || q("a11y", "high", U, "no accessible name");
      const de = U.getBoundingClientRect();
      de.width && de.height && (de.width < 44 || de.height < 44) && q("a11y", "low", U, "tap target " + Math.round(de.width) + "\xD7" + Math.round(de.height) + " (<44px)");
    }
  }
  return { url: location.href, issues: Q };
}
function id() {
  const v = (j) => {
    if (!j) return "";
    if (j[0] === "#") return j.slice(0, 7).toLowerCase();
    const R = j.match(/rgba?\(([^)]+)\)/i);
    if (!R) return j.toLowerCase();
    const k = R[1].split(",").map((K) => parseFloat(K));
    return k[3] === 0 ? "transparent" : "#" + k.slice(0, 3).map((K) => Math.round(K).toString(16).padStart(2, "0")).join("");
  }, C = (j) => Math.round(parseFloat(j) || 0), d = /* @__PURE__ */ new Map(), L = document.querySelectorAll("body *"), N = Math.min(L.length, 6e3);
  for (let j = 0; j < N; j++) {
    const R = L[j], k = (R.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean);
    if (!k.length) continue;
    const K = R.tagName.toLowerCase() + "." + k[0];
    (d.get(K) || d.set(K, []).get(K)).push(R);
  }
  const _ = [];
  return d.forEach((j, R) => {
    if (j.length < 3) return;
    const k = { padding: /* @__PURE__ */ new Set(), "font-size": /* @__PURE__ */ new Set(), colour: /* @__PURE__ */ new Set(), background: /* @__PURE__ */ new Set(), radius: /* @__PURE__ */ new Set() }, K = Math.min(j.length, 150);
    for (let Q = 0; Q < K; Q++) {
      const V = getComputedStyle(j[Q]);
      k.padding.add([V.paddingTop, V.paddingRight, V.paddingBottom, V.paddingLeft].map(C).join(" ")), k["font-size"].add(C(V.fontSize) + "px"), k.colour.add(v(V.color));
      const q = v(V.backgroundColor);
      q && q !== "transparent" && k.background.add(q), k.radius.add(C(V.borderTopLeftRadius) + "px");
    }
    const le = {};
    for (const Q in k) k[Q].size > 1 && (le[Q] = Array.from(k[Q]).slice(0, 8));
    Object.keys(le).length && _.push({ sig: R, count: j.length, variants: le });
  }), _.sort((j, R) => Object.values(R.variants).reduce((k, K) => k + K.length, 0) - Object.values(j.variants).reduce((k, K) => k + K.length, 0)), _.slice(0, 40);
}
async function sd() {
  const v = (N) => {
    if (N.id) return "#" + N.id;
    const _ = N.tagName.toLowerCase(), j = (N.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean)[0];
    return _ + (j ? "." + j : "");
  };
  let C = null, d = 0;
  try {
    new PerformanceObserver((N) => {
      const _ = N.getEntries();
      _.length && (C = _[_.length - 1]);
    }).observe({ type: "largest-contentful-paint", buffered: true });
  } catch {
  }
  try {
    new PerformanceObserver((N) => {
      for (const _ of N.getEntries()) _.hadRecentInput || (d += _.value);
    }).observe({ type: "layout-shift", buffered: true });
  } catch {
  }
  await new Promise((N) => setTimeout(N, 300));
  let L = null;
  if (C && C.element) {
    const N = C.element, _ = N.getBoundingClientRect();
    L = v(N);
    const j = document.createElement("div");
    j.dataset.specterUi=""; j.style.cssText = `position:fixed;left:${_.left}px;top:${_.top}px;width:${_.width}px;height:${_.height}px;border:2px solid #8b7bff;background:rgba(139,123,255,.16);z-index:2147483646;pointer-events:none;border-radius:3px`;
    const R = document.createElement("div");
    R.textContent = "LCP " + Math.round(C.startTime) + "ms", R.style.cssText = "position:absolute;top:-22px;left:0;background:#8b7bff;color:#fff;font:700 11px ui-monospace,monospace;padding:2px 6px;border-radius:5px;white-space:nowrap", j.appendChild(R), document.body.appendChild(j), setTimeout(() => j.remove(), 3500);
  }
  return { lcpMs: C ? Math.round(C.startTime) : null, cls: Math.round(d * 1e3) / 1e3, lcpSel: L };
}
function Il(v, C, d) {
  return v == null ? "var(--text)" : v <= C ? "var(--ok)" : v <= d ? "var(--text)" : "var(--warn)";
}
const rt = { fontFamily: "'Geist Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace" };
function ud() {
  const v = window.EyeDropper;
  typeof v == "function" && new v().open().then((C) => {
    const d = C.sRGBHex;
    try {
      navigator.clipboard.writeText(d);
    } catch {
    }
    const L = document.createElement("div");
    L.textContent = "Copied " + d, L.style.cssText = "position:fixed;z-index:2147483647;left:50%;bottom:24px;transform:translateX(-50%);background:#0a0a0c;color:#fff;font:600 13px system-ui,sans-serif;padding:8px 14px;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.45);display:flex;gap:8px;align-items:center";
    const N = document.createElement("span");
    N.style.cssText = "width:14px;height:14px;border-radius:4px;border:1px solid rgba(255,255,255,.4);background:" + d, L.prepend(N), document.body.appendChild(L), setTimeout(() => L.remove(), 1800);
  }).catch(() => {
  });
}
function ad({ a: v, b: C }) {
  return c.jsxs("div", { className: "flex items-center justify-between gap-2 text-[12px]", style: { color: "var(--muted)" }, children: [c.jsx("span", { className: "truncate", children: v }), c.jsx("span", { style: { color: "var(--text)", ...rt }, children: C })] });
}
function _r({ title: v, count: C, warn: d, children: L }) {
  return c.jsxs("details", { className: "rounded-lg", style: { background: "var(--surface2)" }, children: [c.jsxs("summary", { className: "flex cursor-pointer list-none items-center gap-2 px-2 py-1.5 text-[12px]", style: { color: "var(--muted)" }, children: [c.jsx(Icon,{name:"chevron-right",size:14,className:"chev shrink-0"}), c.jsx("span", { className: "flex-1", children: v }), C != null && c.jsx("span", { className: "text-[12px] font-semibold", style: { color: d ? "var(--warn)" : "var(--text)", ...rt }, children: C })] }), c.jsx("div", { className: "px-2 pb-2 pl-7", children: L })] });
}
function Icon({ name, size = 16, className = "" }) {
  return c.jsx("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, className: "lucide-icon "+className, dangerouslySetInnerHTML: { __html: iconPaths[name] || iconPaths["circle-alert"] } });
}
function TimingDots({value,kind="load"}) {
  const cuts=kind==="request"?[250,500,1000]:kind==="lcp"?[1500,2500,4000]:[1000,2500,5000];
  const known=Number.isFinite(value)&&value>=0;
  const level=known?1+cuts.filter(cut=>value>=cut).length:0;
  const names=["Not measured","Quick","Moderate","Slow","Very slow"];
  const description=known?names[level]+" · "+level+" of 4 duration steps (4 is slowest)":"Not measured";
  return c.jsx("span",{className:"timing-dots",role:"img","aria-label":description,title:description+". Display guide only; not an overall health score. Steps: "+cuts.join(" / ")+" ms.","data-level":level,children:[0,1,2,3].map(i=>c.jsx("i",{"data-filled":i<level,"aria-hidden":true},i))});
}
function cd() {
  var me, Be;
  const [tokenMode,setTokenMode]=De.useState("explore"), [pageValues,setPageValues]=De.useState(null);
  const [referenceName,setReferenceName]=De.useState(""), [savedReferences,setSavedReferences]=De.useState([]),
  [referenceSetup,setReferenceSetup]=De.useState(null), [showReference,setShowReference]=De.useState(false),[showDifferences,setShowDifferences]=De.useState(false);
  const [tokenChecking,setTokenChecking]=De.useState(false), [tokenReport,setTokenReport]=De.useState(null);
  const chooseTokenMode=mode=>{setTokenMode(mode);chrome.storage.local.set({'specter-token-mode':mode}).catch(()=>{});};
  De.useEffect(()=>{chrome.storage.local.get('specter-token-mode').then(saved=>{if(['explore','check'].includes(saved['specter-token-mode']))setTokenMode(saved['specter-token-mode']);}).catch(()=>{});},[]);
  const [compactHeader,setCompactHeader]=De.useState(false);
  const pendingHeaderFocus=De.useRef(null);
  De.useEffect(()=>{let frame;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const inspect=document.querySelector('.inspect-action');const compact=inspect?inspect.getBoundingClientRect().bottom<=0:window.scrollY>180,active=document.activeElement;if(compact&&active?.dataset.headerOriginal)pendingHeaderFocus.current=active.dataset.headerOriginal;else if(!compact&&active?.dataset.compactControl)pendingHeaderFocus.current=active.dataset.compactControl;setCompactHeader(compact);});};window.addEventListener("scroll",update,{passive:true});update();return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",update);};},[]);
  De.useLayoutEffect(()=>{const role=pendingHeaderFocus.current;if(!role)return;pendingHeaderFocus.current=null;const selector=compactHeader?'[data-compact-control="'+role+'"]':role==='inspect'?'.inspect-action':'[data-header-original="'+role+'"]';document.querySelector(selector)?.focus({preventScroll:true});},[compactHeader]);
  De.useEffect(()=>{chrome.tabs.query({active:true,currentWindow:true}).then(([tab])=>{if(tab?.id)return chrome.tabs.sendMessage(tab.id,{type:'popupOpened'});}).catch(()=>{});},[]);
  const [activeSite, setActiveSite] = De.useState("");
  De.useEffect(()=>{
    const dismiss=async event=>{
      if(event.key!=='Escape')return;
      const returnFocus=document.querySelector('[data-settings-menu]')?document.querySelector('[data-settings-trigger]'):null;
      q(false);te(false);
      if(returnFocus)requestAnimationFrame(()=>returnFocus.focus({preventScroll:true}));
      await bf({heatmap:false,a11y:false,inspectEnabled:false});
      const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
      if(tab?.id)await chrome.tabs.sendMessage(tab.id,{type:'popupOpened'}).catch(()=>{});
    };
    document.addEventListener('keydown',dismiss,true);
    return()=>document.removeEventListener('keydown',dismiss,true);
  },[]);

  De.useEffect(()=>{chrome.tabs.query({active:true,currentWindow:true}).then(([tab])=>setActiveSite(tab?.url||"")).catch(()=>{});},[]);
  const [reviewResult, setReviewResult] = De.useState(null), [reviewBusy, setReviewBusy] = De.useState(false), [reviewError, setReviewError] = De.useState("");
  De.useEffect(() => { restoreInterfaceScan(chrome).then(setReviewResult).catch(() => {}); }, []);
  const reviewScan = async () => {
    if (reviewBusy) return;
    setReviewBusy(true); setReviewError("");
    try {
      setReviewResult(await runInterfaceScan(chrome, scanInterface));
      requestAnimationFrame(() => document.getElementById("interface-results")?.scrollIntoView({ block: "start", behavior: "instant" }));
    } catch (error) { setReviewError(error.message || "This page could not be scanned."); }
    finally { setReviewBusy(false); }
  };
  const locateReview = async (nodes, title, finding) => {
    if (!reviewResult) return;
    try {
      const result = await chrome.tabs.sendMessage(reviewResult.tabId, { type: "showReviewFinding", nodes, title, actual:finding?.actual,expected:finding?.expected,advice:finding?findingAdvice(finding):undefined, reviewItems:reviewSequence(reviewResult.findings),selectedId:finding?.id, url: reviewResult.url, documentId: reviewResult.documentId }, { frameId: reviewResult.frameId });
      if (result?.error) setReviewError(result.error);
      else if (!result?.matched) setReviewError("No matching elements. Refresh the page and re-scan.");
      else window.close();
    } catch { setReviewError("Refresh the inspected page, then re-scan to locate these elements."); }
  };

  const [v, C] = De.useState(null), [d, L] = De.useState(null), [N, _] = De.useState(""), [j, R] = De.useState(""), [k, K] = De.useState(null), [le, Q] = De.useState(false), [V, q] = De.useState(false), [Ee, te] = De.useState(false), [T, U] = De.useState("");
  De.useEffect(() => {
    Va().then(C), Fi().then(value=>{L(value);setReferenceName(value.baseline?.name||"");});
    Promise.all([chrome.storage.local.get("specter-site-references"),chrome.storage.local.get("tokens")]).then(([data,legacy])=>{
      const references={...(data["specter-site-references"]||{})};
      if(legacy.tokens?.baseline?.approved&&legacy.tokens.baseline.origin&&!references[legacy.tokens.baseline.origin])references[legacy.tokens.baseline.origin]=legacy.tokens;
      setSavedReferences(Object.values(references).filter(reference=>reference.baseline?.approved));
    }).catch(()=>{});
    chrome.tabs.query({active:true,currentWindow:true}).then(async([tab])=>{if(!tab?.id)return;const key="specter-health:"+tab.id;const saved=(await chrome.storage.local.get(key))[key];if(saved&&(!tab.url||saved.url===tab.url))K(saved);const styles=(await chrome.storage.local.get("specter-styles:"+tab.id))["specter-styles:"+tab.id];if(styles&&(!tab.url||styles.url===tab.url))setPageValues(styles);}).catch(()=>{});
  }, []), De.useEffect(() => {
    if (v) return watchTheme(() => v.theme, (theme) => { document.documentElement.dataset.theme = theme; });
  }, [v == null ? void 0 : v.theme]);
  De.useEffect(()=>{
    const refresh=async()=>{
      const [data,legacy]=await Promise.all([chrome.storage.local.get('specter-site-references'),chrome.storage.local.get('tokens')]);
      const references={...data['specter-site-references']};
      if(legacy.tokens?.baseline?.approved&&!references[legacy.tokens.baseline.origin])references[legacy.tokens.baseline.origin]=legacy.tokens;
      setSavedReferences(Object.values(references).filter(reference=>reference.baseline?.approved));
      L(await Fi());
    };
    const changed=(changes,area)=>{if(area==='local'&&(changes['specter-site-references']||changes.tokens))refresh().catch(()=>{});};
    chrome.storage.onChanged.addListener(changed);
    return()=>chrome.storage.onChanged.removeListener(changed);
  },[]);
  De.useEffect(()=>{
    if(!d?.baseline||!activeSite||tokenChecking)return;
    let cancelled=false;
    (async()=>{
      const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(!tab?.id)return;
      const key='specter-token-report:'+tab.id;
      const saved=(await chrome.storage.local.get(key))[key];
      const signature=referenceFingerprint(d);
      if(!saved||saved.signature!==signature||saved.source.url!==activeSite)return;
      const [current]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>String(performance.timeOrigin)});
      if(!cancelled&&current?.result===saved.source.documentId)setTokenReport(saved);
    })().catch(()=>{});
    return()=>{cancelled=true;};
  },[d,activeSite,tokenChecking]);
  const saveReference = async (tokens, kind) => {
    const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
    let origin=null;try{origin=new URL(tab?.url).origin;}catch{}
    setActiveSite(tab?.url||"");
    const next={...tokens,baseline:{kind,origin,name:referenceName.trim()||new URL(origin).host,savedAt:Date.now(),approved:kind==="imported"}};
    await Di(next);C(await bf({heatmap:false}));return next;
  };
  const z = async (w) => C(await bf(w)), $ = async () => {
    Q(true);
    try {
      const w = await Fi(), X = Object.values(w.colors), [ue] = await chrome.tabs.query({ active: true, currentWindow: true }), [ie] = await chrome.scripting.executeScript({ target: { tabId: ue.id }, func: collectPageHealth, args: [] });
      let Me = {};
      try {
        const [ze] = await chrome.scripting.executeScript({ target: { tabId: ue.id }, func: sd });
        Me = (ze == null ? void 0 : ze.result) || {};
      } catch {
      }
      const health={...ie.result,...Me,tabId:ue.id,scannedAt:Date.now()};K(health);
      await chrome.storage.local.set({["specter-health:"+ue.id]:health}).catch(()=>U("Page health is ready but could not be saved. Re-scan after reopening."));
    } catch {
      K({ error: true });
    }
    Q(false);
  }, [ne, ee] = De.useState(false), ce = async () => {
    if (N.trim()) try {
      let rootSize=16;
      if(/rem\b/i.test(N)){
        const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
        const [result]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>parseFloat(getComputedStyle(document.documentElement).fontSize)});
        if(!Number.isFinite(result?.result)||result.result<=0){R('Cannot resolve rem units on this page. Import pixel values instead.');return;}
        rootSize=result.result;
      }
      const w = Ba(N,rootSize);
      if(!(Object.keys(w.colors).length+w.spacing.length+w.fontSizes.length+w.radii.length)){R("No supported values found. Paste colours, spacing, text sizes or corner radii.");return;}
      const saved = await saveReference(w,"imported"); setTokenReport(null); L(saved); _(""), ee(false), R(""); return saved;
    } catch (error) {
      R(/Reference is too large|4 saved site/.test(error.message)?error.message:"Could not read these tokens. Check the CSS variables or JSON format.");
    }
  }, de = async () => {
    setTokenReport(null);await Di(Ii), C(await bf({heatmap:false})), L(Ii), _(""), ee(false), R("");
  }, [he, Ze] = De.useState(null), [Ke, St] = De.useState(false), ut = async () => {
    St(true);
    try {
      const w = await Fi(), [X] = await chrome.tabs.query({ active: true, currentWindow: true }), [ue] = await chrome.scripting.executeScript({ target: { tabId: X.id }, func: od, args: [Object.values(w.colors), w.fontSizes] });
      Ze((ue == null ? void 0 : ue.result) || { error: true });
    } catch {
      Ze({ error: true });
    }
    St(false);
  }, $e = (w) => {
    const X = (Me) => w.issues.filter((ze) => ze.type === Me), ue = (Me) => w.issues.filter((ze) => ze.sev === Me).length, ie = (Me, ze) => ze.length ? `
## ${Me} (${ze.length})
` + ze.map((mn) => `- \`${mn.sel}\` \u2014 ${mn.detail}`).join(`
`) + `
` : "";
    return `# Specter audit
${w.url}
${(/* @__PURE__ */ new Date()).toLocaleString()}

**${w.issues.length} issues** \u2014 ${ue("high")} high \xB7 ${ue("med")} medium \xB7 ${ue("low")} low
` + ie("Contrast failures", X("contrast")) + ie("Accessibility", X("a11y")) + ie("Off-token colours", X("color")) + ie("Off-scale sizes", X("size"));
  }, Ye = (w, X, ue) => {
    const ie = URL.createObjectURL(new Blob([w], { type: ue })), Me = document.createElement("a");
    Me.href = ie, Me.download = X, Me.click(), setTimeout(() => URL.revokeObjectURL(ie), 2e3);
  }, [_e, Ie] = De.useState(null), [ge, P] = De.useState(false), H = async () => {
    P(true);
    try {
      const [w] = await chrome.tabs.query({ active: true, currentWindow: true }), [X] = await chrome.scripting.executeScript({ target: { tabId: w.id }, func: id });
      Ie((X == null ? void 0 : X.result) ?? { error: true });
    } catch {
      Ie({ error: true });
    }
    P(false);
  }, O = (w) => `# Specter consistency report
${(/* @__PURE__ */ new Date()).toLocaleString()}

**${w.length} inconsistent components**
` + w.map((X) => `
## \`${X.sig}\` \xD7${X.count}
` + Object.entries(X.variants).map(([ue, ie]) => `- **${ue}**: ${ie.length} variants \u2014 ${ie.join(" \xB7 ")}`).join(`
`)).join(`
`), [f, g] = De.useState(false), Z = async () => {
    if (f) return;
    g(true); R("");
    let timer, expired = false;
    try {
      await Promise.race([
        (async () => {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          if (!tab?.id) throw new Error("No active tab.");
          const [result]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:collectPageValues});
          if(expired)return;
          if(!result?.result?.categories)throw new Error('No page values');
          const values={...result.result,tabId:tab.id};setPageValues(values);
          await chrome.storage.local.set({['specter-styles:'+tab.id]:values}).catch(()=>R('Values are ready but could not be saved. Export them before closing.'));
        })(),
        new Promise((_, reject) => { timer = setTimeout(() => { expired = true; reject(new Error("timeout")); }, 10000); })
      ]);
    } catch (error) { R(error.message === "timeout" ? "Page did not respond. Try again." : "Cannot explore this page. Try a normal website."); }
    finally { clearTimeout(timer); g(false); }
  };

  De.useEffect(() => {
    if (!V && !Ee) return;
    const trigger = document.querySelector(V ? '[data-settings-trigger]' : '[title="Keyboard shortcuts"]');
    const dismiss = () => { q(false); te(false); };
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault(); event.stopPropagation(); dismiss(); trigger?.focus();
      }
    };
    const onOutside = (event) => {
      if (!event.target.closest('[data-settings-menu], [data-settings-trigger], [data-shortcuts-menu], [title="Keyboard shortcuts"]')) dismiss();
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onOutside, true);
    document.querySelector(V ? '[data-settings-close]' : '[data-shortcuts-close]')?.focus();
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onOutside, true);
    };
  }, [V, Ee]);
  if (!v) return null;
  const G = v.inspectEnabled, J = typeof navigator < "u" && /mac/i.test(navigator.platform || navigator.userAgent), re = typeof navigator < "u" ? navigator.userAgent : "", pe = /Edg/.test(re) ? "edge://extensions/shortcuts" : /Firefox/.test(re) ? "about:addons (Manage Extension Shortcuts)" : "chrome://extensions/shortcuts", oe = d ? Object.keys(d.colors).length + d.spacing.length + d.fontSizes.length + d.radii.length : 0;
    const header = c.jsxs("header", { className: "flex items-center justify-between", children: [c.jsxs("div", { className: "flex items-center gap-2.5", children: [c.jsx("span", { "aria-label": "Specter", className: "h-7 w-7", style: { background: "var(--text)", WebkitMask: "url(/logo-mark.svg) center/contain no-repeat", mask: "url(/logo-mark.svg) center/contain no-repeat" } }), c.jsx("span", { className: "text-[15px] font-bold", style: { letterSpacing: "-.01em" }, children: "Specter" })] }), c.jsxs("div", { className: "relative flex items-center gap-1.5", children: [c.jsx("button", { onClick: () => {
    te((w) => !w), q(false);
  }, title: "Keyboard shortcuts", className: "flex h-8 w-8 items-center justify-center rounded-lg transition", style: { background: Ee ? "var(--surface2)" : "transparent", border: "1px solid var(--border)", color: "var(--muted)" }, children: c.jsx(Icon,{name:"keyboard",size:16,className:""}) }), Ee && c.jsxs("div", { "data-shortcuts-menu": "", className: "absolute right-0 top-9 z-30 w-[248px] rounded-xl p-3 text-[12px]", style: { background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 12px 40px rgba(0,0,0,.4)" }, children: [c.jsx("div", { className: "mb-1.5 font-semibold", style: { color: "var(--text)" }, children: ["Shortcuts ", c.jsx("button", { "data-shortcuts-close": "", ref:node=>node&&iconButton(node), "aria-label": "Close shortcuts", onClick: () => { te(false); document.querySelector('[data-compact-shortcuts], [title="Keyboard shortcuts"]')?.focus(); }, style: { float: "right", minWidth: 28, minHeight: 28 }, children: c.jsx(Icon,{name:"x",size:18}) })] }), [[J ? "\u2318\u21E7E" : "Ctrl+\u21E7+E", "Eyedropper \u2014 anywhere"], [J ? "\u2318\u21E7U" : "Ctrl+\u21E7+U", "Full-page screenshot \u2014 anywhere"], [J ? "\u2318\u21E7Y" : "Ctrl+\u21E7+Y", "Start / stop inspecting"], ["C", "Eyedropper \u2014 while inspecting"], ["P", "Full-page screenshot \u2014 while inspecting"], ["Click", "Pin / unpin element"], ["\u2191 \u2193", "Parent / child element"], [J ? "\u2325-hover" : "Alt-hover", "Measure gap to another element"], ["G", "Toggle 8px grid"], ["S", "Spacing to neighbours"], ["Esc", "Stop inspecting"]].map(([w, X], ue) => c.jsxs("div", { className: "flex items-center gap-3 py-1", children: [c.jsx("kbd", { className: "min-w-[54px] rounded-md px-1.5 py-1 text-center text-[11px] font-semibold", style: { background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)", ...rt }, children: w }), c.jsx("span", { style: { color: "var(--muted)" }, children: X })] }, ue)), c.jsxs("div", { className: "mt-2 border-t pt-2 text-[11px]", style: { borderColor: "var(--border)", color: "var(--faint)" }, children: ["Eyedropper & full-page shot are also on the buttons above. Assign your own global hotkeys at ", pe] })] }), c.jsx("button", { onClick: () => {
    q((w) => !w), te(false);
  }, title: "Settings", "aria-label": "Settings", "aria-expanded": V, "aria-controls": "specter-settings", "data-settings-trigger": "", className: "flex h-8 w-8 items-center justify-center rounded-lg transition", style: { background: V ? "var(--surface2)" : "transparent", border: "1px solid var(--border)", color: "var(--muted)" }, children: c.jsx(Icon,{name:"settings",size:16,className:""}) }), V && c.jsxs("div", { id: "specter-settings", "data-settings-menu": "", role: "dialog", "aria-label": "Settings", className: "rounded-xl p-3", style: { position: "fixed", top: 54, right: 14, width: "min(334px, calc(100vw - 28px))", maxHeight: "calc(100vh - 68px)", overflowY: "auto", zIndex: 40, background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 12px 40px rgba(0,0,0,.4)" }, children: [c.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }, children: [c.jsx("strong", { children: "Settings" }), c.jsx("button", { "data-settings-close": "", ref:node=>node&&iconButton(node), "aria-label": "Close settings", onClick: () => { q(false); document.querySelector('[data-settings-trigger]')?.focus(); }, style: { minWidth: 32, minHeight: 32, borderRadius: 8, color: "var(--text)", background: "var(--surface2)" }, children: c.jsx(Icon,{name:"x",size:18}) })] }), [["Theme", ["Light", "Dark", "System"], v.theme === "system" ? "System" : v.theme === "dark" ? "Dark" : "Light", (w) => z({ theme: w.toLowerCase() })], ["Contrast", ["AA", "AAA"], v.contrastLevel, (w) => z({ contrastLevel: w })], ["Grid", ["4px", "8px"], v.gridBase + "px", (w) => z({ gridBase: parseInt(w) })], ["Quick keys", ["On", "Off"], v.quickKeys === false ? "Off" : "On", (w) => z({ quickKeys: w === "On" })]].map(([w, X, ue, ie], Me) => c.jsxs("div", { className: `flex items-center justify-between text-[12px] ${Me ? "mt-2.5" : ""}`, children: [c.jsx("span", { style: { color: "var(--muted)" }, children: w }), c.jsx("div", { role: "group", "aria-label": w, className: "settings-segmented", style: { background: "var(--surface2)" }, children: X.map((ze) => c.jsx("button", { onClick: () => ie(ze), "aria-pressed": ue === ze, title: w === "Theme" && ze === "System" ? "Follow browser colour scheme" : undefined, className: "settings-choice", style: { background: ue === ze ? "var(--surface)" : "transparent", color: ue === ze ? "var(--text)" : "var(--muted)", ...w === "Grid" ? rt : {} }, children: ze }, ze)) })] }, w)), c.jsxs("a", { href: "mailto:revonatio@gmail.com?subject=Specter%20feedback&body=What%20happened%20%2F%20what%20would%20you%20like%3F%0A%0A---%0APage%3A%20", className: "mt-3 flex items-center justify-center gap-1.5 rounded-lg border-t py-2 text-[12px] font-medium", style: { borderColor: "var(--border)", color: "var(--muted)", marginTop: 10, paddingTop: 10 }, children: [c.jsx(Icon,{name:"mail",size:13,className:""}), "Send feedback"] })] })] })] });
  const inspectAction = c.jsx("button", { onClick: async () => {
    const w = !G;
    await z({ inspectEnabled: w, a11y:false }); if(w)window.close();
  }, className: "flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-[14px] font-semibold transition active:scale-[.99]", style: { background: G ? "var(--surface2)" : "var(--accent)", color: G ? "var(--text)" : "var(--accent-fg)" }, children: G ? "Stop inspecting" : "Start inspecting" });
  const captureTools = c.jsxs("div", { className: "flex gap-2", children: [c.jsxs("button", { onClick: async () => {
    U("");
    const [w] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (w != null && w.id) try {
      await chrome.tabs.sendMessage(w.id, { type: "pickColor" }), window.close();
    } catch {
      try {
        await chrome.scripting.executeScript({ target: { tabId: w.id }, func: ud }), window.close();
      } catch {
        U("Colour picking isn't available on this page.");
      }
    }
  }, className: "flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-medium transition active:scale-[.99]", style: { background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }, children: [c.jsx(Icon,{name:"pipette",size:15,className:""}), "Pick colour"] }), c.jsxs("button", { onClick: async () => {
    U("");
    const [w] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (w != null && w.id) try {
      await chrome.tabs.sendMessage(w.id, { type: "fullPageShot" }), window.close();
    } catch {
      U("Full-page screenshot isn't available on this page (e.g. PDFs or browser pages).");
    }
  }, className: "flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-medium transition active:scale-[.99]", style: { background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }, children: [c.jsx(Icon,{name:"camera",size:15,className:""}), "Full-page shot"] })] });
  const notice = T ? c.jsx("div", { className: "rounded-lg px-3 py-2 text-center text-[12px]", style: { background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--warn)" }, children: T }) : c.jsxs("div", { className: "text-center text-[11px]", style: { color: "var(--faint)" }, children: [c.jsx("b", { style: { color: "var(--text)" }, children: J ? "\u2318\u21E7E" : "Ctrl+\u21E7+E" }), " eyedropper anywhere \xB7 ", c.jsx("b", { style: { color: "var(--text)" }, children: J ? "\u2318\u21E7U" : "Ctrl+\u21E7+U" }), " full page \xB7 ", c.jsx("span", { className: "cursor-pointer underline", onClick: () => te(true), children: "all shortcuts" })] });
  const healthPanel = c.jsxs("div", { className: "rounded-xl p-3", style: { background: "var(--surface)", border: "1px solid var(--border)" }, children: [c.jsxs("div", { className: "mb-2 flex items-center justify-between", children: [c.jsx("span", { className: "text-[12px] font-semibold", children: "Page health" }), c.jsx("button", { onClick: $, className: "rounded-md px-2 py-1 text-[12px] font-medium", style: { background: "var(--accent)", color: "var(--accent-fg)" }, children: le ? "\u2026" : "Scan" })] }), k && !k.error ? c.jsxs("div", { className: "flex flex-col gap-2 text-[12px]", children: [k.fidelity ? c.jsxs("div", { className: "flex items-center gap-3 rounded-lg p-2.5", style: { background: "var(--surface2)" }, children: [c.jsxs("span", { className: "text-[26px] font-bold leading-none", style: { color: k.fidelity.colorPct >= 80 ? "var(--ok)" : k.fidelity.colorPct >= 50 ? "var(--warn)" : "var(--danger)" }, children: [k.fidelity.colorPct, "%"] }), c.jsxs("div", { className: "flex flex-col", children: [c.jsx("span", { className: "font-semibold", children: "colours on-token" }), c.jsxs("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: [k.fidelity.offColors.length, " off-token \xB7 ", k.fidelity.sizePct, "% sizes on-token"] })] })] }) : c.jsx("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "Load tokens to get a design-fidelity score." }), ((me = k.fidelity) == null ? void 0 : me.offColors.length) > 0 && c.jsx(_r, { title: "Off-token colours", count: k.fidelity.offColors.length, warn: true, children: c.jsx("div", { className: "flex flex-wrap gap-1.5 pt-1", children: k.fidelity.offColors.map((w, X) => c.jsxs("span", { className: "flex items-center gap-1 rounded px-1.5 py-0.5 text-[12px]", style: { background: "var(--surface2)" }, children: [c.jsx("span", { style: { width: 10, height: 10, borderRadius: 2, background: w, border: "1px solid var(--border)" } }), w] }, X)) }) }), c.jsxs("div", { className: "grid grid-cols-2 gap-y-1", style: { color: "var(--muted)" }, children: [c.jsx("span", { children: "Load" }), c.jsxs("span", { className: "text-right", style: { color: Il(k.loadMs, 1500, 3e3), ...rt }, children: [k.loadMs ?? "\u2013", " ms"] }), c.jsx("span", { children: "First paint" }), c.jsxs("span", { className: "text-right", style: { color: Il(k.fcpMs, 1e3, 2e3), ...rt }, children: [k.fcpMs ?? "\u2013", " ms"] }), c.jsx("span", { children: "LCP" }), c.jsxs("span", { className: "text-right", style: { color: Il(k.lcpMs ?? null, 2500, 4e3), ...rt }, children: [k.lcpMs ?? "\u2013", " ms"] }), c.jsx("span", { children: "CLS" }), c.jsx("span", { className: "text-right", style: { color: k.cls == null ? "var(--text)" : k.cls <= 0.1 ? "var(--ok)" : k.cls <= 0.25 ? "var(--text)" : "var(--warn)", ...rt }, children: k.cls ?? "\u2013" }), c.jsx("span", { children: "Requests" }), c.jsx("span", { className: "text-right", style: { color: "var(--text)", ...rt }, children: k.requests }), c.jsx("span", { children: "Page weight" }), c.jsxs("span", { className: "text-right", style: { color: Il(k.weightKb, 1500, 4e3), ...rt }, children: [k.weightKb, " KB"] })] }), k.lcpSel && c.jsxs("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: ["LCP element flashed on page \xB7 ", c.jsx("span", { style: rt, children: k.lcpSel })] }), ((Be = k.slowest) == null ? void 0 : Be.length) > 0 && c.jsx(_r, { title: "Slowest resources", children: k.slowest.map((w, X) => c.jsx(ad, { a: w.name, b: `${w.ms} ms` }, X)) }), c.jsx(_r, { title: "Colours", count: k.colors.length, warn: k.colors.length > 12, children: c.jsx("div", { className: "flex flex-wrap gap-1.5 pt-1", children: k.colors.map((w, X) => c.jsxs("span", { className: "flex items-center gap-1 rounded px-1.5 py-0.5 text-[12px]", style: { background: "var(--surface2)" }, children: [c.jsx("span", { style: { width: 10, height: 10, borderRadius: 2, background: w, border: "1px solid var(--border)" } }), w] }, X)) }) }), c.jsx(_r, { title: "Font sizes", count: k.fontSizes.length, warn: k.fontSizes.length > 8, children: c.jsx("div", { className: "flex flex-wrap gap-1.5 pt-1", style: { color: "var(--muted)" }, children: k.fontSizes.map((w, X) => c.jsxs("span", { className: "rounded px-1.5 py-0.5 text-[12px]", style: { background: "var(--surface2)" }, children: [w, "px"] }, X)) }) }), c.jsx(_r, { title: "Font families", count: k.families.length, warn: k.families.length > 3, children: c.jsx("div", { className: "flex flex-col gap-0.5 pt-1", style: { color: "var(--muted)" }, children: k.families.map((w, X) => c.jsx("span", { className: "text-[12px]", children: w }, X)) }) })] }) : k != null && k.error ? c.jsx("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "Can't scan this page (try a normal website)." }) : c.jsx("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: 'Scan for speed + "design entropy" (click counts to see the actual values).' })] });
  const reviewPanel = c.jsxs("div", { className: "rounded-xl p-3", style: { background: "var(--surface)", border: "1px solid var(--border)" }, children: [c.jsxs("button", { onClick: () => z({ a11y: !v.a11y }), className: "mb-3 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-[12px] font-semibold transition active:scale-[.99]", style: { background: v.a11y ? "var(--sec)" : "var(--surface2)", color: v.a11y ? "var(--bg)" : "var(--text)" }, children: [c.jsx(Icon,{name:"accessibility",size:15,className:""}), v.a11y ? "Hide accessibility overlay" : "Accessibility review"] }),
      c.jsx("p",{className:"review-note",children:"Map headings and check for missing names or descriptions."}), c.jsxs("div", { className: "border-t pt-3", style: { borderColor: "var(--border)" }, children: [c.jsxs("div", { className: "mb-2 flex items-center justify-between", children: [c.jsx("span", { className: "text-[12px] font-semibold", children: "Audit" }), c.jsx("button", { onClick: ut, disabled: Ke, className: "rounded-md px-2 py-1 text-[12px] font-medium disabled:opacity-50", style: { background: "var(--accent)", color: "var(--accent-fg)" }, children: Ke ? "Scanning\u2026" : "Run audit" })] }), he && !he.error ? c.jsxs("div", { className: "flex flex-col gap-2", children: [c.jsx("div", { className: "flex items-center gap-2 text-[12px]", children: [["high", "var(--danger)"], ["med", "var(--warn)"], ["low", "var(--faint)"]].map(([w, X]) => {
    const ue = he.issues.filter((ie) => ie.sev === w).length;
    return c.jsxs("span", { className: "flex items-center gap-1.5 rounded-md px-2 py-1", style: { background: "var(--surface2)" }, children: [c.jsx("span", { style: { width: 8, height: 8, borderRadius: 2, background: X } }), c.jsx("b", { style: { ...rt, color: "var(--text)" }, children: ue }), " ", w] }, w);
  }) }), c.jsxs("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: [he.issues.length, " issues", he.issues.length >= 300 ? " (first 300)" : "", " \xB7 ", oe ? "incl. off-token" : "load tokens for off-token checks"] }), c.jsxs("div", { className: "flex gap-2", children: [c.jsx("button", { onClick: () => {
    var w;
    return (w = navigator.clipboard) == null ? void 0 : w.writeText($e(he));
  }, className: "flex-1 rounded-lg py-1.5 text-[12px] font-medium", style: { background: "var(--surface2)", color: "var(--text)" }, children: "Copy" }), c.jsx("button", { onClick: () => Ye($e(he), "specter-audit.md", "text/markdown"), className: "flex-1 rounded-lg py-1.5 text-[12px] font-medium", style: { background: "var(--surface2)", color: "var(--text)" }, children: ".md" }), c.jsx("button", { onClick: () => Ye(JSON.stringify(he, null, 2), "specter-audit.json", "application/json"), className: "flex-1 rounded-lg py-1.5 text-[12px] font-medium", style: { background: "var(--surface2)", color: "var(--text)" }, children: ".json" })] })] }) : he != null && he.error ? c.jsx("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "Can't audit this page (try a normal website)." }) : c.jsx("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "Scan the whole page for contrast, accessibility + off-token issues \u2192 export a report." })] }), c.jsxs("div", { className: "mt-3 border-t pt-3", style: { borderColor: "var(--border)" }, children: [c.jsxs("div", { className: "mb-2 flex items-center justify-between", children: [c.jsx("span", { className: "text-[12px] font-semibold", children: "Consistency" }), c.jsx("button", { onClick: H, disabled: ge, className: "rounded-md px-2 py-1 text-[12px] font-medium disabled:opacity-50", style: { background: "var(--accent)", color: "var(--accent-fg)" }, children: ge ? "Scanning\u2026" : "Check" })] }), Array.isArray(_e) ? _e.length === 0 ? c.jsx("span", { className: "text-[12px]", style: { color: "var(--ok)" }, children: "\u2713 No inconsistencies found." }) : c.jsxs("div", { className: "flex flex-col gap-2", children: [c.jsxs("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: [_e.length, " components ship inconsistent styles:"] }), _e.slice(0, 6).map((w, X) => c.jsxs("details", { className: "rounded-lg", style: { background: "var(--surface2)" }, children: [c.jsxs("summary", { className: "flex cursor-pointer list-none items-center gap-2 px-2 py-1.5 text-[12px]", children: [c.jsx(Icon,{name:"chevron-right",size:13,className:"chev shrink-0"}), c.jsx("span", { className: "flex-1 truncate", style: { ...rt, color: "var(--text)" }, children: w.sig }), c.jsxs("span", { style: { color: "var(--faint)" }, children: ["\xD7", w.count] }), c.jsx("span", { className: "font-semibold", style: { color: "var(--warn)" }, children: Object.keys(w.variants).join(", ") })] }), c.jsx("div", { className: "px-2 pb-2 pl-7 text-[12px]", style: { color: "var(--muted)" }, children: Object.entries(w.variants).map(([ue, ie]) => c.jsxs("div", { className: "py-0.5", children: [c.jsx("b", { style: { color: "var(--text)" }, children: ue }), " (", ie.length, "): ", c.jsx("span", { style: rt, children: ie.join(" \xB7 ") })] }, ue)) })] }, X)), c.jsxs("div", { className: "flex gap-2", children: [c.jsx("button", { onClick: () => {
    var w;
    return (w = navigator.clipboard) == null ? void 0 : w.writeText(O(_e));
  }, className: "flex-1 rounded-lg py-1.5 text-[12px] font-medium", style: { background: "var(--surface2)", color: "var(--text)" }, children: "Copy" }), c.jsx("button", { onClick: () => Ye(O(_e), "specter-consistency.md", "text/markdown"), className: "flex-1 rounded-lg py-1.5 text-[12px] font-medium", style: { background: "var(--surface2)", color: "var(--text)" }, children: ".md" })] })] }) : _e != null && _e.error ? c.jsx("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "Can't check this page." }) : c.jsx("span", { className: "text-[12px]", style: { color: "var(--faint)" }, children: "Find components (.btn, .card\u2026) that ship different padding, colour, or size across the page." })] })] });
  const footer = c.jsxs("footer", { className: "flex items-center justify-center gap-1 pb-1 text-[12px]", style: { color: "var(--faint)" }, children: [c.jsx("span", { children: "Created by" }), c.jsx("a", { href: "https://eneapapa.com", target: "_blank", rel: "noopener noreferrer", onClick: (w) => {
    w.preventDefault();
    try {
      chrome.tabs.create({ url: "https://eneapapa.com" });
    } catch {
      window.open("https://eneapapa.com", "_blank");
    }
  }, className: "cursor-pointer font-semibold", style: { color: "var(--accent)" }, children: "Enea Papa" })] });
  const clone = Hf.cloneElement;
  const secondary = (element, extra = {}) => clone(element, { ...extra, className: "action action-secondary", style: undefined });
  const healthAction = secondary(healthPanel.props.children[0].props.children[1], { disabled: le, "aria-busy": le, "aria-label": le ? "Scanning page health" : k?.error ? "Retry page health scan" : k ? "Re-scan page health" : "Scan page health", children: [c.jsx(Icon,{name:"scan-line"}),le ? "Scanning…" : k?.error ? "Try again" : k ? "Re-scan" : "Scan"] });
  const review = reviewPanel.props.children;
  const card = (title, action, body) => c.jsxs("section", { className: "tool-card", children: [
    c.jsxs("div",{className:"tool-section-heading",children:[c.jsx("h2",{children:title}),action]}), body
  ] });
  const unsupportedColours=Object.values(d?.colors||{}).filter(value=>!opaqueColour(value)).length;
  const baselineState=referenceStatus(d,activeSite);
  const referenceCounts=[['colours',Object.keys(d?.colors||{}).length],['text sizes',d?.fontSizes?.length||0],['spacing',d?.spacing?.length||0],['corners',d?.radii?.length||0]].filter(([,count])=>count>0).map(([label,count])=>count+' '+label).join(' · ');
  const checkTokens=async()=>{
    if(tokenChecking)return;setTokenChecking(true);setShowDifferences(false);R('');
    try{
      let tokens=N.trim()?await ce():d;
      if(!tokens){if(!N.trim()){R('Paste tokens first.');document.querySelector('[aria-label="Tokens"]')?.focus();}return;}
      if(!Object.keys(tokens.colors||{}).length&&!tokens.fontSizes?.length&&!tokens.spacing?.length&&!tokens.radii?.length){R('Paste tokens first.');document.querySelector('[aria-label="Tokens"]')?.focus();return;}
      if(!Object.values(tokens.colors||{}).some(opaqueColour)&&!tokens.fontSizes?.length&&!tokens.spacing?.length&&!tokens.radii?.length){R('Add solid colours, text sizes, spacing or corner values to check.');return;}
      if(referenceStatus(tokens,activeSite)!=='ready'){
        tokens={...tokens,baseline:{...(tokens.baseline||{}),kind:tokens.baseline?.kind||'saved',origin:new URL(activeSite).origin,approved:true,savedAt:Date.now()}};
        await Di(tokens);L(tokens);
      }
      const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
      let scanTimer;let scan;try{[scan]=await Promise.race([chrome.scripting.executeScript({target:{tabId:tab.id},func:collectPageValues}),new Promise((_,reject)=>{scanTimer=setTimeout(()=>reject(new Error('Page did not respond. Refresh it and compare again.')),15000);})]);}finally{clearTimeout(scanTimer);}
      if(scan?.result?.categories && referenceStatus(tokens,scan.result.url)==='ready'){
        const source={...scan.result,tabId:tab.id,frameId:scan.frameId};
        const groups=source.categories;
        const differences=[];
        for(const [category,label,scale] of [['colours','Colour',Object.values(tokens.colors).map(opaqueColour).filter(Boolean)],['typography','Text size',tokens.fontSizes],['spacing','Spacing',tokens.spacing],['corners','Corner radius',tokens.radii]]){
          if(!scale.length)continue;
          for(const item of groups[category]||[]){
            const value=category==='colours'?opaqueColour(item.value):parseFloat(item.value);
            if(value==null||scale.some(candidate=>typeof value==='number'?Math.abs(candidate-value)<0.01:candidate===value))continue;
            differences.push({label,item});
          }
        }
        const report={differences,referenceKey:referenceChoiceKey(tokens),source:{url:source.url,documentId:source.documentId,tabId:source.tabId,frameId:source.frameId,checked:source.checked,limited:source.limited},referenceScales:{Colour:Object.values(tokens.colors).map(opaqueColour).filter(Boolean),'Text size':tokens.fontSizes,Spacing:tokens.spacing,'Corner radius':tokens.radii},signature:referenceFingerprint(tokens)};
        setTokenReport(report);
        await chrome.storage.local.set({['specter-token-report:'+tab.id]:report}).catch(()=>R('Results are ready but could not be saved.'));
      }
      if(!scan?.result?.categories||referenceStatus(tokens,scan.result.url)!=='ready')throw new Error('Page changed or could not be read. Reopen Specter and compare again.');
      setReferenceSetup(null);C(await bf({heatmap:false}));
    }catch(error){setTokenReport(null);R(error.message||'Could not check this page. Refresh it and try again.');}
    finally{setTokenChecking(false);}
  };
  const tokenTabs=c.jsxs('div',{className:'token-tabs',role:'tablist','aria-label':'Design tokens tools',children:[['explore','Explore this page'],['check','Use your tokens']].map(([mode,label])=>c.jsx('button',{id:'token-tab-'+mode,role:'tab','aria-selected':tokenMode===mode,'aria-controls':'token-panel-'+mode,tabIndex:tokenMode===mode?0:-1,onClick:()=>chooseTokenMode(mode),onKeyDown:event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?'explore':event.key==='End'?'check':mode==='explore'?'check':'explore';chooseTokenMode(next);document.getElementById('token-tab-'+next)?.focus();}},children:label},mode))});
  const openPageStyles=async()=>{try{const result=await chrome.tabs.sendMessage(pageValues.tabId,{type:'showTokenVariables',url:pageValues.url,documentId:pageValues.documentId,graph:pageValues.tokenGraph,categories:pageValues.categories,limited:pageValues.limited,mode:'styles'},{frameId:pageValues.frameId||0});if(result?.opened)window.close();else R(result?.error||'Refresh page styles first.');}catch{R('Refresh the page and explore its styles again.');}};
  const valueLabels={colours:'Colours',typography:'Text sizes',fonts:'Font families',spacing:'Spacing',corners:'Corners'};
  const savePageReference=async()=>{
    try {
      if(!pageValues||pageValues.url!==activeSite||await currentOrigin()!==new URL(activeSite).origin)throw new Error();
      const [identity]=await chrome.scripting.executeScript({target:{tabId:pageValues.tabId},func:()=>String(performance.timeOrigin)});
      if(identity?.result!==pageValues.documentId)throw new Error('The page changed. Read its values again before saving.');
      const groups=pageValues.categories, numeric=name=>(groups[name]||[]).map(item=>parseFloat(item.value)).filter(Number.isFinite);
      const colors=Object.fromEntries((groups.colours||[]).map((item,i)=>['page-colour-'+(i+1),opaqueColour(item.value)]).filter(([,value])=>value));
      const reference={colors,fontSizes:numeric('typography'),spacing:numeric('spacing'),radii:numeric('corners')};
      const origin=new URL(activeSite).origin;
      const saved={...reference,baseline:{kind:'page',origin,name:referenceName.trim()||new URL(origin).host,approved:true,savedAt:Date.now()}};
      await Di(saved);setReferenceSetup(null);setTokenReport(null);L(saved);C(await bf({heatmap:false}));R('');chooseTokenMode('check');
    } catch(error) {R(error.message||'Could not save this page. Explore it again first.');}
  };
  const legacyTokenContent=c.jsxs('div',{className:'token-tool',children:[tokenTabs,
    tokenMode==='explore'?c.jsxs('div',{id:'token-panel-explore',role:'tabpanel','aria-labelledby':'token-tab-explore',className:'token-explore',children:[

      c.jsxs('button',{className:'action action-secondary token-primary',onClick:pageValues?openPageStyles:Z,disabled:f,'aria-busy':f,children:[c.jsx(Icon,{name:pageValues?'columns-2':'scan-line'}),f?'Reading…':pageValues?'View page styles':'Explore page styles']}),
      j&&c.jsx('p',{role:'alert',className:'review-error',children:j}),
      pageValues&&c.jsxs('div',{className:'page-values',children:[
        Object.entries(pageValues.categories).map(([category,items])=>items.length?c.jsxs('details',{className:'value-category',children:[c.jsxs('summary',{children:[category==='fonts'&&c.jsx(Icon,{name:'type'}),valueLabels[category],c.jsx('small',{children:items.length}),c.jsx(Icon,{name:'chevron-down'})]}),c.jsx('div',{className:'value-list '+(category==='colours'?'colour-values':''),children:items.map(item=>c.jsxs('button',{className:'page-value '+(category==='fonts'?'font-row':''),onClick:()=>locateHealth(item.nodes,item.value,{source:pageValues,kind:category==='fonts'?'font':'value',total:item.count}),'aria-label':'Show '+item.value+' on page',children:[category==='fonts'&&c.jsx(Icon,{name:'type'}),category==='colours'&&c.jsx('i',{'aria-hidden':true,style:{background:item.value}}),c.jsx('span',{children:category==='colours'?opaqueColour(item.value)||item.value:item.value}),c.jsx('small',{children:item.count+(category==='fonts'?(item.count===1?' text element':' text elements'):(item.count===1?' element':' elements'))})]},item.value))})]},category):null),
        c.jsx('p',{className:'review-note',children:'These are observed values, including possible inconsistencies. Save them only if this page is a useful reference.'}),
        c.jsxs('button',{className:'action action-secondary token-primary',onClick:savePageReference,children:[c.jsx(Icon,{name:'check'}),oe?'Replace saved reference':'Save for future comparisons']}),
        c.jsxs('button',{className:'text-action',onClick:Z,disabled:f,children:[c.jsx(Icon,{name:'refresh-cw',size:14}),'Refresh page styles']})
      ]})
    ]}):c.jsxs('div',{id:'token-panel-check',role:'tabpanel','aria-labelledby':'token-tab-check',className:'token-check',children:[
      c.jsx('label',{htmlFor:'token-input',className:'review-note',children:'Paste CSS variables or JSON.'}),
      c.jsx('textarea',{id:'token-input','aria-label':'Tokens',className:'token-input',placeholder:oe?'Paste tokens to replace your saved set':'CSS variables or JSON',value:N,onChange:event=>_(event.target.value)}),
      oe>0&&c.jsx('p',{className:'review-note',children:'Saved: '+referenceCounts}),
      oe>0&&baselineState!=='ready'&&c.jsx('p',{className:'review-note',children:'Check this page to confirm the saved tokens.'}),
      c.jsxs('button',{className:'action action-primary token-primary',onClick:checkTokens,disabled:tokenChecking,'aria-busy':tokenChecking,children:[c.jsx(Icon,{name:'scan-line'}),tokenChecking?'Checking…':!N.trim()&&oe>0&&baselineState!=='ready'?'Check this site':v.heatmap&&(!v.heatmapOrigin||activeSite.startsWith(v.heatmapOrigin+'/'))&&!N.trim()?'Re-check page':'Check page']}),
      tokenReport&&c.jsxs('section',{className:'token-results',children:[
        c.jsxs('div',{className:'comparison-heading',children:[

          tokenReport.differences.length?c.jsx('button',{className:'icon-action',title:'View differences in a modal','aria-label':'View differences in a modal',onClick:()=>setShowDifferences(true),children:[c.jsx(Icon,{name:'expand'}),c.jsx('span',{className:'control-tooltip',role:'tooltip',children:'View differences in a modal'})]}):null,
          c.jsx('button',{className:'icon-action',type:'button',title:'Compare again','aria-label':'Compare again',disabled:tokenChecking,onClick:checkTokens,children:[c.jsx(Icon,{name:'refresh-cw'}),c.jsx('span',{className:'control-tooltip',role:'tooltip',children:'Compare again'})]})
        ]}),
        c.jsxs('dl',{className:'comparison-summary','aria-label':'Comparison summary',children:[
          c.jsxs('div',{'data-state':tokenReport.differences.length?'review':'clear',children:[c.jsx('dd',{children:tokenReport.differences.length}),c.jsx('dt',{children:'Values to review'})]}),
          c.jsxs('div',{children:[c.jsx('dd',{children:tokenReport.source.checked}),c.jsx('dt',{children:'Elements read'})]})
        ]}),
        tokenReport.source.limited?c.jsx('p',{className:'review-note',children:'Partial scan · first 5,000 elements.'}):null,
        ['Colour','Text size','Spacing','Corner radius'].map(label=>{
          const entries=tokenReport.differences.filter(entry=>entry.label===label);
          if(!entries.length)return null;
          return c.jsxs('details',{className:'value-category',children:[
            c.jsxs('summary',{children:[{Colour:'Colours','Text size':'Text sizes',Spacing:'Spacing','Corner radius':'Corners'}[label],c.jsx('small',{children:entries.length}),c.jsx(Icon,{name:'chevron-down'})]}),
            c.jsx('div',{className:'token-result-list',children:entries.map(({item})=>c.jsxs('button',{className:'page-value',title:'Show on page','aria-label':'Show '+label+' '+item.value+' on page',onClick:()=>locateHealth(item.nodes,label+' · '+item.value,{source:tokenReport.source}),children:[
              label==='Colour'?c.jsx('i',{className:'result-swatch',style:{background:item.value},'aria-hidden':true}):null,
              c.jsx('span',{children:label==='Colour'?opaqueColour(item.value)||item.value:item.value}),
              c.jsx('small',{children:item.count+(item.count===1?' element':' elements')}),
              c.jsx(Icon,{name:'locate-fixed',size:14})
            ]},item.value))})
          ]},label);
        })
      ]}),
      v.heatmap&&c.jsx('button',{className:'text-action',onClick:()=>z({heatmap:false}),children:'Clear highlights'}),
      c.jsx('p',{className:'review-note',children:'Checks solid colours, text sizes, spacing and corners against this site’s reference. Computed values can differ from their source tokens.'}),
      unsupportedColours>0&&c.jsx('p',{className:'review-note',children:unsupportedColours+' unsupported or translucent colours are skipped.'}),
      j&&c.jsx('p',{role:'alert',className:'review-error',children:j}),
      oe>0&&c.jsxs('details',{className:'reference-manage',children:[c.jsx('summary',{children:'Saved tokens'}),c.jsx('small',{className:'review-note',children:d.baseline?.origin||'Not assigned to a site'}),c.jsx('button',{className:'text-action',onClick:de,children:'Remove saved tokens'})]})
    ]})
  ]});
  const referenceReady=baselineState==='ready';
  const selectReference=mode=>{setReferenceSetup(mode);chooseTokenMode(mode);R('');if(mode==='check'&&d?.baseline){_(JSON.stringify({colors:d.colors,fontSizes:d.fontSizes,spacing:d.spacing,radii:d.radii},null,2));setReferenceName(d.baseline.name||'');}};
  const tokenIcon=(name,label,action)=>c.jsx('button',{className:'icon-action',type:'button',title:label,'aria-label':label,onClick:action,children:[c.jsx(Icon,{name}),c.jsx('span',{className:'control-tooltip',role:'tooltip',children:label})]});
  const panel=legacyTokenContent.props.children[1];
  const cleanPanel=clone(panel,{children:panel.props.children.filter(child=>{
    if(!child)return false;
    if(child.props?.className==='reference-manage')return false;
    if(child.props?.onClick===openPageStyles)return false;
    if(child.props?.children==='Checks solid colours, text sizes, spacing and corners against this site’s reference. Computed values can differ from their source tokens.')return false;
    return true;
  }).map(child=>{
    if(child.props?.className==='page-values')return clone(child,{children:child.props.children.filter(item=>!['text-action','action action-secondary token-primary'].includes(item?.props?.className))});
    if(child.type==='button'&&child.props?.onClick===checkTokens)return clone(child,{disabled:tokenChecking||(!referenceReady&&!N.trim()),children:[c.jsx(Icon,{name:'scan-line'}),tokenChecking?'Checking…':referenceReady?'Check page':'Save reference and check page']});
    return child;
  })});
  const applySavedReference=async reference=>{
    try{
      const origin=await currentOrigin();
      if(!origin)throw new Error();
      const saved={...reference,baseline:{...reference.baseline,sourceOrigin:reference.baseline.sourceOrigin||reference.baseline.origin,origin,approved:true}};
      await Di(saved);L(saved);setReferenceName(saved.baseline.name||'');setTokenReport(null);setReferenceSetup(null);chooseTokenMode('check');R('');
    }catch(error){R(error.message||'Could not apply this reference. Reopen Specter on the target page.');}
  };
  const uniqueReferences=[...new Map([...savedReferences,...(d?.baseline?.approved?[d]:[])].map(reference=>[referenceChoiceKey(reference),reference])).values()];
  const availableReferences=uniqueReferences.filter(reference=>!d?.baseline||referenceChoiceKey(reference)!==referenceChoiceKey(d));
  const deleteSavedReference=async reference=>{
    const remove=async()=>{
    const origin=reference.baseline.origin;
    try{
      const data=await chrome.storage.local.get('specter-site-references');
      const references=Object.fromEntries(Object.entries(data['specter-site-references']||{}).filter(([,saved])=>referenceChoiceKey(saved)!==referenceChoiceKey(reference)));
      await chrome.storage.local.set({'specter-site-references':references});
      const stored=await chrome.storage.local.get(null);
      const reports=Object.keys(stored).filter(key=>{
        if(!key.startsWith('specter-token-report:'))return false;
        const report=stored[key];
        if(report.referenceKey)return report.referenceKey===referenceChoiceKey(reference);
        try{
          const [colors,fontSizes,spacing,radii,baseline]=JSON.parse(report.signature);
          const previous={colors:Array.isArray(colors)?Object.fromEntries(colors):colors,fontSizes,spacing,radii,baseline:Array.isArray(baseline)?Object.fromEntries(baseline):baseline};
          return referenceChoiceKey(previous)===referenceChoiceKey(reference);
        }catch{return false;}
      });
      if(reports.length)await chrome.storage.local.remove(reports);
      const legacy=await chrome.storage.local.get('tokens');
      if(legacy.tokens?.baseline&&referenceChoiceKey(legacy.tokens)===referenceChoiceKey(reference))await chrome.storage.local.set({tokens:Ii});
      setSavedReferences(values=>values.filter(value=>referenceChoiceKey(value)!==referenceChoiceKey(reference)));
      if(d?.baseline&&referenceChoiceKey(d)===referenceChoiceKey(reference)){L(Ii);setTokenReport(null);setReferenceSetup(null);setShowReference(false);C(await bf({heatmap:false}));}
    }catch{R('Could not delete this reference. Try again.');}

    };
    return navigator.locks?.request?navigator.locks.request('specter-references',remove):remove();
  };
  const referenceSelector=c.jsx(ReferenceMenu,{references:uniqueReferences,current:referenceReady?d:null,onSelect:applySavedReference,onDelete:deleteSavedReference,disabled:tokenChecking});
  const savedReferencePicker=(!referenceReady||referenceSetup==='saved')&&uniqueReferences.length?c.jsxs('div',{className:'reference-toolbar',children:[referenceSelector]}):null;
  const referenceActions=c.jsxs('div',{className:referenceReady?'reference-toolbar reference-active-row':'reference-toolbar',children:[
    referenceReady&&!referenceSetup?c.jsxs('div',{className:'reference-heading reference-with-back',children:[tokenIcon('arrow-left','Choose another token source',()=>{setReferenceSetup('start');setTokenReport(null);_('');R('');}),referenceSelector]}):c.jsxs('div',{className:'reference-heading',children:[tokenIcon('arrow-left','Back',()=>setReferenceSetup('start')),c.jsx('strong',{children:'Review page values'})]}),
    c.jsxs('div',{className:'reference-tools',children:[
      tokenMode==='explore'&&pageValues?tokenIcon('expand','View page styles in a modal',openPageStyles):null,
      tokenMode==='explore'&&pageValues?tokenIcon('refresh-cw','Refresh page styles',Z):null,
      tokenMode==='explore'&&pageValues?tokenIcon('save',referenceReady?'Replace saved reference':'Save for future comparisons',savePageReference):null,
      referenceReady&&!referenceSetup?tokenIcon('braces','View saved tokens',()=>setShowReference('tokens')):null,
      referenceReady&&!referenceSetup?tokenIcon('pencil','Edit reference',()=>selectReference('check')):null,
      referenceReady&&!referenceSetup?tokenIcon('trash-2','Delete saved tokens',()=>deleteSavedReference(d)):null
    ]})
  ]});
  const tokenContent=c.jsxs('div',{className:'token-tool',children:[
    j&&!referenceReady&&!referenceSetup?c.jsx('p',{className:'review-error',role:'alert',children:j}):null,


    (!referenceReady&&!referenceSetup||referenceSetup==='start')?c.jsxs('div',{className:'reference-routes',children:[
      c.jsxs('button',{className:'action action-secondary',onClick:()=>selectReference('check'),children:[c.jsx(Icon,{name:'file-input'}),'Paste tokens']}),
      c.jsx('span',{className:'reference-or',children:'or'}),
      c.jsxs('button',{className:'action action-secondary',onClick:()=>{selectReference('explore');if(!pageValues)Z();},disabled:f,children:[c.jsx(Icon,{name:'scan-line'}),'Read this page']}),
      uniqueReferences.length?c.jsx('span',{className:'reference-or',children:'or'}):null,
      uniqueReferences.length?c.jsx(ReferenceMenu,{references:uniqueReferences,current:null,onSelect:applySavedReference,onDelete:deleteSavedReference,disabled:tokenChecking,initial:true}):null
    ]}):referenceSetup==='saved'?c.jsxs('div',{children:[tokenIcon('arrow-left','Back',()=>setReferenceSetup('start')),j?c.jsx('p',{className:'review-error',role:'alert',children:j}):null,savedReferencePicker]}):referenceSetup==='check'?c.jsxs('div',{className:'reference-options',children:[tokenIcon('arrow-left','Back',()=>{setReferenceSetup('start');_('');}),j?c.jsx('p',{className:'review-error',role:'alert',children:j}):null,
      c.jsx('input',{'aria-label':'Reference name',className:'reference-name',placeholder:'Reference name (optional)',maxLength:80,value:referenceName,onChange:event=>setReferenceName(event.target.value)}),
      c.jsx('textarea',{'aria-label':'Tokens',className:'token-input',placeholder:referenceReady?'Paste replacement CSS or JSON':'Paste CSS variables or token JSON',value:N,onChange:event=>_(event.target.value)}),
      N.trim()?c.jsxs('div',{className:'reference-input-actions',children:[
        referenceReady?c.jsx('button',{className:'action action-ghost',onClick:()=>{setReferenceSetup(null);_('');setReferenceName(d.baseline?.name||'');R('');},children:'Cancel'}):c.jsx('button',{className:'action action-ghost',onClick:()=>_(''),children:'Clear'}),
        c.jsx('button',{className:'action action-secondary',onClick:async()=>{const saved=await ce();if(saved){chooseTokenMode('check');setReferenceSetup(null);}},children:'Continue'})
      ]}):null
    ]}):c.jsxs('div',{children:[
      referenceActions,

      referenceReady&&!referenceSetup?c.jsxs('div',{children:[


        !tokenReport?c.jsxs('button',{className:'action action-secondary token-primary',onClick:checkTokens,disabled:tokenChecking,children:[c.jsx(Icon,{name:'columns-2'}),tokenChecking?'Comparing…':'Compare with this page']}):null,
        ...panel.props.children.filter(child=>child&&((child.props?.className==='token-results')||child.props?.role==='alert')),

        savedReferencePicker,


        v.heatmap?c.jsx('button',{className:'text-action',onClick:()=>z({heatmap:false}),children:'Clear highlights'}):null
      ]}):cleanPanel
    ]}),
    showDifferences&&tokenReport?c.jsxs('dialog',{className:'saved-reference-modal differences-modal',ref:node=>{if(node&&!node.open)node.showModal();},onCancel:()=>setShowDifferences(false),'aria-label':'Reference differences',children:[
      c.jsxs('div',{className:'reference-toolbar',children:[c.jsx('strong',{children:'Reference differences'}),tokenIcon('x','Close differences',()=>setShowDifferences(false))]}),
      c.jsx('p',{className:'review-note',children:'Current page values outside the saved reference. Reference values are allowed options, not automatic replacements.'}),
      ...['Colour','Text size','Spacing','Corner radius'].map(label=>{
        const entries=tokenReport.differences.filter(entry=>entry.label===label);
        if(!entries.length)return null;
        return c.jsxs('section',{children:[c.jsx('h3',{children:label}),c.jsxs('table',{className:'saved-reference-table',children:[
          c.jsx('thead',{children:c.jsxs('tr',{children:['Current page','Reference values'].map(title=>c.jsx('th',{scope:'col',children:title},title))})}),
          c.jsx('tbody',{children:entries.map(({item,referenceValues})=>c.jsxs('tr',{children:[c.jsx('td',{children:label==='Colour'?opaqueColour(item.value)||item.value:item.value}),c.jsx('td',{children:(referenceValues||tokenReport.referenceScales?.[label]||[]).map(value=>typeof value==='number'?value+'px':value).join(', ')})]},item.value))})
        ]})]},label);
      })
    ]}):null,
    showReference&&c.jsxs('dialog',{className:'saved-reference-modal',ref:node=>{if(node&&!node.open)node.showModal();},onCancel:()=>setShowReference(false),'aria-label':'Saved tokens',children:[
      c.jsxs('div',{className:'reference-toolbar',children:[c.jsx('strong',{children:'Saved tokens'}),tokenIcon('x','Close saved tokens',()=>setShowReference(false))]}),
      c.jsx('small',{className:'reference-site',children:new URL(d.baseline?.sourceOrigin||d.baseline?.origin||activeSite).host}),
      ...Object.entries({Colours:d.colors,'Text sizes':d.fontSizes,Spacing:d.spacing,Corners:d.radii}).filter(([,values])=>Object.keys(values).length>0).map(([label,values])=>c.jsxs('div',{className:'reference-values',children:[c.jsx('strong',{children:label}),c.jsx('div',{children:Object.entries(values).map(([name,value])=>c.jsx('span',{title:name,children:String(value)},name))})]},label))
    ]})
  ]});
  const locateHealth=async(nodes,title,options={})=>{
    const source=options.source||k||reviewResult;
    try{C(await bf({heatmap:false}));const result=await chrome.tabs.sendMessage(source.tabId,{type:"showReviewFinding",nodes,title,kind:options.kind,total:options.total,url:source.url,documentId:source.documentId},{frameId:source.frameId||0});if(result?.error)U(result.error);else if(!result?.matched)U("Refresh the page and re-scan before locating elements.");else window.close();}catch{U("Refresh the page and re-scan before locating elements.");}
  };
  const healthBody=k&&!k.error?c.jsxs("div",{className:"health-results",children:[
    c.jsxs("dl",{className:"health-metrics",children:[{name:"Load",value:k.loadMs,kind:"load"},{name:"LCP",value:k.lcpMs,kind:"lcp"},{name:"CLS",value:k.cls},{name:"Requests",value:k.requests},{name:k.weightPartial?"Measured transfer (partial)":"Measured transfer",text:k.weightKb+" KB"}].map(metric=>c.jsxs("div",{children:[c.jsxs("dt",{children:[metric.name,c.jsx("small",{className:"metric-target",children:metric.name==="LCP"?"Good ≤ 2,500 ms":metric.name==="CLS"?"Good ≤ 0.1":metric.name==="Load"?"Lower is faster":null})]}),c.jsxs("dd",{children:[metric.kind&&c.jsx(TimingDots,{value:metric.value,kind:metric.kind}),metric.text||(metric.value==null?"Not measured":metric.value+(metric.kind?" ms":""))]})]},metric.name))}),
    c.jsxs("section",{className:"resource-list","aria-label":"Slowest resources",children:[c.jsx("h3",{children:"Slowest resources"}),(k.slowest||[]).map((resource,index)=>c.jsxs("div",{className:"resource-row",children:[
      c.jsxs("a",{href:/^https?:/.test(resource.url||"")?resource.url:undefined,target:"_blank",rel:"noopener noreferrer",title:resource.url||resource.name,children:[c.jsx("span",{children:resource.name}),c.jsx("small",{children:resource.kind||"Resource"})]}),
      c.jsxs("span",{className:"resource-duration",children:[c.jsx(TimingDots,{value:resource.ms,kind:"request"}),resource.ms+" ms"]}),
      resource.nodes?.length?c.jsx("button",{className:"icon-action","aria-label":"Show "+resource.name+" on page",title:"Show on page",onClick:()=>locateHealth(resource.nodes,resource.name),children:c.jsx(Icon,{name:"locate-fixed",size:14})}):null
    ]},resource.url||index))]})
  ]}):k?.error?c.jsxs("div",{children:[c.jsx("p",{role:"alert",className:"review-error",children:"Cannot scan this page. Try a normal website."})]}):null;
  const downloadReview = (format) => {
    if (!reviewResult) return;
    const url = new URL(reviewResult.url); url.search = ""; url.hash = "";
    const safe = { ...reviewResult, reportSchema:2, url: url.href, pageURL: undefined,
      scopeNote:'Automated checks on the rendered page. Review findings in context. This report does not establish full WCAG conformance.',
      manualChecks:['Complete key journeys with a keyboard and verify visible focus.','Check reading and focus order with a screen reader.','Verify text resizing to 200% and responsive reflow.','Review alternative text meaning, error messages and dynamic announcements.'],
      developerInstructions:'Fix each reported element using the evidence and suggested action. Verify the selector against the current DOM. Preserve intended component roles and states. Re-run checks after changes.',
      findings:reviewResult.findings.map(f=>({...f,category:findingGroup(f),suggestedFix:findingAdvice(f)})),
      fonts: reviewResult.fonts.map(({family,count})=>({family,count})) };
    const markdown = ["# Specter interface review", url.href, reviewResult.scope + " · " + reviewResult.width + " × " + reviewResult.height, new Date(reviewResult.scannedAt).toISOString(), "", ...reviewResult.findings.map(f => "## " + f.title + "\n" + f.confidence + "\nActual: " + f.actual + "\nExpected/common: " + f.expected + "\nElement: `" + f.nodes[0].selector + "`\n")].join("\n");
    Ye(format === "json" ? JSON.stringify(safe,null,2) : [markdown,safe.scopeNote,safe.developerInstructions,"## Fix guidance",...safe.findings.map(f=>"### "+f.title+"\n"+f.nodes.map(node=>"Element: "+node.selector).join("\n")+"\n"+f.suggestedFix+"\nWCAG: "+(f.criterion||"Contextual review")),"## Manual checks",...safe.manualChecks.map(check=>"- "+check)].join("\n\n"), format === "json" ? "specter-review.json" : "specter-review.md", format === "json" ? "application/json" : "text/markdown");
  };
  const headerControls = header.props.children[1];
  const cleanHeader = clone(header, {children:[header.props.children[0],clone(headerControls,{children:headerControls.props.children.map((child,index)=>Hf.isValidElement(child) && child.props.title === "Settings" ? clone(child,{key:index,"data-header-original":"settings",hidden:compactHeader,style:{...child.props.style,display:compactHeader?"none":undefined},tabIndex:compactHeader?-1:0,"data-settings-trigger":compactHeader?undefined:"",children:c.jsx(Icon,{name:"settings"})}) : Hf.isValidElement(child) && child.props.title === "Keyboard shortcuts" ? clone(child,{key:index,"data-header-original":"shortcuts",hidden:compactHeader,style:{...child.props.style,display:compactHeader?"none":undefined},tabIndex:compactHeader?-1:0,title:compactHeader?undefined:"Keyboard shortcuts",children:c.jsx(Icon,{name:"keyboard"})}) : child)})]});
  const groupFor=findingGroup;
  const propertyLabel={color:"Text colour",background:"Background", "font-size":"Text size",padding:"Padding",radius:"Corner radius",alt:"Image description","accessible-name":"Control name"};
  const reviewCategories=['Contrast','Control labels','Image descriptions','Page structure','Readability','Colours','Typography','Spacing','Corners'];
  const groupedFindings=reviewResult?reviewCategories.map(group=>{
    const items=reviewResult.findings.filter(f=>groupFor(f)===group);
    return [group,items,items.reduce((sum,item)=>sum+Math.max(1,item.nodes.length),0)];
  }):[];
  const firstExpandable=groupedFindings.filter(([,items])=>items.length>0).findIndex(([,items,count])=>count>1);
  const reviewBody = reviewResult ? c.jsxs("div", { id:"interface-results", className:"interface-results", children:[

    !reviewResult.findings.length&&!reviewResult.stale&&!reviewResult.limited&&!reviewResult.coverage?.contrastSkipped&&reviewResult.inspected>0&&c.jsxs("div",{className:"scan-clear",role:"status",children:[c.jsx(Icon,{name:"check"}),c.jsx("strong",{children:"No issues detected by these checks."}),c.jsx("span",{children:"Checks cover supported accessibility issues and differences between similar components."})]}),
    !reviewResult.inspected&&c.jsx("p",{className:"review-note",role:"status",children:"No elements were checked. Try the app preview or a different page."}),
    c.jsxs("div",{role:"status",className:"scan-totals",children:[c.jsxs("div",{children:[c.jsx("strong",{children:reviewResult.findings.reduce((sum,item)=>sum+Math.max(1,item.nodes.length),0)}),c.jsx("span",{children:"Finding occurrences"})]}),c.jsxs("div",{children:[c.jsx("strong",{children:reviewResult.inspected}),c.jsx("span",{children:"Elements checked"})]})]}),
    reviewResult.persistenceError && c.jsx("p",{role:"alert",className:"review-error",children:reviewResult.persistenceError}),
    reviewResult.stale && c.jsx("p",{role:"status",className:"review-note",children:"The page or window size changed. Re-run the audit before relying on these results."}),
    reviewResult.scopeNote && c.jsx("p",{className:"review-note",children:reviewResult.scopeNote}),
    reviewResult.limited && c.jsx("p",{className:"review-note",children:"Scan limit reached. Results cover part of this page."}),

    c.jsx("div",{className:"finding-groups",children:groupedFindings.filter(([,items])=>items.length>0).map(([group,items,count],groupIndex)=>!count?c.jsxs("section",{className:"check-category-clear",children:[c.jsx(Icon,{name:reviewResult.stale||reviewResult.limited||!reviewResult.inspected||group==='Contrast'&&reviewResult.coverage?.contrastSkipped?'info':'check'}),c.jsx("strong",{children:group}),c.jsx("small",{children:reviewResult.stale?"Re-check needed":!reviewResult.inspected?"Not checked":group==="Image descriptions"&&reviewResult.coverage?.images===0?"No images to check":group==="Control labels"&&reviewResult.coverage?.controls===0?"No controls to check":group==="Readability"&&reviewResult.coverage?.textElements===0?"No text to check":reviewResult.limited?"No findings in scanned portion":group==='Contrast'&&reviewResult.coverage?.contrastSkipped?"Some backgrounds need review":"No issues detected"})]},group):c.jsxs(count>1?"details":"section",{className:"finding-group",...(count>1?{open:groupIndex===firstExpandable}:{}),children:[
      c.jsxs(count>1?"summary":"h3",{children:[c.jsx("strong",{children:group}),c.jsx("span",{className:"group-count",children:count}),c.jsx(Icon,{name:"triangle-alert",className:"issue-alert"}),count>1&&c.jsx(Icon,{name:"chevron-down",size:16})]}),
      c.jsx("div",{className:"finding-timeline",children:items.map((f,itemIndex)=>c.jsxs("button",{className:"finding-row","aria-describedby":"locate-"+groupIndex+"-"+itemIndex,"aria-label":"Show "+(propertyLabel[f.property]||f.title||f.property)+" on page",onClick:()=>locateReview(f.nodes,propertyLabel[f.property]||f.title||f.property,f),children:[
        c.jsx("span",{className:"finding-dot","aria-hidden":true}),c.jsxs("span",{children:[
          c.jsxs("strong",{children:[propertyLabel[f.property]||f.title||f.property,f.nodes.length>1&&c.jsx("em",{children:f.nodes.length+" elements"}),false]}),
          c.jsxs("span",{className:"finding-values",children:[c.jsxs("span",{children:[c.jsx("small",{children:"On this element"}),c.jsxs("span",{className:"value-swatch",children:[["color","background"].includes(f.property)&&c.jsx("i",{"aria-hidden":true,style:{background:f.actual}}),c.jsx("code",{title:f.actual,children:["color","background"].includes(f.property)?opaqueColour(f.actual)||f.actual:displayFindingValue(f.property,f.actual)})]})]}),c.jsxs("span",{children:[c.jsx("small",{children:f.type==="accessibility"?"What to check":"Most others use"}),c.jsxs("span",{className:"value-swatch",children:[["color","background"].includes(f.property)&&c.jsx("i",{"aria-hidden":true,style:{background:f.expected}}),c.jsx("code",{title:f.expected,children:["color","background"].includes(f.property)?opaqueColour(f.expected)||f.expected:displayFindingValue(f.property,f.expected)})]})]})]}),

          c.jsx("span",{id:"locate-"+groupIndex+"-"+itemIndex,role:"tooltip",className:"locate-tooltip",children:"Show on page"})
        ]})]},f.id))})
    ]},group))}),
    c.jsx('div',{className:'clear-checks',children:groupedFindings.filter(([,items])=>!items.length).map(([group])=>{
      const uncertain=reviewResult.stale||reviewResult.limited||!reviewResult.inspected||group==='Contrast'&&reviewResult.coverage?.contrastSkipped;
      const noTargets=group==='Image descriptions'&&reviewResult.coverage?.images===0||group==='Control labels'&&reviewResult.coverage?.controls===0;
      const detail=reviewResult.stale?'Page changed. Run the check again.':!reviewResult.inspected?'No elements were checked.':noTargets?'No applicable elements on this page.':group==='Contrast'&&reviewResult.coverage?.contrastSkipped?'Some backgrounds could not be measured. Review them manually.':reviewResult.limited?'No findings in the scanned portion. The scan limit was reached.':'No issues detected by the supported '+group.toLowerCase()+' checks.';
      return c.jsxs('div',{className:'clear-check-row',children:[c.jsx('span',{children:group}),c.jsxs('button',{type:'button',className:'clear-check-icon',title:detail,'aria-label':group+' — '+detail,'data-status':uncertain||noTargets?'review':'clear',children:[c.jsx(Icon,{name:uncertain||noTargets?'info':'check',size:14}),c.jsx('span',{className:'control-tooltip',role:'tooltip',children:detail})]})]},group);
    })}),

    reviewResult.comparison?.resolved.length > 0 && c.jsxs("details",{children:[c.jsx("summary",{children:"Resolved findings"}),reviewResult.comparison.resolved.map(f=>c.jsx("p",{className:"review-note",children:f.title},f.id))]}),
    c.jsxs("div",{className:"report-actions",children:[c.jsxs("button",{className:"action action-secondary",onClick:()=>downloadReview("markdown"),"aria-label":"Download Markdown report",children:[c.jsx(Icon,{name:"download"}),".md"]}),c.jsxs("button",{className:"action action-secondary",onClick:()=>downloadReview("json"),"aria-label":"Download JSON report",children:[c.jsx(Icon,{name:"download"}),".json"]})]})
  ]}) : null;
  const reviewAction=c.jsxs("button",{className:"action action-secondary review-scan",onClick:reviewScan,disabled:reviewBusy,"aria-busy":reviewBusy,children:[c.jsx(Icon,{name:"scan-line"}),reviewBusy?"Scanning…":reviewResult?"Check again":"Check this page"]});
  return c.jsxs("div", { className: "specter-app", children: [
    cleanHeader,
    compactHeader&&c.jsxs("nav",{className:"compact-toolbar","aria-label":"Quick controls",children:[
      clone(inspectAction,{"data-compact-control":"inspect",onClick:inspectAction.props.onClick,className:"action action-primary",style:undefined,children:[c.jsx(Icon,{name:"mouse-pointer-2"}),G?"Stop":"Inspect"]}),
      c.jsx("button",{className:"icon-action","aria-label":"Keyboard shortcuts",title:"Keyboard shortcuts","data-compact-shortcuts":"","data-compact-control":"shortcuts",onClick:()=>{te(w=>!w);q(false);},children:c.jsx(Icon,{name:"keyboard"})}),
      c.jsx("button",{className:"icon-action","aria-label":"Settings",title:"Settings","data-settings-trigger":"","data-compact-control":"settings","aria-expanded":V,onClick:()=>{q(w=>!w);te(false);},children:c.jsx(Icon,{name:"settings"})})
    ]}),
    clone(inspectAction, { onClick:inspectAction.props.onClick, className: "action action-primary inspect-action", style: undefined, children: [c.jsx(Icon,{name:"mouse-pointer-2"}), G ? "Stop inspecting" : "Inspect page"] }),
    clone(captureTools, { className: "capture-group", role: "group", "aria-label": "Capture tools", children: captureTools.props.children.map((button, index) => clone(button, { key: index, className: "capture-action", style: undefined, children:[c.jsx(Icon,{name:index === 0 ? "pipette" : "camera"}),index === 0 ? "Pick colour" : "Full-page shot"] })) }),
    T ? clone(notice, { children: T }) : null,
    c.jsxs("section", { className: "tool-card tokens-section", "aria-label": "Design tokens", children: [
      c.jsxs("div", { className: "section-heading token-section-heading", children: [c.jsx("h2", { children: referenceSetup==='explore'?'Page tokens':referenceSetup==='check'?'Paste tokens':referenceReady&&referenceSetup!=='start'?'Saved tokens':'Design tokens' })] }),
      tokenContent
    ] }),
    card("Page health", healthAction, healthBody),
    c.jsxs("section", { className: "tool-card review-section", "aria-label": "Design review", children: [
      c.jsxs("div",{className:"review-card-heading",children:[c.jsx("h2",{children:"Design review"}),reviewAction,reviewResult?c.jsxs("div", { className:"review-meta", children:[c.jsx("span",{children:reviewResult.scope}),c.jsx("time",{dateTime:new Date(reviewResult.scannedAt).toISOString(),children:"Scanned "+new Date(reviewResult.scannedAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})})] }):null]}),


      reviewError && c.jsx("p",{role:"alert",className:"review-error",children:reviewError}), reviewBody
    ] }), footer
  ] });
}
Jf.createRoot(document.getElementById("root")).render(c.jsx(Hf.StrictMode, { children: c.jsx(cd, {}) }));
