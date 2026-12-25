function Qe(O) {
  return O && O.__esModule && Object.prototype.hasOwnProperty.call(O, "default") ? O.default : O;
}
var Ae = { exports: {} }, Ye = Ae.exports, Ie;
function et() {
  return Ie || (Ie = 1, (function(O, D) {
    (function(S, I) {
      O.exports = I();
    })(typeof self < "u" ? self : Ye, function() {
      return (
        /******/
        (function(S) {
          var I = {};
          function T(g) {
            if (I[g])
              return I[g].exports;
            var E = I[g] = {
              /******/
              i: g,
              /******/
              l: !1,
              /******/
              exports: {}
              /******/
            };
            return S[g].call(E.exports, E, E.exports, T), E.l = !0, E.exports;
          }
          return T.m = S, T.c = I, T.d = function(g, E, u) {
            T.o(g, E) || Object.defineProperty(g, E, {
              /******/
              configurable: !1,
              /******/
              enumerable: !0,
              /******/
              get: u
              /******/
            });
          }, T.n = function(g) {
            var E = g && g.__esModule ? (
              /******/
              (function() {
                return g.default;
              })
            ) : (
              /******/
              (function() {
                return g;
              })
            );
            return T.d(E, "a", E), E;
          }, T.o = function(g, E) {
            return Object.prototype.hasOwnProperty.call(g, E);
          }, T.p = "", T(T.s = 11);
        })([
          /* 0 */
          /***/
          (function(S, m, T) {
            var g = Array.prototype, E = Object.prototype, u = {
              "&": "&amp;",
              '"': "&quot;",
              "'": "&#39;",
              "<": "&lt;",
              ">": "&gt;",
              "\\": "&#92;"
            }, _ = /[&"'<>\\]/g, m = S.exports = {};
            function w(v, R) {
              return E.hasOwnProperty.call(v, R);
            }
            m.hasOwnProp = w;
            function K(v) {
              return u[v];
            }
            function B(v, R, j) {
              if (j.Update || (j = new m.TemplateError(j)), j.Update(v), !R) {
                var M = j;
                j = new Error(M.message), j.name = M.name;
              }
              return j;
            }
            m._prettifyError = B;
            function P(v, R, j) {
              var M, Z;
              v instanceof Error && (Z = v, v = Z.name + ": " + Z.message), Object.setPrototypeOf ? (M = new Error(v), Object.setPrototypeOf(M, P.prototype)) : (M = this, Object.defineProperty(M, "message", {
                enumerable: !1,
                writable: !0,
                value: v
              })), Object.defineProperty(M, "name", {
                value: "Template render error"
              }), Error.captureStackTrace && Error.captureStackTrace(M, this.constructor);
              var X;
              if (Z) {
                var Q = Object.getOwnPropertyDescriptor(Z, "stack");
                X = Q && (Q.get || function() {
                  return Q.value;
                }), X || (X = function() {
                  return Z.stack;
                });
              } else {
                var le = new Error(v).stack;
                X = function() {
                  return le;
                };
              }
              return Object.defineProperty(M, "stack", {
                get: function() {
                  return X.call(M);
                }
              }), Object.defineProperty(M, "cause", {
                value: Z
              }), M.lineno = R, M.colno = j, M.firstUpdate = !0, M.Update = function(oe) {
                var ee = "(" + (oe || "unknown path") + ")";
                return this.firstUpdate && (this.lineno && this.colno ? ee += " [Line " + this.lineno + ", Column " + this.colno + "]" : this.lineno && (ee += " [Line " + this.lineno + "]")), ee += `
 `, this.firstUpdate && (ee += " "), this.message = ee + (this.message || ""), this.firstUpdate = !1, this;
              }, M;
            }
            Object.setPrototypeOf ? Object.setPrototypeOf(P.prototype, Error.prototype) : P.prototype = Object.create(Error.prototype, {
              constructor: {
                value: P
              }
            }), m.TemplateError = P;
            function k(v) {
              return v.replace(_, K);
            }
            m.escape = k;
            function t(v) {
              return E.toString.call(v) === "[object Function]";
            }
            m.isFunction = t;
            function n(v) {
              return E.toString.call(v) === "[object Array]";
            }
            m.isArray = n;
            function a(v) {
              return E.toString.call(v) === "[object String]";
            }
            m.isString = a;
            function o(v) {
              return E.toString.call(v) === "[object Object]";
            }
            m.isObject = o;
            function b(v) {
              return v ? typeof v == "string" ? v.split(".") : [v] : [];
            }
            function c(v) {
              var R = b(v);
              return function(j) {
                for (var M = j, Z = 0; Z < R.length; Z++) {
                  var X = R[Z];
                  if (w(M, X))
                    M = M[X];
                  else
                    return;
                }
                return M;
              };
            }
            m.getAttrGetter = c;
            function e(v, R, j) {
              for (var M = {}, Z = t(R) ? R : c(R), X = 0; X < v.length; X++) {
                var Q = v[X], le = Z(Q, X);
                if (le === void 0 && j === !0)
                  throw new TypeError('groupby: attribute "' + R + '" resolved to undefined');
                (M[le] || (M[le] = [])).push(Q);
              }
              return M;
            }
            m.groupBy = e;
            function r(v) {
              return Array.prototype.slice.call(v);
            }
            m.toArray = r;
            function i(v) {
              var R = [];
              if (!v)
                return R;
              for (var j = v.length, M = r(arguments).slice(1), Z = -1; ++Z < j; )
                x(M, v[Z]) === -1 && R.push(v[Z]);
              return R;
            }
            m.without = i;
            function p(v, R) {
              for (var j = "", M = 0; M < R; M++)
                j += v;
              return j;
            }
            m.repeat = p;
            function l(v, R, j) {
              if (v != null) {
                if (g.forEach && v.forEach === g.forEach)
                  v.forEach(R, j);
                else if (v.length === +v.length)
                  for (var M = 0, Z = v.length; M < Z; M++)
                    R.call(j, v[M], M, v);
              }
            }
            m.each = l;
            function s(v, R) {
              var j = [];
              if (v == null)
                return j;
              if (g.map && v.map === g.map)
                return v.map(R);
              for (var M = 0; M < v.length; M++)
                j[j.length] = R(v[M], M);
              return v.length === +v.length && (j.length = v.length), j;
            }
            m.map = s;
            function f(v, R, j) {
              var M = -1;
              function Z() {
                M++, M < v.length ? R(v[M], M, Z, j) : j();
              }
              Z();
            }
            m.asyncIter = f;
            function h(v, R, j) {
              var M = A(v || {}), Z = M.length, X = -1;
              function Q() {
                X++;
                var le = M[X];
                X < Z ? R(le, v[le], X, Z, Q) : j();
              }
              Q();
            }
            m.asyncFor = h;
            function x(v, R, j) {
              return Array.prototype.indexOf.call(v || [], R, j);
            }
            m.indexOf = x;
            function A(v) {
              var R = [];
              for (var j in v)
                w(v, j) && R.push(j);
              return R;
            }
            m.keys = A;
            function N(v) {
              return A(v).map(function(R) {
                return [R, v[R]];
              });
            }
            m._entries = N;
            function F(v) {
              return A(v).map(function(R) {
                return v[R];
              });
            }
            m._values = F;
            function d(v, R) {
              return v = v || {}, A(R).forEach(function(j) {
                v[j] = R[j];
              }), v;
            }
            m._assign = m.extend = d;
            function L(v, R) {
              if (n(R) || a(R))
                return R.indexOf(v) !== -1;
              if (o(R))
                return v in R;
              throw new Error('Cannot use "in" operator to search for "' + v + '" in unexpected types.');
            }
            m.inOperator = L;
          }),
          /* 1 */
          /***/
          (function(S, I, T) {
            function g(a, o) {
              for (var b = 0; b < o.length; b++) {
                var c = o[b];
                c.enumerable = c.enumerable || !1, c.configurable = !0, "value" in c && (c.writable = !0), Object.defineProperty(a, u(c.key), c);
              }
            }
            function E(a, o, b) {
              return o && g(a.prototype, o), Object.defineProperty(a, "prototype", { writable: !1 }), a;
            }
            function u(a) {
              var o = _(a, "string");
              return typeof o == "symbol" ? o : String(o);
            }
            function _(a, o) {
              if (typeof a != "object" || a === null) return a;
              var b = a[Symbol.toPrimitive];
              if (b !== void 0) {
                var c = b.call(a, o);
                if (typeof c != "object") return c;
                throw new TypeError("@@toPrimitive must return a primitive value.");
              }
              return String(a);
            }
            function m(a, o) {
              a.prototype = Object.create(o.prototype), a.prototype.constructor = a, w(a, o);
            }
            function w(a, o) {
              return w = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(b, c) {
                return b.__proto__ = c, b;
              }, w(a, o);
            }
            var K = T(16), B = T(0);
            function P(a, o) {
              return typeof a != "function" || typeof o != "function" ? o : function() {
                var b = this.parent;
                this.parent = a;
                var c = o.apply(this, arguments);
                return this.parent = b, c;
              };
            }
            function k(a, o, b) {
              b = b || {}, B.keys(b).forEach(function(e) {
                b[e] = P(a.prototype[e], b[e]);
              });
              var c = /* @__PURE__ */ (function(e) {
                m(r, e);
                function r() {
                  return e.apply(this, arguments) || this;
                }
                return E(r, [{
                  key: "typename",
                  get: function() {
                    return o;
                  }
                }]), r;
              })(a);
              return B._assign(c.prototype, b), c;
            }
            var t = /* @__PURE__ */ (function() {
              function a() {
                this.init.apply(this, arguments);
              }
              var o = a.prototype;
              return o.init = function() {
              }, a.extend = function(b, c) {
                return typeof b == "object" && (c = b, b = "anonymous"), k(this, b, c);
              }, E(a, [{
                key: "typename",
                get: function() {
                  return this.constructor.name;
                }
              }]), a;
            })(), n = /* @__PURE__ */ (function(a) {
              m(o, a);
              function o() {
                var c, e;
                return e = a.call(this) || this, (c = e).init.apply(c, arguments), e;
              }
              var b = o.prototype;
              return b.init = function() {
              }, o.extend = function(c, e) {
                return typeof c == "object" && (e = c, c = "anonymous"), k(this, c, e);
              }, E(o, [{
                key: "typename",
                get: function() {
                  return this.constructor.name;
                }
              }]), o;
            })(K);
            S.exports = {
              Obj: t,
              EmitterObj: n
            };
          }),
          /* 2 */
          /***/
          (function(S, I, T) {
            var g = T(0), E = Array.from, u = typeof Symbol == "function" && Symbol.iterator && typeof E == "function", _ = /* @__PURE__ */ (function() {
              function s(h, x) {
                this.variables = /* @__PURE__ */ Object.create(null), this.parent = h, this.topLevel = !1, this.isolateWrites = x;
              }
              var f = s.prototype;
              return f.set = function(h, x, A) {
                var N = h.split("."), F = this.variables, d = this;
                if (A && (d = this.resolve(N[0], !0))) {
                  d.set(h, x);
                  return;
                }
                for (var L = 0; L < N.length - 1; L++) {
                  var v = N[L];
                  F[v] || (F[v] = {}), F = F[v];
                }
                F[N[N.length - 1]] = x;
              }, f.get = function(h) {
                var x = this.variables[h];
                return x !== void 0 ? x : null;
              }, f.lookup = function(h) {
                var x = this.parent, A = this.variables[h];
                return A !== void 0 ? A : x && x.lookup(h);
              }, f.resolve = function(h, x) {
                var A = x && this.isolateWrites ? void 0 : this.parent, N = this.variables[h];
                return N !== void 0 ? this : A && A.resolve(h);
              }, f.push = function(h) {
                return new s(this, h);
              }, f.pop = function() {
                return this.parent;
              }, s;
            })();
            function m(s, f, h) {
              return function() {
                for (var x = arguments.length, A = new Array(x), N = 0; N < x; N++)
                  A[N] = arguments[N];
                var F = P(A), d, L = B(A);
                if (F > s.length)
                  d = A.slice(0, s.length), A.slice(d.length, F).forEach(function(j, M) {
                    M < f.length && (L[f[M]] = j);
                  }), d.push(L);
                else if (F < s.length) {
                  d = A.slice(0, F);
                  for (var v = F; v < s.length; v++) {
                    var R = s[v];
                    d.push(L[R]), delete L[R];
                  }
                  d.push(L);
                } else
                  d = A;
                return h.apply(this, d);
              };
            }
            function w(s) {
              return s.__keywords = !0, s;
            }
            function K(s) {
              return s && Object.prototype.hasOwnProperty.call(s, "__keywords");
            }
            function B(s) {
              var f = s.length;
              if (f) {
                var h = s[f - 1];
                if (K(h))
                  return h;
              }
              return {};
            }
            function P(s) {
              var f = s.length;
              if (f === 0)
                return 0;
              var h = s[f - 1];
              return K(h) ? f - 1 : f;
            }
            function k(s) {
              if (typeof s != "string")
                return s;
              this.val = s, this.length = s.length;
            }
            k.prototype = Object.create(String.prototype, {
              length: {
                writable: !0,
                configurable: !0,
                value: 0
              }
            }), k.prototype.valueOf = function() {
              return this.val;
            }, k.prototype.toString = function() {
              return this.val;
            };
            function t(s, f) {
              return s instanceof k ? new k(f) : f.toString();
            }
            function n(s) {
              var f = typeof s;
              return f === "string" ? new k(s) : f !== "function" ? s : function(h) {
                var x = s.apply(this, arguments);
                return typeof x == "string" ? new k(x) : x;
              };
            }
            function a(s, f) {
              return s = s ?? "", f && !(s instanceof k) && (s = g.escape(s.toString())), s;
            }
            function o(s, f, h) {
              if (s == null)
                throw new g.TemplateError("attempted to output null or undefined value", f + 1, h + 1);
              return s;
            }
            function b(s, f) {
              if (s != null)
                return typeof s[f] == "function" ? function() {
                  for (var h = arguments.length, x = new Array(h), A = 0; A < h; A++)
                    x[A] = arguments[A];
                  return s[f].apply(s, x);
                } : s[f];
            }
            function c(s, f, h, x) {
              if (s) {
                if (typeof s != "function")
                  throw new Error("Unable to call `" + f + "`, which is not a function");
              } else throw new Error("Unable to call `" + f + "`, which is undefined or falsey");
              return s.apply(h, x);
            }
            function e(s, f, h) {
              var x = f.lookup(h);
              return x !== void 0 ? x : s.lookup(h);
            }
            function r(s, f, h) {
              return s.lineno ? s : new g.TemplateError(s, f, h);
            }
            function i(s, f, h, x) {
              if (g.isArray(s)) {
                var A = s.length;
                g.asyncIter(s, function(N, F, d) {
                  switch (f) {
                    case 1:
                      h(N, F, A, d);
                      break;
                    case 2:
                      h(N[0], N[1], F, A, d);
                      break;
                    case 3:
                      h(N[0], N[1], N[2], F, A, d);
                      break;
                    default:
                      N.push(F, A, d), h.apply(this, N);
                  }
                }, x);
              } else
                g.asyncFor(s, function(N, F, d, L, v) {
                  h(N, F, d, L, v);
                }, x);
            }
            function p(s, f, h, x) {
              var A = 0, N, F;
              function d(Z, X) {
                A++, F[Z] = X, A === N && x(null, F.join(""));
              }
              if (g.isArray(s))
                if (N = s.length, F = new Array(N), N === 0)
                  x(null, "");
                else
                  for (var L = 0; L < s.length; L++) {
                    var v = s[L];
                    switch (f) {
                      case 1:
                        h(v, L, N, d);
                        break;
                      case 2:
                        h(v[0], v[1], L, N, d);
                        break;
                      case 3:
                        h(v[0], v[1], v[2], L, N, d);
                        break;
                      default:
                        v.push(L, N, d), h.apply(this, v);
                    }
                  }
              else {
                var R = g.keys(s || {});
                if (N = R.length, F = new Array(N), N === 0)
                  x(null, "");
                else
                  for (var j = 0; j < R.length; j++) {
                    var M = R[j];
                    h(M, s[M], j, N, d);
                  }
              }
            }
            function l(s) {
              return typeof s != "object" || s === null || g.isArray(s) ? s : u && Symbol.iterator in s ? E(s) : s;
            }
            S.exports = {
              Frame: _,
              makeMacro: m,
              makeKeywordArgs: w,
              numArgs: P,
              suppressValue: a,
              ensureDefined: o,
              memberLookup: b,
              contextOrFrameLookup: e,
              callWrap: c,
              handleError: r,
              isArray: g.isArray,
              keys: g.keys,
              SafeString: k,
              copySafeness: t,
              markSafe: n,
              asyncEach: i,
              asyncAll: p,
              inOperator: g.inOperator,
              fromIterator: l
            };
          }),
          /* 3 */
          /***/
          (function(S, I, T) {
            function g(H, J) {
              for (var re = 0; re < J.length; re++) {
                var te = J[re];
                te.enumerable = te.enumerable || !1, te.configurable = !0, "value" in te && (te.writable = !0), Object.defineProperty(H, u(te.key), te);
              }
            }
            function E(H, J, re) {
              return J && g(H.prototype, J), Object.defineProperty(H, "prototype", { writable: !1 }), H;
            }
            function u(H) {
              var J = _(H, "string");
              return typeof J == "symbol" ? J : String(J);
            }
            function _(H, J) {
              if (typeof H != "object" || H === null) return H;
              var re = H[Symbol.toPrimitive];
              if (re !== void 0) {
                var te = re.call(H, J);
                if (typeof te != "object") return te;
                throw new TypeError("@@toPrimitive must return a primitive value.");
              }
              return String(H);
            }
            function m(H, J) {
              H.prototype = Object.create(J.prototype), H.prototype.constructor = H, w(H, J);
            }
            function w(H, J) {
              return w = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(re, te) {
                return re.__proto__ = te, re;
              }, w(H, J);
            }
            var K = T(1), B = K.Obj;
            function P(H, J, re) {
              H instanceof J && re.push(H), H instanceof k && H.findAll(J, re);
            }
            var k = /* @__PURE__ */ (function(H) {
              m(J, H);
              function J() {
                return H.apply(this, arguments) || this;
              }
              var re = J.prototype;
              return re.init = function(te, ie) {
                for (var ue = arguments, me = this, ge = arguments.length, Xe = new Array(ge > 2 ? ge - 2 : 0), ke = 2; ke < ge; ke++)
                  Xe[ke - 2] = arguments[ke];
                this.lineno = te, this.colno = ie, this.fields.forEach(function(Ze, qe) {
                  var Le = ue[qe + 2];
                  Le === void 0 && (Le = null), me[Ze] = Le;
                });
              }, re.findAll = function(te, ie) {
                var ue = this;
                return ie = ie || [], this instanceof n ? this.children.forEach(function(me) {
                  return P(me, te, ie);
                }) : this.fields.forEach(function(me) {
                  return P(ue[me], te, ie);
                }), ie;
              }, re.iterFields = function(te) {
                var ie = this;
                this.fields.forEach(function(ue) {
                  te(ie[ue], ue);
                });
              }, J;
            })(B), t = /* @__PURE__ */ (function(H) {
              m(J, H);
              function J() {
                return H.apply(this, arguments) || this;
              }
              return E(J, [{
                key: "typename",
                get: function() {
                  return "Value";
                }
              }, {
                key: "fields",
                get: function() {
                  return ["value"];
                }
              }]), J;
            })(k), n = /* @__PURE__ */ (function(H) {
              m(J, H);
              function J() {
                return H.apply(this, arguments) || this;
              }
              var re = J.prototype;
              return re.init = function(te, ie, ue) {
                H.prototype.init.call(this, te, ie, ue || []);
              }, re.addChild = function(te) {
                this.children.push(te);
              }, E(J, [{
                key: "typename",
                get: function() {
                  return "NodeList";
                }
              }, {
                key: "fields",
                get: function() {
                  return ["children"];
                }
              }]), J;
            })(k), a = n.extend("Root"), o = t.extend("Literal"), b = t.extend("Symbol"), c = n.extend("Group"), e = n.extend("Array"), r = k.extend("Pair", {
              fields: ["key", "value"]
            }), i = n.extend("Dict"), p = k.extend("LookupVal", {
              fields: ["target", "val"]
            }), l = k.extend("If", {
              fields: ["cond", "body", "else_"]
            }), s = l.extend("IfAsync"), f = k.extend("InlineIf", {
              fields: ["cond", "body", "else_"]
            }), h = k.extend("For", {
              fields: ["arr", "name", "body", "else_"]
            }), x = h.extend("AsyncEach"), A = h.extend("AsyncAll"), N = k.extend("Macro", {
              fields: ["name", "args", "body"]
            }), F = N.extend("Caller"), d = k.extend("Import", {
              fields: ["template", "target", "withContext"]
            }), L = /* @__PURE__ */ (function(H) {
              m(J, H);
              function J() {
                return H.apply(this, arguments) || this;
              }
              var re = J.prototype;
              return re.init = function(te, ie, ue, me, ge) {
                H.prototype.init.call(this, te, ie, ue, me || new n(), ge);
              }, E(J, [{
                key: "typename",
                get: function() {
                  return "FromImport";
                }
              }, {
                key: "fields",
                get: function() {
                  return ["template", "names", "withContext"];
                }
              }]), J;
            })(k), v = k.extend("FunCall", {
              fields: ["name", "args"]
            }), R = v.extend("Filter"), j = R.extend("FilterAsync", {
              fields: ["name", "args", "symbol"]
            }), M = i.extend("KeywordArgs"), Z = k.extend("Block", {
              fields: ["name", "body"]
            }), X = k.extend("Super", {
              fields: ["blockName", "symbol"]
            }), Q = k.extend("TemplateRef", {
              fields: ["template"]
            }), le = Q.extend("Extends"), oe = k.extend("Include", {
              fields: ["template", "ignoreMissing"]
            }), ee = k.extend("Set", {
              fields: ["targets", "value"]
            }), G = k.extend("Switch", {
              fields: ["expr", "cases", "default"]
            }), $ = k.extend("Case", {
              fields: ["cond", "body"]
            }), W = n.extend("Output"), se = k.extend("Capture", {
              fields: ["body"]
            }), fe = o.extend("TemplateData"), de = k.extend("UnaryOp", {
              fields: ["target"]
            }), ae = k.extend("BinOp", {
              fields: ["left", "right"]
            }), ye = ae.extend("In"), y = ae.extend("Is"), C = ae.extend("Or"), U = ae.extend("And"), V = de.extend("Not"), q = ae.extend("Add"), z = ae.extend("Concat"), ne = ae.extend("Sub"), Y = ae.extend("Mul"), ce = ae.extend("Div"), pe = ae.extend("FloorDiv"), he = ae.extend("Mod"), Ge = ae.extend("Pow"), We = de.extend("Neg"), $e = de.extend("Pos"), He = k.extend("Compare", {
              fields: ["expr", "ops"]
            }), Je = k.extend("CompareOperand", {
              fields: ["expr", "type"]
            }), Oe = k.extend("CallExtension", {
              init: function(H, J, re, te) {
                this.parent(), this.extName = H.__name || H, this.prop = J, this.args = re || new n(), this.contentArgs = te || [], this.autoescape = H.autoescape;
              },
              fields: ["extName", "prop", "args", "contentArgs"]
            }), ze = Oe.extend("CallExtensionAsync");
            function ve(H, J, re) {
              var te = H.split(`
`);
              te.forEach(function(ie, ue) {
                ie && (re && ue > 0 || !re) && process.stdout.write(" ".repeat(J));
                var me = ue === te.length - 1 ? "" : `
`;
                process.stdout.write("" + ie + me);
              });
            }
            function _e(H, J) {
              if (J = J || 0, ve(H.typename + ": ", J), H instanceof n)
                ve(`
`), H.children.forEach(function(ie) {
                  _e(ie, J + 2);
                });
              else if (H instanceof Oe)
                ve(H.extName + "." + H.prop + `
`), H.args && _e(H.args, J + 2), H.contentArgs && H.contentArgs.forEach(function(ie) {
                  _e(ie, J + 2);
                });
              else {
                var re = [], te = null;
                H.iterFields(function(ie, ue) {
                  ie instanceof k ? re.push([ue, ie]) : (te = te || {}, te[ue] = ie);
                }), te ? ve(JSON.stringify(te, null, 2) + `
`, null, !0) : ve(`
`), re.forEach(function(ie) {
                  var ue = ie[0], me = ie[1];
                  ve("[" + ue + "] =>", J + 2), _e(me, J + 4);
                });
              }
            }
            S.exports = {
              Node: k,
              Root: a,
              NodeList: n,
              Value: t,
              Literal: o,
              Symbol: b,
              Group: c,
              Array: e,
              Pair: r,
              Dict: i,
              Output: W,
              Capture: se,
              TemplateData: fe,
              If: l,
              IfAsync: s,
              InlineIf: f,
              For: h,
              AsyncEach: x,
              AsyncAll: A,
              Macro: N,
              Caller: F,
              Import: d,
              FromImport: L,
              FunCall: v,
              Filter: R,
              FilterAsync: j,
              KeywordArgs: M,
              Block: Z,
              Super: X,
              Extends: le,
              Include: oe,
              Set: ee,
              Switch: G,
              Case: $,
              LookupVal: p,
              BinOp: ae,
              In: ye,
              Is: y,
              Or: C,
              And: U,
              Not: V,
              Add: q,
              Concat: z,
              Sub: ne,
              Mul: Y,
              Div: ce,
              FloorDiv: pe,
              Mod: he,
              Pow: Ge,
              Neg: We,
              Pos: $e,
              Compare: He,
              CompareOperand: Je,
              CallExtension: Oe,
              CallExtensionAsync: ze,
              printNodes: _e
            };
          }),
          /* 4 */
          /***/
          (function(S, I) {
          }),
          /* 5 */
          /***/
          (function(S, I, T) {
            function g(o, b) {
              o.prototype = Object.create(b.prototype), o.prototype.constructor = o, E(o, b);
            }
            function E(o, b) {
              return E = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(c, e) {
                return c.__proto__ = e, c;
              }, E(o, b);
            }
            var u = T(8), _ = T(17), m = T(3), w = T(0), K = w.TemplateError, B = T(2), P = B.Frame, k = T(1), t = k.Obj, n = {
              "==": "==",
              "===": "===",
              "!=": "!=",
              "!==": "!==",
              "<": "<",
              ">": ">",
              "<=": "<=",
              ">=": ">="
            }, a = /* @__PURE__ */ (function(o) {
              g(b, o);
              function b() {
                return o.apply(this, arguments) || this;
              }
              var c = b.prototype;
              return c.init = function(e, r) {
                this.templateName = e, this.codebuf = [], this.lastId = 0, this.buffer = null, this.bufferStack = [], this._scopeClosers = "", this.inBlock = !1, this.throwOnUndefined = r;
              }, c.fail = function(e, r, i) {
                throw r !== void 0 && (r += 1), i !== void 0 && (i += 1), new K(e, r, i);
              }, c._pushBuffer = function() {
                var e = this._tmpid();
                return this.bufferStack.push(this.buffer), this.buffer = e, this._emit("var " + this.buffer + ' = "";'), e;
              }, c._popBuffer = function() {
                this.buffer = this.bufferStack.pop();
              }, c._emit = function(e) {
                this.codebuf.push(e);
              }, c._emitLine = function(e) {
                this._emit(e + `
`);
              }, c._emitLines = function() {
                for (var e = this, r = arguments.length, i = new Array(r), p = 0; p < r; p++)
                  i[p] = arguments[p];
                i.forEach(function(l) {
                  return e._emitLine(l);
                });
              }, c._emitFuncBegin = function(e, r) {
                this.buffer = "output", this._scopeClosers = "", this._emitLine("function " + r + "(env, context, frame, runtime, cb) {"), this._emitLine("var lineno = " + e.lineno + ";"), this._emitLine("var colno = " + e.colno + ";"), this._emitLine("var " + this.buffer + ' = "";'), this._emitLine("try {");
              }, c._emitFuncEnd = function(e) {
                e || this._emitLine("cb(null, " + this.buffer + ");"), this._closeScopeLevels(), this._emitLine("} catch (e) {"), this._emitLine("  cb(runtime.handleError(e, lineno, colno));"), this._emitLine("}"), this._emitLine("}"), this.buffer = null;
              }, c._addScopeLevel = function() {
                this._scopeClosers += "})";
              }, c._closeScopeLevels = function() {
                this._emitLine(this._scopeClosers + ";"), this._scopeClosers = "";
              }, c._withScopedSyntax = function(e) {
                var r = this._scopeClosers;
                this._scopeClosers = "", e.call(this), this._closeScopeLevels(), this._scopeClosers = r;
              }, c._makeCallback = function(e) {
                var r = this._tmpid();
                return "function(" + r + (e ? "," + e : "") + `) {
if(` + r + ") { cb(" + r + "); return; }";
              }, c._tmpid = function() {
                return this.lastId++, "t_" + this.lastId;
              }, c._templateName = function() {
                return this.templateName == null ? "undefined" : JSON.stringify(this.templateName);
              }, c._compileChildren = function(e, r) {
                var i = this;
                e.children.forEach(function(p) {
                  i.compile(p, r);
                });
              }, c._compileAggregate = function(e, r, i, p) {
                var l = this;
                i && this._emit(i), e.children.forEach(function(s, f) {
                  f > 0 && l._emit(","), l.compile(s, r);
                }), p && this._emit(p);
              }, c._compileExpression = function(e, r) {
                this.assertType(e, m.Literal, m.Symbol, m.Group, m.Array, m.Dict, m.FunCall, m.Caller, m.Filter, m.LookupVal, m.Compare, m.InlineIf, m.In, m.Is, m.And, m.Or, m.Not, m.Add, m.Concat, m.Sub, m.Mul, m.Div, m.FloorDiv, m.Mod, m.Pow, m.Neg, m.Pos, m.Compare, m.NodeList), this.compile(e, r);
              }, c.assertType = function(e) {
                for (var r = arguments.length, i = new Array(r > 1 ? r - 1 : 0), p = 1; p < r; p++)
                  i[p - 1] = arguments[p];
                i.some(function(l) {
                  return e instanceof l;
                }) || this.fail("assertType: invalid type: " + e.typename, e.lineno, e.colno);
              }, c.compileCallExtension = function(e, r, i) {
                var p = this, l = e.args, s = e.contentArgs, f = typeof e.autoescape == "boolean" ? e.autoescape : !0;
                if (i || this._emit(this.buffer + " += runtime.suppressValue("), this._emit('env.getExtension("' + e.extName + '")["' + e.prop + '"]('), this._emit("context"), (l || s) && this._emit(","), l && (l instanceof m.NodeList || this.fail("compileCallExtension: arguments must be a NodeList, use `parser.parseSignature`"), l.children.forEach(function(x, A) {
                  p._compileExpression(x, r), (A !== l.children.length - 1 || s.length) && p._emit(",");
                })), s.length && s.forEach(function(x, A) {
                  if (A > 0 && p._emit(","), x) {
                    p._emitLine("function(cb) {"), p._emitLine("if(!cb) { cb = function(err) { if(err) { throw err; }}}");
                    var N = p._pushBuffer();
                    p._withScopedSyntax(function() {
                      p.compile(x, r), p._emitLine("cb(null, " + N + ");");
                    }), p._popBuffer(), p._emitLine("return " + N + ";"), p._emitLine("}");
                  } else
                    p._emit("null");
                }), i) {
                  var h = this._tmpid();
                  this._emitLine(", " + this._makeCallback(h)), this._emitLine(this.buffer + " += runtime.suppressValue(" + h + ", " + f + " && env.opts.autoescape);"), this._addScopeLevel();
                } else
                  this._emit(")"), this._emit(", " + f + ` && env.opts.autoescape);
`);
              }, c.compileCallExtensionAsync = function(e, r) {
                this.compileCallExtension(e, r, !0);
              }, c.compileNodeList = function(e, r) {
                this._compileChildren(e, r);
              }, c.compileLiteral = function(e) {
                if (typeof e.value == "string") {
                  var r = e.value.replace(/\\/g, "\\\\");
                  r = r.replace(/"/g, '\\"'), r = r.replace(/\n/g, "\\n"), r = r.replace(/\r/g, "\\r"), r = r.replace(/\t/g, "\\t"), r = r.replace(/\u2028/g, "\\u2028"), this._emit('"' + r + '"');
                } else e.value === null ? this._emit("null") : this._emit(e.value.toString());
              }, c.compileSymbol = function(e, r) {
                var i = e.value, p = r.lookup(i);
                p ? this._emit(p) : this._emit('runtime.contextOrFrameLookup(context, frame, "' + i + '")');
              }, c.compileGroup = function(e, r) {
                this._compileAggregate(e, r, "(", ")");
              }, c.compileArray = function(e, r) {
                this._compileAggregate(e, r, "[", "]");
              }, c.compileDict = function(e, r) {
                this._compileAggregate(e, r, "{", "}");
              }, c.compilePair = function(e, r) {
                var i = e.key, p = e.value;
                i instanceof m.Symbol ? i = new m.Literal(i.lineno, i.colno, i.value) : i instanceof m.Literal && typeof i.value == "string" || this.fail("compilePair: Dict keys must be strings or names", i.lineno, i.colno), this.compile(i, r), this._emit(": "), this._compileExpression(p, r);
              }, c.compileInlineIf = function(e, r) {
                this._emit("("), this.compile(e.cond, r), this._emit("?"), this.compile(e.body, r), this._emit(":"), e.else_ !== null ? this.compile(e.else_, r) : this._emit('""'), this._emit(")");
              }, c.compileIn = function(e, r) {
                this._emit("runtime.inOperator("), this.compile(e.left, r), this._emit(","), this.compile(e.right, r), this._emit(")");
              }, c.compileIs = function(e, r) {
                var i = e.right.name ? e.right.name.value : e.right.value;
                this._emit('env.getTest("' + i + '").call(context, '), this.compile(e.left, r), e.right.args && (this._emit(","), this.compile(e.right.args, r)), this._emit(") === true");
              }, c._binOpEmitter = function(e, r, i) {
                this.compile(e.left, r), this._emit(i), this.compile(e.right, r);
              }, c.compileOr = function(e, r) {
                return this._binOpEmitter(e, r, " || ");
              }, c.compileAnd = function(e, r) {
                return this._binOpEmitter(e, r, " && ");
              }, c.compileAdd = function(e, r) {
                return this._binOpEmitter(e, r, " + ");
              }, c.compileConcat = function(e, r) {
                return this._binOpEmitter(e, r, ' + "" + ');
              }, c.compileSub = function(e, r) {
                return this._binOpEmitter(e, r, " - ");
              }, c.compileMul = function(e, r) {
                return this._binOpEmitter(e, r, " * ");
              }, c.compileDiv = function(e, r) {
                return this._binOpEmitter(e, r, " / ");
              }, c.compileMod = function(e, r) {
                return this._binOpEmitter(e, r, " % ");
              }, c.compileNot = function(e, r) {
                this._emit("!"), this.compile(e.target, r);
              }, c.compileFloorDiv = function(e, r) {
                this._emit("Math.floor("), this.compile(e.left, r), this._emit(" / "), this.compile(e.right, r), this._emit(")");
              }, c.compilePow = function(e, r) {
                this._emit("Math.pow("), this.compile(e.left, r), this._emit(", "), this.compile(e.right, r), this._emit(")");
              }, c.compileNeg = function(e, r) {
                this._emit("-"), this.compile(e.target, r);
              }, c.compilePos = function(e, r) {
                this._emit("+"), this.compile(e.target, r);
              }, c.compileCompare = function(e, r) {
                var i = this;
                this.compile(e.expr, r), e.ops.forEach(function(p) {
                  i._emit(" " + n[p.type] + " "), i.compile(p.expr, r);
                });
              }, c.compileLookupVal = function(e, r) {
                this._emit("runtime.memberLookup(("), this._compileExpression(e.target, r), this._emit("),"), this._compileExpression(e.val, r), this._emit(")");
              }, c._getNodeName = function(e) {
                switch (e.typename) {
                  case "Symbol":
                    return e.value;
                  case "FunCall":
                    return "the return value of (" + this._getNodeName(e.name) + ")";
                  case "LookupVal":
                    return this._getNodeName(e.target) + '["' + this._getNodeName(e.val) + '"]';
                  case "Literal":
                    return e.value.toString();
                  default:
                    return "--expression--";
                }
              }, c.compileFunCall = function(e, r) {
                this._emit("(lineno = " + e.lineno + ", colno = " + e.colno + ", "), this._emit("runtime.callWrap("), this._compileExpression(e.name, r), this._emit(', "' + this._getNodeName(e.name).replace(/"/g, '\\"') + '", context, '), this._compileAggregate(e.args, r, "[", "])"), this._emit(")");
              }, c.compileFilter = function(e, r) {
                var i = e.name;
                this.assertType(i, m.Symbol), this._emit('env.getFilter("' + i.value + '").call(context, '), this._compileAggregate(e.args, r), this._emit(")");
              }, c.compileFilterAsync = function(e, r) {
                var i = e.name, p = e.symbol.value;
                this.assertType(i, m.Symbol), r.set(p, p), this._emit('env.getFilter("' + i.value + '").call(context, '), this._compileAggregate(e.args, r), this._emitLine(", " + this._makeCallback(p)), this._addScopeLevel();
              }, c.compileKeywordArgs = function(e, r) {
                this._emit("runtime.makeKeywordArgs("), this.compileDict(e, r), this._emit(")");
              }, c.compileSet = function(e, r) {
                var i = this, p = [];
                e.targets.forEach(function(l) {
                  var s = l.value, f = r.lookup(s);
                  f == null && (f = i._tmpid(), i._emitLine("var " + f + ";")), p.push(f);
                }), e.value ? (this._emit(p.join(" = ") + " = "), this._compileExpression(e.value, r), this._emitLine(";")) : (this._emit(p.join(" = ") + " = "), this.compile(e.body, r), this._emitLine(";")), e.targets.forEach(function(l, s) {
                  var f = p[s], h = l.value;
                  i._emitLine('frame.set("' + h + '", ' + f + ", true);"), i._emitLine("if(frame.topLevel) {"), i._emitLine('context.setVariable("' + h + '", ' + f + ");"), i._emitLine("}"), h.charAt(0) !== "_" && (i._emitLine("if(frame.topLevel) {"), i._emitLine('context.addExport("' + h + '", ' + f + ");"), i._emitLine("}"));
                });
              }, c.compileSwitch = function(e, r) {
                var i = this;
                this._emit("switch ("), this.compile(e.expr, r), this._emit(") {"), e.cases.forEach(function(p, l) {
                  i._emit("case "), i.compile(p.cond, r), i._emit(": "), i.compile(p.body, r), p.body.children.length && i._emitLine("break;");
                }), e.default && (this._emit("default:"), this.compile(e.default, r)), this._emit("}");
              }, c.compileIf = function(e, r, i) {
                var p = this;
                this._emit("if("), this._compileExpression(e.cond, r), this._emitLine(") {"), this._withScopedSyntax(function() {
                  p.compile(e.body, r), i && p._emit("cb()");
                }), e.else_ ? (this._emitLine(`}
else {`), this._withScopedSyntax(function() {
                  p.compile(e.else_, r), i && p._emit("cb()");
                })) : i && (this._emitLine(`}
else {`), this._emit("cb()")), this._emitLine("}");
              }, c.compileIfAsync = function(e, r) {
                this._emit("(function(cb) {"), this.compileIf(e, r, !0), this._emit("})(" + this._makeCallback()), this._addScopeLevel();
              }, c._emitLoopBindings = function(e, r, i, p) {
                var l = this, s = [{
                  name: "index",
                  val: i + " + 1"
                }, {
                  name: "index0",
                  val: i
                }, {
                  name: "revindex",
                  val: p + " - " + i
                }, {
                  name: "revindex0",
                  val: p + " - " + i + " - 1"
                }, {
                  name: "first",
                  val: i + " === 0"
                }, {
                  name: "last",
                  val: i + " === " + p + " - 1"
                }, {
                  name: "length",
                  val: p
                }];
                s.forEach(function(f) {
                  l._emitLine('frame.set("loop.' + f.name + '", ' + f.val + ");");
                });
              }, c.compileFor = function(e, r) {
                var i = this, p = this._tmpid(), l = this._tmpid(), s = this._tmpid();
                if (r = r.push(), this._emitLine("frame = frame.push();"), this._emit("var " + s + " = "), this._compileExpression(e.arr, r), this._emitLine(";"), this._emit("if(" + s + ") {"), this._emitLine(s + " = runtime.fromIterator(" + s + ");"), e.name instanceof m.Array) {
                  this._emitLine("var " + p + ";"), this._emitLine("if(runtime.isArray(" + s + ")) {"), this._emitLine("var " + l + " = " + s + ".length;"), this._emitLine("for(" + p + "=0; " + p + " < " + s + ".length; " + p + "++) {"), e.name.children.forEach(function(d, L) {
                    var v = i._tmpid();
                    i._emitLine("var " + v + " = " + s + "[" + p + "][" + L + "];"), i._emitLine('frame.set("' + d + '", ' + s + "[" + p + "][" + L + "]);"), r.set(e.name.children[L].value, v);
                  }), this._emitLoopBindings(e, s, p, l), this._withScopedSyntax(function() {
                    i.compile(e.body, r);
                  }), this._emitLine("}"), this._emitLine("} else {");
                  var f = e.name.children, h = f[0], x = f[1], A = this._tmpid(), N = this._tmpid();
                  r.set(h.value, A), r.set(x.value, N), this._emitLine(p + " = -1;"), this._emitLine("var " + l + " = runtime.keys(" + s + ").length;"), this._emitLine("for(var " + A + " in " + s + ") {"), this._emitLine(p + "++;"), this._emitLine("var " + N + " = " + s + "[" + A + "];"), this._emitLine('frame.set("' + h.value + '", ' + A + ");"), this._emitLine('frame.set("' + x.value + '", ' + N + ");"), this._emitLoopBindings(e, s, p, l), this._withScopedSyntax(function() {
                    i.compile(e.body, r);
                  }), this._emitLine("}"), this._emitLine("}");
                } else {
                  var F = this._tmpid();
                  r.set(e.name.value, F), this._emitLine("var " + l + " = " + s + ".length;"), this._emitLine("for(var " + p + "=0; " + p + " < " + s + ".length; " + p + "++) {"), this._emitLine("var " + F + " = " + s + "[" + p + "];"), this._emitLine('frame.set("' + e.name.value + '", ' + F + ");"), this._emitLoopBindings(e, s, p, l), this._withScopedSyntax(function() {
                    i.compile(e.body, r);
                  }), this._emitLine("}");
                }
                this._emitLine("}"), e.else_ && (this._emitLine("if (!" + l + ") {"), this.compile(e.else_, r), this._emitLine("}")), this._emitLine("frame = frame.pop();");
              }, c._compileAsyncLoop = function(e, r, i) {
                var p = this, l = this._tmpid(), s = this._tmpid(), f = this._tmpid(), h = i ? "asyncAll" : "asyncEach";
                if (r = r.push(), this._emitLine("frame = frame.push();"), this._emit("var " + f + " = runtime.fromIterator("), this._compileExpression(e.arr, r), this._emitLine(");"), e.name instanceof m.Array) {
                  var x = e.name.children.length;
                  this._emit("runtime." + h + "(" + f + ", " + x + ", function("), e.name.children.forEach(function(F) {
                    p._emit(F.value + ",");
                  }), this._emit(l + "," + s + ",next) {"), e.name.children.forEach(function(F) {
                    var d = F.value;
                    r.set(d, d), p._emitLine('frame.set("' + d + '", ' + d + ");");
                  });
                } else {
                  var A = e.name.value;
                  this._emitLine("runtime." + h + "(" + f + ", 1, function(" + A + ", " + l + ", " + s + ",next) {"), this._emitLine('frame.set("' + A + '", ' + A + ");"), r.set(A, A);
                }
                this._emitLoopBindings(e, f, l, s), this._withScopedSyntax(function() {
                  var F;
                  i && (F = p._pushBuffer()), p.compile(e.body, r), p._emitLine("next(" + l + (F ? "," + F : "") + ");"), i && p._popBuffer();
                });
                var N = this._tmpid();
                this._emitLine("}, " + this._makeCallback(N)), this._addScopeLevel(), i && this._emitLine(this.buffer + " += " + N + ";"), e.else_ && (this._emitLine("if (!" + f + ".length) {"), this.compile(e.else_, r), this._emitLine("}")), this._emitLine("frame = frame.pop();");
              }, c.compileAsyncEach = function(e, r) {
                this._compileAsyncLoop(e, r);
              }, c.compileAsyncAll = function(e, r) {
                this._compileAsyncLoop(e, r, !0);
              }, c._compileMacro = function(e, r) {
                var i = this, p = [], l = null, s = "macro_" + this._tmpid(), f = r !== void 0;
                e.args.children.forEach(function(d, L) {
                  L === e.args.children.length - 1 && d instanceof m.Dict ? l = d : (i.assertType(d, m.Symbol), p.push(d));
                });
                var h = [].concat(p.map(function(d) {
                  return "l_" + d.value;
                }), ["kwargs"]), x = p.map(function(d) {
                  return '"' + d.value + '"';
                }), A = (l && l.children || []).map(function(d) {
                  return '"' + d.key.value + '"';
                }), N;
                f ? N = r.push(!0) : N = new P(), this._emitLines("var " + s + " = runtime.makeMacro(", "[" + x.join(", ") + "], ", "[" + A.join(", ") + "], ", "function (" + h.join(", ") + ") {", "var callerFrame = frame;", "frame = " + (f ? "frame.push(true);" : "new runtime.Frame();"), "kwargs = kwargs || {};", 'if (Object.prototype.hasOwnProperty.call(kwargs, "caller")) {', 'frame.set("caller", kwargs.caller); }'), p.forEach(function(d) {
                  i._emitLine('frame.set("' + d.value + '", l_' + d.value + ");"), N.set(d.value, "l_" + d.value);
                }), l && l.children.forEach(function(d) {
                  var L = d.key.value;
                  i._emit('frame.set("' + L + '", '), i._emit('Object.prototype.hasOwnProperty.call(kwargs, "' + L + '")'), i._emit(' ? kwargs["' + L + '"] : '), i._compileExpression(d.value, N), i._emit(");");
                });
                var F = this._pushBuffer();
                return this._withScopedSyntax(function() {
                  i.compile(e.body, N);
                }), this._emitLine("frame = " + (f ? "frame.pop();" : "callerFrame;")), this._emitLine("return new runtime.SafeString(" + F + ");"), this._emitLine("});"), this._popBuffer(), s;
              }, c.compileMacro = function(e, r) {
                var i = this._compileMacro(e), p = e.name.value;
                r.set(p, i), r.parent ? this._emitLine('frame.set("' + p + '", ' + i + ");") : (e.name.value.charAt(0) !== "_" && this._emitLine('context.addExport("' + p + '");'), this._emitLine('context.setVariable("' + p + '", ' + i + ");"));
              }, c.compileCaller = function(e, r) {
                this._emit("(function (){");
                var i = this._compileMacro(e, r);
                this._emit("return " + i + ";})()");
              }, c._compileGetTemplate = function(e, r, i, p) {
                var l = this._tmpid(), s = this._templateName(), f = this._makeCallback(l), h = i ? "true" : "false", x = p ? "true" : "false";
                return this._emit("env.getTemplate("), this._compileExpression(e.template, r), this._emitLine(", " + h + ", " + s + ", " + x + ", " + f), l;
              }, c.compileImport = function(e, r) {
                var i = e.target.value, p = this._compileGetTemplate(e, r, !1, !1);
                this._addScopeLevel(), this._emitLine(p + ".getExported(" + (e.withContext ? "context.getVariables(), frame, " : "") + this._makeCallback(p)), this._addScopeLevel(), r.set(i, p), r.parent ? this._emitLine('frame.set("' + i + '", ' + p + ");") : this._emitLine('context.setVariable("' + i + '", ' + p + ");");
              }, c.compileFromImport = function(e, r) {
                var i = this, p = this._compileGetTemplate(e, r, !1, !1);
                this._addScopeLevel(), this._emitLine(p + ".getExported(" + (e.withContext ? "context.getVariables(), frame, " : "") + this._makeCallback(p)), this._addScopeLevel(), e.names.children.forEach(function(l) {
                  var s, f, h = i._tmpid();
                  l instanceof m.Pair ? (s = l.key.value, f = l.value.value) : (s = l.value, f = s), i._emitLine("if(Object.prototype.hasOwnProperty.call(" + p + ', "' + s + '")) {'), i._emitLine("var " + h + " = " + p + "." + s + ";"), i._emitLine("} else {"), i._emitLine(`cb(new Error("cannot import '` + s + `'")); return;`), i._emitLine("}"), r.set(f, h), r.parent ? i._emitLine('frame.set("' + f + '", ' + h + ");") : i._emitLine('context.setVariable("' + f + '", ' + h + ");");
                });
              }, c.compileBlock = function(e) {
                var r = this._tmpid();
                this.inBlock || this._emit('(parentTemplate ? function(e, c, f, r, cb) { cb(""); } : '), this._emit('context.getBlock("' + e.name.value + '")'), this.inBlock || this._emit(")"), this._emitLine("(env, context, frame, runtime, " + this._makeCallback(r)), this._emitLine(this.buffer + " += " + r + ";"), this._addScopeLevel();
              }, c.compileSuper = function(e, r) {
                var i = e.blockName.value, p = e.symbol.value, l = this._makeCallback(p);
                this._emitLine('context.getSuper(env, "' + i + '", b_' + i + ", frame, runtime, " + l), this._emitLine(p + " = runtime.markSafe(" + p + ");"), this._addScopeLevel(), r.set(p, p);
              }, c.compileExtends = function(e, r) {
                var i = this._tmpid(), p = this._compileGetTemplate(e, r, !0, !1);
                this._emitLine("parentTemplate = " + p), this._emitLine("for(var " + i + " in parentTemplate.blocks) {"), this._emitLine("context.addBlock(" + i + ", parentTemplate.blocks[" + i + "]);"), this._emitLine("}"), this._addScopeLevel();
              }, c.compileInclude = function(e, r) {
                this._emitLine("var tasks = [];"), this._emitLine("tasks.push("), this._emitLine("function(callback) {");
                var i = this._compileGetTemplate(e, r, !1, e.ignoreMissing);
                this._emitLine("callback(null," + i + ");});"), this._emitLine("});");
                var p = this._tmpid();
                this._emitLine("tasks.push("), this._emitLine("function(template, callback){"), this._emitLine("template.render(context.getVariables(), frame, " + this._makeCallback(p)), this._emitLine("callback(null," + p + ");});"), this._emitLine("});"), this._emitLine("tasks.push("), this._emitLine("function(result, callback){"), this._emitLine(this.buffer + " += result;"), this._emitLine("callback(null);"), this._emitLine("});"), this._emitLine("env.waterfall(tasks, function(){"), this._addScopeLevel();
              }, c.compileTemplateData = function(e, r) {
                this.compileLiteral(e, r);
              }, c.compileCapture = function(e, r) {
                var i = this, p = this.buffer;
                this.buffer = "output", this._emitLine("(function() {"), this._emitLine('var output = "";'), this._withScopedSyntax(function() {
                  i.compile(e.body, r);
                }), this._emitLine("return output;"), this._emitLine("})()"), this.buffer = p;
              }, c.compileOutput = function(e, r) {
                var i = this, p = e.children;
                p.forEach(function(l) {
                  l instanceof m.TemplateData ? l.value && (i._emit(i.buffer + " += "), i.compileLiteral(l, r), i._emitLine(";")) : (i._emit(i.buffer + " += runtime.suppressValue("), i.throwOnUndefined && i._emit("runtime.ensureDefined("), i.compile(l, r), i.throwOnUndefined && i._emit("," + e.lineno + "," + e.colno + ")"), i._emit(`, env.opts.autoescape);
`));
                });
              }, c.compileRoot = function(e, r) {
                var i = this;
                r && this.fail("compileRoot: root node can't have frame"), r = new P(), this._emitFuncBegin(e, "root"), this._emitLine("var parentTemplate = null;"), this._compileChildren(e, r), this._emitLine("if(parentTemplate) {"), this._emitLine("parentTemplate.rootRenderFunc(env, context, frame, runtime, cb);"), this._emitLine("} else {"), this._emitLine("cb(null, " + this.buffer + ");"), this._emitLine("}"), this._emitFuncEnd(!0), this.inBlock = !0;
                var p = [], l = e.findAll(m.Block);
                l.forEach(function(s, f) {
                  var h = s.name.value;
                  if (p.indexOf(h) !== -1)
                    throw new Error('Block "' + h + '" defined more than once.');
                  p.push(h), i._emitFuncBegin(s, "b_" + h);
                  var x = new P();
                  i._emitLine("var frame = frame.push(true);"), i.compile(s.body, x), i._emitFuncEnd();
                }), this._emitLine("return {"), l.forEach(function(s, f) {
                  var h = "b_" + s.name.value;
                  i._emitLine(h + ": " + h + ",");
                }), this._emitLine(`root: root
};`);
              }, c.compile = function(e, r) {
                var i = this["compile" + e.typename];
                i ? i.call(this, e, r) : this.fail("compile: Cannot compile node: " + e.typename, e.lineno, e.colno);
              }, c.getCode = function() {
                return this.codebuf.join("");
              }, b;
            })(t);
            S.exports = {
              compile: function(o, b, c, e, r) {
                r === void 0 && (r = {});
                var i = new a(e, r.throwOnUndefined), p = (c || []).map(function(s) {
                  return s.preprocess;
                }).filter(function(s) {
                  return !!s;
                }), l = p.reduce(function(s, f) {
                  return f(s);
                }, o);
                return i.compile(_.transform(u.parse(l, c, r), b, e)), i.getCode();
              },
              Compiler: a
            };
          }),
          /* 6 */
          /***/
          (function(S, I, T) {
            function g(w, K) {
              w.prototype = Object.create(K.prototype), w.prototype.constructor = w, E(w, K);
            }
            function E(w, K) {
              return E = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(B, P) {
                return B.__proto__ = P, B;
              }, E(w, K);
            }
            var u = T(4), _ = T(1), m = _.EmitterObj;
            S.exports = /* @__PURE__ */ (function(w) {
              g(K, w);
              function K() {
                return w.apply(this, arguments) || this;
              }
              var B = K.prototype;
              return B.resolve = function(P, k) {
                return u.resolve(u.dirname(P), k);
              }, B.isRelative = function(P) {
                return P.indexOf("./") === 0 || P.indexOf("../") === 0;
              }, K;
            })(m);
          }),
          /* 7 */
          /***/
          (function(S, I, T) {
            function g(A, N) {
              A.prototype = Object.create(N.prototype), A.prototype.constructor = A, E(A, N);
            }
            function E(A, N) {
              return E = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(F, d) {
                return F.__proto__ = d, F;
              }, E(A, N);
            }
            var u = T(12), _ = T(15), m = T(0), w = T(5), K = T(18), B = T(10), P = B.FileSystemLoader, k = B.WebLoader, t = B.PrecompiledLoader, n = T(20), a = T(21), o = T(1), b = o.Obj, c = o.EmitterObj, e = T(2), r = e.handleError, i = e.Frame, p = T(22);
            function l(A, N, F) {
              u(function() {
                A(N, F);
              });
            }
            var s = {
              type: "code",
              obj: {
                root: function(A, N, F, d, L) {
                  try {
                    L(null, "");
                  } catch (v) {
                    L(r(v, null, null));
                  }
                }
              }
            }, f = /* @__PURE__ */ (function(A) {
              g(N, A);
              function N() {
                return A.apply(this, arguments) || this;
              }
              var F = N.prototype;
              return F.init = function(d, L) {
                var v = this;
                L = this.opts = L || {}, this.opts.dev = !!L.dev, this.opts.autoescape = L.autoescape != null ? L.autoescape : !0, this.opts.throwOnUndefined = !!L.throwOnUndefined, this.opts.trimBlocks = !!L.trimBlocks, this.opts.lstripBlocks = !!L.lstripBlocks, this.loaders = [], d ? this.loaders = m.isArray(d) ? d : [d] : P ? this.loaders = [new P("views")] : k && (this.loaders = [new k("/views")]), typeof window < "u" && window.nunjucksPrecompiled && this.loaders.unshift(new t(window.nunjucksPrecompiled)), this._initLoaders(), this.globals = a(), this.filters = {}, this.tests = {}, this.asyncFilters = [], this.extensions = {}, this.extensionsList = [], m._entries(K).forEach(function(R) {
                  var j = R[0], M = R[1];
                  return v.addFilter(j, M);
                }), m._entries(n).forEach(function(R) {
                  var j = R[0], M = R[1];
                  return v.addTest(j, M);
                });
              }, F._initLoaders = function() {
                var d = this;
                this.loaders.forEach(function(L) {
                  L.cache = {}, typeof L.on == "function" && (L.on("update", function(v, R) {
                    L.cache[v] = null, d.emit("update", v, R, L);
                  }), L.on("load", function(v, R) {
                    d.emit("load", v, R, L);
                  }));
                });
              }, F.invalidateCache = function() {
                this.loaders.forEach(function(d) {
                  d.cache = {};
                });
              }, F.addExtension = function(d, L) {
                return L.__name = d, this.extensions[d] = L, this.extensionsList.push(L), this;
              }, F.removeExtension = function(d) {
                var L = this.getExtension(d);
                L && (this.extensionsList = m.without(this.extensionsList, L), delete this.extensions[d]);
              }, F.getExtension = function(d) {
                return this.extensions[d];
              }, F.hasExtension = function(d) {
                return !!this.extensions[d];
              }, F.addGlobal = function(d, L) {
                return this.globals[d] = L, this;
              }, F.getGlobal = function(d) {
                if (typeof this.globals[d] > "u")
                  throw new Error("global not found: " + d);
                return this.globals[d];
              }, F.addFilter = function(d, L, v) {
                var R = L;
                return v && this.asyncFilters.push(d), this.filters[d] = R, this;
              }, F.getFilter = function(d) {
                if (!this.filters[d])
                  throw new Error("filter not found: " + d);
                return this.filters[d];
              }, F.addTest = function(d, L) {
                return this.tests[d] = L, this;
              }, F.getTest = function(d) {
                if (!this.tests[d])
                  throw new Error("test not found: " + d);
                return this.tests[d];
              }, F.resolveTemplate = function(d, L, v) {
                var R = d.isRelative && L ? d.isRelative(v) : !1;
                return R && d.resolve ? d.resolve(L, v) : v;
              }, F.getTemplate = function(d, L, v, R, j) {
                var M = this, Z = this, X = null;
                if (d && d.raw && (d = d.raw), m.isFunction(v) && (j = v, v = null, L = L || !1), m.isFunction(L) && (j = L, L = !1), d instanceof x)
                  X = d;
                else {
                  if (typeof d != "string")
                    throw new Error("template names must be a string: " + d);
                  for (var Q = 0; Q < this.loaders.length; Q++) {
                    var le = this.loaders[Q];
                    if (X = le.cache[this.resolveTemplate(le, v, d)], X)
                      break;
                  }
                }
                if (X)
                  if (L && X.compile(), j) {
                    j(null, X);
                    return;
                  } else
                    return X;
                var oe, ee = function(G, $) {
                  if (!$ && !G && !R && (G = new Error("template not found: " + d)), G)
                    if (j) {
                      j(G);
                      return;
                    } else
                      throw G;
                  var W;
                  $ ? (W = new x($.src, M, $.path, L), $.noCache || ($.loader.cache[d] = W)) : W = new x(s, M, "", L), j ? j(null, W) : oe = W;
                };
                return m.asyncIter(this.loaders, function(G, $, W, se) {
                  function fe(de, ae) {
                    de ? se(de) : ae ? (ae.loader = G, se(null, ae)) : W();
                  }
                  d = Z.resolveTemplate(G, v, d), G.async ? G.getSource(d, fe) : fe(null, G.getSource(d));
                }, ee), oe;
              }, F.express = function(d) {
                return p(this, d);
              }, F.render = function(d, L, v) {
                m.isFunction(L) && (v = L, L = null);
                var R = null;
                return this.getTemplate(d, function(j, M) {
                  if (j && v)
                    l(v, j);
                  else {
                    if (j)
                      throw j;
                    R = M.render(L, v);
                  }
                }), R;
              }, F.renderString = function(d, L, v, R) {
                m.isFunction(v) && (R = v, v = {}), v = v || {};
                var j = new x(d, this, v.path);
                return j.render(L, R);
              }, F.waterfall = function(d, L, v) {
                return _(d, L, v);
              }, N;
            })(c), h = /* @__PURE__ */ (function(A) {
              g(N, A);
              function N() {
                return A.apply(this, arguments) || this;
              }
              var F = N.prototype;
              return F.init = function(d, L, v) {
                var R = this;
                this.env = v || new f(), this.ctx = m.extend({}, d), this.blocks = {}, this.exported = [], m.keys(L).forEach(function(j) {
                  R.addBlock(j, L[j]);
                });
              }, F.lookup = function(d) {
                return d in this.env.globals && !(d in this.ctx) ? this.env.globals[d] : this.ctx[d];
              }, F.setVariable = function(d, L) {
                this.ctx[d] = L;
              }, F.getVariables = function() {
                return this.ctx;
              }, F.addBlock = function(d, L) {
                return this.blocks[d] = this.blocks[d] || [], this.blocks[d].push(L), this;
              }, F.getBlock = function(d) {
                if (!this.blocks[d])
                  throw new Error('unknown block "' + d + '"');
                return this.blocks[d][0];
              }, F.getSuper = function(d, L, v, R, j, M) {
                var Z = m.indexOf(this.blocks[L] || [], v), X = this.blocks[L][Z + 1], Q = this;
                if (Z === -1 || !X)
                  throw new Error('no super block available for "' + L + '"');
                X(d, Q, R, j, M);
              }, F.addExport = function(d) {
                this.exported.push(d);
              }, F.getExported = function() {
                var d = this, L = {};
                return this.exported.forEach(function(v) {
                  L[v] = d.ctx[v];
                }), L;
              }, N;
            })(b), x = /* @__PURE__ */ (function(A) {
              g(N, A);
              function N() {
                return A.apply(this, arguments) || this;
              }
              var F = N.prototype;
              return F.init = function(d, L, v, R) {
                if (this.env = L || new f(), m.isObject(d))
                  switch (d.type) {
                    case "code":
                      this.tmplProps = d.obj;
                      break;
                    case "string":
                      this.tmplStr = d.obj;
                      break;
                    default:
                      throw new Error("Unexpected template object type " + d.type + "; expected 'code', or 'string'");
                  }
                else if (m.isString(d))
                  this.tmplStr = d;
                else
                  throw new Error("src must be a string or an object describing the source");
                if (this.path = v, R)
                  try {
                    this._compile();
                  } catch (j) {
                    throw m._prettifyError(this.path, this.env.opts.dev, j);
                  }
                else
                  this.compiled = !1;
              }, F.render = function(d, L, v) {
                var R = this;
                typeof d == "function" ? (v = d, d = {}) : typeof L == "function" && (v = L, L = null);
                var j = !L;
                try {
                  this.compile();
                } catch (oe) {
                  var M = m._prettifyError(this.path, this.env.opts.dev, oe);
                  if (v)
                    return l(v, M);
                  throw M;
                }
                var Z = new h(d || {}, this.blocks, this.env), X = L ? L.push(!0) : new i();
                X.topLevel = !0;
                var Q = null, le = !1;
                return this.rootRenderFunc(this.env, Z, X, e, function(oe, ee) {
                  if (!(le && v && typeof ee < "u"))
                    if (oe && (oe = m._prettifyError(R.path, R.env.opts.dev, oe), le = !0), v)
                      j ? l(v, oe, ee) : v(oe, ee);
                    else {
                      if (oe)
                        throw oe;
                      Q = ee;
                    }
                }), Q;
              }, F.getExported = function(d, L, v) {
                typeof d == "function" && (v = d, d = {}), typeof L == "function" && (v = L, L = null);
                try {
                  this.compile();
                } catch (M) {
                  if (v)
                    return v(M);
                  throw M;
                }
                var R = L ? L.push() : new i();
                R.topLevel = !0;
                var j = new h(d || {}, this.blocks, this.env);
                this.rootRenderFunc(this.env, j, R, e, function(M) {
                  M ? v(M, null) : v(null, j.getExported());
                });
              }, F.compile = function() {
                this.compiled || this._compile();
              }, F._compile = function() {
                var d;
                if (this.tmplProps)
                  d = this.tmplProps;
                else {
                  var L = w.compile(this.tmplStr, this.env.asyncFilters, this.env.extensionsList, this.path, this.env.opts), v = new Function(L);
                  d = v();
                }
                this.blocks = this._getBlocks(d), this.rootRenderFunc = d.root, this.compiled = !0;
              }, F._getBlocks = function(d) {
                var L = {};
                return m.keys(d).forEach(function(v) {
                  v.slice(0, 2) === "b_" && (L[v.slice(2)] = d[v]);
                }), L;
              }, N;
            })(b);
            S.exports = {
              Environment: f,
              Template: x
            };
          }),
          /* 8 */
          /***/
          (function(S, I, T) {
            function g(B, P) {
              B.prototype = Object.create(P.prototype), B.prototype.constructor = B, E(B, P);
            }
            function E(B, P) {
              return E = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(k, t) {
                return k.__proto__ = t, k;
              }, E(B, P);
            }
            var u = T(9), _ = T(3), m = T(1).Obj, w = T(0), K = /* @__PURE__ */ (function(B) {
              g(P, B);
              function P() {
                return B.apply(this, arguments) || this;
              }
              var k = P.prototype;
              return k.init = function(t) {
                this.tokens = t, this.peeked = null, this.breakOnBlocks = null, this.dropLeadingWhitespace = !1, this.extensions = [];
              }, k.nextToken = function(t) {
                var n;
                if (this.peeked)
                  if (!t && this.peeked.type === u.TOKEN_WHITESPACE)
                    this.peeked = null;
                  else
                    return n = this.peeked, this.peeked = null, n;
                if (n = this.tokens.nextToken(), !t)
                  for (; n && n.type === u.TOKEN_WHITESPACE; )
                    n = this.tokens.nextToken();
                return n;
              }, k.peekToken = function() {
                return this.peeked = this.peeked || this.nextToken(), this.peeked;
              }, k.pushToken = function(t) {
                if (this.peeked)
                  throw new Error("pushToken: can only push one token on between reads");
                this.peeked = t;
              }, k.error = function(t, n, a) {
                if (n === void 0 || a === void 0) {
                  var o = this.peekToken() || {};
                  n = o.lineno, a = o.colno;
                }
                return n !== void 0 && (n += 1), a !== void 0 && (a += 1), new w.TemplateError(t, n, a);
              }, k.fail = function(t, n, a) {
                throw this.error(t, n, a);
              }, k.skip = function(t) {
                var n = this.nextToken();
                return !n || n.type !== t ? (this.pushToken(n), !1) : !0;
              }, k.expect = function(t) {
                var n = this.nextToken();
                return n.type !== t && this.fail("expected " + t + ", got " + n.type, n.lineno, n.colno), n;
              }, k.skipValue = function(t, n) {
                var a = this.nextToken();
                return !a || a.type !== t || a.value !== n ? (this.pushToken(a), !1) : !0;
              }, k.skipSymbol = function(t) {
                return this.skipValue(u.TOKEN_SYMBOL, t);
              }, k.advanceAfterBlockEnd = function(t) {
                var n;
                return t || (n = this.peekToken(), n || this.fail("unexpected end of file"), n.type !== u.TOKEN_SYMBOL && this.fail("advanceAfterBlockEnd: expected symbol token or explicit name to be passed"), t = this.nextToken().value), n = this.nextToken(), n && n.type === u.TOKEN_BLOCK_END ? n.value.charAt(0) === "-" && (this.dropLeadingWhitespace = !0) : this.fail("expected block end in " + t + " statement"), n;
              }, k.advanceAfterVariableEnd = function() {
                var t = this.nextToken();
                t && t.type === u.TOKEN_VARIABLE_END ? this.dropLeadingWhitespace = t.value.charAt(t.value.length - this.tokens.tags.VARIABLE_END.length - 1) === "-" : (this.pushToken(t), this.fail("expected variable end"));
              }, k.parseFor = function() {
                var t = this.peekToken(), n, a;
                this.skipSymbol("for") ? (n = new _.For(t.lineno, t.colno), a = "endfor") : this.skipSymbol("asyncEach") ? (n = new _.AsyncEach(t.lineno, t.colno), a = "endeach") : this.skipSymbol("asyncAll") ? (n = new _.AsyncAll(t.lineno, t.colno), a = "endall") : this.fail("parseFor: expected for{Async}", t.lineno, t.colno), n.name = this.parsePrimary(), n.name instanceof _.Symbol || this.fail("parseFor: variable name expected for loop");
                var o = this.peekToken().type;
                if (o === u.TOKEN_COMMA) {
                  var b = n.name;
                  for (n.name = new _.Array(b.lineno, b.colno), n.name.addChild(b); this.skip(u.TOKEN_COMMA); ) {
                    var c = this.parsePrimary();
                    n.name.addChild(c);
                  }
                }
                return this.skipSymbol("in") || this.fail('parseFor: expected "in" keyword for loop', t.lineno, t.colno), n.arr = this.parseExpression(), this.advanceAfterBlockEnd(t.value), n.body = this.parseUntilBlocks(a, "else"), this.skipSymbol("else") && (this.advanceAfterBlockEnd("else"), n.else_ = this.parseUntilBlocks(a)), this.advanceAfterBlockEnd(), n;
              }, k.parseMacro = function() {
                var t = this.peekToken();
                this.skipSymbol("macro") || this.fail("expected macro");
                var n = this.parsePrimary(!0), a = this.parseSignature(), o = new _.Macro(t.lineno, t.colno, n, a);
                return this.advanceAfterBlockEnd(t.value), o.body = this.parseUntilBlocks("endmacro"), this.advanceAfterBlockEnd(), o;
              }, k.parseCall = function() {
                var t = this.peekToken();
                this.skipSymbol("call") || this.fail("expected call");
                var n = this.parseSignature(!0) || new _.NodeList(), a = this.parsePrimary();
                this.advanceAfterBlockEnd(t.value);
                var o = this.parseUntilBlocks("endcall");
                this.advanceAfterBlockEnd();
                var b = new _.Symbol(t.lineno, t.colno, "caller"), c = new _.Caller(t.lineno, t.colno, b, n, o), e = a.args.children;
                e[e.length - 1] instanceof _.KeywordArgs || e.push(new _.KeywordArgs());
                var r = e[e.length - 1];
                return r.addChild(new _.Pair(t.lineno, t.colno, b, c)), new _.Output(t.lineno, t.colno, [a]);
              }, k.parseWithContext = function() {
                var t = this.peekToken(), n = null;
                return this.skipSymbol("with") ? n = !0 : this.skipSymbol("without") && (n = !1), n !== null && (this.skipSymbol("context") || this.fail("parseFrom: expected context after with/without", t.lineno, t.colno)), n;
              }, k.parseImport = function() {
                var t = this.peekToken();
                this.skipSymbol("import") || this.fail("parseImport: expected import", t.lineno, t.colno);
                var n = this.parseExpression();
                this.skipSymbol("as") || this.fail('parseImport: expected "as" keyword', t.lineno, t.colno);
                var a = this.parseExpression(), o = this.parseWithContext(), b = new _.Import(t.lineno, t.colno, n, a, o);
                return this.advanceAfterBlockEnd(t.value), b;
              }, k.parseFrom = function() {
                var t = this.peekToken();
                this.skipSymbol("from") || this.fail("parseFrom: expected from");
                var n = this.parseExpression();
                this.skipSymbol("import") || this.fail("parseFrom: expected import", t.lineno, t.colno);
                for (var a = new _.NodeList(), o; ; ) {
                  var b = this.peekToken();
                  if (b.type === u.TOKEN_BLOCK_END) {
                    a.children.length || this.fail("parseFrom: Expected at least one import name", t.lineno, t.colno), b.value.charAt(0) === "-" && (this.dropLeadingWhitespace = !0), this.nextToken();
                    break;
                  }
                  a.children.length > 0 && !this.skip(u.TOKEN_COMMA) && this.fail("parseFrom: expected comma", t.lineno, t.colno);
                  var c = this.parsePrimary();
                  if (c.value.charAt(0) === "_" && this.fail("parseFrom: names starting with an underscore cannot be imported", c.lineno, c.colno), this.skipSymbol("as")) {
                    var e = this.parsePrimary();
                    a.addChild(new _.Pair(c.lineno, c.colno, c, e));
                  } else
                    a.addChild(c);
                  o = this.parseWithContext();
                }
                return new _.FromImport(t.lineno, t.colno, n, a, o);
              }, k.parseBlock = function() {
                var t = this.peekToken();
                this.skipSymbol("block") || this.fail("parseBlock: expected block", t.lineno, t.colno);
                var n = new _.Block(t.lineno, t.colno);
                n.name = this.parsePrimary(), n.name instanceof _.Symbol || this.fail("parseBlock: variable name expected", t.lineno, t.colno), this.advanceAfterBlockEnd(t.value), n.body = this.parseUntilBlocks("endblock"), this.skipSymbol("endblock"), this.skipSymbol(n.name.value);
                var a = this.peekToken();
                return a || this.fail("parseBlock: expected endblock, got end of file"), this.advanceAfterBlockEnd(a.value), n;
              }, k.parseExtends = function() {
                var t = "extends", n = this.peekToken();
                this.skipSymbol(t) || this.fail("parseTemplateRef: expected " + t);
                var a = new _.Extends(n.lineno, n.colno);
                return a.template = this.parseExpression(), this.advanceAfterBlockEnd(n.value), a;
              }, k.parseInclude = function() {
                var t = "include", n = this.peekToken();
                this.skipSymbol(t) || this.fail("parseInclude: expected " + t);
                var a = new _.Include(n.lineno, n.colno);
                return a.template = this.parseExpression(), this.skipSymbol("ignore") && this.skipSymbol("missing") && (a.ignoreMissing = !0), this.advanceAfterBlockEnd(n.value), a;
              }, k.parseIf = function() {
                var t = this.peekToken(), n;
                this.skipSymbol("if") || this.skipSymbol("elif") || this.skipSymbol("elseif") ? n = new _.If(t.lineno, t.colno) : this.skipSymbol("ifAsync") ? n = new _.IfAsync(t.lineno, t.colno) : this.fail("parseIf: expected if, elif, or elseif", t.lineno, t.colno), n.cond = this.parseExpression(), this.advanceAfterBlockEnd(t.value), n.body = this.parseUntilBlocks("elif", "elseif", "else", "endif");
                var a = this.peekToken();
                switch (a && a.value) {
                  case "elseif":
                  case "elif":
                    n.else_ = this.parseIf();
                    break;
                  case "else":
                    this.advanceAfterBlockEnd(), n.else_ = this.parseUntilBlocks("endif"), this.advanceAfterBlockEnd();
                    break;
                  case "endif":
                    n.else_ = null, this.advanceAfterBlockEnd();
                    break;
                  default:
                    this.fail("parseIf: expected elif, else, or endif, got end of file");
                }
                return n;
              }, k.parseSet = function() {
                var t = this.peekToken();
                this.skipSymbol("set") || this.fail("parseSet: expected set", t.lineno, t.colno);
                for (var n = new _.Set(t.lineno, t.colno, []), a; (a = this.parsePrimary()) && (n.targets.push(a), !!this.skip(u.TOKEN_COMMA)); )
                  ;
                return this.skipValue(u.TOKEN_OPERATOR, "=") ? (n.value = this.parseExpression(), this.advanceAfterBlockEnd(t.value)) : this.skip(u.TOKEN_BLOCK_END) ? (n.body = new _.Capture(t.lineno, t.colno, this.parseUntilBlocks("endset")), n.value = null, this.advanceAfterBlockEnd()) : this.fail("parseSet: expected = or block end in set tag", t.lineno, t.colno), n;
              }, k.parseSwitch = function() {
                var t = "switch", n = "endswitch", a = "case", o = "default", b = this.peekToken();
                !this.skipSymbol(t) && !this.skipSymbol(a) && !this.skipSymbol(o) && this.fail('parseSwitch: expected "switch," "case" or "default"', b.lineno, b.colno);
                var c = this.parseExpression();
                this.advanceAfterBlockEnd(t), this.parseUntilBlocks(a, o, n);
                var e = this.peekToken(), r = [], i;
                do {
                  this.skipSymbol(a);
                  var p = this.parseExpression();
                  this.advanceAfterBlockEnd(t);
                  var l = this.parseUntilBlocks(a, o, n);
                  r.push(new _.Case(e.line, e.col, p, l)), e = this.peekToken();
                } while (e && e.value === a);
                switch (e.value) {
                  case o:
                    this.advanceAfterBlockEnd(), i = this.parseUntilBlocks(n), this.advanceAfterBlockEnd();
                    break;
                  case n:
                    this.advanceAfterBlockEnd();
                    break;
                  default:
                    this.fail('parseSwitch: expected "case," "default" or "endswitch," got EOF.');
                }
                return new _.Switch(b.lineno, b.colno, c, r, i);
              }, k.parseStatement = function() {
                var t = this.peekToken(), n;
                if (t.type !== u.TOKEN_SYMBOL && this.fail("tag name expected", t.lineno, t.colno), this.breakOnBlocks && w.indexOf(this.breakOnBlocks, t.value) !== -1)
                  return null;
                switch (t.value) {
                  case "raw":
                    return this.parseRaw();
                  case "verbatim":
                    return this.parseRaw("verbatim");
                  case "if":
                  case "ifAsync":
                    return this.parseIf();
                  case "for":
                  case "asyncEach":
                  case "asyncAll":
                    return this.parseFor();
                  case "block":
                    return this.parseBlock();
                  case "extends":
                    return this.parseExtends();
                  case "include":
                    return this.parseInclude();
                  case "set":
                    return this.parseSet();
                  case "macro":
                    return this.parseMacro();
                  case "call":
                    return this.parseCall();
                  case "import":
                    return this.parseImport();
                  case "from":
                    return this.parseFrom();
                  case "filter":
                    return this.parseFilterStatement();
                  case "switch":
                    return this.parseSwitch();
                  default:
                    if (this.extensions.length)
                      for (var a = 0; a < this.extensions.length; a++) {
                        var o = this.extensions[a];
                        if (w.indexOf(o.tags || [], t.value) !== -1)
                          return o.parse(this, _, u);
                      }
                    this.fail("unknown block tag: " + t.value, t.lineno, t.colno);
                }
                return n;
              }, k.parseRaw = function(t) {
                t = t || "raw";
                for (var n = "end" + t, a = new RegExp("([\\s\\S]*?){%\\s*(" + t + "|" + n + ")\\s*(?=%})%}"), o = 1, b = "", c = null, e = this.advanceAfterBlockEnd(); (c = this.tokens._extractRegex(a)) && o > 0; ) {
                  var r = c[0], i = c[1], p = c[2];
                  p === t ? o += 1 : p === n && (o -= 1), o === 0 ? (b += i, this.tokens.backN(r.length - i.length)) : b += r;
                }
                return new _.Output(e.lineno, e.colno, [new _.TemplateData(e.lineno, e.colno, b)]);
              }, k.parsePostfix = function(t) {
                for (var n, a = this.peekToken(); a; ) {
                  if (a.type === u.TOKEN_LEFT_PAREN)
                    t = new _.FunCall(a.lineno, a.colno, t, this.parseSignature());
                  else if (a.type === u.TOKEN_LEFT_BRACKET)
                    n = this.parseAggregate(), n.children.length > 1 && this.fail("invalid index"), t = new _.LookupVal(a.lineno, a.colno, t, n.children[0]);
                  else if (a.type === u.TOKEN_OPERATOR && a.value === ".") {
                    this.nextToken();
                    var o = this.nextToken();
                    o.type !== u.TOKEN_SYMBOL && this.fail("expected name as lookup value, got " + o.value, o.lineno, o.colno), n = new _.Literal(o.lineno, o.colno, o.value), t = new _.LookupVal(a.lineno, a.colno, t, n);
                  } else
                    break;
                  a = this.peekToken();
                }
                return t;
              }, k.parseExpression = function() {
                var t = this.parseInlineIf();
                return t;
              }, k.parseInlineIf = function() {
                var t = this.parseOr();
                if (this.skipSymbol("if")) {
                  var n = this.parseOr(), a = t;
                  t = new _.InlineIf(t.lineno, t.colno), t.body = a, t.cond = n, this.skipSymbol("else") ? t.else_ = this.parseOr() : t.else_ = null;
                }
                return t;
              }, k.parseOr = function() {
                for (var t = this.parseAnd(); this.skipSymbol("or"); ) {
                  var n = this.parseAnd();
                  t = new _.Or(t.lineno, t.colno, t, n);
                }
                return t;
              }, k.parseAnd = function() {
                for (var t = this.parseNot(); this.skipSymbol("and"); ) {
                  var n = this.parseNot();
                  t = new _.And(t.lineno, t.colno, t, n);
                }
                return t;
              }, k.parseNot = function() {
                var t = this.peekToken();
                return this.skipSymbol("not") ? new _.Not(t.lineno, t.colno, this.parseNot()) : this.parseIn();
              }, k.parseIn = function() {
                for (var t = this.parseIs(); ; ) {
                  var n = this.nextToken();
                  if (!n)
                    break;
                  var a = n.type === u.TOKEN_SYMBOL && n.value === "not";
                  if (a || this.pushToken(n), this.skipSymbol("in")) {
                    var o = this.parseIs();
                    t = new _.In(t.lineno, t.colno, t, o), a && (t = new _.Not(t.lineno, t.colno, t));
                  } else {
                    a && this.pushToken(n);
                    break;
                  }
                }
                return t;
              }, k.parseIs = function() {
                var t = this.parseCompare();
                if (this.skipSymbol("is")) {
                  var n = this.skipSymbol("not"), a = this.parseCompare();
                  t = new _.Is(t.lineno, t.colno, t, a), n && (t = new _.Not(t.lineno, t.colno, t));
                }
                return t;
              }, k.parseCompare = function() {
                for (var t = ["==", "===", "!=", "!==", "<", ">", "<=", ">="], n = this.parseConcat(), a = []; ; ) {
                  var o = this.nextToken();
                  if (o)
                    if (t.indexOf(o.value) !== -1)
                      a.push(new _.CompareOperand(o.lineno, o.colno, this.parseConcat(), o.value));
                    else {
                      this.pushToken(o);
                      break;
                    }
                  else break;
                }
                return a.length ? new _.Compare(a[0].lineno, a[0].colno, n, a) : n;
              }, k.parseConcat = function() {
                for (var t = this.parseAdd(); this.skipValue(u.TOKEN_TILDE, "~"); ) {
                  var n = this.parseAdd();
                  t = new _.Concat(t.lineno, t.colno, t, n);
                }
                return t;
              }, k.parseAdd = function() {
                for (var t = this.parseSub(); this.skipValue(u.TOKEN_OPERATOR, "+"); ) {
                  var n = this.parseSub();
                  t = new _.Add(t.lineno, t.colno, t, n);
                }
                return t;
              }, k.parseSub = function() {
                for (var t = this.parseMul(); this.skipValue(u.TOKEN_OPERATOR, "-"); ) {
                  var n = this.parseMul();
                  t = new _.Sub(t.lineno, t.colno, t, n);
                }
                return t;
              }, k.parseMul = function() {
                for (var t = this.parseDiv(); this.skipValue(u.TOKEN_OPERATOR, "*"); ) {
                  var n = this.parseDiv();
                  t = new _.Mul(t.lineno, t.colno, t, n);
                }
                return t;
              }, k.parseDiv = function() {
                for (var t = this.parseFloorDiv(); this.skipValue(u.TOKEN_OPERATOR, "/"); ) {
                  var n = this.parseFloorDiv();
                  t = new _.Div(t.lineno, t.colno, t, n);
                }
                return t;
              }, k.parseFloorDiv = function() {
                for (var t = this.parseMod(); this.skipValue(u.TOKEN_OPERATOR, "//"); ) {
                  var n = this.parseMod();
                  t = new _.FloorDiv(t.lineno, t.colno, t, n);
                }
                return t;
              }, k.parseMod = function() {
                for (var t = this.parsePow(); this.skipValue(u.TOKEN_OPERATOR, "%"); ) {
                  var n = this.parsePow();
                  t = new _.Mod(t.lineno, t.colno, t, n);
                }
                return t;
              }, k.parsePow = function() {
                for (var t = this.parseUnary(); this.skipValue(u.TOKEN_OPERATOR, "**"); ) {
                  var n = this.parseUnary();
                  t = new _.Pow(t.lineno, t.colno, t, n);
                }
                return t;
              }, k.parseUnary = function(t) {
                var n = this.peekToken(), a;
                return this.skipValue(u.TOKEN_OPERATOR, "-") ? a = new _.Neg(n.lineno, n.colno, this.parseUnary(!0)) : this.skipValue(u.TOKEN_OPERATOR, "+") ? a = new _.Pos(n.lineno, n.colno, this.parseUnary(!0)) : a = this.parsePrimary(), t || (a = this.parseFilter(a)), a;
              }, k.parsePrimary = function(t) {
                var n = this.nextToken(), a, o = null;
                if (n ? n.type === u.TOKEN_STRING ? a = n.value : n.type === u.TOKEN_INT ? a = parseInt(n.value, 10) : n.type === u.TOKEN_FLOAT ? a = parseFloat(n.value) : n.type === u.TOKEN_BOOLEAN ? n.value === "true" ? a = !0 : n.value === "false" ? a = !1 : this.fail("invalid boolean: " + n.value, n.lineno, n.colno) : n.type === u.TOKEN_NONE ? a = null : n.type === u.TOKEN_REGEX && (a = new RegExp(n.value.body, n.value.flags)) : this.fail("expected expression, got end of file"), a !== void 0 ? o = new _.Literal(n.lineno, n.colno, a) : n.type === u.TOKEN_SYMBOL ? o = new _.Symbol(n.lineno, n.colno, n.value) : (this.pushToken(n), o = this.parseAggregate()), t || (o = this.parsePostfix(o)), o)
                  return o;
                throw this.error("unexpected token: " + n.value, n.lineno, n.colno);
              }, k.parseFilterName = function() {
                for (var t = this.expect(u.TOKEN_SYMBOL), n = t.value; this.skipValue(u.TOKEN_OPERATOR, "."); )
                  n += "." + this.expect(u.TOKEN_SYMBOL).value;
                return new _.Symbol(t.lineno, t.colno, n);
              }, k.parseFilterArgs = function(t) {
                if (this.peekToken().type === u.TOKEN_LEFT_PAREN) {
                  var n = this.parsePostfix(t);
                  return n.args.children;
                }
                return [];
              }, k.parseFilter = function(t) {
                for (; this.skip(u.TOKEN_PIPE); ) {
                  var n = this.parseFilterName();
                  t = new _.Filter(n.lineno, n.colno, n, new _.NodeList(n.lineno, n.colno, [t].concat(this.parseFilterArgs(t))));
                }
                return t;
              }, k.parseFilterStatement = function() {
                var t = this.peekToken();
                this.skipSymbol("filter") || this.fail("parseFilterStatement: expected filter");
                var n = this.parseFilterName(), a = this.parseFilterArgs(n);
                this.advanceAfterBlockEnd(t.value);
                var o = new _.Capture(n.lineno, n.colno, this.parseUntilBlocks("endfilter"));
                this.advanceAfterBlockEnd();
                var b = new _.Filter(n.lineno, n.colno, n, new _.NodeList(n.lineno, n.colno, [o].concat(a)));
                return new _.Output(n.lineno, n.colno, [b]);
              }, k.parseAggregate = function() {
                var t = this.nextToken(), n;
                switch (t.type) {
                  case u.TOKEN_LEFT_PAREN:
                    n = new _.Group(t.lineno, t.colno);
                    break;
                  case u.TOKEN_LEFT_BRACKET:
                    n = new _.Array(t.lineno, t.colno);
                    break;
                  case u.TOKEN_LEFT_CURLY:
                    n = new _.Dict(t.lineno, t.colno);
                    break;
                  default:
                    return null;
                }
                for (; ; ) {
                  var a = this.peekToken().type;
                  if (a === u.TOKEN_RIGHT_PAREN || a === u.TOKEN_RIGHT_BRACKET || a === u.TOKEN_RIGHT_CURLY) {
                    this.nextToken();
                    break;
                  }
                  if (n.children.length > 0 && (this.skip(u.TOKEN_COMMA) || this.fail("parseAggregate: expected comma after expression", t.lineno, t.colno)), n instanceof _.Dict) {
                    var o = this.parsePrimary();
                    this.skip(u.TOKEN_COLON) || this.fail("parseAggregate: expected colon after dict key", t.lineno, t.colno);
                    var b = this.parseExpression();
                    n.addChild(new _.Pair(o.lineno, o.colno, o, b));
                  } else {
                    var c = this.parseExpression();
                    n.addChild(c);
                  }
                }
                return n;
              }, k.parseSignature = function(t, n) {
                var a = this.peekToken();
                if (!n && a.type !== u.TOKEN_LEFT_PAREN) {
                  if (t)
                    return null;
                  this.fail("expected arguments", a.lineno, a.colno);
                }
                a.type === u.TOKEN_LEFT_PAREN && (a = this.nextToken());
                for (var o = new _.NodeList(a.lineno, a.colno), b = new _.KeywordArgs(a.lineno, a.colno), c = !1; ; ) {
                  if (a = this.peekToken(), !n && a.type === u.TOKEN_RIGHT_PAREN) {
                    this.nextToken();
                    break;
                  } else if (n && a.type === u.TOKEN_BLOCK_END)
                    break;
                  if (c && !this.skip(u.TOKEN_COMMA))
                    this.fail("parseSignature: expected comma after expression", a.lineno, a.colno);
                  else {
                    var e = this.parseExpression();
                    this.skipValue(u.TOKEN_OPERATOR, "=") ? b.addChild(new _.Pair(e.lineno, e.colno, e, this.parseExpression())) : o.addChild(e);
                  }
                  c = !0;
                }
                return b.children.length && o.addChild(b), o;
              }, k.parseUntilBlocks = function() {
                for (var t = this.breakOnBlocks, n = arguments.length, a = new Array(n), o = 0; o < n; o++)
                  a[o] = arguments[o];
                this.breakOnBlocks = a;
                var b = this.parse();
                return this.breakOnBlocks = t, b;
              }, k.parseNodes = function() {
                for (var t, n = []; t = this.nextToken(); )
                  if (t.type === u.TOKEN_DATA) {
                    var a = t.value, o = this.peekToken(), b = o && o.value;
                    this.dropLeadingWhitespace && (a = a.replace(/^\s*/, ""), this.dropLeadingWhitespace = !1), o && (o.type === u.TOKEN_BLOCK_START && b.charAt(b.length - 1) === "-" || o.type === u.TOKEN_VARIABLE_START && b.charAt(this.tokens.tags.VARIABLE_START.length) === "-" || o.type === u.TOKEN_COMMENT && b.charAt(this.tokens.tags.COMMENT_START.length) === "-") && (a = a.replace(/\s*$/, "")), n.push(new _.Output(t.lineno, t.colno, [new _.TemplateData(t.lineno, t.colno, a)]));
                  } else if (t.type === u.TOKEN_BLOCK_START) {
                    this.dropLeadingWhitespace = !1;
                    var c = this.parseStatement();
                    if (!c)
                      break;
                    n.push(c);
                  } else if (t.type === u.TOKEN_VARIABLE_START) {
                    var e = this.parseExpression();
                    this.dropLeadingWhitespace = !1, this.advanceAfterVariableEnd(), n.push(new _.Output(t.lineno, t.colno, [e]));
                  } else t.type === u.TOKEN_COMMENT ? this.dropLeadingWhitespace = t.value.charAt(t.value.length - this.tokens.tags.COMMENT_END.length - 1) === "-" : this.fail("Unexpected token at top-level: " + t.type, t.lineno, t.colno);
                return n;
              }, k.parse = function() {
                return new _.NodeList(0, 0, this.parseNodes());
              }, k.parseAsRoot = function() {
                return new _.Root(0, 0, this.parseNodes());
              }, P;
            })(m);
            S.exports = {
              parse: function(B, P, k) {
                var t = new K(u.lex(B, k));
                return P !== void 0 && (t.extensions = P), t.parseAsRoot();
              },
              Parser: K
            };
          }),
          /* 9 */
          /***/
          (function(S, I, T) {
            var g = T(0), E = ` 
	\r `, u = "()[]{}%*-+~/#,:|.<>=!", _ = "0123456789", m = "{%", w = "%}", K = "{{", B = "}}", P = "{#", k = "#}", t = "string", n = "whitespace", a = "data", o = "block-start", b = "block-end", c = "variable-start", e = "variable-end", r = "comment", i = "left-paren", p = "right-paren", l = "left-bracket", s = "right-bracket", f = "left-curly", h = "right-curly", x = "operator", A = "comma", N = "colon", F = "tilde", d = "pipe", L = "int", v = "float", R = "boolean", j = "none", M = "symbol", Z = "special", X = "regex";
            function Q(oe, ee, G, $) {
              return {
                type: oe,
                value: ee,
                lineno: G,
                colno: $
              };
            }
            var le = /* @__PURE__ */ (function() {
              function oe(G, $) {
                this.str = G, this.index = 0, this.len = G.length, this.lineno = 0, this.colno = 0, this.in_code = !1, $ = $ || {};
                var W = $.tags || {};
                this.tags = {
                  BLOCK_START: W.blockStart || m,
                  BLOCK_END: W.blockEnd || w,
                  VARIABLE_START: W.variableStart || K,
                  VARIABLE_END: W.variableEnd || B,
                  COMMENT_START: W.commentStart || P,
                  COMMENT_END: W.commentEnd || k
                }, this.trimBlocks = !!$.trimBlocks, this.lstripBlocks = !!$.lstripBlocks;
              }
              var ee = oe.prototype;
              return ee.nextToken = function() {
                var G = this.lineno, $ = this.colno, W;
                if (this.in_code) {
                  var se = this.current();
                  if (this.isFinished())
                    return null;
                  if (se === '"' || se === "'")
                    return Q(t, this._parseString(se), G, $);
                  if (W = this._extract(E))
                    return Q(n, W, G, $);
                  if ((W = this._extractString(this.tags.BLOCK_END)) || (W = this._extractString("-" + this.tags.BLOCK_END)))
                    return this.in_code = !1, this.trimBlocks && (se = this.current(), se === `
` ? this.forward() : se === "\r" && (this.forward(), se = this.current(), se === `
` ? this.forward() : this.back())), Q(b, W, G, $);
                  if ((W = this._extractString(this.tags.VARIABLE_END)) || (W = this._extractString("-" + this.tags.VARIABLE_END)))
                    return this.in_code = !1, Q(e, W, G, $);
                  if (se === "r" && this.str.charAt(this.index + 1) === "/") {
                    this.forwardN(2);
                    for (var fe = ""; !this.isFinished(); )
                      if (this.current() === "/" && this.previous() !== "\\") {
                        this.forward();
                        break;
                      } else
                        fe += this.current(), this.forward();
                    for (var de = ["g", "i", "m", "y"], ae = ""; !this.isFinished(); ) {
                      var ye = de.indexOf(this.current()) !== -1;
                      if (ye)
                        ae += this.current(), this.forward();
                      else
                        break;
                    }
                    return Q(X, {
                      body: fe,
                      flags: ae
                    }, G, $);
                  } else if (u.indexOf(se) !== -1) {
                    this.forward();
                    var y = ["==", "===", "!=", "!==", "<=", ">=", "//", "**"], C = se + this.current(), U;
                    switch (g.indexOf(y, C) !== -1 && (this.forward(), se = C, g.indexOf(y, C + this.current()) !== -1 && (se = C + this.current(), this.forward())), se) {
                      case "(":
                        U = i;
                        break;
                      case ")":
                        U = p;
                        break;
                      case "[":
                        U = l;
                        break;
                      case "]":
                        U = s;
                        break;
                      case "{":
                        U = f;
                        break;
                      case "}":
                        U = h;
                        break;
                      case ",":
                        U = A;
                        break;
                      case ":":
                        U = N;
                        break;
                      case "~":
                        U = F;
                        break;
                      case "|":
                        U = d;
                        break;
                      default:
                        U = x;
                    }
                    return Q(U, se, G, $);
                  } else if (W = this._extractUntil(E + u), W.match(/^[-+]?[0-9]+$/))
                    if (this.current() === ".") {
                      this.forward();
                      var V = this._extract(_);
                      return Q(v, W + "." + V, G, $);
                    } else
                      return Q(L, W, G, $);
                  else {
                    if (W.match(/^(true|false)$/))
                      return Q(R, W, G, $);
                    if (W === "none" || W === "null")
                      return Q(j, W, G, $);
                    if (W)
                      return Q(M, W, G, $);
                    throw new Error("Unexpected value while parsing: " + W);
                  }
                } else {
                  var q = this.tags.BLOCK_START.charAt(0) + this.tags.VARIABLE_START.charAt(0) + this.tags.COMMENT_START.charAt(0) + this.tags.COMMENT_END.charAt(0);
                  if (this.isFinished())
                    return null;
                  if ((W = this._extractString(this.tags.BLOCK_START + "-")) || (W = this._extractString(this.tags.BLOCK_START)))
                    return this.in_code = !0, Q(o, W, G, $);
                  if ((W = this._extractString(this.tags.VARIABLE_START + "-")) || (W = this._extractString(this.tags.VARIABLE_START)))
                    return this.in_code = !0, Q(c, W, G, $);
                  W = "";
                  var z, ne = !1;
                  for (this._matches(this.tags.COMMENT_START) && (ne = !0, W = this._extractString(this.tags.COMMENT_START)); (z = this._extractUntil(q)) !== null; )
                    if (W += z, (this._matches(this.tags.BLOCK_START) || this._matches(this.tags.VARIABLE_START) || this._matches(this.tags.COMMENT_START)) && !ne) {
                      if (this.lstripBlocks && this._matches(this.tags.BLOCK_START) && this.colno > 0 && this.colno <= W.length) {
                        var Y = W.slice(-this.colno);
                        if (/^\s+$/.test(Y) && (W = W.slice(0, -this.colno), !W.length))
                          return this.nextToken();
                      }
                      break;
                    } else if (this._matches(this.tags.COMMENT_END)) {
                      if (!ne)
                        throw new Error("unexpected end of comment");
                      W += this._extractString(this.tags.COMMENT_END);
                      break;
                    } else
                      W += this.current(), this.forward();
                  if (z === null && ne)
                    throw new Error("expected end of comment, got end of file");
                  return Q(ne ? r : a, W, G, $);
                }
              }, ee._parseString = function(G) {
                this.forward();
                for (var $ = ""; !this.isFinished() && this.current() !== G; ) {
                  var W = this.current();
                  if (W === "\\") {
                    switch (this.forward(), this.current()) {
                      case "n":
                        $ += `
`;
                        break;
                      case "t":
                        $ += "	";
                        break;
                      case "r":
                        $ += "\r";
                        break;
                      default:
                        $ += this.current();
                    }
                    this.forward();
                  } else
                    $ += W, this.forward();
                }
                return this.forward(), $;
              }, ee._matches = function(G) {
                if (this.index + G.length > this.len)
                  return null;
                var $ = this.str.slice(this.index, this.index + G.length);
                return $ === G;
              }, ee._extractString = function(G) {
                return this._matches(G) ? (this.forwardN(G.length), G) : null;
              }, ee._extractUntil = function(G) {
                return this._extractMatching(!0, G || "");
              }, ee._extract = function(G) {
                return this._extractMatching(!1, G);
              }, ee._extractMatching = function(G, $) {
                if (this.isFinished())
                  return null;
                var W = $.indexOf(this.current());
                if (G && W === -1 || !G && W !== -1) {
                  var se = this.current();
                  this.forward();
                  for (var fe = $.indexOf(this.current()); (G && fe === -1 || !G && fe !== -1) && !this.isFinished(); )
                    se += this.current(), this.forward(), fe = $.indexOf(this.current());
                  return se;
                }
                return "";
              }, ee._extractRegex = function(G) {
                var $ = this.currentStr().match(G);
                return $ ? (this.forwardN($[0].length), $) : null;
              }, ee.isFinished = function() {
                return this.index >= this.len;
              }, ee.forwardN = function(G) {
                for (var $ = 0; $ < G; $++)
                  this.forward();
              }, ee.forward = function() {
                this.index++, this.previous() === `
` ? (this.lineno++, this.colno = 0) : this.colno++;
              }, ee.backN = function(G) {
                for (var $ = 0; $ < G; $++)
                  this.back();
              }, ee.back = function() {
                if (this.index--, this.current() === `
`) {
                  this.lineno--;
                  var G = this.src.lastIndexOf(`
`, this.index - 1);
                  G === -1 ? this.colno = this.index : this.colno = this.index - G;
                } else
                  this.colno--;
              }, ee.current = function() {
                return this.isFinished() ? "" : this.str.charAt(this.index);
              }, ee.currentStr = function() {
                return this.isFinished() ? "" : this.str.substr(this.index);
              }, ee.previous = function() {
                return this.str.charAt(this.index - 1);
              }, oe;
            })();
            S.exports = {
              lex: function(oe, ee) {
                return new le(oe, ee);
              },
              TOKEN_STRING: t,
              TOKEN_WHITESPACE: n,
              TOKEN_DATA: a,
              TOKEN_BLOCK_START: o,
              TOKEN_BLOCK_END: b,
              TOKEN_VARIABLE_START: c,
              TOKEN_VARIABLE_END: e,
              TOKEN_COMMENT: r,
              TOKEN_LEFT_PAREN: i,
              TOKEN_RIGHT_PAREN: p,
              TOKEN_LEFT_BRACKET: l,
              TOKEN_RIGHT_BRACKET: s,
              TOKEN_LEFT_CURLY: f,
              TOKEN_RIGHT_CURLY: h,
              TOKEN_OPERATOR: x,
              TOKEN_COMMA: A,
              TOKEN_COLON: N,
              TOKEN_TILDE: F,
              TOKEN_PIPE: d,
              TOKEN_INT: L,
              TOKEN_FLOAT: v,
              TOKEN_BOOLEAN: R,
              TOKEN_NONE: j,
              TOKEN_SYMBOL: M,
              TOKEN_SPECIAL: Z,
              TOKEN_REGEX: X
            };
          }),
          /* 10 */
          /***/
          (function(S, I, T) {
            function g(K, B) {
              K.prototype = Object.create(B.prototype), K.prototype.constructor = K, E(K, B);
            }
            function E(K, B) {
              return E = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(P, k) {
                return P.__proto__ = k, P;
              }, E(K, B);
            }
            var u = T(6), _ = T(19), m = _.PrecompiledLoader, w = /* @__PURE__ */ (function(K) {
              g(B, K);
              function B(k, t) {
                var n;
                return n = K.call(this) || this, n.baseURL = k || ".", t = t || {}, n.useCache = !!t.useCache, n.async = !!t.async, n;
              }
              var P = B.prototype;
              return P.resolve = function(k, t) {
                throw new Error("relative templates not support in the browser yet");
              }, P.getSource = function(k, t) {
                var n = this, a = this.useCache, o;
                return this.fetch(this.baseURL + "/" + k, function(b, c) {
                  if (b)
                    if (t)
                      t(b.content);
                    else if (b.status === 404)
                      o = null;
                    else
                      throw b.content;
                  else
                    o = {
                      src: c,
                      path: k,
                      noCache: !a
                    }, n.emit("load", k, o), t && t(null, o);
                }), o;
              }, P.fetch = function(k, t) {
                if (typeof window > "u")
                  throw new Error("WebLoader can only by used in a browser");
                var n = new XMLHttpRequest(), a = !0;
                n.onreadystatechange = function() {
                  n.readyState === 4 && a && (a = !1, n.status === 0 || n.status === 200 ? t(null, n.responseText) : t({
                    status: n.status,
                    content: n.responseText
                  }));
                }, k += (k.indexOf("?") === -1 ? "?" : "&") + "s=" + (/* @__PURE__ */ new Date()).getTime(), n.open("GET", k, this.async), n.send();
              }, B;
            })(u);
            S.exports = {
              WebLoader: w,
              PrecompiledLoader: m
            };
          }),
          /* 11 */
          /***/
          (function(S, I, T) {
            var g = T(0), E = T(7), u = E.Environment, _ = E.Template, m = T(6), w = T(10), K = T(23), B = T(5), P = T(8), k = T(9), t = T(2), n = T(3), a = T(25), o;
            function b(c, e) {
              e = e || {}, g.isObject(c) && (e = c, c = null);
              var r;
              return w.FileSystemLoader ? r = new w.FileSystemLoader(c, {
                watch: e.watch,
                noCache: e.noCache
              }) : w.WebLoader && (r = new w.WebLoader(c, {
                useCache: e.web && e.web.useCache,
                async: e.web && e.web.async
              })), o = new u(r, e), e && e.express && o.express(e.express), o;
            }
            S.exports = {
              Environment: u,
              Template: _,
              Loader: m,
              FileSystemLoader: w.FileSystemLoader,
              NodeResolveLoader: w.NodeResolveLoader,
              PrecompiledLoader: w.PrecompiledLoader,
              WebLoader: w.WebLoader,
              compiler: B,
              parser: P,
              lexer: k,
              runtime: t,
              lib: g,
              nodes: n,
              installJinjaCompat: a,
              configure: b,
              reset: function() {
                o = void 0;
              },
              compile: function(c, e, r, i) {
                return o || b(), new _(c, e, r, i);
              },
              render: function(c, e, r) {
                return o || b(), o.render(c, e, r);
              },
              renderString: function(c, e, r) {
                return o || b(), o.renderString(c, e, r);
              },
              precompile: K ? K.precompile : void 0,
              precompileString: K ? K.precompileString : void 0
            };
          }),
          /* 12 */
          /***/
          (function(S, I, T) {
            var g = T(13), E = [], u = [], _ = g.makeRequestCallFromTimer(m);
            function m() {
              if (u.length)
                throw u.shift();
            }
            S.exports = w;
            function w(B) {
              var P;
              E.length ? P = E.pop() : P = new K(), P.task = B, g(P);
            }
            function K() {
              this.task = null;
            }
            K.prototype.call = function() {
              try {
                this.task.call();
              } catch (B) {
                w.onerror ? w.onerror(B) : (u.push(B), _());
              } finally {
                this.task = null, E[E.length] = this;
              }
            };
          }),
          /* 13 */
          /***/
          (function(S, I, T) {
            (function(g) {
              S.exports = E;
              function E(n) {
                u.length || _(), u[u.length] = n;
              }
              var u = [], _, m = 0, w = 1024;
              function K() {
                for (; m < u.length; ) {
                  var n = m;
                  if (m = m + 1, u[n].call(), m > w) {
                    for (var a = 0, o = u.length - m; a < o; a++)
                      u[a] = u[a + m];
                    u.length -= m, m = 0;
                  }
                }
                u.length = 0, m = 0;
              }
              var B = typeof g < "u" ? g : self, P = B.MutationObserver || B.WebKitMutationObserver;
              typeof P == "function" ? _ = k(K) : _ = t(K), E.requestFlush = _;
              function k(n) {
                var a = 1, o = new P(n), b = document.createTextNode("");
                return o.observe(b, { characterData: !0 }), function() {
                  a = -a, b.data = a;
                };
              }
              function t(n) {
                return function() {
                  var a = setTimeout(b, 0), o = setInterval(b, 50);
                  function b() {
                    clearTimeout(a), clearInterval(o), n();
                  }
                };
              }
              E.makeRequestCallFromTimer = t;
            }).call(I, T(14));
          }),
          /* 14 */
          /***/
          (function(S, I) {
            var T;
            T = /* @__PURE__ */ (function() {
              return this;
            })();
            try {
              T = T || Function("return this")() || (0, eval)("this");
            } catch {
              typeof window == "object" && (T = window);
            }
            S.exports = T;
          }),
          /* 15 */
          /***/
          (function(S, I, T) {
            var g, E;
            (function(u) {
              var _ = function() {
                var P = Array.prototype.slice.call(arguments);
                typeof P[0] == "function" && P[0].apply(null, P.splice(1));
              }, m = function(P) {
                typeof setImmediate == "function" ? setImmediate(P) : typeof process < "u" && process.nextTick ? process.nextTick(P) : setTimeout(P, 0);
              }, w = function(P) {
                var k = function(t) {
                  var n = function() {
                    return P.length && P[t].apply(null, arguments), n.next();
                  };
                  return n.next = function() {
                    return t < P.length - 1 ? k(t + 1) : null;
                  }, n;
                };
                return k(0);
              }, K = Array.isArray || function(P) {
                return Object.prototype.toString.call(P) === "[object Array]";
              }, B = function(P, k, t) {
                var n = t ? m : _;
                if (k = k || function() {
                }, !K(P)) {
                  var a = new Error("First argument to waterfall must be an array of functions");
                  return k(a);
                }
                if (!P.length)
                  return k();
                var o = function(b) {
                  return function(c) {
                    if (c)
                      k.apply(null, arguments), k = function() {
                      };
                    else {
                      var e = Array.prototype.slice.call(arguments, 1), r = b.next();
                      r ? e.push(o(r)) : e.push(k), n(function() {
                        b.apply(null, e);
                      });
                    }
                  };
                };
                o(w(P))();
              };
              g = [], E = (function() {
                return B;
              }).apply(I, g), E !== void 0 && (S.exports = E);
            })();
          }),
          /* 16 */
          /***/
          (function(S, I, T) {
            var g = typeof Reflect == "object" ? Reflect : null, E = g && typeof g.apply == "function" ? g.apply : function(l, s, f) {
              return Function.prototype.apply.call(l, s, f);
            }, u;
            g && typeof g.ownKeys == "function" ? u = g.ownKeys : Object.getOwnPropertySymbols ? u = function(l) {
              return Object.getOwnPropertyNames(l).concat(Object.getOwnPropertySymbols(l));
            } : u = function(l) {
              return Object.getOwnPropertyNames(l);
            };
            function _(l) {
              console && console.warn && console.warn(l);
            }
            var m = Number.isNaN || function(l) {
              return l !== l;
            };
            function w() {
              w.init.call(this);
            }
            S.exports = w, S.exports.once = r, w.EventEmitter = w, w.prototype._events = void 0, w.prototype._eventsCount = 0, w.prototype._maxListeners = void 0;
            var K = 10;
            function B(l) {
              if (typeof l != "function")
                throw new TypeError('The "listener" argument must be of type Function. Received type ' + typeof l);
            }
            Object.defineProperty(w, "defaultMaxListeners", {
              enumerable: !0,
              get: function() {
                return K;
              },
              set: function(l) {
                if (typeof l != "number" || l < 0 || m(l))
                  throw new RangeError('The value of "defaultMaxListeners" is out of range. It must be a non-negative number. Received ' + l + ".");
                K = l;
              }
            }), w.init = function() {
              (this._events === void 0 || this._events === Object.getPrototypeOf(this)._events) && (this._events = /* @__PURE__ */ Object.create(null), this._eventsCount = 0), this._maxListeners = this._maxListeners || void 0;
            }, w.prototype.setMaxListeners = function(l) {
              if (typeof l != "number" || l < 0 || m(l))
                throw new RangeError('The value of "n" is out of range. It must be a non-negative number. Received ' + l + ".");
              return this._maxListeners = l, this;
            };
            function P(l) {
              return l._maxListeners === void 0 ? w.defaultMaxListeners : l._maxListeners;
            }
            w.prototype.getMaxListeners = function() {
              return P(this);
            }, w.prototype.emit = function(l) {
              for (var s = [], f = 1; f < arguments.length; f++) s.push(arguments[f]);
              var h = l === "error", x = this._events;
              if (x !== void 0)
                h = h && x.error === void 0;
              else if (!h)
                return !1;
              if (h) {
                var A;
                if (s.length > 0 && (A = s[0]), A instanceof Error)
                  throw A;
                var N = new Error("Unhandled error." + (A ? " (" + A.message + ")" : ""));
                throw N.context = A, N;
              }
              var F = x[l];
              if (F === void 0)
                return !1;
              if (typeof F == "function")
                E(F, this, s);
              else
                for (var d = F.length, L = b(F, d), f = 0; f < d; ++f)
                  E(L[f], this, s);
              return !0;
            };
            function k(l, s, f, h) {
              var x, A, N;
              if (B(f), A = l._events, A === void 0 ? (A = l._events = /* @__PURE__ */ Object.create(null), l._eventsCount = 0) : (A.newListener !== void 0 && (l.emit(
                "newListener",
                s,
                f.listener ? f.listener : f
              ), A = l._events), N = A[s]), N === void 0)
                N = A[s] = f, ++l._eventsCount;
              else if (typeof N == "function" ? N = A[s] = h ? [f, N] : [N, f] : h ? N.unshift(f) : N.push(f), x = P(l), x > 0 && N.length > x && !N.warned) {
                N.warned = !0;
                var F = new Error("Possible EventEmitter memory leak detected. " + N.length + " " + String(s) + " listeners added. Use emitter.setMaxListeners() to increase limit");
                F.name = "MaxListenersExceededWarning", F.emitter = l, F.type = s, F.count = N.length, _(F);
              }
              return l;
            }
            w.prototype.addListener = function(l, s) {
              return k(this, l, s, !1);
            }, w.prototype.on = w.prototype.addListener, w.prototype.prependListener = function(l, s) {
              return k(this, l, s, !0);
            };
            function t() {
              if (!this.fired)
                return this.target.removeListener(this.type, this.wrapFn), this.fired = !0, arguments.length === 0 ? this.listener.call(this.target) : this.listener.apply(this.target, arguments);
            }
            function n(l, s, f) {
              var h = { fired: !1, wrapFn: void 0, target: l, type: s, listener: f }, x = t.bind(h);
              return x.listener = f, h.wrapFn = x, x;
            }
            w.prototype.once = function(l, s) {
              return B(s), this.on(l, n(this, l, s)), this;
            }, w.prototype.prependOnceListener = function(l, s) {
              return B(s), this.prependListener(l, n(this, l, s)), this;
            }, w.prototype.removeListener = function(l, s) {
              var f, h, x, A, N;
              if (B(s), h = this._events, h === void 0)
                return this;
              if (f = h[l], f === void 0)
                return this;
              if (f === s || f.listener === s)
                --this._eventsCount === 0 ? this._events = /* @__PURE__ */ Object.create(null) : (delete h[l], h.removeListener && this.emit("removeListener", l, f.listener || s));
              else if (typeof f != "function") {
                for (x = -1, A = f.length - 1; A >= 0; A--)
                  if (f[A] === s || f[A].listener === s) {
                    N = f[A].listener, x = A;
                    break;
                  }
                if (x < 0)
                  return this;
                x === 0 ? f.shift() : c(f, x), f.length === 1 && (h[l] = f[0]), h.removeListener !== void 0 && this.emit("removeListener", l, N || s);
              }
              return this;
            }, w.prototype.off = w.prototype.removeListener, w.prototype.removeAllListeners = function(l) {
              var s, f, h;
              if (f = this._events, f === void 0)
                return this;
              if (f.removeListener === void 0)
                return arguments.length === 0 ? (this._events = /* @__PURE__ */ Object.create(null), this._eventsCount = 0) : f[l] !== void 0 && (--this._eventsCount === 0 ? this._events = /* @__PURE__ */ Object.create(null) : delete f[l]), this;
              if (arguments.length === 0) {
                var x = Object.keys(f), A;
                for (h = 0; h < x.length; ++h)
                  A = x[h], A !== "removeListener" && this.removeAllListeners(A);
                return this.removeAllListeners("removeListener"), this._events = /* @__PURE__ */ Object.create(null), this._eventsCount = 0, this;
              }
              if (s = f[l], typeof s == "function")
                this.removeListener(l, s);
              else if (s !== void 0)
                for (h = s.length - 1; h >= 0; h--)
                  this.removeListener(l, s[h]);
              return this;
            };
            function a(l, s, f) {
              var h = l._events;
              if (h === void 0)
                return [];
              var x = h[s];
              return x === void 0 ? [] : typeof x == "function" ? f ? [x.listener || x] : [x] : f ? e(x) : b(x, x.length);
            }
            w.prototype.listeners = function(l) {
              return a(this, l, !0);
            }, w.prototype.rawListeners = function(l) {
              return a(this, l, !1);
            }, w.listenerCount = function(l, s) {
              return typeof l.listenerCount == "function" ? l.listenerCount(s) : o.call(l, s);
            }, w.prototype.listenerCount = o;
            function o(l) {
              var s = this._events;
              if (s !== void 0) {
                var f = s[l];
                if (typeof f == "function")
                  return 1;
                if (f !== void 0)
                  return f.length;
              }
              return 0;
            }
            w.prototype.eventNames = function() {
              return this._eventsCount > 0 ? u(this._events) : [];
            };
            function b(l, s) {
              for (var f = new Array(s), h = 0; h < s; ++h)
                f[h] = l[h];
              return f;
            }
            function c(l, s) {
              for (; s + 1 < l.length; s++)
                l[s] = l[s + 1];
              l.pop();
            }
            function e(l) {
              for (var s = new Array(l.length), f = 0; f < s.length; ++f)
                s[f] = l[f].listener || l[f];
              return s;
            }
            function r(l, s) {
              return new Promise(function(f, h) {
                function x(N) {
                  l.removeListener(s, A), h(N);
                }
                function A() {
                  typeof l.removeListener == "function" && l.removeListener("error", x), f([].slice.call(arguments));
                }
                p(l, s, A, { once: !0 }), s !== "error" && i(l, x, { once: !0 });
              });
            }
            function i(l, s, f) {
              typeof l.on == "function" && p(l, "error", s, f);
            }
            function p(l, s, f, h) {
              if (typeof l.on == "function")
                h.once ? l.once(s, f) : l.on(s, f);
              else if (typeof l.addEventListener == "function")
                l.addEventListener(s, function x(A) {
                  h.once && l.removeEventListener(s, x), f(A);
                });
              else
                throw new TypeError('The "emitter" argument must be of type EventEmitter. Received type ' + typeof l);
            }
          }),
          /* 17 */
          /***/
          (function(S, I, T) {
            var g = T(3), E = T(0), u = 0;
            function _() {
              return "hole_" + u++;
            }
            function m(o, b) {
              for (var c = null, e = 0; e < o.length; e++) {
                var r = b(o[e]);
                r !== o[e] && (c || (c = o.slice()), c[e] = r);
              }
              return c || o;
            }
            function w(o, b, c) {
              if (!(o instanceof g.Node))
                return o;
              if (!c) {
                var e = b(o);
                if (e && e !== o)
                  return e;
              }
              if (o instanceof g.NodeList) {
                var r = m(o.children, function(f) {
                  return w(f, b, c);
                });
                r !== o.children && (o = new g[o.typename](o.lineno, o.colno, r));
              } else if (o instanceof g.CallExtension) {
                var i = w(o.args, b, c), p = m(o.contentArgs, function(f) {
                  return w(f, b, c);
                });
                (i !== o.args || p !== o.contentArgs) && (o = new g[o.typename](o.extName, o.prop, i, p));
              } else {
                var l = o.fields.map(function(f) {
                  return o[f];
                }), s = m(l, function(f) {
                  return w(f, b, c);
                });
                s !== l && (o = new g[o.typename](o.lineno, o.colno), s.forEach(function(f, h) {
                  o[o.fields[h]] = f;
                }));
              }
              return c && b(o) || o;
            }
            function K(o, b) {
              return w(o, b, !0);
            }
            function B(o, b, c) {
              var e = [], r = K(c ? o[c] : o, function(i) {
                var p;
                return i instanceof g.Block ? i : ((i instanceof g.Filter && E.indexOf(b, i.name.value) !== -1 || i instanceof g.CallExtensionAsync) && (p = new g.Symbol(i.lineno, i.colno, _()), e.push(new g.FilterAsync(i.lineno, i.colno, i.name, i.args, p))), p);
              });
              return c ? o[c] = r : o = r, e.length ? (e.push(o), new g.NodeList(o.lineno, o.colno, e)) : o;
            }
            function P(o, b) {
              return K(o, function(c) {
                return c instanceof g.Output ? B(c, b) : c instanceof g.Set ? B(c, b, "value") : c instanceof g.For ? B(c, b, "arr") : c instanceof g.If ? B(c, b, "cond") : c instanceof g.CallExtension ? B(c, b, "args") : void 0;
              });
            }
            function k(o) {
              return w(o, function(b) {
                if (b instanceof g.Block) {
                  var c = !1, e = _();
                  b.body = w(b.body, function(r) {
                    if (r instanceof g.FunCall && r.name.value === "super")
                      return c = !0, new g.Symbol(r.lineno, r.colno, e);
                  }), c && b.body.children.unshift(new g.Super(0, 0, b.name, new g.Symbol(0, 0, e)));
                }
              });
            }
            function t(o) {
              return K(o, function(b) {
                if (!(!(b instanceof g.If) && !(b instanceof g.For))) {
                  var c = !1;
                  if (w(b, function(e) {
                    if (e instanceof g.FilterAsync || e instanceof g.IfAsync || e instanceof g.AsyncEach || e instanceof g.AsyncAll || e instanceof g.CallExtensionAsync)
                      return c = !0, e;
                  }), c) {
                    if (b instanceof g.If)
                      return new g.IfAsync(b.lineno, b.colno, b.cond, b.body, b.else_);
                    if (b instanceof g.For && !(b instanceof g.AsyncAll))
                      return new g.AsyncEach(b.lineno, b.colno, b.arr, b.name, b.body, b.else_);
                  }
                }
              });
            }
            function n(o, b) {
              return t(k(P(o, b)));
            }
            function a(o, b) {
              return n(o, b || []);
            }
            S.exports = {
              transform: a
            };
          }),
          /* 18 */
          /***/
          (function(S, u, T) {
            var g = T(0), E = T(2), u = S.exports = {};
            function _(y, C) {
              return y == null || y === !1 ? C : y;
            }
            u.abs = Math.abs;
            function m(y) {
              return y !== y;
            }
            function w(y, C, U) {
              var V, q = [], z = [];
              for (V = 0; V < y.length; V++)
                V % C === 0 && z.length && (q.push(z), z = []), z.push(y[V]);
              if (z.length) {
                if (U)
                  for (V = z.length; V < C; V++)
                    z.push(U);
                q.push(z);
              }
              return q;
            }
            u.batch = w;
            function K(y) {
              y = _(y, "");
              var C = y.toLowerCase();
              return E.copySafeness(y, C.charAt(0).toUpperCase() + C.slice(1));
            }
            u.capitalize = K;
            function B(y, C) {
              if (y = _(y, ""), C = C || 80, y.length >= C)
                return y;
              var U = C - y.length, V = g.repeat(" ", U / 2 - U % 2), q = g.repeat(" ", U / 2);
              return E.copySafeness(y, V + y + q);
            }
            u.center = B;
            function P(y, C, U) {
              return U ? y || C : y !== void 0 ? y : C;
            }
            u.default = P;
            function k(y, C, U) {
              if (!g.isObject(y))
                throw new g.TemplateError("dictsort filter: val must be an object");
              var V = [];
              for (var q in y)
                V.push([q, y[q]]);
              var z;
              if (U === void 0 || U === "key")
                z = 0;
              else if (U === "value")
                z = 1;
              else
                throw new g.TemplateError("dictsort filter: You can only sort by either key or value");
              return V.sort(function(ne, Y) {
                var ce = ne[z], pe = Y[z];
                return C || (g.isString(ce) && (ce = ce.toUpperCase()), g.isString(pe) && (pe = pe.toUpperCase())), ce > pe ? 1 : ce === pe ? 0 : -1;
              }), V;
            }
            u.dictsort = k;
            function t(y, C) {
              return JSON.stringify(y, null, C);
            }
            u.dump = t;
            function n(y) {
              return y instanceof E.SafeString ? y : (y = y ?? "", E.markSafe(g.escape(y.toString())));
            }
            u.escape = n;
            function a(y) {
              return y instanceof E.SafeString ? y : (y = y ?? "", E.markSafe(y.toString()));
            }
            u.safe = a;
            function o(y) {
              return y[0];
            }
            u.first = o;
            function b(y) {
              return y = y ?? "", E.markSafe(g.escape(y.toString()));
            }
            u.forceescape = b;
            function c(y, C) {
              return g.groupBy(y, C, this.env.opts.throwOnUndefined);
            }
            u.groupby = c;
            function e(y, C, U) {
              if (y = _(y, ""), y === "")
                return "";
              C = C || 4;
              var V = y.split(`
`), q = g.repeat(" ", C), z = V.map(function(ne, Y) {
                return Y === 0 && !U ? ne : "" + q + ne;
              }).join(`
`);
              return E.copySafeness(y, z);
            }
            u.indent = e;
            function r(y, C, U) {
              return C = C || "", U && (y = g.map(y, function(V) {
                return V[U];
              })), y.join(C);
            }
            u.join = r;
            function i(y) {
              return y[y.length - 1];
            }
            u.last = i;
            function p(y) {
              var C = _(y, "");
              return C !== void 0 ? typeof Map == "function" && C instanceof Map || typeof Set == "function" && C instanceof Set ? C.size : g.isObject(C) && !(C instanceof E.SafeString) ? g.keys(C).length : C.length : 0;
            }
            u.length = p;
            function l(y) {
              if (g.isString(y))
                return y.split("");
              if (g.isObject(y))
                return g._entries(y || {}).map(function(C) {
                  var U = C[0], V = C[1];
                  return {
                    key: U,
                    value: V
                  };
                });
              if (g.isArray(y))
                return y;
              throw new g.TemplateError("list filter: type not iterable");
            }
            u.list = l;
            function s(y) {
              return y = _(y, ""), y.toLowerCase();
            }
            u.lower = s;
            function f(y) {
              return y == null ? "" : E.copySafeness(y, y.replace(/\r\n|\n/g, `<br />
`));
            }
            u.nl2br = f;
            function h(y) {
              return y[Math.floor(Math.random() * y.length)];
            }
            u.random = h;
            function x(y) {
              function C(U, V, q) {
                V === void 0 && (V = "truthy");
                var z = this, ne = z.env.getTest(V);
                return g.toArray(U).filter(function(Y) {
                  return ne.call(z, Y, q) === y;
                });
              }
              return C;
            }
            u.reject = x(!1);
            function A(y, C) {
              return y.filter(function(U) {
                return !U[C];
              });
            }
            u.rejectattr = A, u.select = x(!0);
            function N(y, C) {
              return y.filter(function(U) {
                return !!U[C];
              });
            }
            u.selectattr = N;
            function F(y, C, U, V) {
              var q = y;
              if (C instanceof RegExp)
                return y.replace(C, U);
              typeof V > "u" && (V = -1);
              var z = "";
              if (typeof C == "number")
                C = "" + C;
              else if (typeof C != "string")
                return y;
              if (typeof y == "number" && (y = "" + y), typeof y != "string" && !(y instanceof E.SafeString))
                return y;
              if (C === "")
                return z = U + y.split("").join(U) + U, E.copySafeness(y, z);
              var ne = y.indexOf(C);
              if (V === 0 || ne === -1)
                return y;
              for (var Y = 0, ce = 0; ne > -1 && (V === -1 || ce < V); )
                z += y.substring(Y, ne) + U, Y = ne + C.length, ce++, ne = y.indexOf(C, Y);
              return Y < y.length && (z += y.substring(Y)), E.copySafeness(q, z);
            }
            u.replace = F;
            function d(y) {
              var C;
              return g.isString(y) ? C = l(y) : C = g.map(y, function(U) {
                return U;
              }), C.reverse(), g.isString(y) ? E.copySafeness(y, C.join("")) : C;
            }
            u.reverse = d;
            function L(y, C, U) {
              C = C || 0;
              var V = Math.pow(10, C), q;
              return U === "ceil" ? q = Math.ceil : U === "floor" ? q = Math.floor : q = Math.round, q(y * V) / V;
            }
            u.round = L;
            function v(y, C, U) {
              for (var V = Math.floor(y.length / C), q = y.length % C, z = [], ne = 0, Y = 0; Y < C; Y++) {
                var ce = ne + Y * V;
                Y < q && ne++;
                var pe = ne + (Y + 1) * V, he = y.slice(ce, pe);
                U && Y >= q && he.push(U), z.push(he);
              }
              return z;
            }
            u.slice = v;
            function R(y, C, U) {
              return U === void 0 && (U = 0), C && (y = g.map(y, function(V) {
                return V[C];
              })), U + y.reduce(function(V, q) {
                return V + q;
              }, 0);
            }
            u.sum = R, u.sort = E.makeMacro(["value", "reverse", "case_sensitive", "attribute"], [], function(y, C, U, V) {
              var q = this, z = g.map(y, function(Y) {
                return Y;
              }), ne = g.getAttrGetter(V);
              return z.sort(function(Y, ce) {
                var pe = V ? ne(Y) : Y, he = V ? ne(ce) : ce;
                if (q.env.opts.throwOnUndefined && V && (pe === void 0 || he === void 0))
                  throw new TypeError('sort: attribute "' + V + '" resolved to undefined');
                return !U && g.isString(pe) && g.isString(he) && (pe = pe.toLowerCase(), he = he.toLowerCase()), pe < he ? C ? 1 : -1 : pe > he ? C ? -1 : 1 : 0;
              }), z;
            });
            function j(y) {
              return E.copySafeness(y, y);
            }
            u.string = j;
            function M(y, C) {
              y = _(y, "");
              var U = /<\/?([a-z][a-z0-9]*)\b[^>]*>|<!--[\s\S]*?-->/gi, V = X(y.replace(U, "")), q = "";
              return C ? q = V.replace(/^ +| +$/gm, "").replace(/ +/g, " ").replace(/(\r\n)/g, `
`).replace(/\n\n\n+/g, `

`) : q = V.replace(/\s+/gi, " "), E.copySafeness(y, q);
            }
            u.striptags = M;
            function Z(y) {
              y = _(y, "");
              var C = y.split(" ").map(function(U) {
                return K(U);
              });
              return E.copySafeness(y, C.join(" "));
            }
            u.title = Z;
            function X(y) {
              return E.copySafeness(y, y.replace(/^\s*|\s*$/g, ""));
            }
            u.trim = X;
            function Q(y, C, U, V) {
              var q = y;
              if (y = _(y, ""), C = C || 255, y.length <= C)
                return y;
              if (U)
                y = y.substring(0, C);
              else {
                var z = y.lastIndexOf(" ", C);
                z === -1 && (z = C), y = y.substring(0, z);
              }
              return y += V ?? "...", E.copySafeness(q, y);
            }
            u.truncate = Q;
            function le(y) {
              return y = _(y, ""), y.toUpperCase();
            }
            u.upper = le;
            function oe(y) {
              var C = encodeURIComponent;
              if (g.isString(y))
                return C(y);
              var U = g.isArray(y) ? y : g._entries(y);
              return U.map(function(V) {
                var q = V[0], z = V[1];
                return C(q) + "=" + C(z);
              }).join("&");
            }
            u.urlencode = oe;
            var ee = /^(?:\(|<|&lt;)?(.*?)(?:\.|,|\)|\n|&gt;)?$/, G = /^[\w.!#$%&'*+\-\/=?\^`{|}~]+@[a-z\d\-]+(\.[a-z\d\-]+)+$/i, $ = /^https?:\/\/.*$/, W = /^www\./, se = /\.(?:org|net|com)(?:\:|\/|$)/;
            function fe(y, C, U) {
              m(C) && (C = 1 / 0);
              var V = U === !0 ? ' rel="nofollow"' : "", q = y.split(/(\s+)/).filter(function(z) {
                return z && z.length;
              }).map(function(z) {
                var ne = z.match(ee), Y = ne ? ne[1] : z, ce = Y.substr(0, C);
                return $.test(Y) ? '<a href="' + Y + '"' + V + ">" + ce + "</a>" : W.test(Y) ? '<a href="http://' + Y + '"' + V + ">" + ce + "</a>" : G.test(Y) ? '<a href="mailto:' + Y + '">' + Y + "</a>" : se.test(Y) ? '<a href="http://' + Y + '"' + V + ">" + ce + "</a>" : z;
              });
              return q.join("");
            }
            u.urlize = fe;
            function de(y) {
              y = _(y, "");
              var C = y ? y.match(/\w+/g) : null;
              return C ? C.length : null;
            }
            u.wordcount = de;
            function ae(y, C) {
              var U = parseFloat(y);
              return m(U) ? C : U;
            }
            u.float = ae;
            var ye = E.makeMacro(["value", "default", "base"], [], function(y, C, U) {
              U === void 0 && (U = 10);
              var V = parseInt(y, U);
              return m(V) ? C : V;
            });
            u.int = ye, u.d = u.default, u.e = u.escape;
          }),
          /* 19 */
          /***/
          (function(S, I, T) {
            function g(m, w) {
              m.prototype = Object.create(w.prototype), m.prototype.constructor = m, E(m, w);
            }
            function E(m, w) {
              return E = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(K, B) {
                return K.__proto__ = B, K;
              }, E(m, w);
            }
            var u = T(6), _ = /* @__PURE__ */ (function(m) {
              g(w, m);
              function w(B) {
                var P;
                return P = m.call(this) || this, P.precompiled = B || {}, P;
              }
              var K = w.prototype;
              return K.getSource = function(B) {
                return this.precompiled[B] ? {
                  src: {
                    type: "code",
                    obj: this.precompiled[B]
                  },
                  path: B
                } : null;
              }, w;
            })(u);
            S.exports = {
              PrecompiledLoader: _
            };
          }),
          /* 20 */
          /***/
          (function(S, I, T) {
            var g = T(2).SafeString;
            function E(h) {
              return typeof h == "function";
            }
            I.callable = E;
            function u(h) {
              return h !== void 0;
            }
            I.defined = u;
            function _(h, x) {
              return h % x === 0;
            }
            I.divisibleby = _;
            function m(h) {
              return h instanceof g;
            }
            I.escaped = m;
            function w(h, x) {
              return h === x;
            }
            I.equalto = w, I.eq = I.equalto, I.sameas = I.equalto;
            function K(h) {
              return h % 2 === 0;
            }
            I.even = K;
            function B(h) {
              return !h;
            }
            I.falsy = B;
            function P(h, x) {
              return h >= x;
            }
            I.ge = P;
            function k(h, x) {
              return h > x;
            }
            I.greaterthan = k, I.gt = I.greaterthan;
            function t(h, x) {
              return h <= x;
            }
            I.le = t;
            function n(h, x) {
              return h < x;
            }
            I.lessthan = n, I.lt = I.lessthan;
            function a(h) {
              return h.toLowerCase() === h;
            }
            I.lower = a;
            function o(h, x) {
              return h !== x;
            }
            I.ne = o;
            function b(h) {
              return h === null;
            }
            I.null = b;
            function c(h) {
              return typeof h == "number";
            }
            I.number = c;
            function e(h) {
              return h % 2 === 1;
            }
            I.odd = e;
            function r(h) {
              return typeof h == "string";
            }
            I.string = r;
            function i(h) {
              return !!h;
            }
            I.truthy = i;
            function p(h) {
              return h === void 0;
            }
            I.undefined = p;
            function l(h) {
              return h.toUpperCase() === h;
            }
            I.upper = l;
            function s(h) {
              return typeof Symbol < "u" ? !!h[Symbol.iterator] : Array.isArray(h) || typeof h == "string";
            }
            I.iterable = s;
            function f(h) {
              var x = h != null && typeof h == "object" && !Array.isArray(h);
              return Set ? x && !(h instanceof Set) : x;
            }
            I.mapping = f;
          }),
          /* 21 */
          /***/
          (function(S, I, T) {
            function g(_) {
              var m = -1;
              return {
                current: null,
                reset: function() {
                  m = -1, this.current = null;
                },
                next: function() {
                  return m++, m >= _.length && (m = 0), this.current = _[m], this.current;
                }
              };
            }
            function E(_) {
              _ = _ || ",";
              var m = !0;
              return function() {
                var w = m ? "" : _;
                return m = !1, w;
              };
            }
            function u() {
              return {
                range: function(_, m, w) {
                  typeof m > "u" ? (m = _, _ = 0, w = 1) : w || (w = 1);
                  var K = [];
                  if (w > 0)
                    for (var B = _; B < m; B += w)
                      K.push(B);
                  else
                    for (var P = _; P > m; P += w)
                      K.push(P);
                  return K;
                },
                cycler: function() {
                  return g(Array.prototype.slice.call(arguments));
                },
                joiner: function(_) {
                  return E(_);
                }
              };
            }
            S.exports = u;
          }),
          /* 22 */
          /***/
          (function(S, I, T) {
            var g = T(4);
            S.exports = function(E, u) {
              function _(m, w) {
                if (this.name = m, this.path = m, this.defaultEngine = w.defaultEngine, this.ext = g.extname(m), !this.ext && !this.defaultEngine)
                  throw new Error("No default engine was specified and no extension was provided.");
                this.ext || (this.name += this.ext = (this.defaultEngine[0] !== "." ? "." : "") + this.defaultEngine);
              }
              return _.prototype.render = function(m, w) {
                E.render(this.name, m, w);
              }, u.set("view", _), u.set("nunjucksEnv", E), E;
            };
          }),
          /* 23 */
          /***/
          (function(S, I, T) {
            var g = T(4), E = T(4), u = T(0), _ = u._prettifyError, m = T(5), w = T(7), K = w.Environment, B = T(24);
            function P(a, o) {
              return Array.isArray(o) ? o.some(function(b) {
                return a.match(b);
              }) : !1;
            }
            function k(a, o) {
              o = o || {}, o.isString = !0;
              var b = o.env || new K([]), c = o.wrapper || B;
              if (!o.name)
                throw new Error('the "name" option is required when compiling a string');
              return c([n(a, o.name, b)], o);
            }
            function t(a, o) {
              o = o || {};
              var b = o.env || new K([]), c = o.wrapper || B;
              if (o.isString)
                return k(a, o);
              var e = g.existsSync(a) && g.statSync(a), r = [], i = [];
              function p(f) {
                g.readdirSync(f).forEach(function(h) {
                  var x = E.join(f, h), A = x.substr(E.join(a, "/").length), N = g.statSync(x);
                  N && N.isDirectory() ? (A += "/", P(A, o.exclude) || p(x)) : P(A, o.include) && i.push(x);
                });
              }
              if (e.isFile())
                r.push(n(g.readFileSync(a, "utf-8"), o.name || a, b));
              else if (e.isDirectory()) {
                p(a);
                for (var l = 0; l < i.length; l++) {
                  var s = i[l].replace(E.join(a, "/"), "");
                  try {
                    r.push(n(g.readFileSync(i[l], "utf-8"), s, b));
                  } catch (f) {
                    if (o.force)
                      console.error(f);
                    else
                      throw f;
                  }
                }
              }
              return c(r, o);
            }
            function n(a, o, b) {
              b = b || new K([]);
              var c = b.asyncFilters, e = b.extensionsList, r;
              o = o.replace(/\\/g, "/");
              try {
                r = m.compile(a, c, e, o, b.opts);
              } catch (i) {
                throw _(o, !1, i);
              }
              return {
                name: o,
                template: r
              };
            }
            S.exports = {
              precompile: t,
              precompileString: k
            };
          }),
          /* 24 */
          /***/
          (function(S, I, T) {
            function g(E, u) {
              var _ = "";
              u = u || {};
              for (var m = 0; m < E.length; m++) {
                var w = JSON.stringify(E[m].name), K = E[m].template;
                _ += "(function() {(window.nunjucksPrecompiled = window.nunjucksPrecompiled || {})[" + w + `] = (function() {
` + K + `
})();
`, u.asFunction && (_ += "return function(ctx, cb) { return nunjucks.render(" + w + `, ctx, cb); }
`), _ += `})();
`;
              }
              return _;
            }
            S.exports = g;
          }),
          /* 25 */
          /***/
          (function(S, I, T) {
            function g() {
              var E = this.runtime, u = this.lib, _ = this.compiler.Compiler, m = this.parser.Parser, w = this.nodes, K = this.lexer, B = E.contextOrFrameLookup, P = E.memberLookup, k, t;
              _ && (k = _.prototype.assertType), m && (t = m.prototype.parseAggregate);
              function n() {
                E.contextOrFrameLookup = B, E.memberLookup = P, _ && (_.prototype.assertType = k), m && (m.prototype.parseAggregate = t);
              }
              E.contextOrFrameLookup = function(i, p, l) {
                var s = B.apply(this, arguments);
                if (s !== void 0)
                  return s;
                switch (l) {
                  case "True":
                    return !0;
                  case "False":
                    return !1;
                  case "None":
                    return null;
                  default:
                    return;
                }
              };
              function a(i) {
                return {
                  index: i.index,
                  lineno: i.lineno,
                  colno: i.colno
                };
              }
              if (w && _ && m) {
                var o = w.Node.extend("Slice", {
                  fields: ["start", "stop", "step"],
                  init: function(i, p, l, s, f) {
                    l = l || new w.Literal(i, p, null), s = s || new w.Literal(i, p, null), f = f || new w.Literal(i, p, 1), this.parent(i, p, l, s, f);
                  }
                });
                _.prototype.assertType = function(i) {
                  i instanceof o || k.apply(this, arguments);
                }, _.prototype.compileSlice = function(i, p) {
                  this._emit("("), this._compileExpression(i.start, p), this._emit("),("), this._compileExpression(i.stop, p), this._emit("),("), this._compileExpression(i.step, p), this._emit(")");
                }, m.prototype.parseAggregate = function() {
                  var i = this, p = a(this.tokens);
                  p.colno--, p.index--;
                  try {
                    return t.apply(this);
                  } catch (F) {
                    var l = a(this.tokens), s = function() {
                      return u._assign(i.tokens, l), F;
                    };
                    u._assign(this.tokens, p), this.peeked = !1;
                    var f = this.peekToken();
                    if (f.type !== K.TOKEN_LEFT_BRACKET)
                      throw s();
                    this.nextToken();
                    for (var h = new o(f.lineno, f.colno), x = !1, A = 0; A <= h.fields.length && !this.skip(K.TOKEN_RIGHT_BRACKET); A++) {
                      if (A === h.fields.length)
                        if (x)
                          this.fail("parseSlice: too many slice components", f.lineno, f.colno);
                        else
                          break;
                      if (this.skip(K.TOKEN_COLON))
                        x = !0;
                      else {
                        var N = h.fields[A];
                        h[N] = this.parseExpression(), x = this.skip(K.TOKEN_COLON) || x;
                      }
                    }
                    if (!x)
                      throw s();
                    return new w.Array(f.lineno, f.colno, [h]);
                  }
                };
              }
              function b(i, p, l, s) {
                i = i || [], p === null && (p = s < 0 ? i.length - 1 : 0), l === null ? l = s < 0 ? -1 : i.length : l < 0 && (l += i.length), p < 0 && (p += i.length);
                for (var f = [], h = p; !(h < 0 || h > i.length || s > 0 && h >= l || s < 0 && h <= l); h += s)
                  f.push(E.memberLookup(i, h));
                return f;
              }
              function c(i, p) {
                return Object.prototype.hasOwnProperty.call(i, p);
              }
              var e = {
                pop: function(i) {
                  if (i === void 0)
                    return this.pop();
                  if (i >= this.length || i < 0)
                    throw new Error("KeyError");
                  return this.splice(i, 1);
                },
                append: function(i) {
                  return this.push(i);
                },
                remove: function(i) {
                  for (var p = 0; p < this.length; p++)
                    if (this[p] === i)
                      return this.splice(p, 1);
                  throw new Error("ValueError");
                },
                count: function(i) {
                  for (var p = 0, l = 0; l < this.length; l++)
                    this[l] === i && p++;
                  return p;
                },
                index: function(i) {
                  var p;
                  if ((p = this.indexOf(i)) === -1)
                    throw new Error("ValueError");
                  return p;
                },
                find: function(i) {
                  return this.indexOf(i);
                },
                insert: function(i, p) {
                  return this.splice(i, 0, p);
                }
              }, r = {
                items: function() {
                  return u._entries(this);
                },
                values: function() {
                  return u._values(this);
                },
                keys: function() {
                  return u.keys(this);
                },
                get: function(i, p) {
                  var l = this[i];
                  return l === void 0 && (l = p), l;
                },
                has_key: function(i) {
                  return c(this, i);
                },
                pop: function(i, p) {
                  var l = this[i];
                  if (l === void 0 && p !== void 0)
                    l = p;
                  else {
                    if (l === void 0)
                      throw new Error("KeyError");
                    delete this[i];
                  }
                  return l;
                },
                popitem: function() {
                  var i = u.keys(this);
                  if (!i.length)
                    throw new Error("KeyError");
                  var p = i[0], l = this[p];
                  return delete this[p], [p, l];
                },
                setdefault: function(i, p) {
                  return p === void 0 && (p = null), i in this || (this[i] = p), this[i];
                },
                update: function(i) {
                  return u._assign(this, i), null;
                }
              };
              return r.iteritems = r.items, r.itervalues = r.values, r.iterkeys = r.keys, E.memberLookup = function(i, p, l) {
                return arguments.length === 4 ? b.apply(this, arguments) : (i = i || {}, u.isArray(i) && c(e, p) ? e[p].bind(i) : u.isObject(i) && c(r, p) ? r[p].bind(i) : P.apply(this, arguments));
              }, n;
            }
            S.exports = g;
          })
          /******/
        ])
      );
    });
  })(Ae)), Ae.exports;
}
var tt = et();
const xe = /* @__PURE__ */ Qe(tt), Ce = /* @__PURE__ */ new Set([
  "constructor",
  "__proto__",
  "prototype",
  "__defineGetter__",
  "__defineSetter__",
  "__lookupGetter__",
  "__lookupSetter__",
  "call",
  "apply",
  "bind"
]), Ee = /* @__PURE__ */ new Set([
  Function,
  Object.getPrototypeOf(async function() {
  }).constructor,
  Object.getPrototypeOf(function* () {
  }).constructor,
  Object.getPrototypeOf(async function* () {
  }).constructor,
  Object,
  Reflect
]), be = (O, D) => Object.prototype.hasOwnProperty.call(O, D), nt = (O) => typeof O == "symbol" ? O : String(O), rt = /^(?:[\w$]|[^\p{ASCII}\p{C}\p{Z}])+$/u, it = /[\\\r\n\u2028\u2029]/, Me = (O) => {
  throw new Error("The name " + JSON.stringify(O) + " is not allowed in templates");
}, Pe = (O) => {
  rt.test(String(O)) || Me(O);
}, we = (O) => {
  O?.typename === "FunCall" ? we(O.name) : O?.typename === "LookupVal" ? (we(O.target), we(O.val)) : O?.typename === "Literal" && typeof O.value == "string" && it.test(O.value) && Me(O.value);
}, ot = (O) => {
  switch (O.typename) {
    case "Set":
      return O.targets ?? [];
    case "Macro":
    case "Caller":
      return [O.name];
    default:
      return [];
  }
}, st = (O) => {
  switch (O.typename) {
    case "For":
    case "AsyncEach":
    case "AsyncAll":
      return O.name?.typename === "Array" ? O.name.children ?? [] : [];
    case "Macro":
    case "Caller": {
      const D = O.args?.children[O.args.children.length - 1];
      return D?.typename === "Dict" || D?.typename === "KeywordArgs" ? (D.children ?? []).map((S) => S.key) : [];
    }
    default:
      return [];
  }
}, Re = (O) => {
  if (O?.typename !== "Symbol")
    throw new Error("Only plain names can be assigned in templates");
}, at = /* @__PURE__ */ new Set(["Include", "Import", "FromImport", "Extends"]), lt = (O) => {
  if (at.has(O.typename))
    throw new Error("Loading another template is not allowed in templates");
  if (O.typename === "Symbol")
    Pe(O.value);
  else if (O.typename === "Is") {
    const D = O.right?.name ?? O.right;
    D?.value !== void 0 && Pe(D.value);
  } else O.typename === "FunCall" && we(O.name);
  for (const D of ot(O))
    if (Re(D), Ce.has(String(D?.value)))
      throw new Error("Assigning to `" + String(D?.value) + "` is not allowed in templates");
  st(O).forEach(Re);
}, ct = (O) => typeof O == "object" && O !== null && "typename" in O, Ne = (O, D) => {
  Array.isArray(O) ? O.forEach((S) => Ne(S, D)) : ct(O) && (D(O), Object.values(O).forEach((S) => Ne(S, D)));
}, ut = (O) => {
  if (typeof O != "string")
    throw new Error("Templates must be strings");
  const D = xe;
  let S;
  try {
    S = D.parser.parse(O);
  } catch {
    return;
  }
  Ne(S, lt);
}, pt = () => xe.runtime, ft = () => {
  const O = new xe.Environment([]);
  O.loaders = [];
  const D = O;
  return D.getFilter = function(S) {
    if (!be(this.filters, S) || !this.filters[S])
      throw new Error("filter not found: " + S);
    return this.filters[S];
  }, D.getTest = function(S) {
    if (!be(this.tests, S) || !this.tests[S])
      throw new Error("test not found: " + S);
    return this.tests[S];
  }, D.getGlobal = function(S) {
    if (!be(this.globals, S) || typeof this.globals[S] > "u")
      throw new Error("global not found: " + S);
    return this.globals[S];
  }, O;
};
let Te = !1;
function ht(O) {
  const D = pt();
  if (Te || !D)
    return O();
  const S = D.memberLookup, I = D.contextOrFrameLookup, T = D.callWrap;
  D.memberLookup = (g, E) => {
    if (g == null || Ee.has(g))
      return;
    const u = nt(E);
    if (!(typeof u == "string" && Ce.has(u)) && !Ee.has(g[u]))
      return S(g, u);
  }, D.contextOrFrameLookup = (g, E, u) => {
    const _ = String(u);
    if (Ce.has(_))
      return;
    let m = E.lookup(_);
    if (m === void 0) {
      const { ctx: w, env: K } = g;
      be(w, _) ? m = w[_] : be(K.globals, _) && (m = K.globals[_]);
    }
    if (!Ee.has(m))
      return m;
  }, D.callWrap = (g, E, u, _) => {
    if (Ee.has(g))
      throw new Error("Unable to call `" + String(E) + "`, which is not allowed in templates");
    return T(g, E, u, _);
  }, Te = !0;
  try {
    return O();
  } finally {
    D.memberLookup = S, D.contextOrFrameLookup = I, D.callWrap = T, Te = !1;
  }
}
function mt(O) {
  const D = {};
  for (const [I, T] of Object.entries(O.templates))
    ut(T), D[I] = xe.compile(T, ft());
  const S = (I) => {
    I.result = {};
    for (const T of Object.keys(O.templates))
      I.result[T] = D[T].render(I.properties || {});
  };
  return ht(() => {
    "features" in O.geojson ? O.geojson.features.forEach(S) : S(O.geojson);
  }), O.geojson;
}
const dt = {
  templateExtractor: mt
};
function De(O) {
  const D = {
    max_zoom: "maxZoom",
    min_zoom: "minZoom",
    envelope_lnglats: "envelopeLngLats",
    envelopLngLats: "envelopeLngLats",
    image_extention: "imageExtension",
    image_extension: "imageExtension",
    imageExtention: "imageExtension",
    map_id: "mapID",
    sourceID: "mapID",
    source_id: "mapID",
    merc_max_zoom: "mercMaxZoom",
    merc_min_zoom: "mercMinZoom",
    zoom_restriction: "zoomRestriction",
    enable_cache: "enableCache",
    default_zoom: "defaultZoom",
    start_from: "startFrom",
    home_position: "homePosition",
    fake_radius: "fakeRadius",
    fake_center: "fakeCenter",
    fake_gps: "fakeGps",
    app_name: "appName",
    setting_file: "settingFile",
    merc_zoom: "mercZoom",
    mapbox_token: "mapboxToken",
    translate_ui: "translateUI",
    restore_session: "restoreSession",
    no_rotate: "noRotate",
    poi_template: "poiTemplate",
    poi_style: "poiStyle",
    icon_template: "iconTemplate",
    default_center: "defaultCenter",
    default_rotation: "defaultRotation",
    selected_icon: "selectedIcon",
    namespace_id: "namespaceID",
    mercator_x_shift: "mercatorXShift",
    mercator_y_shift: "mercatorYShift"
  };
  return Object.keys(D).reduce((S, I) => {
    if (S[I] !== void 0)
      throw new Error(`Invalid Maplat option key: ${I}. Use "${D[I]}" instead.`);
    return S;
  }, O);
}
const vt = [
  { attr: "app-id", prop: "appId", kind: "string", startup: !0, option: "appid" },
  { attr: "app-src", prop: "appSrc", kind: "string", startup: !0 },
  { attr: "map-id", prop: "mapId", kind: "string", state: "change" },
  { attr: "transparency", prop: "transparency", kind: "number", state: "frame" },
  { attr: "no-rotate", prop: "noRotate", kind: "boolean", startup: !0, option: "noRotate" },
  { attr: "north-up", prop: "northUp", kind: "boolean", option: "northUp" },
  { attr: "home-margin-pixels", prop: "homeMarginPixels", kind: "number", option: "homeMarginPixels" },
  { attr: "always-gps-on", prop: "alwaysGpsOn", kind: "boolean", startup: !0, option: "alwaysGpsOn" },
  { attr: "fake", prop: "fake", kind: "boolean", startup: !0, option: "fake" },
  { attr: "enable-cache", prop: "enableCache", kind: "boolean", startup: !0, option: "enableCache" },
  { attr: "restore-session", prop: "restoreSession", kind: "boolean", startup: !0, option: "restoreSession" },
  { attr: "overlay", prop: "overlay", kind: "boolean", startup: !0, option: "overlay" },
  { attr: "debug", prop: "debug", kind: "boolean", option: "debug" },
  { attr: "icon", prop: "icon", kind: "string", option: "icon" },
  { attr: "selected-icon", prop: "selectedIcon", kind: "string", option: "selectedIcon" },
  // 中心の目印（既定で表示。消す・画像を差し替える口）
  { attr: "no-center-marker", prop: "noCenterMarker", kind: "boolean", dom: !0 },
  { attr: "center-marker-src", prop: "centerMarkerSrc", kind: "string", dom: !0 },
  // 範囲外の POI を描かない指定（起動後にも変えられる）
  { attr: "hide-outside-pois", prop: "hideOutsidePois", kind: "boolean", option: "hideOutsidePois" }
], yt = [
  { prop: "setting", startup: !0, option: "setting" },
  { prop: "restore", startup: !0, option: "restore" },
  { prop: "restoreExtensionKeys", startup: !0, option: "restoreExtensionKeys" },
  { prop: "googleApiKey", startup: !0, option: "googleApiKey" },
  { prop: "mapboxToken", startup: !0, option: "mapboxToken" },
  { prop: "maplibregl", startup: !0, option: "maplibregl" },
  { prop: "mapboxgl", startup: !0, option: "mapboxgl" },
  { prop: "uiHooks", startup: !0, option: "uiHooks" },
  { prop: "appOption", startup: !0 },
  { prop: "poiTemplate", option: "poiTemplate" },
  { prop: "poiStyle", option: "poiStyle" },
  { prop: "iconTemplate", option: "iconTemplate" }
];
[
  ...vt.filter((O) => O.startup).map((O) => O.prop),
  ...yt.filter((O) => O.startup).map((O) => O.prop)
];
const _t = Object.freeze({
  /** レイヤーの数 */
  layers: 64,
  /** 1 レイヤーの文字の件数 */
  itemsPerLayer: 5e3,
  /** 全レイヤーの文字の件数 */
  items: 1e4,
  /** 1 件の文字数（コードポイント） */
  textLength: 200,
  /** 1 件の行数（"\n" で区切る） */
  textLines: 8,
  /** 隠している id の集まりの件数（state.hideTextLayer・restore.hideTextLayer・hideTextLayer()）。超えた分は捨てて 1 回だけ警告する。先に隠したものを残す */
  hiddenIds: 256
});
_t.textLength * 4;
function gt(O) {
  if (O === !1) return !0;
  if (typeof O == "string") return O !== "";
  if (!O || typeof O != "object" || Array.isArray(O)) return !1;
  try {
    const D = O.type;
    return typeof D == "string" && D !== "";
  } catch {
    return !1;
  }
}
function bt(O, D, S) {
  for (const I of [O, D, S]) if (gt(I)) return I;
}
const Se = /\{%-?\s*(end)?(raw|verbatim)\s*-?%\}/g;
function kt(O) {
  if (!O.includes("{%")) return O;
  const D = [];
  Se.lastIndex = 0;
  for (let u = Se.exec(O); u; u = Se.exec(O))
    D.push({ start: u.index, end: u.index + u[0].length, close: !!u[1], kind: u[2] });
  if (D.length === 0) return O;
  const S = { raw: [], verbatim: [] };
  D.forEach((u, _) => {
    u.close && S[u.kind].push(_);
  });
  const I = { raw: 0, verbatim: 0 };
  let T = "", g = 0, E = 0;
  for (; E < D.length; ) {
    const u = D[E];
    if (u.close) {
      E++;
      continue;
    }
    const _ = S[u.kind];
    let m = I[u.kind];
    for (; m < _.length && _[m] < E; ) m++;
    if (I[u.kind] = m, m === _.length) {
      E++;
      continue;
    }
    T += O.slice(g, u.start), g = D[_[m]].end, E = _[m] + 1;
  }
  return T + O.slice(g);
}
function Be(O, D, S) {
  const I = O.indexOf(D);
  return I >= 0 && O.indexOf(S, I + D.length) >= 0;
}
const Et = 'MaplatApp: poiTemplate/iconTemplate written in the lodash.template syntax (<% %>, <%= %>, <%- %>, ${ }) is no longer evaluated since @maplat/core 1.3.0, and was ignored. Rewrite it in the Nunjucks syntax ({{ }}, {% %}); wrap literal "<%" or "${" in {% raw %}...{% endraw %}.', wt = 'See the "Removed" section of the 1.3.0 CHANGELOG: https://github.com/code4history/MaplatCore/blob/master/CHANGELOG.md';
let je = !1, Ke = !1;
function Ue(O) {
  return Array.from(O).slice(0, 80).join("");
}
function xt(O) {
  const D = kt(O);
  return Be(D, "<%", "%>") || Be(D, "${", "}");
}
function Ot(O, D) {
  je || (je = !0, console.warn(`${Et} First template found (${O}): "${Ue(D)}". ${wt}`));
}
function Fe(O, D) {
  if (Ke) return;
  Ke = !0;
  const I = (D instanceof Error ? D.message : String(D)).split(`
`).map((T) => T.trim()).filter((T) => T).join(" ");
  console.warn(`MaplatApp: a poiTemplate/iconTemplate failed to render and was ignored: ${I}. First template: "${Ue(O)}".`);
}
function Ve(O, D, S) {
  if (xt(D)) {
    Ot(O, D);
    return;
  }
  try {
    const I = { type: "Feature", geometry: null, properties: S };
    return dt.templateExtractor({ geojson: I, templates: { t: D } }), I.result.t;
  } catch (I) {
    Fe(D, I);
    return;
  }
}
function Lt(O, D) {
  const S = Ve("iconTemplate", O, D);
  if (S === void 0) return;
  let I;
  try {
    I = JSON.parse(S);
  } catch (T) {
    Fe(O, T);
    return;
  }
  if (I === null || typeof I != "object" || Array.isArray(I)) {
    Fe(O, new Error("iconTemplate did not produce a JSON object"));
    return;
  }
  return I;
}
function Tt(O, ...D) {
  const S = De(Object.assign({}, O));
  let I;
  if (!S.icon) {
    const E = D.reduce(
      (u, _) => {
        if (u) return u;
        const m = _.iconTemplate, w = m ? Lt(m, S) : void 0;
        if (w)
          return w;
        if (_.icon)
          return {
            icon: _.icon,
            selectedIcon: _.selectedIcon
          };
      },
      void 0
    );
    E && (S.icon = E.icon, S.selectedIcon = E.selectedIcon, I = E.iconAnimation);
  }
  let T;
  try {
    T = D[0]?.iconAnimation;
  } catch {
    T = void 0;
  }
  const g = bt(S.iconAnimation, I, T);
  return g === void 0 ? delete S.iconAnimation : S.iconAnimation = g, S;
}
function St(O, ...D) {
  const S = De(O);
  return S.html ? S : D.reduce((I, T) => {
    if (I) return I;
    const g = T.poiTemplate;
    if (g) {
      const E = Ve("poiTemplate", g, S);
      return E === void 0 ? void 0 : (S.html = E, S.poiStyle = S.poiStyle || T.poiStyle, S);
    }
  }, void 0) || S;
}
function At(O, ...D) {
  const S = Tt(O, ...D);
  return St(S, ...D);
}
export {
  At as applyPoiTemplates,
  St as createHtmlFromTemplate,
  Tt as createIconSet
};
//# sourceMappingURL=maplat_core_template.js.map
