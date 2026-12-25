function it(E) {
  return E && E.__esModule && Object.prototype.hasOwnProperty.call(E, "default") ? E.default : E;
}
var Ne = { exports: {} }, rt = Ne.exports, Re;
function ot() {
  return Re || (Re = 1, (function(E, j) {
    (function(O, C) {
      E.exports = C();
    })(typeof self < "u" ? self : rt, function() {
      return (
        /******/
        (function(O) {
          var C = {};
          function L(d) {
            if (C[d])
              return C[d].exports;
            var k = C[d] = {
              /******/
              i: d,
              /******/
              l: !1,
              /******/
              exports: {}
              /******/
            };
            return O[d].call(k.exports, k, k.exports, L), k.l = !0, k.exports;
          }
          return L.m = O, L.c = C, L.d = function(d, k, c) {
            L.o(d, k) || Object.defineProperty(d, k, {
              /******/
              configurable: !1,
              /******/
              enumerable: !0,
              /******/
              get: c
              /******/
            });
          }, L.n = function(d) {
            var k = d && d.__esModule ? (
              /******/
              (function() {
                return d.default;
              })
            ) : (
              /******/
              (function() {
                return d;
              })
            );
            return L.d(k, "a", k), k;
          }, L.o = function(d, k) {
            return Object.prototype.hasOwnProperty.call(d, k);
          }, L.p = "", L(L.s = 11);
        })([
          /* 0 */
          /***/
          (function(O, m, L) {
            var d = Array.prototype, k = Object.prototype, c = {
              "&": "&amp;",
              '"': "&quot;",
              "'": "&#39;",
              "<": "&lt;",
              ">": "&gt;",
              "\\": "&#92;"
            }, v = /[&"'<>\\]/g, m = O.exports = {};
            function x(_, R) {
              return k.hasOwnProperty.call(_, R);
            }
            m.hasOwnProp = x;
            function M(_) {
              return c[_];
            }
            function B(_, R, K) {
              if (K.Update || (K = new m.TemplateError(K)), K.Update(_), !R) {
                var D = K;
                K = new Error(D.message), K.name = D.name;
              }
              return K;
            }
            m._prettifyError = B;
            function P(_, R, K) {
              var D, Z;
              _ instanceof Error && (Z = _, _ = Z.name + ": " + Z.message), Object.setPrototypeOf ? (D = new Error(_), Object.setPrototypeOf(D, P.prototype)) : (D = this, Object.defineProperty(D, "message", {
                enumerable: !1,
                writable: !0,
                value: _
              })), Object.defineProperty(D, "name", {
                value: "Template render error"
              }), Error.captureStackTrace && Error.captureStackTrace(D, this.constructor);
              var X;
              if (Z) {
                var Q = Object.getOwnPropertyDescriptor(Z, "stack");
                X = Q && (Q.get || function() {
                  return Q.value;
                }), X || (X = function() {
                  return Z.stack;
                });
              } else {
                var le = new Error(_).stack;
                X = function() {
                  return le;
                };
              }
              return Object.defineProperty(D, "stack", {
                get: function() {
                  return X.call(D);
                }
              }), Object.defineProperty(D, "cause", {
                value: Z
              }), D.lineno = R, D.colno = K, D.firstUpdate = !0, D.Update = function(oe) {
                var ee = "(" + (oe || "unknown path") + ")";
                return this.firstUpdate && (this.lineno && this.colno ? ee += " [Line " + this.lineno + ", Column " + this.colno + "]" : this.lineno && (ee += " [Line " + this.lineno + "]")), ee += `
 `, this.firstUpdate && (ee += " "), this.message = ee + (this.message || ""), this.firstUpdate = !1, this;
              }, D;
            }
            Object.setPrototypeOf ? Object.setPrototypeOf(P.prototype, Error.prototype) : P.prototype = Object.create(Error.prototype, {
              constructor: {
                value: P
              }
            }), m.TemplateError = P;
            function w(_) {
              return _.replace(v, M);
            }
            m.escape = w;
            function t(_) {
              return k.toString.call(_) === "[object Function]";
            }
            m.isFunction = t;
            function n(_) {
              return k.toString.call(_) === "[object Array]";
            }
            m.isArray = n;
            function a(_) {
              return k.toString.call(_) === "[object String]";
            }
            m.isString = a;
            function o(_) {
              return k.toString.call(_) === "[object Object]";
            }
            m.isObject = o;
            function b(_) {
              return _ ? typeof _ == "string" ? _.split(".") : [_] : [];
            }
            function u(_) {
              var R = b(_);
              return function(K) {
                for (var D = K, Z = 0; Z < R.length; Z++) {
                  var X = R[Z];
                  if (x(D, X))
                    D = D[X];
                  else
                    return;
                }
                return D;
              };
            }
            m.getAttrGetter = u;
            function e(_, R, K) {
              for (var D = {}, Z = t(R) ? R : u(R), X = 0; X < _.length; X++) {
                var Q = _[X], le = Z(Q, X);
                if (le === void 0 && K === !0)
                  throw new TypeError('groupby: attribute "' + R + '" resolved to undefined');
                (D[le] || (D[le] = [])).push(Q);
              }
              return D;
            }
            m.groupBy = e;
            function i(_) {
              return Array.prototype.slice.call(_);
            }
            m.toArray = i;
            function r(_) {
              var R = [];
              if (!_)
                return R;
              for (var K = _.length, D = i(arguments).slice(1), Z = -1; ++Z < K; )
                T(D, _[Z]) === -1 && R.push(_[Z]);
              return R;
            }
            m.without = r;
            function p(_, R) {
              for (var K = "", D = 0; D < R; D++)
                K += _;
              return K;
            }
            m.repeat = p;
            function l(_, R, K) {
              if (_ != null) {
                if (d.forEach && _.forEach === d.forEach)
                  _.forEach(R, K);
                else if (_.length === +_.length)
                  for (var D = 0, Z = _.length; D < Z; D++)
                    R.call(K, _[D], D, _);
              }
            }
            m.each = l;
            function s(_, R) {
              var K = [];
              if (_ == null)
                return K;
              if (d.map && _.map === d.map)
                return _.map(R);
              for (var D = 0; D < _.length; D++)
                K[K.length] = R(_[D], D);
              return _.length === +_.length && (K.length = _.length), K;
            }
            m.map = s;
            function f(_, R, K) {
              var D = -1;
              function Z() {
                D++, D < _.length ? R(_[D], D, Z, K) : K();
              }
              Z();
            }
            m.asyncIter = f;
            function h(_, R, K) {
              var D = A(_ || {}), Z = D.length, X = -1;
              function Q() {
                X++;
                var le = D[X];
                X < Z ? R(le, _[le], X, Z, Q) : K();
              }
              Q();
            }
            m.asyncFor = h;
            function T(_, R, K) {
              return Array.prototype.indexOf.call(_ || [], R, K);
            }
            m.indexOf = T;
            function A(_) {
              var R = [];
              for (var K in _)
                x(_, K) && R.push(K);
              return R;
            }
            m.keys = A;
            function F(_) {
              return A(_).map(function(R) {
                return [R, _[R]];
              });
            }
            m._entries = F;
            function I(_) {
              return A(_).map(function(R) {
                return _[R];
              });
            }
            m._values = I;
            function y(_, R) {
              return _ = _ || {}, A(R).forEach(function(K) {
                _[K] = R[K];
              }), _;
            }
            m._assign = m.extend = y;
            function S(_, R) {
              if (n(R) || a(R))
                return R.indexOf(_) !== -1;
              if (o(R))
                return _ in R;
              throw new Error('Cannot use "in" operator to search for "' + _ + '" in unexpected types.');
            }
            m.inOperator = S;
          }),
          /* 1 */
          /***/
          (function(O, C, L) {
            function d(a, o) {
              for (var b = 0; b < o.length; b++) {
                var u = o[b];
                u.enumerable = u.enumerable || !1, u.configurable = !0, "value" in u && (u.writable = !0), Object.defineProperty(a, c(u.key), u);
              }
            }
            function k(a, o, b) {
              return o && d(a.prototype, o), Object.defineProperty(a, "prototype", { writable: !1 }), a;
            }
            function c(a) {
              var o = v(a, "string");
              return typeof o == "symbol" ? o : String(o);
            }
            function v(a, o) {
              if (typeof a != "object" || a === null) return a;
              var b = a[Symbol.toPrimitive];
              if (b !== void 0) {
                var u = b.call(a, o);
                if (typeof u != "object") return u;
                throw new TypeError("@@toPrimitive must return a primitive value.");
              }
              return String(a);
            }
            function m(a, o) {
              a.prototype = Object.create(o.prototype), a.prototype.constructor = a, x(a, o);
            }
            function x(a, o) {
              return x = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(b, u) {
                return b.__proto__ = u, b;
              }, x(a, o);
            }
            var M = L(16), B = L(0);
            function P(a, o) {
              return typeof a != "function" || typeof o != "function" ? o : function() {
                var b = this.parent;
                this.parent = a;
                var u = o.apply(this, arguments);
                return this.parent = b, u;
              };
            }
            function w(a, o, b) {
              b = b || {}, B.keys(b).forEach(function(e) {
                b[e] = P(a.prototype[e], b[e]);
              });
              var u = /* @__PURE__ */ (function(e) {
                m(i, e);
                function i() {
                  return e.apply(this, arguments) || this;
                }
                return k(i, [{
                  key: "typename",
                  get: function() {
                    return o;
                  }
                }]), i;
              })(a);
              return B._assign(u.prototype, b), u;
            }
            var t = /* @__PURE__ */ (function() {
              function a() {
                this.init.apply(this, arguments);
              }
              var o = a.prototype;
              return o.init = function() {
              }, a.extend = function(b, u) {
                return typeof b == "object" && (u = b, b = "anonymous"), w(this, b, u);
              }, k(a, [{
                key: "typename",
                get: function() {
                  return this.constructor.name;
                }
              }]), a;
            })(), n = /* @__PURE__ */ (function(a) {
              m(o, a);
              function o() {
                var u, e;
                return e = a.call(this) || this, (u = e).init.apply(u, arguments), e;
              }
              var b = o.prototype;
              return b.init = function() {
              }, o.extend = function(u, e) {
                return typeof u == "object" && (e = u, u = "anonymous"), w(this, u, e);
              }, k(o, [{
                key: "typename",
                get: function() {
                  return this.constructor.name;
                }
              }]), o;
            })(M);
            O.exports = {
              Obj: t,
              EmitterObj: n
            };
          }),
          /* 2 */
          /***/
          (function(O, C, L) {
            var d = L(0), k = Array.from, c = typeof Symbol == "function" && Symbol.iterator && typeof k == "function", v = /* @__PURE__ */ (function() {
              function s(h, T) {
                this.variables = /* @__PURE__ */ Object.create(null), this.parent = h, this.topLevel = !1, this.isolateWrites = T;
              }
              var f = s.prototype;
              return f.set = function(h, T, A) {
                var F = h.split("."), I = this.variables, y = this;
                if (A && (y = this.resolve(F[0], !0))) {
                  y.set(h, T);
                  return;
                }
                for (var S = 0; S < F.length - 1; S++) {
                  var _ = F[S];
                  I[_] || (I[_] = {}), I = I[_];
                }
                I[F[F.length - 1]] = T;
              }, f.get = function(h) {
                var T = this.variables[h];
                return T !== void 0 ? T : null;
              }, f.lookup = function(h) {
                var T = this.parent, A = this.variables[h];
                return A !== void 0 ? A : T && T.lookup(h);
              }, f.resolve = function(h, T) {
                var A = T && this.isolateWrites ? void 0 : this.parent, F = this.variables[h];
                return F !== void 0 ? this : A && A.resolve(h);
              }, f.push = function(h) {
                return new s(this, h);
              }, f.pop = function() {
                return this.parent;
              }, s;
            })();
            function m(s, f, h) {
              return function() {
                for (var T = arguments.length, A = new Array(T), F = 0; F < T; F++)
                  A[F] = arguments[F];
                var I = P(A), y, S = B(A);
                if (I > s.length)
                  y = A.slice(0, s.length), A.slice(y.length, I).forEach(function(K, D) {
                    D < f.length && (S[f[D]] = K);
                  }), y.push(S);
                else if (I < s.length) {
                  y = A.slice(0, I);
                  for (var _ = I; _ < s.length; _++) {
                    var R = s[_];
                    y.push(S[R]), delete S[R];
                  }
                  y.push(S);
                } else
                  y = A;
                return h.apply(this, y);
              };
            }
            function x(s) {
              return s.__keywords = !0, s;
            }
            function M(s) {
              return s && Object.prototype.hasOwnProperty.call(s, "__keywords");
            }
            function B(s) {
              var f = s.length;
              if (f) {
                var h = s[f - 1];
                if (M(h))
                  return h;
              }
              return {};
            }
            function P(s) {
              var f = s.length;
              if (f === 0)
                return 0;
              var h = s[f - 1];
              return M(h) ? f - 1 : f;
            }
            function w(s) {
              if (typeof s != "string")
                return s;
              this.val = s, this.length = s.length;
            }
            w.prototype = Object.create(String.prototype, {
              length: {
                writable: !0,
                configurable: !0,
                value: 0
              }
            }), w.prototype.valueOf = function() {
              return this.val;
            }, w.prototype.toString = function() {
              return this.val;
            };
            function t(s, f) {
              return s instanceof w ? new w(f) : f.toString();
            }
            function n(s) {
              var f = typeof s;
              return f === "string" ? new w(s) : f !== "function" ? s : function(h) {
                var T = s.apply(this, arguments);
                return typeof T == "string" ? new w(T) : T;
              };
            }
            function a(s, f) {
              return s = s ?? "", f && !(s instanceof w) && (s = d.escape(s.toString())), s;
            }
            function o(s, f, h) {
              if (s == null)
                throw new d.TemplateError("attempted to output null or undefined value", f + 1, h + 1);
              return s;
            }
            function b(s, f) {
              if (s != null)
                return typeof s[f] == "function" ? function() {
                  for (var h = arguments.length, T = new Array(h), A = 0; A < h; A++)
                    T[A] = arguments[A];
                  return s[f].apply(s, T);
                } : s[f];
            }
            function u(s, f, h, T) {
              if (s) {
                if (typeof s != "function")
                  throw new Error("Unable to call `" + f + "`, which is not a function");
              } else throw new Error("Unable to call `" + f + "`, which is undefined or falsey");
              return s.apply(h, T);
            }
            function e(s, f, h) {
              var T = f.lookup(h);
              return T !== void 0 ? T : s.lookup(h);
            }
            function i(s, f, h) {
              return s.lineno ? s : new d.TemplateError(s, f, h);
            }
            function r(s, f, h, T) {
              if (d.isArray(s)) {
                var A = s.length;
                d.asyncIter(s, function(F, I, y) {
                  switch (f) {
                    case 1:
                      h(F, I, A, y);
                      break;
                    case 2:
                      h(F[0], F[1], I, A, y);
                      break;
                    case 3:
                      h(F[0], F[1], F[2], I, A, y);
                      break;
                    default:
                      F.push(I, A, y), h.apply(this, F);
                  }
                }, T);
              } else
                d.asyncFor(s, function(F, I, y, S, _) {
                  h(F, I, y, S, _);
                }, T);
            }
            function p(s, f, h, T) {
              var A = 0, F, I;
              function y(Z, X) {
                A++, I[Z] = X, A === F && T(null, I.join(""));
              }
              if (d.isArray(s))
                if (F = s.length, I = new Array(F), F === 0)
                  T(null, "");
                else
                  for (var S = 0; S < s.length; S++) {
                    var _ = s[S];
                    switch (f) {
                      case 1:
                        h(_, S, F, y);
                        break;
                      case 2:
                        h(_[0], _[1], S, F, y);
                        break;
                      case 3:
                        h(_[0], _[1], _[2], S, F, y);
                        break;
                      default:
                        _.push(S, F, y), h.apply(this, _);
                    }
                  }
              else {
                var R = d.keys(s || {});
                if (F = R.length, I = new Array(F), F === 0)
                  T(null, "");
                else
                  for (var K = 0; K < R.length; K++) {
                    var D = R[K];
                    h(D, s[D], K, F, y);
                  }
              }
            }
            function l(s) {
              return typeof s != "object" || s === null || d.isArray(s) ? s : c && Symbol.iterator in s ? k(s) : s;
            }
            O.exports = {
              Frame: v,
              makeMacro: m,
              makeKeywordArgs: x,
              numArgs: P,
              suppressValue: a,
              ensureDefined: o,
              memberLookup: b,
              contextOrFrameLookup: e,
              callWrap: u,
              handleError: i,
              isArray: d.isArray,
              keys: d.keys,
              SafeString: w,
              copySafeness: t,
              markSafe: n,
              asyncEach: r,
              asyncAll: p,
              inOperator: d.inOperator,
              fromIterator: l
            };
          }),
          /* 3 */
          /***/
          (function(O, C, L) {
            function d(z, J) {
              for (var ie = 0; ie < J.length; ie++) {
                var te = J[ie];
                te.enumerable = te.enumerable || !1, te.configurable = !0, "value" in te && (te.writable = !0), Object.defineProperty(z, c(te.key), te);
              }
            }
            function k(z, J, ie) {
              return J && d(z.prototype, J), Object.defineProperty(z, "prototype", { writable: !1 }), z;
            }
            function c(z) {
              var J = v(z, "string");
              return typeof J == "symbol" ? J : String(J);
            }
            function v(z, J) {
              if (typeof z != "object" || z === null) return z;
              var ie = z[Symbol.toPrimitive];
              if (ie !== void 0) {
                var te = ie.call(z, J);
                if (typeof te != "object") return te;
                throw new TypeError("@@toPrimitive must return a primitive value.");
              }
              return String(z);
            }
            function m(z, J) {
              z.prototype = Object.create(J.prototype), z.prototype.constructor = z, x(z, J);
            }
            function x(z, J) {
              return x = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(ie, te) {
                return ie.__proto__ = te, ie;
              }, x(z, J);
            }
            var M = L(1), B = M.Obj;
            function P(z, J, ie) {
              z instanceof J && ie.push(z), z instanceof w && z.findAll(J, ie);
            }
            var w = /* @__PURE__ */ (function(z) {
              m(J, z);
              function J() {
                return z.apply(this, arguments) || this;
              }
              var ie = J.prototype;
              return ie.init = function(te, re) {
                for (var ue = arguments, me = this, ge = arguments.length, et = new Array(ge > 2 ? ge - 2 : 0), ke = 2; ke < ge; ke++)
                  et[ke - 2] = arguments[ke];
                this.lineno = te, this.colno = re, this.fields.forEach(function(tt, nt) {
                  var Te = ue[nt + 2];
                  Te === void 0 && (Te = null), me[tt] = Te;
                });
              }, ie.findAll = function(te, re) {
                var ue = this;
                return re = re || [], this instanceof n ? this.children.forEach(function(me) {
                  return P(me, te, re);
                }) : this.fields.forEach(function(me) {
                  return P(ue[me], te, re);
                }), re;
              }, ie.iterFields = function(te) {
                var re = this;
                this.fields.forEach(function(ue) {
                  te(re[ue], ue);
                });
              }, J;
            })(B), t = /* @__PURE__ */ (function(z) {
              m(J, z);
              function J() {
                return z.apply(this, arguments) || this;
              }
              return k(J, [{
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
            })(w), n = /* @__PURE__ */ (function(z) {
              m(J, z);
              function J() {
                return z.apply(this, arguments) || this;
              }
              var ie = J.prototype;
              return ie.init = function(te, re, ue) {
                z.prototype.init.call(this, te, re, ue || []);
              }, ie.addChild = function(te) {
                this.children.push(te);
              }, k(J, [{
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
            })(w), a = n.extend("Root"), o = t.extend("Literal"), b = t.extend("Symbol"), u = n.extend("Group"), e = n.extend("Array"), i = w.extend("Pair", {
              fields: ["key", "value"]
            }), r = n.extend("Dict"), p = w.extend("LookupVal", {
              fields: ["target", "val"]
            }), l = w.extend("If", {
              fields: ["cond", "body", "else_"]
            }), s = l.extend("IfAsync"), f = w.extend("InlineIf", {
              fields: ["cond", "body", "else_"]
            }), h = w.extend("For", {
              fields: ["arr", "name", "body", "else_"]
            }), T = h.extend("AsyncEach"), A = h.extend("AsyncAll"), F = w.extend("Macro", {
              fields: ["name", "args", "body"]
            }), I = F.extend("Caller"), y = w.extend("Import", {
              fields: ["template", "target", "withContext"]
            }), S = /* @__PURE__ */ (function(z) {
              m(J, z);
              function J() {
                return z.apply(this, arguments) || this;
              }
              var ie = J.prototype;
              return ie.init = function(te, re, ue, me, ge) {
                z.prototype.init.call(this, te, re, ue, me || new n(), ge);
              }, k(J, [{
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
            })(w), _ = w.extend("FunCall", {
              fields: ["name", "args"]
            }), R = _.extend("Filter"), K = R.extend("FilterAsync", {
              fields: ["name", "args", "symbol"]
            }), D = r.extend("KeywordArgs"), Z = w.extend("Block", {
              fields: ["name", "body"]
            }), X = w.extend("Super", {
              fields: ["blockName", "symbol"]
            }), Q = w.extend("TemplateRef", {
              fields: ["template"]
            }), le = Q.extend("Extends"), oe = w.extend("Include", {
              fields: ["template", "ignoreMissing"]
            }), ee = w.extend("Set", {
              fields: ["targets", "value"]
            }), G = w.extend("Switch", {
              fields: ["expr", "cases", "default"]
            }), $ = w.extend("Case", {
              fields: ["cond", "body"]
            }), W = n.extend("Output"), se = w.extend("Capture", {
              fields: ["body"]
            }), fe = o.extend("TemplateData"), de = w.extend("UnaryOp", {
              fields: ["target"]
            }), ae = w.extend("BinOp", {
              fields: ["left", "right"]
            }), ye = ae.extend("In"), g = ae.extend("Is"), N = ae.extend("Or"), U = ae.extend("And"), V = de.extend("Not"), q = ae.extend("Add"), H = ae.extend("Concat"), ne = ae.extend("Sub"), Y = ae.extend("Mul"), ce = ae.extend("Div"), pe = ae.extend("FloorDiv"), he = ae.extend("Mod"), He = ae.extend("Pow"), Xe = de.extend("Neg"), Ze = de.extend("Pos"), qe = w.extend("Compare", {
              fields: ["expr", "ops"]
            }), Qe = w.extend("CompareOperand", {
              fields: ["expr", "type"]
            }), Le = w.extend("CallExtension", {
              init: function(z, J, ie, te) {
                this.parent(), this.extName = z.__name || z, this.prop = J, this.args = ie || new n(), this.contentArgs = te || [], this.autoescape = z.autoescape;
              },
              fields: ["extName", "prop", "args", "contentArgs"]
            }), Ye = Le.extend("CallExtensionAsync");
            function ve(z, J, ie) {
              var te = z.split(`
`);
              te.forEach(function(re, ue) {
                re && (ie && ue > 0 || !ie) && process.stdout.write(" ".repeat(J));
                var me = ue === te.length - 1 ? "" : `
`;
                process.stdout.write("" + re + me);
              });
            }
            function _e(z, J) {
              if (J = J || 0, ve(z.typename + ": ", J), z instanceof n)
                ve(`
`), z.children.forEach(function(re) {
                  _e(re, J + 2);
                });
              else if (z instanceof Le)
                ve(z.extName + "." + z.prop + `
`), z.args && _e(z.args, J + 2), z.contentArgs && z.contentArgs.forEach(function(re) {
                  _e(re, J + 2);
                });
              else {
                var ie = [], te = null;
                z.iterFields(function(re, ue) {
                  re instanceof w ? ie.push([ue, re]) : (te = te || {}, te[ue] = re);
                }), te ? ve(JSON.stringify(te, null, 2) + `
`, null, !0) : ve(`
`), ie.forEach(function(re) {
                  var ue = re[0], me = re[1];
                  ve("[" + ue + "] =>", J + 2), _e(me, J + 4);
                });
              }
            }
            O.exports = {
              Node: w,
              Root: a,
              NodeList: n,
              Value: t,
              Literal: o,
              Symbol: b,
              Group: u,
              Array: e,
              Pair: i,
              Dict: r,
              Output: W,
              Capture: se,
              TemplateData: fe,
              If: l,
              IfAsync: s,
              InlineIf: f,
              For: h,
              AsyncEach: T,
              AsyncAll: A,
              Macro: F,
              Caller: I,
              Import: y,
              FromImport: S,
              FunCall: _,
              Filter: R,
              FilterAsync: K,
              KeywordArgs: D,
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
              Is: g,
              Or: N,
              And: U,
              Not: V,
              Add: q,
              Concat: H,
              Sub: ne,
              Mul: Y,
              Div: ce,
              FloorDiv: pe,
              Mod: he,
              Pow: He,
              Neg: Xe,
              Pos: Ze,
              Compare: qe,
              CompareOperand: Qe,
              CallExtension: Le,
              CallExtensionAsync: Ye,
              printNodes: _e
            };
          }),
          /* 4 */
          /***/
          (function(O, C) {
          }),
          /* 5 */
          /***/
          (function(O, C, L) {
            function d(o, b) {
              o.prototype = Object.create(b.prototype), o.prototype.constructor = o, k(o, b);
            }
            function k(o, b) {
              return k = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(u, e) {
                return u.__proto__ = e, u;
              }, k(o, b);
            }
            var c = L(8), v = L(17), m = L(3), x = L(0), M = x.TemplateError, B = L(2), P = B.Frame, w = L(1), t = w.Obj, n = {
              "==": "==",
              "===": "===",
              "!=": "!=",
              "!==": "!==",
              "<": "<",
              ">": ">",
              "<=": "<=",
              ">=": ">="
            }, a = /* @__PURE__ */ (function(o) {
              d(b, o);
              function b() {
                return o.apply(this, arguments) || this;
              }
              var u = b.prototype;
              return u.init = function(e, i) {
                this.templateName = e, this.codebuf = [], this.lastId = 0, this.buffer = null, this.bufferStack = [], this._scopeClosers = "", this.inBlock = !1, this.throwOnUndefined = i;
              }, u.fail = function(e, i, r) {
                throw i !== void 0 && (i += 1), r !== void 0 && (r += 1), new M(e, i, r);
              }, u._pushBuffer = function() {
                var e = this._tmpid();
                return this.bufferStack.push(this.buffer), this.buffer = e, this._emit("var " + this.buffer + ' = "";'), e;
              }, u._popBuffer = function() {
                this.buffer = this.bufferStack.pop();
              }, u._emit = function(e) {
                this.codebuf.push(e);
              }, u._emitLine = function(e) {
                this._emit(e + `
`);
              }, u._emitLines = function() {
                for (var e = this, i = arguments.length, r = new Array(i), p = 0; p < i; p++)
                  r[p] = arguments[p];
                r.forEach(function(l) {
                  return e._emitLine(l);
                });
              }, u._emitFuncBegin = function(e, i) {
                this.buffer = "output", this._scopeClosers = "", this._emitLine("function " + i + "(env, context, frame, runtime, cb) {"), this._emitLine("var lineno = " + e.lineno + ";"), this._emitLine("var colno = " + e.colno + ";"), this._emitLine("var " + this.buffer + ' = "";'), this._emitLine("try {");
              }, u._emitFuncEnd = function(e) {
                e || this._emitLine("cb(null, " + this.buffer + ");"), this._closeScopeLevels(), this._emitLine("} catch (e) {"), this._emitLine("  cb(runtime.handleError(e, lineno, colno));"), this._emitLine("}"), this._emitLine("}"), this.buffer = null;
              }, u._addScopeLevel = function() {
                this._scopeClosers += "})";
              }, u._closeScopeLevels = function() {
                this._emitLine(this._scopeClosers + ";"), this._scopeClosers = "";
              }, u._withScopedSyntax = function(e) {
                var i = this._scopeClosers;
                this._scopeClosers = "", e.call(this), this._closeScopeLevels(), this._scopeClosers = i;
              }, u._makeCallback = function(e) {
                var i = this._tmpid();
                return "function(" + i + (e ? "," + e : "") + `) {
if(` + i + ") { cb(" + i + "); return; }";
              }, u._tmpid = function() {
                return this.lastId++, "t_" + this.lastId;
              }, u._templateName = function() {
                return this.templateName == null ? "undefined" : JSON.stringify(this.templateName);
              }, u._compileChildren = function(e, i) {
                var r = this;
                e.children.forEach(function(p) {
                  r.compile(p, i);
                });
              }, u._compileAggregate = function(e, i, r, p) {
                var l = this;
                r && this._emit(r), e.children.forEach(function(s, f) {
                  f > 0 && l._emit(","), l.compile(s, i);
                }), p && this._emit(p);
              }, u._compileExpression = function(e, i) {
                this.assertType(e, m.Literal, m.Symbol, m.Group, m.Array, m.Dict, m.FunCall, m.Caller, m.Filter, m.LookupVal, m.Compare, m.InlineIf, m.In, m.Is, m.And, m.Or, m.Not, m.Add, m.Concat, m.Sub, m.Mul, m.Div, m.FloorDiv, m.Mod, m.Pow, m.Neg, m.Pos, m.Compare, m.NodeList), this.compile(e, i);
              }, u.assertType = function(e) {
                for (var i = arguments.length, r = new Array(i > 1 ? i - 1 : 0), p = 1; p < i; p++)
                  r[p - 1] = arguments[p];
                r.some(function(l) {
                  return e instanceof l;
                }) || this.fail("assertType: invalid type: " + e.typename, e.lineno, e.colno);
              }, u.compileCallExtension = function(e, i, r) {
                var p = this, l = e.args, s = e.contentArgs, f = typeof e.autoescape == "boolean" ? e.autoescape : !0;
                if (r || this._emit(this.buffer + " += runtime.suppressValue("), this._emit('env.getExtension("' + e.extName + '")["' + e.prop + '"]('), this._emit("context"), (l || s) && this._emit(","), l && (l instanceof m.NodeList || this.fail("compileCallExtension: arguments must be a NodeList, use `parser.parseSignature`"), l.children.forEach(function(T, A) {
                  p._compileExpression(T, i), (A !== l.children.length - 1 || s.length) && p._emit(",");
                })), s.length && s.forEach(function(T, A) {
                  if (A > 0 && p._emit(","), T) {
                    p._emitLine("function(cb) {"), p._emitLine("if(!cb) { cb = function(err) { if(err) { throw err; }}}");
                    var F = p._pushBuffer();
                    p._withScopedSyntax(function() {
                      p.compile(T, i), p._emitLine("cb(null, " + F + ");");
                    }), p._popBuffer(), p._emitLine("return " + F + ";"), p._emitLine("}");
                  } else
                    p._emit("null");
                }), r) {
                  var h = this._tmpid();
                  this._emitLine(", " + this._makeCallback(h)), this._emitLine(this.buffer + " += runtime.suppressValue(" + h + ", " + f + " && env.opts.autoescape);"), this._addScopeLevel();
                } else
                  this._emit(")"), this._emit(", " + f + ` && env.opts.autoescape);
`);
              }, u.compileCallExtensionAsync = function(e, i) {
                this.compileCallExtension(e, i, !0);
              }, u.compileNodeList = function(e, i) {
                this._compileChildren(e, i);
              }, u.compileLiteral = function(e) {
                if (typeof e.value == "string") {
                  var i = e.value.replace(/\\/g, "\\\\");
                  i = i.replace(/"/g, '\\"'), i = i.replace(/\n/g, "\\n"), i = i.replace(/\r/g, "\\r"), i = i.replace(/\t/g, "\\t"), i = i.replace(/\u2028/g, "\\u2028"), this._emit('"' + i + '"');
                } else e.value === null ? this._emit("null") : this._emit(e.value.toString());
              }, u.compileSymbol = function(e, i) {
                var r = e.value, p = i.lookup(r);
                p ? this._emit(p) : this._emit('runtime.contextOrFrameLookup(context, frame, "' + r + '")');
              }, u.compileGroup = function(e, i) {
                this._compileAggregate(e, i, "(", ")");
              }, u.compileArray = function(e, i) {
                this._compileAggregate(e, i, "[", "]");
              }, u.compileDict = function(e, i) {
                this._compileAggregate(e, i, "{", "}");
              }, u.compilePair = function(e, i) {
                var r = e.key, p = e.value;
                r instanceof m.Symbol ? r = new m.Literal(r.lineno, r.colno, r.value) : r instanceof m.Literal && typeof r.value == "string" || this.fail("compilePair: Dict keys must be strings or names", r.lineno, r.colno), this.compile(r, i), this._emit(": "), this._compileExpression(p, i);
              }, u.compileInlineIf = function(e, i) {
                this._emit("("), this.compile(e.cond, i), this._emit("?"), this.compile(e.body, i), this._emit(":"), e.else_ !== null ? this.compile(e.else_, i) : this._emit('""'), this._emit(")");
              }, u.compileIn = function(e, i) {
                this._emit("runtime.inOperator("), this.compile(e.left, i), this._emit(","), this.compile(e.right, i), this._emit(")");
              }, u.compileIs = function(e, i) {
                var r = e.right.name ? e.right.name.value : e.right.value;
                this._emit('env.getTest("' + r + '").call(context, '), this.compile(e.left, i), e.right.args && (this._emit(","), this.compile(e.right.args, i)), this._emit(") === true");
              }, u._binOpEmitter = function(e, i, r) {
                this.compile(e.left, i), this._emit(r), this.compile(e.right, i);
              }, u.compileOr = function(e, i) {
                return this._binOpEmitter(e, i, " || ");
              }, u.compileAnd = function(e, i) {
                return this._binOpEmitter(e, i, " && ");
              }, u.compileAdd = function(e, i) {
                return this._binOpEmitter(e, i, " + ");
              }, u.compileConcat = function(e, i) {
                return this._binOpEmitter(e, i, ' + "" + ');
              }, u.compileSub = function(e, i) {
                return this._binOpEmitter(e, i, " - ");
              }, u.compileMul = function(e, i) {
                return this._binOpEmitter(e, i, " * ");
              }, u.compileDiv = function(e, i) {
                return this._binOpEmitter(e, i, " / ");
              }, u.compileMod = function(e, i) {
                return this._binOpEmitter(e, i, " % ");
              }, u.compileNot = function(e, i) {
                this._emit("!"), this.compile(e.target, i);
              }, u.compileFloorDiv = function(e, i) {
                this._emit("Math.floor("), this.compile(e.left, i), this._emit(" / "), this.compile(e.right, i), this._emit(")");
              }, u.compilePow = function(e, i) {
                this._emit("Math.pow("), this.compile(e.left, i), this._emit(", "), this.compile(e.right, i), this._emit(")");
              }, u.compileNeg = function(e, i) {
                this._emit("-"), this.compile(e.target, i);
              }, u.compilePos = function(e, i) {
                this._emit("+"), this.compile(e.target, i);
              }, u.compileCompare = function(e, i) {
                var r = this;
                this.compile(e.expr, i), e.ops.forEach(function(p) {
                  r._emit(" " + n[p.type] + " "), r.compile(p.expr, i);
                });
              }, u.compileLookupVal = function(e, i) {
                this._emit("runtime.memberLookup(("), this._compileExpression(e.target, i), this._emit("),"), this._compileExpression(e.val, i), this._emit(")");
              }, u._getNodeName = function(e) {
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
              }, u.compileFunCall = function(e, i) {
                this._emit("(lineno = " + e.lineno + ", colno = " + e.colno + ", "), this._emit("runtime.callWrap("), this._compileExpression(e.name, i), this._emit(', "' + this._getNodeName(e.name).replace(/"/g, '\\"') + '", context, '), this._compileAggregate(e.args, i, "[", "])"), this._emit(")");
              }, u.compileFilter = function(e, i) {
                var r = e.name;
                this.assertType(r, m.Symbol), this._emit('env.getFilter("' + r.value + '").call(context, '), this._compileAggregate(e.args, i), this._emit(")");
              }, u.compileFilterAsync = function(e, i) {
                var r = e.name, p = e.symbol.value;
                this.assertType(r, m.Symbol), i.set(p, p), this._emit('env.getFilter("' + r.value + '").call(context, '), this._compileAggregate(e.args, i), this._emitLine(", " + this._makeCallback(p)), this._addScopeLevel();
              }, u.compileKeywordArgs = function(e, i) {
                this._emit("runtime.makeKeywordArgs("), this.compileDict(e, i), this._emit(")");
              }, u.compileSet = function(e, i) {
                var r = this, p = [];
                e.targets.forEach(function(l) {
                  var s = l.value, f = i.lookup(s);
                  f == null && (f = r._tmpid(), r._emitLine("var " + f + ";")), p.push(f);
                }), e.value ? (this._emit(p.join(" = ") + " = "), this._compileExpression(e.value, i), this._emitLine(";")) : (this._emit(p.join(" = ") + " = "), this.compile(e.body, i), this._emitLine(";")), e.targets.forEach(function(l, s) {
                  var f = p[s], h = l.value;
                  r._emitLine('frame.set("' + h + '", ' + f + ", true);"), r._emitLine("if(frame.topLevel) {"), r._emitLine('context.setVariable("' + h + '", ' + f + ");"), r._emitLine("}"), h.charAt(0) !== "_" && (r._emitLine("if(frame.topLevel) {"), r._emitLine('context.addExport("' + h + '", ' + f + ");"), r._emitLine("}"));
                });
              }, u.compileSwitch = function(e, i) {
                var r = this;
                this._emit("switch ("), this.compile(e.expr, i), this._emit(") {"), e.cases.forEach(function(p, l) {
                  r._emit("case "), r.compile(p.cond, i), r._emit(": "), r.compile(p.body, i), p.body.children.length && r._emitLine("break;");
                }), e.default && (this._emit("default:"), this.compile(e.default, i)), this._emit("}");
              }, u.compileIf = function(e, i, r) {
                var p = this;
                this._emit("if("), this._compileExpression(e.cond, i), this._emitLine(") {"), this._withScopedSyntax(function() {
                  p.compile(e.body, i), r && p._emit("cb()");
                }), e.else_ ? (this._emitLine(`}
else {`), this._withScopedSyntax(function() {
                  p.compile(e.else_, i), r && p._emit("cb()");
                })) : r && (this._emitLine(`}
else {`), this._emit("cb()")), this._emitLine("}");
              }, u.compileIfAsync = function(e, i) {
                this._emit("(function(cb) {"), this.compileIf(e, i, !0), this._emit("})(" + this._makeCallback()), this._addScopeLevel();
              }, u._emitLoopBindings = function(e, i, r, p) {
                var l = this, s = [{
                  name: "index",
                  val: r + " + 1"
                }, {
                  name: "index0",
                  val: r
                }, {
                  name: "revindex",
                  val: p + " - " + r
                }, {
                  name: "revindex0",
                  val: p + " - " + r + " - 1"
                }, {
                  name: "first",
                  val: r + " === 0"
                }, {
                  name: "last",
                  val: r + " === " + p + " - 1"
                }, {
                  name: "length",
                  val: p
                }];
                s.forEach(function(f) {
                  l._emitLine('frame.set("loop.' + f.name + '", ' + f.val + ");");
                });
              }, u.compileFor = function(e, i) {
                var r = this, p = this._tmpid(), l = this._tmpid(), s = this._tmpid();
                if (i = i.push(), this._emitLine("frame = frame.push();"), this._emit("var " + s + " = "), this._compileExpression(e.arr, i), this._emitLine(";"), this._emit("if(" + s + ") {"), this._emitLine(s + " = runtime.fromIterator(" + s + ");"), e.name instanceof m.Array) {
                  this._emitLine("var " + p + ";"), this._emitLine("if(runtime.isArray(" + s + ")) {"), this._emitLine("var " + l + " = " + s + ".length;"), this._emitLine("for(" + p + "=0; " + p + " < " + s + ".length; " + p + "++) {"), e.name.children.forEach(function(y, S) {
                    var _ = r._tmpid();
                    r._emitLine("var " + _ + " = " + s + "[" + p + "][" + S + "];"), r._emitLine('frame.set("' + y + '", ' + s + "[" + p + "][" + S + "]);"), i.set(e.name.children[S].value, _);
                  }), this._emitLoopBindings(e, s, p, l), this._withScopedSyntax(function() {
                    r.compile(e.body, i);
                  }), this._emitLine("}"), this._emitLine("} else {");
                  var f = e.name.children, h = f[0], T = f[1], A = this._tmpid(), F = this._tmpid();
                  i.set(h.value, A), i.set(T.value, F), this._emitLine(p + " = -1;"), this._emitLine("var " + l + " = runtime.keys(" + s + ").length;"), this._emitLine("for(var " + A + " in " + s + ") {"), this._emitLine(p + "++;"), this._emitLine("var " + F + " = " + s + "[" + A + "];"), this._emitLine('frame.set("' + h.value + '", ' + A + ");"), this._emitLine('frame.set("' + T.value + '", ' + F + ");"), this._emitLoopBindings(e, s, p, l), this._withScopedSyntax(function() {
                    r.compile(e.body, i);
                  }), this._emitLine("}"), this._emitLine("}");
                } else {
                  var I = this._tmpid();
                  i.set(e.name.value, I), this._emitLine("var " + l + " = " + s + ".length;"), this._emitLine("for(var " + p + "=0; " + p + " < " + s + ".length; " + p + "++) {"), this._emitLine("var " + I + " = " + s + "[" + p + "];"), this._emitLine('frame.set("' + e.name.value + '", ' + I + ");"), this._emitLoopBindings(e, s, p, l), this._withScopedSyntax(function() {
                    r.compile(e.body, i);
                  }), this._emitLine("}");
                }
                this._emitLine("}"), e.else_ && (this._emitLine("if (!" + l + ") {"), this.compile(e.else_, i), this._emitLine("}")), this._emitLine("frame = frame.pop();");
              }, u._compileAsyncLoop = function(e, i, r) {
                var p = this, l = this._tmpid(), s = this._tmpid(), f = this._tmpid(), h = r ? "asyncAll" : "asyncEach";
                if (i = i.push(), this._emitLine("frame = frame.push();"), this._emit("var " + f + " = runtime.fromIterator("), this._compileExpression(e.arr, i), this._emitLine(");"), e.name instanceof m.Array) {
                  var T = e.name.children.length;
                  this._emit("runtime." + h + "(" + f + ", " + T + ", function("), e.name.children.forEach(function(I) {
                    p._emit(I.value + ",");
                  }), this._emit(l + "," + s + ",next) {"), e.name.children.forEach(function(I) {
                    var y = I.value;
                    i.set(y, y), p._emitLine('frame.set("' + y + '", ' + y + ");");
                  });
                } else {
                  var A = e.name.value;
                  this._emitLine("runtime." + h + "(" + f + ", 1, function(" + A + ", " + l + ", " + s + ",next) {"), this._emitLine('frame.set("' + A + '", ' + A + ");"), i.set(A, A);
                }
                this._emitLoopBindings(e, f, l, s), this._withScopedSyntax(function() {
                  var I;
                  r && (I = p._pushBuffer()), p.compile(e.body, i), p._emitLine("next(" + l + (I ? "," + I : "") + ");"), r && p._popBuffer();
                });
                var F = this._tmpid();
                this._emitLine("}, " + this._makeCallback(F)), this._addScopeLevel(), r && this._emitLine(this.buffer + " += " + F + ";"), e.else_ && (this._emitLine("if (!" + f + ".length) {"), this.compile(e.else_, i), this._emitLine("}")), this._emitLine("frame = frame.pop();");
              }, u.compileAsyncEach = function(e, i) {
                this._compileAsyncLoop(e, i);
              }, u.compileAsyncAll = function(e, i) {
                this._compileAsyncLoop(e, i, !0);
              }, u._compileMacro = function(e, i) {
                var r = this, p = [], l = null, s = "macro_" + this._tmpid(), f = i !== void 0;
                e.args.children.forEach(function(y, S) {
                  S === e.args.children.length - 1 && y instanceof m.Dict ? l = y : (r.assertType(y, m.Symbol), p.push(y));
                });
                var h = [].concat(p.map(function(y) {
                  return "l_" + y.value;
                }), ["kwargs"]), T = p.map(function(y) {
                  return '"' + y.value + '"';
                }), A = (l && l.children || []).map(function(y) {
                  return '"' + y.key.value + '"';
                }), F;
                f ? F = i.push(!0) : F = new P(), this._emitLines("var " + s + " = runtime.makeMacro(", "[" + T.join(", ") + "], ", "[" + A.join(", ") + "], ", "function (" + h.join(", ") + ") {", "var callerFrame = frame;", "frame = " + (f ? "frame.push(true);" : "new runtime.Frame();"), "kwargs = kwargs || {};", 'if (Object.prototype.hasOwnProperty.call(kwargs, "caller")) {', 'frame.set("caller", kwargs.caller); }'), p.forEach(function(y) {
                  r._emitLine('frame.set("' + y.value + '", l_' + y.value + ");"), F.set(y.value, "l_" + y.value);
                }), l && l.children.forEach(function(y) {
                  var S = y.key.value;
                  r._emit('frame.set("' + S + '", '), r._emit('Object.prototype.hasOwnProperty.call(kwargs, "' + S + '")'), r._emit(' ? kwargs["' + S + '"] : '), r._compileExpression(y.value, F), r._emit(");");
                });
                var I = this._pushBuffer();
                return this._withScopedSyntax(function() {
                  r.compile(e.body, F);
                }), this._emitLine("frame = " + (f ? "frame.pop();" : "callerFrame;")), this._emitLine("return new runtime.SafeString(" + I + ");"), this._emitLine("});"), this._popBuffer(), s;
              }, u.compileMacro = function(e, i) {
                var r = this._compileMacro(e), p = e.name.value;
                i.set(p, r), i.parent ? this._emitLine('frame.set("' + p + '", ' + r + ");") : (e.name.value.charAt(0) !== "_" && this._emitLine('context.addExport("' + p + '");'), this._emitLine('context.setVariable("' + p + '", ' + r + ");"));
              }, u.compileCaller = function(e, i) {
                this._emit("(function (){");
                var r = this._compileMacro(e, i);
                this._emit("return " + r + ";})()");
              }, u._compileGetTemplate = function(e, i, r, p) {
                var l = this._tmpid(), s = this._templateName(), f = this._makeCallback(l), h = r ? "true" : "false", T = p ? "true" : "false";
                return this._emit("env.getTemplate("), this._compileExpression(e.template, i), this._emitLine(", " + h + ", " + s + ", " + T + ", " + f), l;
              }, u.compileImport = function(e, i) {
                var r = e.target.value, p = this._compileGetTemplate(e, i, !1, !1);
                this._addScopeLevel(), this._emitLine(p + ".getExported(" + (e.withContext ? "context.getVariables(), frame, " : "") + this._makeCallback(p)), this._addScopeLevel(), i.set(r, p), i.parent ? this._emitLine('frame.set("' + r + '", ' + p + ");") : this._emitLine('context.setVariable("' + r + '", ' + p + ");");
              }, u.compileFromImport = function(e, i) {
                var r = this, p = this._compileGetTemplate(e, i, !1, !1);
                this._addScopeLevel(), this._emitLine(p + ".getExported(" + (e.withContext ? "context.getVariables(), frame, " : "") + this._makeCallback(p)), this._addScopeLevel(), e.names.children.forEach(function(l) {
                  var s, f, h = r._tmpid();
                  l instanceof m.Pair ? (s = l.key.value, f = l.value.value) : (s = l.value, f = s), r._emitLine("if(Object.prototype.hasOwnProperty.call(" + p + ', "' + s + '")) {'), r._emitLine("var " + h + " = " + p + "." + s + ";"), r._emitLine("} else {"), r._emitLine(`cb(new Error("cannot import '` + s + `'")); return;`), r._emitLine("}"), i.set(f, h), i.parent ? r._emitLine('frame.set("' + f + '", ' + h + ");") : r._emitLine('context.setVariable("' + f + '", ' + h + ");");
                });
              }, u.compileBlock = function(e) {
                var i = this._tmpid();
                this.inBlock || this._emit('(parentTemplate ? function(e, c, f, r, cb) { cb(""); } : '), this._emit('context.getBlock("' + e.name.value + '")'), this.inBlock || this._emit(")"), this._emitLine("(env, context, frame, runtime, " + this._makeCallback(i)), this._emitLine(this.buffer + " += " + i + ";"), this._addScopeLevel();
              }, u.compileSuper = function(e, i) {
                var r = e.blockName.value, p = e.symbol.value, l = this._makeCallback(p);
                this._emitLine('context.getSuper(env, "' + r + '", b_' + r + ", frame, runtime, " + l), this._emitLine(p + " = runtime.markSafe(" + p + ");"), this._addScopeLevel(), i.set(p, p);
              }, u.compileExtends = function(e, i) {
                var r = this._tmpid(), p = this._compileGetTemplate(e, i, !0, !1);
                this._emitLine("parentTemplate = " + p), this._emitLine("for(var " + r + " in parentTemplate.blocks) {"), this._emitLine("context.addBlock(" + r + ", parentTemplate.blocks[" + r + "]);"), this._emitLine("}"), this._addScopeLevel();
              }, u.compileInclude = function(e, i) {
                this._emitLine("var tasks = [];"), this._emitLine("tasks.push("), this._emitLine("function(callback) {");
                var r = this._compileGetTemplate(e, i, !1, e.ignoreMissing);
                this._emitLine("callback(null," + r + ");});"), this._emitLine("});");
                var p = this._tmpid();
                this._emitLine("tasks.push("), this._emitLine("function(template, callback){"), this._emitLine("template.render(context.getVariables(), frame, " + this._makeCallback(p)), this._emitLine("callback(null," + p + ");});"), this._emitLine("});"), this._emitLine("tasks.push("), this._emitLine("function(result, callback){"), this._emitLine(this.buffer + " += result;"), this._emitLine("callback(null);"), this._emitLine("});"), this._emitLine("env.waterfall(tasks, function(){"), this._addScopeLevel();
              }, u.compileTemplateData = function(e, i) {
                this.compileLiteral(e, i);
              }, u.compileCapture = function(e, i) {
                var r = this, p = this.buffer;
                this.buffer = "output", this._emitLine("(function() {"), this._emitLine('var output = "";'), this._withScopedSyntax(function() {
                  r.compile(e.body, i);
                }), this._emitLine("return output;"), this._emitLine("})()"), this.buffer = p;
              }, u.compileOutput = function(e, i) {
                var r = this, p = e.children;
                p.forEach(function(l) {
                  l instanceof m.TemplateData ? l.value && (r._emit(r.buffer + " += "), r.compileLiteral(l, i), r._emitLine(";")) : (r._emit(r.buffer + " += runtime.suppressValue("), r.throwOnUndefined && r._emit("runtime.ensureDefined("), r.compile(l, i), r.throwOnUndefined && r._emit("," + e.lineno + "," + e.colno + ")"), r._emit(`, env.opts.autoescape);
`));
                });
              }, u.compileRoot = function(e, i) {
                var r = this;
                i && this.fail("compileRoot: root node can't have frame"), i = new P(), this._emitFuncBegin(e, "root"), this._emitLine("var parentTemplate = null;"), this._compileChildren(e, i), this._emitLine("if(parentTemplate) {"), this._emitLine("parentTemplate.rootRenderFunc(env, context, frame, runtime, cb);"), this._emitLine("} else {"), this._emitLine("cb(null, " + this.buffer + ");"), this._emitLine("}"), this._emitFuncEnd(!0), this.inBlock = !0;
                var p = [], l = e.findAll(m.Block);
                l.forEach(function(s, f) {
                  var h = s.name.value;
                  if (p.indexOf(h) !== -1)
                    throw new Error('Block "' + h + '" defined more than once.');
                  p.push(h), r._emitFuncBegin(s, "b_" + h);
                  var T = new P();
                  r._emitLine("var frame = frame.push(true);"), r.compile(s.body, T), r._emitFuncEnd();
                }), this._emitLine("return {"), l.forEach(function(s, f) {
                  var h = "b_" + s.name.value;
                  r._emitLine(h + ": " + h + ",");
                }), this._emitLine(`root: root
};`);
              }, u.compile = function(e, i) {
                var r = this["compile" + e.typename];
                r ? r.call(this, e, i) : this.fail("compile: Cannot compile node: " + e.typename, e.lineno, e.colno);
              }, u.getCode = function() {
                return this.codebuf.join("");
              }, b;
            })(t);
            O.exports = {
              compile: function(o, b, u, e, i) {
                i === void 0 && (i = {});
                var r = new a(e, i.throwOnUndefined), p = (u || []).map(function(s) {
                  return s.preprocess;
                }).filter(function(s) {
                  return !!s;
                }), l = p.reduce(function(s, f) {
                  return f(s);
                }, o);
                return r.compile(v.transform(c.parse(l, u, i), b, e)), r.getCode();
              },
              Compiler: a
            };
          }),
          /* 6 */
          /***/
          (function(O, C, L) {
            function d(x, M) {
              x.prototype = Object.create(M.prototype), x.prototype.constructor = x, k(x, M);
            }
            function k(x, M) {
              return k = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(B, P) {
                return B.__proto__ = P, B;
              }, k(x, M);
            }
            var c = L(4), v = L(1), m = v.EmitterObj;
            O.exports = /* @__PURE__ */ (function(x) {
              d(M, x);
              function M() {
                return x.apply(this, arguments) || this;
              }
              var B = M.prototype;
              return B.resolve = function(P, w) {
                return c.resolve(c.dirname(P), w);
              }, B.isRelative = function(P) {
                return P.indexOf("./") === 0 || P.indexOf("../") === 0;
              }, M;
            })(m);
          }),
          /* 7 */
          /***/
          (function(O, C, L) {
            function d(A, F) {
              A.prototype = Object.create(F.prototype), A.prototype.constructor = A, k(A, F);
            }
            function k(A, F) {
              return k = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(I, y) {
                return I.__proto__ = y, I;
              }, k(A, F);
            }
            var c = L(12), v = L(15), m = L(0), x = L(5), M = L(18), B = L(10), P = B.FileSystemLoader, w = B.WebLoader, t = B.PrecompiledLoader, n = L(20), a = L(21), o = L(1), b = o.Obj, u = o.EmitterObj, e = L(2), i = e.handleError, r = e.Frame, p = L(22);
            function l(A, F, I) {
              c(function() {
                A(F, I);
              });
            }
            var s = {
              type: "code",
              obj: {
                root: function(A, F, I, y, S) {
                  try {
                    S(null, "");
                  } catch (_) {
                    S(i(_, null, null));
                  }
                }
              }
            }, f = /* @__PURE__ */ (function(A) {
              d(F, A);
              function F() {
                return A.apply(this, arguments) || this;
              }
              var I = F.prototype;
              return I.init = function(y, S) {
                var _ = this;
                S = this.opts = S || {}, this.opts.dev = !!S.dev, this.opts.autoescape = S.autoescape != null ? S.autoescape : !0, this.opts.throwOnUndefined = !!S.throwOnUndefined, this.opts.trimBlocks = !!S.trimBlocks, this.opts.lstripBlocks = !!S.lstripBlocks, this.loaders = [], y ? this.loaders = m.isArray(y) ? y : [y] : P ? this.loaders = [new P("views")] : w && (this.loaders = [new w("/views")]), typeof window < "u" && window.nunjucksPrecompiled && this.loaders.unshift(new t(window.nunjucksPrecompiled)), this._initLoaders(), this.globals = a(), this.filters = {}, this.tests = {}, this.asyncFilters = [], this.extensions = {}, this.extensionsList = [], m._entries(M).forEach(function(R) {
                  var K = R[0], D = R[1];
                  return _.addFilter(K, D);
                }), m._entries(n).forEach(function(R) {
                  var K = R[0], D = R[1];
                  return _.addTest(K, D);
                });
              }, I._initLoaders = function() {
                var y = this;
                this.loaders.forEach(function(S) {
                  S.cache = {}, typeof S.on == "function" && (S.on("update", function(_, R) {
                    S.cache[_] = null, y.emit("update", _, R, S);
                  }), S.on("load", function(_, R) {
                    y.emit("load", _, R, S);
                  }));
                });
              }, I.invalidateCache = function() {
                this.loaders.forEach(function(y) {
                  y.cache = {};
                });
              }, I.addExtension = function(y, S) {
                return S.__name = y, this.extensions[y] = S, this.extensionsList.push(S), this;
              }, I.removeExtension = function(y) {
                var S = this.getExtension(y);
                S && (this.extensionsList = m.without(this.extensionsList, S), delete this.extensions[y]);
              }, I.getExtension = function(y) {
                return this.extensions[y];
              }, I.hasExtension = function(y) {
                return !!this.extensions[y];
              }, I.addGlobal = function(y, S) {
                return this.globals[y] = S, this;
              }, I.getGlobal = function(y) {
                if (typeof this.globals[y] > "u")
                  throw new Error("global not found: " + y);
                return this.globals[y];
              }, I.addFilter = function(y, S, _) {
                var R = S;
                return _ && this.asyncFilters.push(y), this.filters[y] = R, this;
              }, I.getFilter = function(y) {
                if (!this.filters[y])
                  throw new Error("filter not found: " + y);
                return this.filters[y];
              }, I.addTest = function(y, S) {
                return this.tests[y] = S, this;
              }, I.getTest = function(y) {
                if (!this.tests[y])
                  throw new Error("test not found: " + y);
                return this.tests[y];
              }, I.resolveTemplate = function(y, S, _) {
                var R = y.isRelative && S ? y.isRelative(_) : !1;
                return R && y.resolve ? y.resolve(S, _) : _;
              }, I.getTemplate = function(y, S, _, R, K) {
                var D = this, Z = this, X = null;
                if (y && y.raw && (y = y.raw), m.isFunction(_) && (K = _, _ = null, S = S || !1), m.isFunction(S) && (K = S, S = !1), y instanceof T)
                  X = y;
                else {
                  if (typeof y != "string")
                    throw new Error("template names must be a string: " + y);
                  for (var Q = 0; Q < this.loaders.length; Q++) {
                    var le = this.loaders[Q];
                    if (X = le.cache[this.resolveTemplate(le, _, y)], X)
                      break;
                  }
                }
                if (X)
                  if (S && X.compile(), K) {
                    K(null, X);
                    return;
                  } else
                    return X;
                var oe, ee = function(G, $) {
                  if (!$ && !G && !R && (G = new Error("template not found: " + y)), G)
                    if (K) {
                      K(G);
                      return;
                    } else
                      throw G;
                  var W;
                  $ ? (W = new T($.src, D, $.path, S), $.noCache || ($.loader.cache[y] = W)) : W = new T(s, D, "", S), K ? K(null, W) : oe = W;
                };
                return m.asyncIter(this.loaders, function(G, $, W, se) {
                  function fe(de, ae) {
                    de ? se(de) : ae ? (ae.loader = G, se(null, ae)) : W();
                  }
                  y = Z.resolveTemplate(G, _, y), G.async ? G.getSource(y, fe) : fe(null, G.getSource(y));
                }, ee), oe;
              }, I.express = function(y) {
                return p(this, y);
              }, I.render = function(y, S, _) {
                m.isFunction(S) && (_ = S, S = null);
                var R = null;
                return this.getTemplate(y, function(K, D) {
                  if (K && _)
                    l(_, K);
                  else {
                    if (K)
                      throw K;
                    R = D.render(S, _);
                  }
                }), R;
              }, I.renderString = function(y, S, _, R) {
                m.isFunction(_) && (R = _, _ = {}), _ = _ || {};
                var K = new T(y, this, _.path);
                return K.render(S, R);
              }, I.waterfall = function(y, S, _) {
                return v(y, S, _);
              }, F;
            })(u), h = /* @__PURE__ */ (function(A) {
              d(F, A);
              function F() {
                return A.apply(this, arguments) || this;
              }
              var I = F.prototype;
              return I.init = function(y, S, _) {
                var R = this;
                this.env = _ || new f(), this.ctx = m.extend({}, y), this.blocks = {}, this.exported = [], m.keys(S).forEach(function(K) {
                  R.addBlock(K, S[K]);
                });
              }, I.lookup = function(y) {
                return y in this.env.globals && !(y in this.ctx) ? this.env.globals[y] : this.ctx[y];
              }, I.setVariable = function(y, S) {
                this.ctx[y] = S;
              }, I.getVariables = function() {
                return this.ctx;
              }, I.addBlock = function(y, S) {
                return this.blocks[y] = this.blocks[y] || [], this.blocks[y].push(S), this;
              }, I.getBlock = function(y) {
                if (!this.blocks[y])
                  throw new Error('unknown block "' + y + '"');
                return this.blocks[y][0];
              }, I.getSuper = function(y, S, _, R, K, D) {
                var Z = m.indexOf(this.blocks[S] || [], _), X = this.blocks[S][Z + 1], Q = this;
                if (Z === -1 || !X)
                  throw new Error('no super block available for "' + S + '"');
                X(y, Q, R, K, D);
              }, I.addExport = function(y) {
                this.exported.push(y);
              }, I.getExported = function() {
                var y = this, S = {};
                return this.exported.forEach(function(_) {
                  S[_] = y.ctx[_];
                }), S;
              }, F;
            })(b), T = /* @__PURE__ */ (function(A) {
              d(F, A);
              function F() {
                return A.apply(this, arguments) || this;
              }
              var I = F.prototype;
              return I.init = function(y, S, _, R) {
                if (this.env = S || new f(), m.isObject(y))
                  switch (y.type) {
                    case "code":
                      this.tmplProps = y.obj;
                      break;
                    case "string":
                      this.tmplStr = y.obj;
                      break;
                    default:
                      throw new Error("Unexpected template object type " + y.type + "; expected 'code', or 'string'");
                  }
                else if (m.isString(y))
                  this.tmplStr = y;
                else
                  throw new Error("src must be a string or an object describing the source");
                if (this.path = _, R)
                  try {
                    this._compile();
                  } catch (K) {
                    throw m._prettifyError(this.path, this.env.opts.dev, K);
                  }
                else
                  this.compiled = !1;
              }, I.render = function(y, S, _) {
                var R = this;
                typeof y == "function" ? (_ = y, y = {}) : typeof S == "function" && (_ = S, S = null);
                var K = !S;
                try {
                  this.compile();
                } catch (oe) {
                  var D = m._prettifyError(this.path, this.env.opts.dev, oe);
                  if (_)
                    return l(_, D);
                  throw D;
                }
                var Z = new h(y || {}, this.blocks, this.env), X = S ? S.push(!0) : new r();
                X.topLevel = !0;
                var Q = null, le = !1;
                return this.rootRenderFunc(this.env, Z, X, e, function(oe, ee) {
                  if (!(le && _ && typeof ee < "u"))
                    if (oe && (oe = m._prettifyError(R.path, R.env.opts.dev, oe), le = !0), _)
                      K ? l(_, oe, ee) : _(oe, ee);
                    else {
                      if (oe)
                        throw oe;
                      Q = ee;
                    }
                }), Q;
              }, I.getExported = function(y, S, _) {
                typeof y == "function" && (_ = y, y = {}), typeof S == "function" && (_ = S, S = null);
                try {
                  this.compile();
                } catch (D) {
                  if (_)
                    return _(D);
                  throw D;
                }
                var R = S ? S.push() : new r();
                R.topLevel = !0;
                var K = new h(y || {}, this.blocks, this.env);
                this.rootRenderFunc(this.env, K, R, e, function(D) {
                  D ? _(D, null) : _(null, K.getExported());
                });
              }, I.compile = function() {
                this.compiled || this._compile();
              }, I._compile = function() {
                var y;
                if (this.tmplProps)
                  y = this.tmplProps;
                else {
                  var S = x.compile(this.tmplStr, this.env.asyncFilters, this.env.extensionsList, this.path, this.env.opts), _ = new Function(S);
                  y = _();
                }
                this.blocks = this._getBlocks(y), this.rootRenderFunc = y.root, this.compiled = !0;
              }, I._getBlocks = function(y) {
                var S = {};
                return m.keys(y).forEach(function(_) {
                  _.slice(0, 2) === "b_" && (S[_.slice(2)] = y[_]);
                }), S;
              }, F;
            })(b);
            O.exports = {
              Environment: f,
              Template: T
            };
          }),
          /* 8 */
          /***/
          (function(O, C, L) {
            function d(B, P) {
              B.prototype = Object.create(P.prototype), B.prototype.constructor = B, k(B, P);
            }
            function k(B, P) {
              return k = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(w, t) {
                return w.__proto__ = t, w;
              }, k(B, P);
            }
            var c = L(9), v = L(3), m = L(1).Obj, x = L(0), M = /* @__PURE__ */ (function(B) {
              d(P, B);
              function P() {
                return B.apply(this, arguments) || this;
              }
              var w = P.prototype;
              return w.init = function(t) {
                this.tokens = t, this.peeked = null, this.breakOnBlocks = null, this.dropLeadingWhitespace = !1, this.extensions = [];
              }, w.nextToken = function(t) {
                var n;
                if (this.peeked)
                  if (!t && this.peeked.type === c.TOKEN_WHITESPACE)
                    this.peeked = null;
                  else
                    return n = this.peeked, this.peeked = null, n;
                if (n = this.tokens.nextToken(), !t)
                  for (; n && n.type === c.TOKEN_WHITESPACE; )
                    n = this.tokens.nextToken();
                return n;
              }, w.peekToken = function() {
                return this.peeked = this.peeked || this.nextToken(), this.peeked;
              }, w.pushToken = function(t) {
                if (this.peeked)
                  throw new Error("pushToken: can only push one token on between reads");
                this.peeked = t;
              }, w.error = function(t, n, a) {
                if (n === void 0 || a === void 0) {
                  var o = this.peekToken() || {};
                  n = o.lineno, a = o.colno;
                }
                return n !== void 0 && (n += 1), a !== void 0 && (a += 1), new x.TemplateError(t, n, a);
              }, w.fail = function(t, n, a) {
                throw this.error(t, n, a);
              }, w.skip = function(t) {
                var n = this.nextToken();
                return !n || n.type !== t ? (this.pushToken(n), !1) : !0;
              }, w.expect = function(t) {
                var n = this.nextToken();
                return n.type !== t && this.fail("expected " + t + ", got " + n.type, n.lineno, n.colno), n;
              }, w.skipValue = function(t, n) {
                var a = this.nextToken();
                return !a || a.type !== t || a.value !== n ? (this.pushToken(a), !1) : !0;
              }, w.skipSymbol = function(t) {
                return this.skipValue(c.TOKEN_SYMBOL, t);
              }, w.advanceAfterBlockEnd = function(t) {
                var n;
                return t || (n = this.peekToken(), n || this.fail("unexpected end of file"), n.type !== c.TOKEN_SYMBOL && this.fail("advanceAfterBlockEnd: expected symbol token or explicit name to be passed"), t = this.nextToken().value), n = this.nextToken(), n && n.type === c.TOKEN_BLOCK_END ? n.value.charAt(0) === "-" && (this.dropLeadingWhitespace = !0) : this.fail("expected block end in " + t + " statement"), n;
              }, w.advanceAfterVariableEnd = function() {
                var t = this.nextToken();
                t && t.type === c.TOKEN_VARIABLE_END ? this.dropLeadingWhitespace = t.value.charAt(t.value.length - this.tokens.tags.VARIABLE_END.length - 1) === "-" : (this.pushToken(t), this.fail("expected variable end"));
              }, w.parseFor = function() {
                var t = this.peekToken(), n, a;
                this.skipSymbol("for") ? (n = new v.For(t.lineno, t.colno), a = "endfor") : this.skipSymbol("asyncEach") ? (n = new v.AsyncEach(t.lineno, t.colno), a = "endeach") : this.skipSymbol("asyncAll") ? (n = new v.AsyncAll(t.lineno, t.colno), a = "endall") : this.fail("parseFor: expected for{Async}", t.lineno, t.colno), n.name = this.parsePrimary(), n.name instanceof v.Symbol || this.fail("parseFor: variable name expected for loop");
                var o = this.peekToken().type;
                if (o === c.TOKEN_COMMA) {
                  var b = n.name;
                  for (n.name = new v.Array(b.lineno, b.colno), n.name.addChild(b); this.skip(c.TOKEN_COMMA); ) {
                    var u = this.parsePrimary();
                    n.name.addChild(u);
                  }
                }
                return this.skipSymbol("in") || this.fail('parseFor: expected "in" keyword for loop', t.lineno, t.colno), n.arr = this.parseExpression(), this.advanceAfterBlockEnd(t.value), n.body = this.parseUntilBlocks(a, "else"), this.skipSymbol("else") && (this.advanceAfterBlockEnd("else"), n.else_ = this.parseUntilBlocks(a)), this.advanceAfterBlockEnd(), n;
              }, w.parseMacro = function() {
                var t = this.peekToken();
                this.skipSymbol("macro") || this.fail("expected macro");
                var n = this.parsePrimary(!0), a = this.parseSignature(), o = new v.Macro(t.lineno, t.colno, n, a);
                return this.advanceAfterBlockEnd(t.value), o.body = this.parseUntilBlocks("endmacro"), this.advanceAfterBlockEnd(), o;
              }, w.parseCall = function() {
                var t = this.peekToken();
                this.skipSymbol("call") || this.fail("expected call");
                var n = this.parseSignature(!0) || new v.NodeList(), a = this.parsePrimary();
                this.advanceAfterBlockEnd(t.value);
                var o = this.parseUntilBlocks("endcall");
                this.advanceAfterBlockEnd();
                var b = new v.Symbol(t.lineno, t.colno, "caller"), u = new v.Caller(t.lineno, t.colno, b, n, o), e = a.args.children;
                e[e.length - 1] instanceof v.KeywordArgs || e.push(new v.KeywordArgs());
                var i = e[e.length - 1];
                return i.addChild(new v.Pair(t.lineno, t.colno, b, u)), new v.Output(t.lineno, t.colno, [a]);
              }, w.parseWithContext = function() {
                var t = this.peekToken(), n = null;
                return this.skipSymbol("with") ? n = !0 : this.skipSymbol("without") && (n = !1), n !== null && (this.skipSymbol("context") || this.fail("parseFrom: expected context after with/without", t.lineno, t.colno)), n;
              }, w.parseImport = function() {
                var t = this.peekToken();
                this.skipSymbol("import") || this.fail("parseImport: expected import", t.lineno, t.colno);
                var n = this.parseExpression();
                this.skipSymbol("as") || this.fail('parseImport: expected "as" keyword', t.lineno, t.colno);
                var a = this.parseExpression(), o = this.parseWithContext(), b = new v.Import(t.lineno, t.colno, n, a, o);
                return this.advanceAfterBlockEnd(t.value), b;
              }, w.parseFrom = function() {
                var t = this.peekToken();
                this.skipSymbol("from") || this.fail("parseFrom: expected from");
                var n = this.parseExpression();
                this.skipSymbol("import") || this.fail("parseFrom: expected import", t.lineno, t.colno);
                for (var a = new v.NodeList(), o; ; ) {
                  var b = this.peekToken();
                  if (b.type === c.TOKEN_BLOCK_END) {
                    a.children.length || this.fail("parseFrom: Expected at least one import name", t.lineno, t.colno), b.value.charAt(0) === "-" && (this.dropLeadingWhitespace = !0), this.nextToken();
                    break;
                  }
                  a.children.length > 0 && !this.skip(c.TOKEN_COMMA) && this.fail("parseFrom: expected comma", t.lineno, t.colno);
                  var u = this.parsePrimary();
                  if (u.value.charAt(0) === "_" && this.fail("parseFrom: names starting with an underscore cannot be imported", u.lineno, u.colno), this.skipSymbol("as")) {
                    var e = this.parsePrimary();
                    a.addChild(new v.Pair(u.lineno, u.colno, u, e));
                  } else
                    a.addChild(u);
                  o = this.parseWithContext();
                }
                return new v.FromImport(t.lineno, t.colno, n, a, o);
              }, w.parseBlock = function() {
                var t = this.peekToken();
                this.skipSymbol("block") || this.fail("parseBlock: expected block", t.lineno, t.colno);
                var n = new v.Block(t.lineno, t.colno);
                n.name = this.parsePrimary(), n.name instanceof v.Symbol || this.fail("parseBlock: variable name expected", t.lineno, t.colno), this.advanceAfterBlockEnd(t.value), n.body = this.parseUntilBlocks("endblock"), this.skipSymbol("endblock"), this.skipSymbol(n.name.value);
                var a = this.peekToken();
                return a || this.fail("parseBlock: expected endblock, got end of file"), this.advanceAfterBlockEnd(a.value), n;
              }, w.parseExtends = function() {
                var t = "extends", n = this.peekToken();
                this.skipSymbol(t) || this.fail("parseTemplateRef: expected " + t);
                var a = new v.Extends(n.lineno, n.colno);
                return a.template = this.parseExpression(), this.advanceAfterBlockEnd(n.value), a;
              }, w.parseInclude = function() {
                var t = "include", n = this.peekToken();
                this.skipSymbol(t) || this.fail("parseInclude: expected " + t);
                var a = new v.Include(n.lineno, n.colno);
                return a.template = this.parseExpression(), this.skipSymbol("ignore") && this.skipSymbol("missing") && (a.ignoreMissing = !0), this.advanceAfterBlockEnd(n.value), a;
              }, w.parseIf = function() {
                var t = this.peekToken(), n;
                this.skipSymbol("if") || this.skipSymbol("elif") || this.skipSymbol("elseif") ? n = new v.If(t.lineno, t.colno) : this.skipSymbol("ifAsync") ? n = new v.IfAsync(t.lineno, t.colno) : this.fail("parseIf: expected if, elif, or elseif", t.lineno, t.colno), n.cond = this.parseExpression(), this.advanceAfterBlockEnd(t.value), n.body = this.parseUntilBlocks("elif", "elseif", "else", "endif");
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
              }, w.parseSet = function() {
                var t = this.peekToken();
                this.skipSymbol("set") || this.fail("parseSet: expected set", t.lineno, t.colno);
                for (var n = new v.Set(t.lineno, t.colno, []), a; (a = this.parsePrimary()) && (n.targets.push(a), !!this.skip(c.TOKEN_COMMA)); )
                  ;
                return this.skipValue(c.TOKEN_OPERATOR, "=") ? (n.value = this.parseExpression(), this.advanceAfterBlockEnd(t.value)) : this.skip(c.TOKEN_BLOCK_END) ? (n.body = new v.Capture(t.lineno, t.colno, this.parseUntilBlocks("endset")), n.value = null, this.advanceAfterBlockEnd()) : this.fail("parseSet: expected = or block end in set tag", t.lineno, t.colno), n;
              }, w.parseSwitch = function() {
                var t = "switch", n = "endswitch", a = "case", o = "default", b = this.peekToken();
                !this.skipSymbol(t) && !this.skipSymbol(a) && !this.skipSymbol(o) && this.fail('parseSwitch: expected "switch," "case" or "default"', b.lineno, b.colno);
                var u = this.parseExpression();
                this.advanceAfterBlockEnd(t), this.parseUntilBlocks(a, o, n);
                var e = this.peekToken(), i = [], r;
                do {
                  this.skipSymbol(a);
                  var p = this.parseExpression();
                  this.advanceAfterBlockEnd(t);
                  var l = this.parseUntilBlocks(a, o, n);
                  i.push(new v.Case(e.line, e.col, p, l)), e = this.peekToken();
                } while (e && e.value === a);
                switch (e.value) {
                  case o:
                    this.advanceAfterBlockEnd(), r = this.parseUntilBlocks(n), this.advanceAfterBlockEnd();
                    break;
                  case n:
                    this.advanceAfterBlockEnd();
                    break;
                  default:
                    this.fail('parseSwitch: expected "case," "default" or "endswitch," got EOF.');
                }
                return new v.Switch(b.lineno, b.colno, u, i, r);
              }, w.parseStatement = function() {
                var t = this.peekToken(), n;
                if (t.type !== c.TOKEN_SYMBOL && this.fail("tag name expected", t.lineno, t.colno), this.breakOnBlocks && x.indexOf(this.breakOnBlocks, t.value) !== -1)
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
                        if (x.indexOf(o.tags || [], t.value) !== -1)
                          return o.parse(this, v, c);
                      }
                    this.fail("unknown block tag: " + t.value, t.lineno, t.colno);
                }
                return n;
              }, w.parseRaw = function(t) {
                t = t || "raw";
                for (var n = "end" + t, a = new RegExp("([\\s\\S]*?){%\\s*(" + t + "|" + n + ")\\s*(?=%})%}"), o = 1, b = "", u = null, e = this.advanceAfterBlockEnd(); (u = this.tokens._extractRegex(a)) && o > 0; ) {
                  var i = u[0], r = u[1], p = u[2];
                  p === t ? o += 1 : p === n && (o -= 1), o === 0 ? (b += r, this.tokens.backN(i.length - r.length)) : b += i;
                }
                return new v.Output(e.lineno, e.colno, [new v.TemplateData(e.lineno, e.colno, b)]);
              }, w.parsePostfix = function(t) {
                for (var n, a = this.peekToken(); a; ) {
                  if (a.type === c.TOKEN_LEFT_PAREN)
                    t = new v.FunCall(a.lineno, a.colno, t, this.parseSignature());
                  else if (a.type === c.TOKEN_LEFT_BRACKET)
                    n = this.parseAggregate(), n.children.length > 1 && this.fail("invalid index"), t = new v.LookupVal(a.lineno, a.colno, t, n.children[0]);
                  else if (a.type === c.TOKEN_OPERATOR && a.value === ".") {
                    this.nextToken();
                    var o = this.nextToken();
                    o.type !== c.TOKEN_SYMBOL && this.fail("expected name as lookup value, got " + o.value, o.lineno, o.colno), n = new v.Literal(o.lineno, o.colno, o.value), t = new v.LookupVal(a.lineno, a.colno, t, n);
                  } else
                    break;
                  a = this.peekToken();
                }
                return t;
              }, w.parseExpression = function() {
                var t = this.parseInlineIf();
                return t;
              }, w.parseInlineIf = function() {
                var t = this.parseOr();
                if (this.skipSymbol("if")) {
                  var n = this.parseOr(), a = t;
                  t = new v.InlineIf(t.lineno, t.colno), t.body = a, t.cond = n, this.skipSymbol("else") ? t.else_ = this.parseOr() : t.else_ = null;
                }
                return t;
              }, w.parseOr = function() {
                for (var t = this.parseAnd(); this.skipSymbol("or"); ) {
                  var n = this.parseAnd();
                  t = new v.Or(t.lineno, t.colno, t, n);
                }
                return t;
              }, w.parseAnd = function() {
                for (var t = this.parseNot(); this.skipSymbol("and"); ) {
                  var n = this.parseNot();
                  t = new v.And(t.lineno, t.colno, t, n);
                }
                return t;
              }, w.parseNot = function() {
                var t = this.peekToken();
                return this.skipSymbol("not") ? new v.Not(t.lineno, t.colno, this.parseNot()) : this.parseIn();
              }, w.parseIn = function() {
                for (var t = this.parseIs(); ; ) {
                  var n = this.nextToken();
                  if (!n)
                    break;
                  var a = n.type === c.TOKEN_SYMBOL && n.value === "not";
                  if (a || this.pushToken(n), this.skipSymbol("in")) {
                    var o = this.parseIs();
                    t = new v.In(t.lineno, t.colno, t, o), a && (t = new v.Not(t.lineno, t.colno, t));
                  } else {
                    a && this.pushToken(n);
                    break;
                  }
                }
                return t;
              }, w.parseIs = function() {
                var t = this.parseCompare();
                if (this.skipSymbol("is")) {
                  var n = this.skipSymbol("not"), a = this.parseCompare();
                  t = new v.Is(t.lineno, t.colno, t, a), n && (t = new v.Not(t.lineno, t.colno, t));
                }
                return t;
              }, w.parseCompare = function() {
                for (var t = ["==", "===", "!=", "!==", "<", ">", "<=", ">="], n = this.parseConcat(), a = []; ; ) {
                  var o = this.nextToken();
                  if (o)
                    if (t.indexOf(o.value) !== -1)
                      a.push(new v.CompareOperand(o.lineno, o.colno, this.parseConcat(), o.value));
                    else {
                      this.pushToken(o);
                      break;
                    }
                  else break;
                }
                return a.length ? new v.Compare(a[0].lineno, a[0].colno, n, a) : n;
              }, w.parseConcat = function() {
                for (var t = this.parseAdd(); this.skipValue(c.TOKEN_TILDE, "~"); ) {
                  var n = this.parseAdd();
                  t = new v.Concat(t.lineno, t.colno, t, n);
                }
                return t;
              }, w.parseAdd = function() {
                for (var t = this.parseSub(); this.skipValue(c.TOKEN_OPERATOR, "+"); ) {
                  var n = this.parseSub();
                  t = new v.Add(t.lineno, t.colno, t, n);
                }
                return t;
              }, w.parseSub = function() {
                for (var t = this.parseMul(); this.skipValue(c.TOKEN_OPERATOR, "-"); ) {
                  var n = this.parseMul();
                  t = new v.Sub(t.lineno, t.colno, t, n);
                }
                return t;
              }, w.parseMul = function() {
                for (var t = this.parseDiv(); this.skipValue(c.TOKEN_OPERATOR, "*"); ) {
                  var n = this.parseDiv();
                  t = new v.Mul(t.lineno, t.colno, t, n);
                }
                return t;
              }, w.parseDiv = function() {
                for (var t = this.parseFloorDiv(); this.skipValue(c.TOKEN_OPERATOR, "/"); ) {
                  var n = this.parseFloorDiv();
                  t = new v.Div(t.lineno, t.colno, t, n);
                }
                return t;
              }, w.parseFloorDiv = function() {
                for (var t = this.parseMod(); this.skipValue(c.TOKEN_OPERATOR, "//"); ) {
                  var n = this.parseMod();
                  t = new v.FloorDiv(t.lineno, t.colno, t, n);
                }
                return t;
              }, w.parseMod = function() {
                for (var t = this.parsePow(); this.skipValue(c.TOKEN_OPERATOR, "%"); ) {
                  var n = this.parsePow();
                  t = new v.Mod(t.lineno, t.colno, t, n);
                }
                return t;
              }, w.parsePow = function() {
                for (var t = this.parseUnary(); this.skipValue(c.TOKEN_OPERATOR, "**"); ) {
                  var n = this.parseUnary();
                  t = new v.Pow(t.lineno, t.colno, t, n);
                }
                return t;
              }, w.parseUnary = function(t) {
                var n = this.peekToken(), a;
                return this.skipValue(c.TOKEN_OPERATOR, "-") ? a = new v.Neg(n.lineno, n.colno, this.parseUnary(!0)) : this.skipValue(c.TOKEN_OPERATOR, "+") ? a = new v.Pos(n.lineno, n.colno, this.parseUnary(!0)) : a = this.parsePrimary(), t || (a = this.parseFilter(a)), a;
              }, w.parsePrimary = function(t) {
                var n = this.nextToken(), a, o = null;
                if (n ? n.type === c.TOKEN_STRING ? a = n.value : n.type === c.TOKEN_INT ? a = parseInt(n.value, 10) : n.type === c.TOKEN_FLOAT ? a = parseFloat(n.value) : n.type === c.TOKEN_BOOLEAN ? n.value === "true" ? a = !0 : n.value === "false" ? a = !1 : this.fail("invalid boolean: " + n.value, n.lineno, n.colno) : n.type === c.TOKEN_NONE ? a = null : n.type === c.TOKEN_REGEX && (a = new RegExp(n.value.body, n.value.flags)) : this.fail("expected expression, got end of file"), a !== void 0 ? o = new v.Literal(n.lineno, n.colno, a) : n.type === c.TOKEN_SYMBOL ? o = new v.Symbol(n.lineno, n.colno, n.value) : (this.pushToken(n), o = this.parseAggregate()), t || (o = this.parsePostfix(o)), o)
                  return o;
                throw this.error("unexpected token: " + n.value, n.lineno, n.colno);
              }, w.parseFilterName = function() {
                for (var t = this.expect(c.TOKEN_SYMBOL), n = t.value; this.skipValue(c.TOKEN_OPERATOR, "."); )
                  n += "." + this.expect(c.TOKEN_SYMBOL).value;
                return new v.Symbol(t.lineno, t.colno, n);
              }, w.parseFilterArgs = function(t) {
                if (this.peekToken().type === c.TOKEN_LEFT_PAREN) {
                  var n = this.parsePostfix(t);
                  return n.args.children;
                }
                return [];
              }, w.parseFilter = function(t) {
                for (; this.skip(c.TOKEN_PIPE); ) {
                  var n = this.parseFilterName();
                  t = new v.Filter(n.lineno, n.colno, n, new v.NodeList(n.lineno, n.colno, [t].concat(this.parseFilterArgs(t))));
                }
                return t;
              }, w.parseFilterStatement = function() {
                var t = this.peekToken();
                this.skipSymbol("filter") || this.fail("parseFilterStatement: expected filter");
                var n = this.parseFilterName(), a = this.parseFilterArgs(n);
                this.advanceAfterBlockEnd(t.value);
                var o = new v.Capture(n.lineno, n.colno, this.parseUntilBlocks("endfilter"));
                this.advanceAfterBlockEnd();
                var b = new v.Filter(n.lineno, n.colno, n, new v.NodeList(n.lineno, n.colno, [o].concat(a)));
                return new v.Output(n.lineno, n.colno, [b]);
              }, w.parseAggregate = function() {
                var t = this.nextToken(), n;
                switch (t.type) {
                  case c.TOKEN_LEFT_PAREN:
                    n = new v.Group(t.lineno, t.colno);
                    break;
                  case c.TOKEN_LEFT_BRACKET:
                    n = new v.Array(t.lineno, t.colno);
                    break;
                  case c.TOKEN_LEFT_CURLY:
                    n = new v.Dict(t.lineno, t.colno);
                    break;
                  default:
                    return null;
                }
                for (; ; ) {
                  var a = this.peekToken().type;
                  if (a === c.TOKEN_RIGHT_PAREN || a === c.TOKEN_RIGHT_BRACKET || a === c.TOKEN_RIGHT_CURLY) {
                    this.nextToken();
                    break;
                  }
                  if (n.children.length > 0 && (this.skip(c.TOKEN_COMMA) || this.fail("parseAggregate: expected comma after expression", t.lineno, t.colno)), n instanceof v.Dict) {
                    var o = this.parsePrimary();
                    this.skip(c.TOKEN_COLON) || this.fail("parseAggregate: expected colon after dict key", t.lineno, t.colno);
                    var b = this.parseExpression();
                    n.addChild(new v.Pair(o.lineno, o.colno, o, b));
                  } else {
                    var u = this.parseExpression();
                    n.addChild(u);
                  }
                }
                return n;
              }, w.parseSignature = function(t, n) {
                var a = this.peekToken();
                if (!n && a.type !== c.TOKEN_LEFT_PAREN) {
                  if (t)
                    return null;
                  this.fail("expected arguments", a.lineno, a.colno);
                }
                a.type === c.TOKEN_LEFT_PAREN && (a = this.nextToken());
                for (var o = new v.NodeList(a.lineno, a.colno), b = new v.KeywordArgs(a.lineno, a.colno), u = !1; ; ) {
                  if (a = this.peekToken(), !n && a.type === c.TOKEN_RIGHT_PAREN) {
                    this.nextToken();
                    break;
                  } else if (n && a.type === c.TOKEN_BLOCK_END)
                    break;
                  if (u && !this.skip(c.TOKEN_COMMA))
                    this.fail("parseSignature: expected comma after expression", a.lineno, a.colno);
                  else {
                    var e = this.parseExpression();
                    this.skipValue(c.TOKEN_OPERATOR, "=") ? b.addChild(new v.Pair(e.lineno, e.colno, e, this.parseExpression())) : o.addChild(e);
                  }
                  u = !0;
                }
                return b.children.length && o.addChild(b), o;
              }, w.parseUntilBlocks = function() {
                for (var t = this.breakOnBlocks, n = arguments.length, a = new Array(n), o = 0; o < n; o++)
                  a[o] = arguments[o];
                this.breakOnBlocks = a;
                var b = this.parse();
                return this.breakOnBlocks = t, b;
              }, w.parseNodes = function() {
                for (var t, n = []; t = this.nextToken(); )
                  if (t.type === c.TOKEN_DATA) {
                    var a = t.value, o = this.peekToken(), b = o && o.value;
                    this.dropLeadingWhitespace && (a = a.replace(/^\s*/, ""), this.dropLeadingWhitespace = !1), o && (o.type === c.TOKEN_BLOCK_START && b.charAt(b.length - 1) === "-" || o.type === c.TOKEN_VARIABLE_START && b.charAt(this.tokens.tags.VARIABLE_START.length) === "-" || o.type === c.TOKEN_COMMENT && b.charAt(this.tokens.tags.COMMENT_START.length) === "-") && (a = a.replace(/\s*$/, "")), n.push(new v.Output(t.lineno, t.colno, [new v.TemplateData(t.lineno, t.colno, a)]));
                  } else if (t.type === c.TOKEN_BLOCK_START) {
                    this.dropLeadingWhitespace = !1;
                    var u = this.parseStatement();
                    if (!u)
                      break;
                    n.push(u);
                  } else if (t.type === c.TOKEN_VARIABLE_START) {
                    var e = this.parseExpression();
                    this.dropLeadingWhitespace = !1, this.advanceAfterVariableEnd(), n.push(new v.Output(t.lineno, t.colno, [e]));
                  } else t.type === c.TOKEN_COMMENT ? this.dropLeadingWhitespace = t.value.charAt(t.value.length - this.tokens.tags.COMMENT_END.length - 1) === "-" : this.fail("Unexpected token at top-level: " + t.type, t.lineno, t.colno);
                return n;
              }, w.parse = function() {
                return new v.NodeList(0, 0, this.parseNodes());
              }, w.parseAsRoot = function() {
                return new v.Root(0, 0, this.parseNodes());
              }, P;
            })(m);
            O.exports = {
              parse: function(B, P, w) {
                var t = new M(c.lex(B, w));
                return P !== void 0 && (t.extensions = P), t.parseAsRoot();
              },
              Parser: M
            };
          }),
          /* 9 */
          /***/
          (function(O, C, L) {
            var d = L(0), k = ` 
	\r `, c = "()[]{}%*-+~/#,:|.<>=!", v = "0123456789", m = "{%", x = "%}", M = "{{", B = "}}", P = "{#", w = "#}", t = "string", n = "whitespace", a = "data", o = "block-start", b = "block-end", u = "variable-start", e = "variable-end", i = "comment", r = "left-paren", p = "right-paren", l = "left-bracket", s = "right-bracket", f = "left-curly", h = "right-curly", T = "operator", A = "comma", F = "colon", I = "tilde", y = "pipe", S = "int", _ = "float", R = "boolean", K = "none", D = "symbol", Z = "special", X = "regex";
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
                  BLOCK_END: W.blockEnd || x,
                  VARIABLE_START: W.variableStart || M,
                  VARIABLE_END: W.variableEnd || B,
                  COMMENT_START: W.commentStart || P,
                  COMMENT_END: W.commentEnd || w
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
                  if (W = this._extract(k))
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
                  } else if (c.indexOf(se) !== -1) {
                    this.forward();
                    var g = ["==", "===", "!=", "!==", "<=", ">=", "//", "**"], N = se + this.current(), U;
                    switch (d.indexOf(g, N) !== -1 && (this.forward(), se = N, d.indexOf(g, N + this.current()) !== -1 && (se = N + this.current(), this.forward())), se) {
                      case "(":
                        U = r;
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
                        U = F;
                        break;
                      case "~":
                        U = I;
                        break;
                      case "|":
                        U = y;
                        break;
                      default:
                        U = T;
                    }
                    return Q(U, se, G, $);
                  } else if (W = this._extractUntil(k + c), W.match(/^[-+]?[0-9]+$/))
                    if (this.current() === ".") {
                      this.forward();
                      var V = this._extract(v);
                      return Q(_, W + "." + V, G, $);
                    } else
                      return Q(S, W, G, $);
                  else {
                    if (W.match(/^(true|false)$/))
                      return Q(R, W, G, $);
                    if (W === "none" || W === "null")
                      return Q(K, W, G, $);
                    if (W)
                      return Q(D, W, G, $);
                    throw new Error("Unexpected value while parsing: " + W);
                  }
                } else {
                  var q = this.tags.BLOCK_START.charAt(0) + this.tags.VARIABLE_START.charAt(0) + this.tags.COMMENT_START.charAt(0) + this.tags.COMMENT_END.charAt(0);
                  if (this.isFinished())
                    return null;
                  if ((W = this._extractString(this.tags.BLOCK_START + "-")) || (W = this._extractString(this.tags.BLOCK_START)))
                    return this.in_code = !0, Q(o, W, G, $);
                  if ((W = this._extractString(this.tags.VARIABLE_START + "-")) || (W = this._extractString(this.tags.VARIABLE_START)))
                    return this.in_code = !0, Q(u, W, G, $);
                  W = "";
                  var H, ne = !1;
                  for (this._matches(this.tags.COMMENT_START) && (ne = !0, W = this._extractString(this.tags.COMMENT_START)); (H = this._extractUntil(q)) !== null; )
                    if (W += H, (this._matches(this.tags.BLOCK_START) || this._matches(this.tags.VARIABLE_START) || this._matches(this.tags.COMMENT_START)) && !ne) {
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
                  if (H === null && ne)
                    throw new Error("expected end of comment, got end of file");
                  return Q(ne ? i : a, W, G, $);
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
            O.exports = {
              lex: function(oe, ee) {
                return new le(oe, ee);
              },
              TOKEN_STRING: t,
              TOKEN_WHITESPACE: n,
              TOKEN_DATA: a,
              TOKEN_BLOCK_START: o,
              TOKEN_BLOCK_END: b,
              TOKEN_VARIABLE_START: u,
              TOKEN_VARIABLE_END: e,
              TOKEN_COMMENT: i,
              TOKEN_LEFT_PAREN: r,
              TOKEN_RIGHT_PAREN: p,
              TOKEN_LEFT_BRACKET: l,
              TOKEN_RIGHT_BRACKET: s,
              TOKEN_LEFT_CURLY: f,
              TOKEN_RIGHT_CURLY: h,
              TOKEN_OPERATOR: T,
              TOKEN_COMMA: A,
              TOKEN_COLON: F,
              TOKEN_TILDE: I,
              TOKEN_PIPE: y,
              TOKEN_INT: S,
              TOKEN_FLOAT: _,
              TOKEN_BOOLEAN: R,
              TOKEN_NONE: K,
              TOKEN_SYMBOL: D,
              TOKEN_SPECIAL: Z,
              TOKEN_REGEX: X
            };
          }),
          /* 10 */
          /***/
          (function(O, C, L) {
            function d(M, B) {
              M.prototype = Object.create(B.prototype), M.prototype.constructor = M, k(M, B);
            }
            function k(M, B) {
              return k = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(P, w) {
                return P.__proto__ = w, P;
              }, k(M, B);
            }
            var c = L(6), v = L(19), m = v.PrecompiledLoader, x = /* @__PURE__ */ (function(M) {
              d(B, M);
              function B(w, t) {
                var n;
                return n = M.call(this) || this, n.baseURL = w || ".", t = t || {}, n.useCache = !!t.useCache, n.async = !!t.async, n;
              }
              var P = B.prototype;
              return P.resolve = function(w, t) {
                throw new Error("relative templates not support in the browser yet");
              }, P.getSource = function(w, t) {
                var n = this, a = this.useCache, o;
                return this.fetch(this.baseURL + "/" + w, function(b, u) {
                  if (b)
                    if (t)
                      t(b.content);
                    else if (b.status === 404)
                      o = null;
                    else
                      throw b.content;
                  else
                    o = {
                      src: u,
                      path: w,
                      noCache: !a
                    }, n.emit("load", w, o), t && t(null, o);
                }), o;
              }, P.fetch = function(w, t) {
                if (typeof window > "u")
                  throw new Error("WebLoader can only by used in a browser");
                var n = new XMLHttpRequest(), a = !0;
                n.onreadystatechange = function() {
                  n.readyState === 4 && a && (a = !1, n.status === 0 || n.status === 200 ? t(null, n.responseText) : t({
                    status: n.status,
                    content: n.responseText
                  }));
                }, w += (w.indexOf("?") === -1 ? "?" : "&") + "s=" + (/* @__PURE__ */ new Date()).getTime(), n.open("GET", w, this.async), n.send();
              }, B;
            })(c);
            O.exports = {
              WebLoader: x,
              PrecompiledLoader: m
            };
          }),
          /* 11 */
          /***/
          (function(O, C, L) {
            var d = L(0), k = L(7), c = k.Environment, v = k.Template, m = L(6), x = L(10), M = L(23), B = L(5), P = L(8), w = L(9), t = L(2), n = L(3), a = L(25), o;
            function b(u, e) {
              e = e || {}, d.isObject(u) && (e = u, u = null);
              var i;
              return x.FileSystemLoader ? i = new x.FileSystemLoader(u, {
                watch: e.watch,
                noCache: e.noCache
              }) : x.WebLoader && (i = new x.WebLoader(u, {
                useCache: e.web && e.web.useCache,
                async: e.web && e.web.async
              })), o = new c(i, e), e && e.express && o.express(e.express), o;
            }
            O.exports = {
              Environment: c,
              Template: v,
              Loader: m,
              FileSystemLoader: x.FileSystemLoader,
              NodeResolveLoader: x.NodeResolveLoader,
              PrecompiledLoader: x.PrecompiledLoader,
              WebLoader: x.WebLoader,
              compiler: B,
              parser: P,
              lexer: w,
              runtime: t,
              lib: d,
              nodes: n,
              installJinjaCompat: a,
              configure: b,
              reset: function() {
                o = void 0;
              },
              compile: function(u, e, i, r) {
                return o || b(), new v(u, e, i, r);
              },
              render: function(u, e, i) {
                return o || b(), o.render(u, e, i);
              },
              renderString: function(u, e, i) {
                return o || b(), o.renderString(u, e, i);
              },
              precompile: M ? M.precompile : void 0,
              precompileString: M ? M.precompileString : void 0
            };
          }),
          /* 12 */
          /***/
          (function(O, C, L) {
            var d = L(13), k = [], c = [], v = d.makeRequestCallFromTimer(m);
            function m() {
              if (c.length)
                throw c.shift();
            }
            O.exports = x;
            function x(B) {
              var P;
              k.length ? P = k.pop() : P = new M(), P.task = B, d(P);
            }
            function M() {
              this.task = null;
            }
            M.prototype.call = function() {
              try {
                this.task.call();
              } catch (B) {
                x.onerror ? x.onerror(B) : (c.push(B), v());
              } finally {
                this.task = null, k[k.length] = this;
              }
            };
          }),
          /* 13 */
          /***/
          (function(O, C, L) {
            (function(d) {
              O.exports = k;
              function k(n) {
                c.length || v(), c[c.length] = n;
              }
              var c = [], v, m = 0, x = 1024;
              function M() {
                for (; m < c.length; ) {
                  var n = m;
                  if (m = m + 1, c[n].call(), m > x) {
                    for (var a = 0, o = c.length - m; a < o; a++)
                      c[a] = c[a + m];
                    c.length -= m, m = 0;
                  }
                }
                c.length = 0, m = 0;
              }
              var B = typeof d < "u" ? d : self, P = B.MutationObserver || B.WebKitMutationObserver;
              typeof P == "function" ? v = w(M) : v = t(M), k.requestFlush = v;
              function w(n) {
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
              k.makeRequestCallFromTimer = t;
            }).call(C, L(14));
          }),
          /* 14 */
          /***/
          (function(O, C) {
            var L;
            L = /* @__PURE__ */ (function() {
              return this;
            })();
            try {
              L = L || Function("return this")() || (0, eval)("this");
            } catch {
              typeof window == "object" && (L = window);
            }
            O.exports = L;
          }),
          /* 15 */
          /***/
          (function(O, C, L) {
            var d, k;
            (function(c) {
              var v = function() {
                var P = Array.prototype.slice.call(arguments);
                typeof P[0] == "function" && P[0].apply(null, P.splice(1));
              }, m = function(P) {
                typeof setImmediate == "function" ? setImmediate(P) : typeof process < "u" && process.nextTick ? process.nextTick(P) : setTimeout(P, 0);
              }, x = function(P) {
                var w = function(t) {
                  var n = function() {
                    return P.length && P[t].apply(null, arguments), n.next();
                  };
                  return n.next = function() {
                    return t < P.length - 1 ? w(t + 1) : null;
                  }, n;
                };
                return w(0);
              }, M = Array.isArray || function(P) {
                return Object.prototype.toString.call(P) === "[object Array]";
              }, B = function(P, w, t) {
                var n = t ? m : v;
                if (w = w || function() {
                }, !M(P)) {
                  var a = new Error("First argument to waterfall must be an array of functions");
                  return w(a);
                }
                if (!P.length)
                  return w();
                var o = function(b) {
                  return function(u) {
                    if (u)
                      w.apply(null, arguments), w = function() {
                      };
                    else {
                      var e = Array.prototype.slice.call(arguments, 1), i = b.next();
                      i ? e.push(o(i)) : e.push(w), n(function() {
                        b.apply(null, e);
                      });
                    }
                  };
                };
                o(x(P))();
              };
              d = [], k = (function() {
                return B;
              }).apply(C, d), k !== void 0 && (O.exports = k);
            })();
          }),
          /* 16 */
          /***/
          (function(O, C, L) {
            var d = typeof Reflect == "object" ? Reflect : null, k = d && typeof d.apply == "function" ? d.apply : function(l, s, f) {
              return Function.prototype.apply.call(l, s, f);
            }, c;
            d && typeof d.ownKeys == "function" ? c = d.ownKeys : Object.getOwnPropertySymbols ? c = function(l) {
              return Object.getOwnPropertyNames(l).concat(Object.getOwnPropertySymbols(l));
            } : c = function(l) {
              return Object.getOwnPropertyNames(l);
            };
            function v(l) {
              console && console.warn && console.warn(l);
            }
            var m = Number.isNaN || function(l) {
              return l !== l;
            };
            function x() {
              x.init.call(this);
            }
            O.exports = x, O.exports.once = i, x.EventEmitter = x, x.prototype._events = void 0, x.prototype._eventsCount = 0, x.prototype._maxListeners = void 0;
            var M = 10;
            function B(l) {
              if (typeof l != "function")
                throw new TypeError('The "listener" argument must be of type Function. Received type ' + typeof l);
            }
            Object.defineProperty(x, "defaultMaxListeners", {
              enumerable: !0,
              get: function() {
                return M;
              },
              set: function(l) {
                if (typeof l != "number" || l < 0 || m(l))
                  throw new RangeError('The value of "defaultMaxListeners" is out of range. It must be a non-negative number. Received ' + l + ".");
                M = l;
              }
            }), x.init = function() {
              (this._events === void 0 || this._events === Object.getPrototypeOf(this)._events) && (this._events = /* @__PURE__ */ Object.create(null), this._eventsCount = 0), this._maxListeners = this._maxListeners || void 0;
            }, x.prototype.setMaxListeners = function(l) {
              if (typeof l != "number" || l < 0 || m(l))
                throw new RangeError('The value of "n" is out of range. It must be a non-negative number. Received ' + l + ".");
              return this._maxListeners = l, this;
            };
            function P(l) {
              return l._maxListeners === void 0 ? x.defaultMaxListeners : l._maxListeners;
            }
            x.prototype.getMaxListeners = function() {
              return P(this);
            }, x.prototype.emit = function(l) {
              for (var s = [], f = 1; f < arguments.length; f++) s.push(arguments[f]);
              var h = l === "error", T = this._events;
              if (T !== void 0)
                h = h && T.error === void 0;
              else if (!h)
                return !1;
              if (h) {
                var A;
                if (s.length > 0 && (A = s[0]), A instanceof Error)
                  throw A;
                var F = new Error("Unhandled error." + (A ? " (" + A.message + ")" : ""));
                throw F.context = A, F;
              }
              var I = T[l];
              if (I === void 0)
                return !1;
              if (typeof I == "function")
                k(I, this, s);
              else
                for (var y = I.length, S = b(I, y), f = 0; f < y; ++f)
                  k(S[f], this, s);
              return !0;
            };
            function w(l, s, f, h) {
              var T, A, F;
              if (B(f), A = l._events, A === void 0 ? (A = l._events = /* @__PURE__ */ Object.create(null), l._eventsCount = 0) : (A.newListener !== void 0 && (l.emit(
                "newListener",
                s,
                f.listener ? f.listener : f
              ), A = l._events), F = A[s]), F === void 0)
                F = A[s] = f, ++l._eventsCount;
              else if (typeof F == "function" ? F = A[s] = h ? [f, F] : [F, f] : h ? F.unshift(f) : F.push(f), T = P(l), T > 0 && F.length > T && !F.warned) {
                F.warned = !0;
                var I = new Error("Possible EventEmitter memory leak detected. " + F.length + " " + String(s) + " listeners added. Use emitter.setMaxListeners() to increase limit");
                I.name = "MaxListenersExceededWarning", I.emitter = l, I.type = s, I.count = F.length, v(I);
              }
              return l;
            }
            x.prototype.addListener = function(l, s) {
              return w(this, l, s, !1);
            }, x.prototype.on = x.prototype.addListener, x.prototype.prependListener = function(l, s) {
              return w(this, l, s, !0);
            };
            function t() {
              if (!this.fired)
                return this.target.removeListener(this.type, this.wrapFn), this.fired = !0, arguments.length === 0 ? this.listener.call(this.target) : this.listener.apply(this.target, arguments);
            }
            function n(l, s, f) {
              var h = { fired: !1, wrapFn: void 0, target: l, type: s, listener: f }, T = t.bind(h);
              return T.listener = f, h.wrapFn = T, T;
            }
            x.prototype.once = function(l, s) {
              return B(s), this.on(l, n(this, l, s)), this;
            }, x.prototype.prependOnceListener = function(l, s) {
              return B(s), this.prependListener(l, n(this, l, s)), this;
            }, x.prototype.removeListener = function(l, s) {
              var f, h, T, A, F;
              if (B(s), h = this._events, h === void 0)
                return this;
              if (f = h[l], f === void 0)
                return this;
              if (f === s || f.listener === s)
                --this._eventsCount === 0 ? this._events = /* @__PURE__ */ Object.create(null) : (delete h[l], h.removeListener && this.emit("removeListener", l, f.listener || s));
              else if (typeof f != "function") {
                for (T = -1, A = f.length - 1; A >= 0; A--)
                  if (f[A] === s || f[A].listener === s) {
                    F = f[A].listener, T = A;
                    break;
                  }
                if (T < 0)
                  return this;
                T === 0 ? f.shift() : u(f, T), f.length === 1 && (h[l] = f[0]), h.removeListener !== void 0 && this.emit("removeListener", l, F || s);
              }
              return this;
            }, x.prototype.off = x.prototype.removeListener, x.prototype.removeAllListeners = function(l) {
              var s, f, h;
              if (f = this._events, f === void 0)
                return this;
              if (f.removeListener === void 0)
                return arguments.length === 0 ? (this._events = /* @__PURE__ */ Object.create(null), this._eventsCount = 0) : f[l] !== void 0 && (--this._eventsCount === 0 ? this._events = /* @__PURE__ */ Object.create(null) : delete f[l]), this;
              if (arguments.length === 0) {
                var T = Object.keys(f), A;
                for (h = 0; h < T.length; ++h)
                  A = T[h], A !== "removeListener" && this.removeAllListeners(A);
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
              var T = h[s];
              return T === void 0 ? [] : typeof T == "function" ? f ? [T.listener || T] : [T] : f ? e(T) : b(T, T.length);
            }
            x.prototype.listeners = function(l) {
              return a(this, l, !0);
            }, x.prototype.rawListeners = function(l) {
              return a(this, l, !1);
            }, x.listenerCount = function(l, s) {
              return typeof l.listenerCount == "function" ? l.listenerCount(s) : o.call(l, s);
            }, x.prototype.listenerCount = o;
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
            x.prototype.eventNames = function() {
              return this._eventsCount > 0 ? c(this._events) : [];
            };
            function b(l, s) {
              for (var f = new Array(s), h = 0; h < s; ++h)
                f[h] = l[h];
              return f;
            }
            function u(l, s) {
              for (; s + 1 < l.length; s++)
                l[s] = l[s + 1];
              l.pop();
            }
            function e(l) {
              for (var s = new Array(l.length), f = 0; f < s.length; ++f)
                s[f] = l[f].listener || l[f];
              return s;
            }
            function i(l, s) {
              return new Promise(function(f, h) {
                function T(F) {
                  l.removeListener(s, A), h(F);
                }
                function A() {
                  typeof l.removeListener == "function" && l.removeListener("error", T), f([].slice.call(arguments));
                }
                p(l, s, A, { once: !0 }), s !== "error" && r(l, T, { once: !0 });
              });
            }
            function r(l, s, f) {
              typeof l.on == "function" && p(l, "error", s, f);
            }
            function p(l, s, f, h) {
              if (typeof l.on == "function")
                h.once ? l.once(s, f) : l.on(s, f);
              else if (typeof l.addEventListener == "function")
                l.addEventListener(s, function T(A) {
                  h.once && l.removeEventListener(s, T), f(A);
                });
              else
                throw new TypeError('The "emitter" argument must be of type EventEmitter. Received type ' + typeof l);
            }
          }),
          /* 17 */
          /***/
          (function(O, C, L) {
            var d = L(3), k = L(0), c = 0;
            function v() {
              return "hole_" + c++;
            }
            function m(o, b) {
              for (var u = null, e = 0; e < o.length; e++) {
                var i = b(o[e]);
                i !== o[e] && (u || (u = o.slice()), u[e] = i);
              }
              return u || o;
            }
            function x(o, b, u) {
              if (!(o instanceof d.Node))
                return o;
              if (!u) {
                var e = b(o);
                if (e && e !== o)
                  return e;
              }
              if (o instanceof d.NodeList) {
                var i = m(o.children, function(f) {
                  return x(f, b, u);
                });
                i !== o.children && (o = new d[o.typename](o.lineno, o.colno, i));
              } else if (o instanceof d.CallExtension) {
                var r = x(o.args, b, u), p = m(o.contentArgs, function(f) {
                  return x(f, b, u);
                });
                (r !== o.args || p !== o.contentArgs) && (o = new d[o.typename](o.extName, o.prop, r, p));
              } else {
                var l = o.fields.map(function(f) {
                  return o[f];
                }), s = m(l, function(f) {
                  return x(f, b, u);
                });
                s !== l && (o = new d[o.typename](o.lineno, o.colno), s.forEach(function(f, h) {
                  o[o.fields[h]] = f;
                }));
              }
              return u && b(o) || o;
            }
            function M(o, b) {
              return x(o, b, !0);
            }
            function B(o, b, u) {
              var e = [], i = M(u ? o[u] : o, function(r) {
                var p;
                return r instanceof d.Block ? r : ((r instanceof d.Filter && k.indexOf(b, r.name.value) !== -1 || r instanceof d.CallExtensionAsync) && (p = new d.Symbol(r.lineno, r.colno, v()), e.push(new d.FilterAsync(r.lineno, r.colno, r.name, r.args, p))), p);
              });
              return u ? o[u] = i : o = i, e.length ? (e.push(o), new d.NodeList(o.lineno, o.colno, e)) : o;
            }
            function P(o, b) {
              return M(o, function(u) {
                return u instanceof d.Output ? B(u, b) : u instanceof d.Set ? B(u, b, "value") : u instanceof d.For ? B(u, b, "arr") : u instanceof d.If ? B(u, b, "cond") : u instanceof d.CallExtension ? B(u, b, "args") : void 0;
              });
            }
            function w(o) {
              return x(o, function(b) {
                if (b instanceof d.Block) {
                  var u = !1, e = v();
                  b.body = x(b.body, function(i) {
                    if (i instanceof d.FunCall && i.name.value === "super")
                      return u = !0, new d.Symbol(i.lineno, i.colno, e);
                  }), u && b.body.children.unshift(new d.Super(0, 0, b.name, new d.Symbol(0, 0, e)));
                }
              });
            }
            function t(o) {
              return M(o, function(b) {
                if (!(!(b instanceof d.If) && !(b instanceof d.For))) {
                  var u = !1;
                  if (x(b, function(e) {
                    if (e instanceof d.FilterAsync || e instanceof d.IfAsync || e instanceof d.AsyncEach || e instanceof d.AsyncAll || e instanceof d.CallExtensionAsync)
                      return u = !0, e;
                  }), u) {
                    if (b instanceof d.If)
                      return new d.IfAsync(b.lineno, b.colno, b.cond, b.body, b.else_);
                    if (b instanceof d.For && !(b instanceof d.AsyncAll))
                      return new d.AsyncEach(b.lineno, b.colno, b.arr, b.name, b.body, b.else_);
                  }
                }
              });
            }
            function n(o, b) {
              return t(w(P(o, b)));
            }
            function a(o, b) {
              return n(o, b || []);
            }
            O.exports = {
              transform: a
            };
          }),
          /* 18 */
          /***/
          (function(O, c, L) {
            var d = L(0), k = L(2), c = O.exports = {};
            function v(g, N) {
              return g == null || g === !1 ? N : g;
            }
            c.abs = Math.abs;
            function m(g) {
              return g !== g;
            }
            function x(g, N, U) {
              var V, q = [], H = [];
              for (V = 0; V < g.length; V++)
                V % N === 0 && H.length && (q.push(H), H = []), H.push(g[V]);
              if (H.length) {
                if (U)
                  for (V = H.length; V < N; V++)
                    H.push(U);
                q.push(H);
              }
              return q;
            }
            c.batch = x;
            function M(g) {
              g = v(g, "");
              var N = g.toLowerCase();
              return k.copySafeness(g, N.charAt(0).toUpperCase() + N.slice(1));
            }
            c.capitalize = M;
            function B(g, N) {
              if (g = v(g, ""), N = N || 80, g.length >= N)
                return g;
              var U = N - g.length, V = d.repeat(" ", U / 2 - U % 2), q = d.repeat(" ", U / 2);
              return k.copySafeness(g, V + g + q);
            }
            c.center = B;
            function P(g, N, U) {
              return U ? g || N : g !== void 0 ? g : N;
            }
            c.default = P;
            function w(g, N, U) {
              if (!d.isObject(g))
                throw new d.TemplateError("dictsort filter: val must be an object");
              var V = [];
              for (var q in g)
                V.push([q, g[q]]);
              var H;
              if (U === void 0 || U === "key")
                H = 0;
              else if (U === "value")
                H = 1;
              else
                throw new d.TemplateError("dictsort filter: You can only sort by either key or value");
              return V.sort(function(ne, Y) {
                var ce = ne[H], pe = Y[H];
                return N || (d.isString(ce) && (ce = ce.toUpperCase()), d.isString(pe) && (pe = pe.toUpperCase())), ce > pe ? 1 : ce === pe ? 0 : -1;
              }), V;
            }
            c.dictsort = w;
            function t(g, N) {
              return JSON.stringify(g, null, N);
            }
            c.dump = t;
            function n(g) {
              return g instanceof k.SafeString ? g : (g = g ?? "", k.markSafe(d.escape(g.toString())));
            }
            c.escape = n;
            function a(g) {
              return g instanceof k.SafeString ? g : (g = g ?? "", k.markSafe(g.toString()));
            }
            c.safe = a;
            function o(g) {
              return g[0];
            }
            c.first = o;
            function b(g) {
              return g = g ?? "", k.markSafe(d.escape(g.toString()));
            }
            c.forceescape = b;
            function u(g, N) {
              return d.groupBy(g, N, this.env.opts.throwOnUndefined);
            }
            c.groupby = u;
            function e(g, N, U) {
              if (g = v(g, ""), g === "")
                return "";
              N = N || 4;
              var V = g.split(`
`), q = d.repeat(" ", N), H = V.map(function(ne, Y) {
                return Y === 0 && !U ? ne : "" + q + ne;
              }).join(`
`);
              return k.copySafeness(g, H);
            }
            c.indent = e;
            function i(g, N, U) {
              return N = N || "", U && (g = d.map(g, function(V) {
                return V[U];
              })), g.join(N);
            }
            c.join = i;
            function r(g) {
              return g[g.length - 1];
            }
            c.last = r;
            function p(g) {
              var N = v(g, "");
              return N !== void 0 ? typeof Map == "function" && N instanceof Map || typeof Set == "function" && N instanceof Set ? N.size : d.isObject(N) && !(N instanceof k.SafeString) ? d.keys(N).length : N.length : 0;
            }
            c.length = p;
            function l(g) {
              if (d.isString(g))
                return g.split("");
              if (d.isObject(g))
                return d._entries(g || {}).map(function(N) {
                  var U = N[0], V = N[1];
                  return {
                    key: U,
                    value: V
                  };
                });
              if (d.isArray(g))
                return g;
              throw new d.TemplateError("list filter: type not iterable");
            }
            c.list = l;
            function s(g) {
              return g = v(g, ""), g.toLowerCase();
            }
            c.lower = s;
            function f(g) {
              return g == null ? "" : k.copySafeness(g, g.replace(/\r\n|\n/g, `<br />
`));
            }
            c.nl2br = f;
            function h(g) {
              return g[Math.floor(Math.random() * g.length)];
            }
            c.random = h;
            function T(g) {
              function N(U, V, q) {
                V === void 0 && (V = "truthy");
                var H = this, ne = H.env.getTest(V);
                return d.toArray(U).filter(function(Y) {
                  return ne.call(H, Y, q) === g;
                });
              }
              return N;
            }
            c.reject = T(!1);
            function A(g, N) {
              return g.filter(function(U) {
                return !U[N];
              });
            }
            c.rejectattr = A, c.select = T(!0);
            function F(g, N) {
              return g.filter(function(U) {
                return !!U[N];
              });
            }
            c.selectattr = F;
            function I(g, N, U, V) {
              var q = g;
              if (N instanceof RegExp)
                return g.replace(N, U);
              typeof V > "u" && (V = -1);
              var H = "";
              if (typeof N == "number")
                N = "" + N;
              else if (typeof N != "string")
                return g;
              if (typeof g == "number" && (g = "" + g), typeof g != "string" && !(g instanceof k.SafeString))
                return g;
              if (N === "")
                return H = U + g.split("").join(U) + U, k.copySafeness(g, H);
              var ne = g.indexOf(N);
              if (V === 0 || ne === -1)
                return g;
              for (var Y = 0, ce = 0; ne > -1 && (V === -1 || ce < V); )
                H += g.substring(Y, ne) + U, Y = ne + N.length, ce++, ne = g.indexOf(N, Y);
              return Y < g.length && (H += g.substring(Y)), k.copySafeness(q, H);
            }
            c.replace = I;
            function y(g) {
              var N;
              return d.isString(g) ? N = l(g) : N = d.map(g, function(U) {
                return U;
              }), N.reverse(), d.isString(g) ? k.copySafeness(g, N.join("")) : N;
            }
            c.reverse = y;
            function S(g, N, U) {
              N = N || 0;
              var V = Math.pow(10, N), q;
              return U === "ceil" ? q = Math.ceil : U === "floor" ? q = Math.floor : q = Math.round, q(g * V) / V;
            }
            c.round = S;
            function _(g, N, U) {
              for (var V = Math.floor(g.length / N), q = g.length % N, H = [], ne = 0, Y = 0; Y < N; Y++) {
                var ce = ne + Y * V;
                Y < q && ne++;
                var pe = ne + (Y + 1) * V, he = g.slice(ce, pe);
                U && Y >= q && he.push(U), H.push(he);
              }
              return H;
            }
            c.slice = _;
            function R(g, N, U) {
              return U === void 0 && (U = 0), N && (g = d.map(g, function(V) {
                return V[N];
              })), U + g.reduce(function(V, q) {
                return V + q;
              }, 0);
            }
            c.sum = R, c.sort = k.makeMacro(["value", "reverse", "case_sensitive", "attribute"], [], function(g, N, U, V) {
              var q = this, H = d.map(g, function(Y) {
                return Y;
              }), ne = d.getAttrGetter(V);
              return H.sort(function(Y, ce) {
                var pe = V ? ne(Y) : Y, he = V ? ne(ce) : ce;
                if (q.env.opts.throwOnUndefined && V && (pe === void 0 || he === void 0))
                  throw new TypeError('sort: attribute "' + V + '" resolved to undefined');
                return !U && d.isString(pe) && d.isString(he) && (pe = pe.toLowerCase(), he = he.toLowerCase()), pe < he ? N ? 1 : -1 : pe > he ? N ? -1 : 1 : 0;
              }), H;
            });
            function K(g) {
              return k.copySafeness(g, g);
            }
            c.string = K;
            function D(g, N) {
              g = v(g, "");
              var U = /<\/?([a-z][a-z0-9]*)\b[^>]*>|<!--[\s\S]*?-->/gi, V = X(g.replace(U, "")), q = "";
              return N ? q = V.replace(/^ +| +$/gm, "").replace(/ +/g, " ").replace(/(\r\n)/g, `
`).replace(/\n\n\n+/g, `

`) : q = V.replace(/\s+/gi, " "), k.copySafeness(g, q);
            }
            c.striptags = D;
            function Z(g) {
              g = v(g, "");
              var N = g.split(" ").map(function(U) {
                return M(U);
              });
              return k.copySafeness(g, N.join(" "));
            }
            c.title = Z;
            function X(g) {
              return k.copySafeness(g, g.replace(/^\s*|\s*$/g, ""));
            }
            c.trim = X;
            function Q(g, N, U, V) {
              var q = g;
              if (g = v(g, ""), N = N || 255, g.length <= N)
                return g;
              if (U)
                g = g.substring(0, N);
              else {
                var H = g.lastIndexOf(" ", N);
                H === -1 && (H = N), g = g.substring(0, H);
              }
              return g += V ?? "...", k.copySafeness(q, g);
            }
            c.truncate = Q;
            function le(g) {
              return g = v(g, ""), g.toUpperCase();
            }
            c.upper = le;
            function oe(g) {
              var N = encodeURIComponent;
              if (d.isString(g))
                return N(g);
              var U = d.isArray(g) ? g : d._entries(g);
              return U.map(function(V) {
                var q = V[0], H = V[1];
                return N(q) + "=" + N(H);
              }).join("&");
            }
            c.urlencode = oe;
            var ee = /^(?:\(|<|&lt;)?(.*?)(?:\.|,|\)|\n|&gt;)?$/, G = /^[\w.!#$%&'*+\-\/=?\^`{|}~]+@[a-z\d\-]+(\.[a-z\d\-]+)+$/i, $ = /^https?:\/\/.*$/, W = /^www\./, se = /\.(?:org|net|com)(?:\:|\/|$)/;
            function fe(g, N, U) {
              m(N) && (N = 1 / 0);
              var V = U === !0 ? ' rel="nofollow"' : "", q = g.split(/(\s+)/).filter(function(H) {
                return H && H.length;
              }).map(function(H) {
                var ne = H.match(ee), Y = ne ? ne[1] : H, ce = Y.substr(0, N);
                return $.test(Y) ? '<a href="' + Y + '"' + V + ">" + ce + "</a>" : W.test(Y) ? '<a href="http://' + Y + '"' + V + ">" + ce + "</a>" : G.test(Y) ? '<a href="mailto:' + Y + '">' + Y + "</a>" : se.test(Y) ? '<a href="http://' + Y + '"' + V + ">" + ce + "</a>" : H;
              });
              return q.join("");
            }
            c.urlize = fe;
            function de(g) {
              g = v(g, "");
              var N = g ? g.match(/\w+/g) : null;
              return N ? N.length : null;
            }
            c.wordcount = de;
            function ae(g, N) {
              var U = parseFloat(g);
              return m(U) ? N : U;
            }
            c.float = ae;
            var ye = k.makeMacro(["value", "default", "base"], [], function(g, N, U) {
              U === void 0 && (U = 10);
              var V = parseInt(g, U);
              return m(V) ? N : V;
            });
            c.int = ye, c.d = c.default, c.e = c.escape;
          }),
          /* 19 */
          /***/
          (function(O, C, L) {
            function d(m, x) {
              m.prototype = Object.create(x.prototype), m.prototype.constructor = m, k(m, x);
            }
            function k(m, x) {
              return k = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(M, B) {
                return M.__proto__ = B, M;
              }, k(m, x);
            }
            var c = L(6), v = /* @__PURE__ */ (function(m) {
              d(x, m);
              function x(B) {
                var P;
                return P = m.call(this) || this, P.precompiled = B || {}, P;
              }
              var M = x.prototype;
              return M.getSource = function(B) {
                return this.precompiled[B] ? {
                  src: {
                    type: "code",
                    obj: this.precompiled[B]
                  },
                  path: B
                } : null;
              }, x;
            })(c);
            O.exports = {
              PrecompiledLoader: v
            };
          }),
          /* 20 */
          /***/
          (function(O, C, L) {
            var d = L(2).SafeString;
            function k(h) {
              return typeof h == "function";
            }
            C.callable = k;
            function c(h) {
              return h !== void 0;
            }
            C.defined = c;
            function v(h, T) {
              return h % T === 0;
            }
            C.divisibleby = v;
            function m(h) {
              return h instanceof d;
            }
            C.escaped = m;
            function x(h, T) {
              return h === T;
            }
            C.equalto = x, C.eq = C.equalto, C.sameas = C.equalto;
            function M(h) {
              return h % 2 === 0;
            }
            C.even = M;
            function B(h) {
              return !h;
            }
            C.falsy = B;
            function P(h, T) {
              return h >= T;
            }
            C.ge = P;
            function w(h, T) {
              return h > T;
            }
            C.greaterthan = w, C.gt = C.greaterthan;
            function t(h, T) {
              return h <= T;
            }
            C.le = t;
            function n(h, T) {
              return h < T;
            }
            C.lessthan = n, C.lt = C.lessthan;
            function a(h) {
              return h.toLowerCase() === h;
            }
            C.lower = a;
            function o(h, T) {
              return h !== T;
            }
            C.ne = o;
            function b(h) {
              return h === null;
            }
            C.null = b;
            function u(h) {
              return typeof h == "number";
            }
            C.number = u;
            function e(h) {
              return h % 2 === 1;
            }
            C.odd = e;
            function i(h) {
              return typeof h == "string";
            }
            C.string = i;
            function r(h) {
              return !!h;
            }
            C.truthy = r;
            function p(h) {
              return h === void 0;
            }
            C.undefined = p;
            function l(h) {
              return h.toUpperCase() === h;
            }
            C.upper = l;
            function s(h) {
              return typeof Symbol < "u" ? !!h[Symbol.iterator] : Array.isArray(h) || typeof h == "string";
            }
            C.iterable = s;
            function f(h) {
              var T = h != null && typeof h == "object" && !Array.isArray(h);
              return Set ? T && !(h instanceof Set) : T;
            }
            C.mapping = f;
          }),
          /* 21 */
          /***/
          (function(O, C, L) {
            function d(v) {
              var m = -1;
              return {
                current: null,
                reset: function() {
                  m = -1, this.current = null;
                },
                next: function() {
                  return m++, m >= v.length && (m = 0), this.current = v[m], this.current;
                }
              };
            }
            function k(v) {
              v = v || ",";
              var m = !0;
              return function() {
                var x = m ? "" : v;
                return m = !1, x;
              };
            }
            function c() {
              return {
                range: function(v, m, x) {
                  typeof m > "u" ? (m = v, v = 0, x = 1) : x || (x = 1);
                  var M = [];
                  if (x > 0)
                    for (var B = v; B < m; B += x)
                      M.push(B);
                  else
                    for (var P = v; P > m; P += x)
                      M.push(P);
                  return M;
                },
                cycler: function() {
                  return d(Array.prototype.slice.call(arguments));
                },
                joiner: function(v) {
                  return k(v);
                }
              };
            }
            O.exports = c;
          }),
          /* 22 */
          /***/
          (function(O, C, L) {
            var d = L(4);
            O.exports = function(k, c) {
              function v(m, x) {
                if (this.name = m, this.path = m, this.defaultEngine = x.defaultEngine, this.ext = d.extname(m), !this.ext && !this.defaultEngine)
                  throw new Error("No default engine was specified and no extension was provided.");
                this.ext || (this.name += this.ext = (this.defaultEngine[0] !== "." ? "." : "") + this.defaultEngine);
              }
              return v.prototype.render = function(m, x) {
                k.render(this.name, m, x);
              }, c.set("view", v), c.set("nunjucksEnv", k), k;
            };
          }),
          /* 23 */
          /***/
          (function(O, C, L) {
            var d = L(4), k = L(4), c = L(0), v = c._prettifyError, m = L(5), x = L(7), M = x.Environment, B = L(24);
            function P(a, o) {
              return Array.isArray(o) ? o.some(function(b) {
                return a.match(b);
              }) : !1;
            }
            function w(a, o) {
              o = o || {}, o.isString = !0;
              var b = o.env || new M([]), u = o.wrapper || B;
              if (!o.name)
                throw new Error('the "name" option is required when compiling a string');
              return u([n(a, o.name, b)], o);
            }
            function t(a, o) {
              o = o || {};
              var b = o.env || new M([]), u = o.wrapper || B;
              if (o.isString)
                return w(a, o);
              var e = d.existsSync(a) && d.statSync(a), i = [], r = [];
              function p(f) {
                d.readdirSync(f).forEach(function(h) {
                  var T = k.join(f, h), A = T.substr(k.join(a, "/").length), F = d.statSync(T);
                  F && F.isDirectory() ? (A += "/", P(A, o.exclude) || p(T)) : P(A, o.include) && r.push(T);
                });
              }
              if (e.isFile())
                i.push(n(d.readFileSync(a, "utf-8"), o.name || a, b));
              else if (e.isDirectory()) {
                p(a);
                for (var l = 0; l < r.length; l++) {
                  var s = r[l].replace(k.join(a, "/"), "");
                  try {
                    i.push(n(d.readFileSync(r[l], "utf-8"), s, b));
                  } catch (f) {
                    if (o.force)
                      console.error(f);
                    else
                      throw f;
                  }
                }
              }
              return u(i, o);
            }
            function n(a, o, b) {
              b = b || new M([]);
              var u = b.asyncFilters, e = b.extensionsList, i;
              o = o.replace(/\\/g, "/");
              try {
                i = m.compile(a, u, e, o, b.opts);
              } catch (r) {
                throw v(o, !1, r);
              }
              return {
                name: o,
                template: i
              };
            }
            O.exports = {
              precompile: t,
              precompileString: w
            };
          }),
          /* 24 */
          /***/
          (function(O, C, L) {
            function d(k, c) {
              var v = "";
              c = c || {};
              for (var m = 0; m < k.length; m++) {
                var x = JSON.stringify(k[m].name), M = k[m].template;
                v += "(function() {(window.nunjucksPrecompiled = window.nunjucksPrecompiled || {})[" + x + `] = (function() {
` + M + `
})();
`, c.asFunction && (v += "return function(ctx, cb) { return nunjucks.render(" + x + `, ctx, cb); }
`), v += `})();
`;
              }
              return v;
            }
            O.exports = d;
          }),
          /* 25 */
          /***/
          (function(O, C, L) {
            function d() {
              var k = this.runtime, c = this.lib, v = this.compiler.Compiler, m = this.parser.Parser, x = this.nodes, M = this.lexer, B = k.contextOrFrameLookup, P = k.memberLookup, w, t;
              v && (w = v.prototype.assertType), m && (t = m.prototype.parseAggregate);
              function n() {
                k.contextOrFrameLookup = B, k.memberLookup = P, v && (v.prototype.assertType = w), m && (m.prototype.parseAggregate = t);
              }
              k.contextOrFrameLookup = function(r, p, l) {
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
              function a(r) {
                return {
                  index: r.index,
                  lineno: r.lineno,
                  colno: r.colno
                };
              }
              if (x && v && m) {
                var o = x.Node.extend("Slice", {
                  fields: ["start", "stop", "step"],
                  init: function(r, p, l, s, f) {
                    l = l || new x.Literal(r, p, null), s = s || new x.Literal(r, p, null), f = f || new x.Literal(r, p, 1), this.parent(r, p, l, s, f);
                  }
                });
                v.prototype.assertType = function(r) {
                  r instanceof o || w.apply(this, arguments);
                }, v.prototype.compileSlice = function(r, p) {
                  this._emit("("), this._compileExpression(r.start, p), this._emit("),("), this._compileExpression(r.stop, p), this._emit("),("), this._compileExpression(r.step, p), this._emit(")");
                }, m.prototype.parseAggregate = function() {
                  var r = this, p = a(this.tokens);
                  p.colno--, p.index--;
                  try {
                    return t.apply(this);
                  } catch (I) {
                    var l = a(this.tokens), s = function() {
                      return c._assign(r.tokens, l), I;
                    };
                    c._assign(this.tokens, p), this.peeked = !1;
                    var f = this.peekToken();
                    if (f.type !== M.TOKEN_LEFT_BRACKET)
                      throw s();
                    this.nextToken();
                    for (var h = new o(f.lineno, f.colno), T = !1, A = 0; A <= h.fields.length && !this.skip(M.TOKEN_RIGHT_BRACKET); A++) {
                      if (A === h.fields.length)
                        if (T)
                          this.fail("parseSlice: too many slice components", f.lineno, f.colno);
                        else
                          break;
                      if (this.skip(M.TOKEN_COLON))
                        T = !0;
                      else {
                        var F = h.fields[A];
                        h[F] = this.parseExpression(), T = this.skip(M.TOKEN_COLON) || T;
                      }
                    }
                    if (!T)
                      throw s();
                    return new x.Array(f.lineno, f.colno, [h]);
                  }
                };
              }
              function b(r, p, l, s) {
                r = r || [], p === null && (p = s < 0 ? r.length - 1 : 0), l === null ? l = s < 0 ? -1 : r.length : l < 0 && (l += r.length), p < 0 && (p += r.length);
                for (var f = [], h = p; !(h < 0 || h > r.length || s > 0 && h >= l || s < 0 && h <= l); h += s)
                  f.push(k.memberLookup(r, h));
                return f;
              }
              function u(r, p) {
                return Object.prototype.hasOwnProperty.call(r, p);
              }
              var e = {
                pop: function(r) {
                  if (r === void 0)
                    return this.pop();
                  if (r >= this.length || r < 0)
                    throw new Error("KeyError");
                  return this.splice(r, 1);
                },
                append: function(r) {
                  return this.push(r);
                },
                remove: function(r) {
                  for (var p = 0; p < this.length; p++)
                    if (this[p] === r)
                      return this.splice(p, 1);
                  throw new Error("ValueError");
                },
                count: function(r) {
                  for (var p = 0, l = 0; l < this.length; l++)
                    this[l] === r && p++;
                  return p;
                },
                index: function(r) {
                  var p;
                  if ((p = this.indexOf(r)) === -1)
                    throw new Error("ValueError");
                  return p;
                },
                find: function(r) {
                  return this.indexOf(r);
                },
                insert: function(r, p) {
                  return this.splice(r, 0, p);
                }
              }, i = {
                items: function() {
                  return c._entries(this);
                },
                values: function() {
                  return c._values(this);
                },
                keys: function() {
                  return c.keys(this);
                },
                get: function(r, p) {
                  var l = this[r];
                  return l === void 0 && (l = p), l;
                },
                has_key: function(r) {
                  return u(this, r);
                },
                pop: function(r, p) {
                  var l = this[r];
                  if (l === void 0 && p !== void 0)
                    l = p;
                  else {
                    if (l === void 0)
                      throw new Error("KeyError");
                    delete this[r];
                  }
                  return l;
                },
                popitem: function() {
                  var r = c.keys(this);
                  if (!r.length)
                    throw new Error("KeyError");
                  var p = r[0], l = this[p];
                  return delete this[p], [p, l];
                },
                setdefault: function(r, p) {
                  return p === void 0 && (p = null), r in this || (this[r] = p), this[r];
                },
                update: function(r) {
                  return c._assign(this, r), null;
                }
              };
              return i.iteritems = i.items, i.itervalues = i.values, i.iterkeys = i.keys, k.memberLookup = function(r, p, l) {
                return arguments.length === 4 ? b.apply(this, arguments) : (r = r || {}, c.isArray(r) && u(e, p) ? e[p].bind(r) : c.isObject(r) && u(i, p) ? i[p].bind(r) : P.apply(this, arguments));
              }, n;
            }
            O.exports = d;
          })
          /******/
        ])
      );
    });
  })(Ne)), Ne.exports;
}
var st = ot();
const Oe = /* @__PURE__ */ it(st), Fe = /* @__PURE__ */ new Set([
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
]), we = /* @__PURE__ */ new Set([
  Function,
  Object.getPrototypeOf(async function() {
  }).constructor,
  Object.getPrototypeOf(function* () {
  }).constructor,
  Object.getPrototypeOf(async function* () {
  }).constructor,
  Object,
  Reflect
]), be = (E, j) => Object.prototype.hasOwnProperty.call(E, j), at = (E) => typeof E == "symbol" ? E : String(E), lt = /^(?:[\w$]|[^\p{ASCII}\p{C}\p{Z}])+$/u, ct = /[\\\r\n\u2028\u2029]/, Ue = (E) => {
  throw new Error("The name " + JSON.stringify(E) + " is not allowed in templates");
}, je = (E) => {
  lt.test(String(E)) || Ue(E);
}, xe = (E) => {
  E?.typename === "FunCall" ? xe(E.name) : E?.typename === "LookupVal" ? (xe(E.target), xe(E.val)) : E?.typename === "Literal" && typeof E.value == "string" && ct.test(E.value) && Ue(E.value);
}, ut = (E) => {
  switch (E.typename) {
    case "Set":
      return E.targets ?? [];
    case "Macro":
    case "Caller":
      return [E.name];
    default:
      return [];
  }
}, pt = (E) => {
  switch (E.typename) {
    case "For":
    case "AsyncEach":
    case "AsyncAll":
      return E.name?.typename === "Array" ? E.name.children ?? [] : [];
    case "Macro":
    case "Caller": {
      const j = E.args?.children[E.args.children.length - 1];
      return j?.typename === "Dict" || j?.typename === "KeywordArgs" ? (j.children ?? []).map((O) => O.key) : [];
    }
    default:
      return [];
  }
}, Be = (E) => {
  if (E?.typename !== "Symbol")
    throw new Error("Only plain names can be assigned in templates");
}, ft = /* @__PURE__ */ new Set(["Include", "Import", "FromImport", "Extends"]), ht = (E) => {
  if (ft.has(E.typename))
    throw new Error("Loading another template is not allowed in templates");
  if (E.typename === "Symbol")
    je(E.value);
  else if (E.typename === "Is") {
    const j = E.right?.name ?? E.right;
    j?.value !== void 0 && je(j.value);
  } else E.typename === "FunCall" && xe(E.name);
  for (const j of ut(E))
    if (Be(j), Fe.has(String(j?.value)))
      throw new Error("Assigning to `" + String(j?.value) + "` is not allowed in templates");
  pt(E).forEach(Be);
}, mt = (E) => typeof E == "object" && E !== null && "typename" in E, Ie = (E, j) => {
  Array.isArray(E) ? E.forEach((O) => Ie(O, j)) : mt(E) && (j(E), Object.values(E).forEach((O) => Ie(O, j)));
}, dt = (E) => {
  if (typeof E != "string")
    throw new Error("Templates must be strings");
  const j = Oe;
  let O;
  try {
    O = j.parser.parse(E);
  } catch {
    return;
  }
  Ie(O, ht);
}, vt = () => Oe.runtime, yt = () => {
  const E = new Oe.Environment([]);
  E.loaders = [];
  const j = E;
  return j.getFilter = function(O) {
    if (!be(this.filters, O) || !this.filters[O])
      throw new Error("filter not found: " + O);
    return this.filters[O];
  }, j.getTest = function(O) {
    if (!be(this.tests, O) || !this.tests[O])
      throw new Error("test not found: " + O);
    return this.tests[O];
  }, j.getGlobal = function(O) {
    if (!be(this.globals, O) || typeof this.globals[O] > "u")
      throw new Error("global not found: " + O);
    return this.globals[O];
  }, E;
};
let Se = !1;
function _t(E) {
  const j = vt();
  if (Se || !j)
    return E();
  const O = j.memberLookup, C = j.contextOrFrameLookup, L = j.callWrap;
  j.memberLookup = (d, k) => {
    if (d == null || we.has(d))
      return;
    const c = at(k);
    if (!(typeof c == "string" && Fe.has(c)) && !we.has(d[c]))
      return O(d, c);
  }, j.contextOrFrameLookup = (d, k, c) => {
    const v = String(c);
    if (Fe.has(v))
      return;
    let m = k.lookup(v);
    if (m === void 0) {
      const { ctx: x, env: M } = d;
      be(x, v) ? m = x[v] : be(M.globals, v) && (m = M.globals[v]);
    }
    if (!we.has(m))
      return m;
  }, j.callWrap = (d, k, c, v) => {
    if (we.has(d))
      throw new Error("Unable to call `" + String(k) + "`, which is not allowed in templates");
    return L(d, k, c, v);
  }, Se = !0;
  try {
    return E();
  } finally {
    j.memberLookup = O, j.contextOrFrameLookup = C, j.callWrap = L, Se = !1;
  }
}
function gt(E) {
  const j = {};
  for (const [C, L] of Object.entries(E.templates))
    dt(L), j[C] = Oe.compile(L, yt());
  const O = (C) => {
    C.result = {};
    for (const L of Object.keys(E.templates))
      C.result[L] = j[L].render(C.properties || {});
  };
  return _t(() => {
    "features" in E.geojson ? E.geojson.features.forEach(O) : O(E.geojson);
  }), E.geojson;
}
const bt = {
  templateExtractor: gt
};
function Ve(E) {
  const j = {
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
  return Object.keys(j).reduce((O, C) => {
    if (O[C] !== void 0)
      throw new Error(`Invalid Maplat option key: ${C}. Use "${j[C]}" instead.`);
    return O;
  }, E);
}
const kt = [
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
], wt = [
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
  ...kt.filter((E) => E.startup).map((E) => E.prop),
  ...wt.filter((E) => E.startup).map((E) => E.prop)
];
const Et = Object.freeze({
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
Et.textLength * 4;
const Ge = Object.freeze({
  stepMs: 50,
  pulse: Object.freeze({ periodSteps: 24, maxScale: 1.15 }),
  bounce: Object.freeze({ periodSteps: 24, height: 12 }),
  ripple: Object.freeze({
    periodSteps: 32,
    minRadius: 4,
    maxRadius: 24,
    maxOpacity: 0.8,
    strokeWidth: 2,
    casingColor: "#ffffff",
    casingWidth: 4,
    defaultColor: "#003dc5",
    still: Object.freeze({ radius: 14, opacity: 0.6 })
  }),
  sprite: Object.freeze({ defaultFps: 10, maxFps: 20, maxFrames: 1e3, maxSize: 1024 })
}), xt = ["pulse", "ripple", "bounce"], Ot = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i, Ae = /* @__PURE__ */ new Set();
function We(E) {
  if (E === !1) return !0;
  if (typeof E == "string") return E !== "";
  if (!E || typeof E != "object" || Array.isArray(E)) return !1;
  try {
    const j = E.type;
    return typeof j == "string" && j !== "";
  } catch {
    return !1;
  }
}
function $e(E) {
  Ae.size >= 20 || Ae.has(E) || (Ae.add(E), console.warn(`[Maplat] ${E}`));
}
const Ee = (E, j) => Number.isInteger(E) && E >= 1 && E <= j;
function Lt(E, j) {
  const O = Ge.sprite, { width: C, height: L, frames: d, fps: k } = E, c = E.columns === void 0 ? d : E.columns;
  if (!Ee(C, O.maxSize) || !Ee(L, O.maxSize) || !Ee(d, O.maxFrames) || !Ee(c, O.maxFrames)) {
    $e('iconAnimation "sprite" needs whole numbers for width, height and frames (and columns, if given)');
    return;
  }
  const v = typeof k == "number" && Number.isFinite(k) && k >= 0 ? Math.min(k, O.maxFps) : O.defaultFps;
  return { type: "sprite", width: C, height: L, frames: d, columns: c, fps: v, when: j };
}
function Tt(E) {
  try {
    if (!We(E) || E === !1) return;
    const j = typeof E == "string" ? { type: E } : E, O = j.type;
    if (O !== "sprite" && !xt.includes(O)) {
      const c = O.slice(0, 40);
      c !== "" && $e(`unknown iconAnimation type: ${JSON.stringify(c)}`);
      return;
    }
    const C = j.when;
    if (C !== void 0 && C !== "always" && C !== "selected") return;
    const L = C === "selected" ? "selected" : "always";
    if (O === "sprite") return Lt(j, L);
    const d = j.color, k = typeof d == "string" && Ot.test(d) ? d : Ge.ripple.defaultColor;
    return { type: O, when: L, color: k };
  } catch {
    return;
  }
}
function St(E, j, O) {
  const C = [E, j, O].filter(We);
  if (C[0] !== !1) return C[0];
  const L = C.find((k) => k !== !1), d = typeof L == "object" && L.type === "sprite" ? Tt(L) : void 0;
  return d?.type === "sprite" ? { ...d, fps: 0 } : !1;
}
const Ce = /\{%-?\s*(end)?(raw|verbatim)\s*-?%\}/g;
function At(E) {
  if (!E.includes("{%")) return E;
  const j = [];
  Ce.lastIndex = 0;
  for (let c = Ce.exec(E); c; c = Ce.exec(E))
    j.push({ start: c.index, end: c.index + c[0].length, close: !!c[1], kind: c[2] });
  if (j.length === 0) return E;
  const O = { raw: [], verbatim: [] };
  j.forEach((c, v) => {
    c.close && O[c.kind].push(v);
  });
  const C = { raw: 0, verbatim: 0 };
  let L = "", d = 0, k = 0;
  for (; k < j.length; ) {
    const c = j[k];
    if (c.close) {
      k++;
      continue;
    }
    const v = O[c.kind];
    let m = C[c.kind];
    for (; m < v.length && v[m] < k; ) m++;
    if (C[c.kind] = m, m === v.length) {
      k++;
      continue;
    }
    L += E.slice(d, c.start), d = j[v[m]].end, k = v[m] + 1;
  }
  return L + E.slice(d);
}
function Ke(E, j, O) {
  const C = E.indexOf(j);
  return C >= 0 && E.indexOf(O, C + j.length) >= 0;
}
const Ct = 'MaplatApp: poiTemplate/iconTemplate written in the lodash.template syntax (<% %>, <%= %>, <%- %>, ${ }) is no longer evaluated since @maplat/core 1.3.0, and was ignored. Rewrite it in the Nunjucks syntax ({{ }}, {% %}); wrap literal "<%" or "${" in {% raw %}...{% endraw %}.', Nt = 'See the "Removed" section of the 1.3.0 CHANGELOG: https://github.com/code4history/MaplatCore/blob/master/CHANGELOG.md';
let Me = !1, De = !1;
function ze(E) {
  return Array.from(E).slice(0, 80).join("");
}
function Ft(E) {
  const j = At(E);
  return Ke(j, "<%", "%>") || Ke(j, "${", "}");
}
function It(E, j) {
  Me || (Me = !0, console.warn(`${Ct} First template found (${E}): "${ze(j)}". ${Nt}`));
}
function Pe(E, j) {
  if (De) return;
  De = !0;
  const C = (j instanceof Error ? j.message : String(j)).split(`
`).map((L) => L.trim()).filter((L) => L).join(" ");
  console.warn(`MaplatApp: a poiTemplate/iconTemplate failed to render and was ignored: ${C}. First template: "${ze(E)}".`);
}
function Je(E, j, O) {
  if (Ft(j)) {
    It(E, j);
    return;
  }
  try {
    const C = { type: "Feature", geometry: null, properties: O };
    return bt.templateExtractor({ geojson: C, templates: { t: j } }), C.result.t;
  } catch (C) {
    Pe(j, C);
    return;
  }
}
function Pt(E, j) {
  const O = Je("iconTemplate", E, j);
  if (O === void 0) return;
  let C;
  try {
    C = JSON.parse(O);
  } catch (L) {
    Pe(E, L);
    return;
  }
  if (C === null || typeof C != "object" || Array.isArray(C)) {
    Pe(E, new Error("iconTemplate did not produce a JSON object"));
    return;
  }
  return C;
}
function Rt(E, ...j) {
  const O = Ve(Object.assign({}, E));
  let C;
  if (!O.icon) {
    const k = j.reduce(
      (c, v) => {
        if (c) return c;
        const m = v.iconTemplate, x = m ? Pt(m, O) : void 0;
        if (x)
          return x;
        if (v.icon)
          return {
            icon: v.icon,
            selectedIcon: v.selectedIcon
          };
      },
      void 0
    );
    k && (O.icon = k.icon, O.selectedIcon = k.selectedIcon, C = k.iconAnimation);
  }
  let L;
  try {
    L = j[0]?.iconAnimation;
  } catch {
    L = void 0;
  }
  const d = St(O.iconAnimation, C, L);
  return d === void 0 ? delete O.iconAnimation : O.iconAnimation = d, O;
}
function jt(E, ...j) {
  const O = Ve(E);
  return O.html ? O : j.reduce((C, L) => {
    if (C) return C;
    const d = L.poiTemplate;
    if (d) {
      const k = Je("poiTemplate", d, O);
      return k === void 0 ? void 0 : (O.html = k, O.poiStyle = O.poiStyle || L.poiStyle, O);
    }
  }, void 0) || O;
}
function Bt(E, ...j) {
  const O = Rt(E, ...j);
  return jt(O, ...j);
}
export {
  Bt as applyPoiTemplates,
  jt as createHtmlFromTemplate,
  Rt as createIconSet
};
//# sourceMappingURL=maplat_core_template.js.map
