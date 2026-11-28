(function () {
  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;

  var VALID_EMAIL = "qa@acme.io";
  var VALID_PASSWORD = "Test@1234";

  function Logo() {
    return h(
      "div",
      { className: "brand" },
      h("div", { className: "brand-mark" }, "A"),
      h("span", null, "Acme Workspace")
    );
  }

  function EyeIcon(props) {
    return h(
      "svg",
      { width: 17, height: 17, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
      h("path", { d: "M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" }),
      h("circle", { cx: 12, cy: 12, r: 3 })
    );
  }

  function Login(props) {
    var email = useState("");
    var password = useState("");
    var remember = useState(true);
    var showPw = useState(false);
    var error = useState("");
    var loading = useState(false);
    var emailErr = useState("");
    var pwErr = useState("");
    var emailRef = useRef(null);

    useEffect(function () {
      if (emailRef.current) emailRef.current.focus();
    }, []);

    function submit(e) {
      e.preventDefault();
      var em = email[0].trim();
      var pw = password[0];
      var nextEmailErr = "";
      var nextPwErr = "";
      var nextError = "";

      if (!em) nextEmailErr = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) nextEmailErr = "Enter a valid email address";
      if (!pw) nextPwErr = "Password is required";

      emailErr[1](nextEmailErr);
      pwErr[1](nextPwErr);
      if (nextEmailErr || nextPwErr) {
        error[1]("");
        return;
      }

      loading[1](true);
      setTimeout(function () {
        loading[1](false);
        if (em.toLowerCase() === VALID_EMAIL && pw === VALID_PASSWORD) {
          props.onLogin({ email: VALID_EMAIL, name: "Priya Sharma" });
        } else {
          nextError = "Incorrect email or password. Please try again.";
          error[1](nextError);
          password[1]("");
        }
      }, 700);
    }

    function fillDemo() {
      email[1](VALID_EMAIL);
      password[1](VALID_PASSWORD);
      error[1]("");
      emailErr[1]("");
      pwErr[1]("");
    }

    return h(
      "div",
      { className: "login-wrap" },
      h(
        "section",
        { className: "login-story" },
        h(Logo, null),
        h(
          "div",
          null,
          h("h2", { className: "story-title" }, "One workspace for every test run."),
          h(
            "p",
            { className: "story-copy" },
            "Plan, execute and report on your quality suite from a single dashboard. Everything your QA team needs, without the tab juggling."
          ),
          h(
            "ul",
            { className: "story-points" },
            [
              "Live pass-rate and coverage metrics",
              "Traceability from requirement to result",
              "Automated regression signals on every build"
            ].map(function (text, i) {
              return h(
                "li",
                { key: i },
                h("span", { className: "tick" }, "\u2713"),
                h("span", null, text)
              );
            })
          )
        ),
        h("div", { className: "story-foot" }, "\u00A9 2026 Acme Workspace \u2022 Demo environment")
      ),
      h(
        "section",
        { className: "login-pane" },
        h(
          "form",
          { className: "card", onSubmit: submit, noValidate: true, "aria-label": "Sign in form" },
          h("h1", null, "Sign in"),
          h("p", { className: "sub" }, "Welcome back. Enter your details to continue."),

          error[0]
            ? h(
                "div",
                { className: "alert", role: "alert" },
                h("span", { "aria-hidden": "true" }, "\u26A0"),
                h("span", null, error[0])
              )
            : null,

          h(
            "div",
            { className: "field" },
            h("label", { htmlFor: "email" }, "Work email"),
            h(
              "div",
              { className: "input-shell" + (emailErr[0] ? " invalid" : "") },
              h("input", {
                ref: emailRef,
                id: "email",
                name: "email",
                type: "email",
                autoComplete: "username",
                placeholder: "you@company.com",
                value: email[0],
                "aria-invalid": emailErr[0] ? "true" : "false",
                "aria-describedby": emailErr[0] ? "email-error" : undefined,
                onChange: function (e) {
                  email[1](e.target.value);
                  emailErr[1]("");
                  error[1]("");
                }
              })
            ),
            emailErr[0] ? h("div", { id: "email-error", className: "alert", style: { margin: "8px 0 0", padding: "7px 10px", fontSize: "12px" }, role: "alert" }, emailErr[0]) : null
          ),

          h(
            "div",
            { className: "field" },
            h("label", { htmlFor: "password" }, "Password"),
            h(
              "div",
              { className: "input-shell" + (pwErr[0] ? " invalid" : "") },
              h("input", {
                id: "password",
                name: "password",
                type: showPw[0] ? "text" : "password",
                autoComplete: "current-password",
                placeholder: "Enter your password",
                value: password[0],
                "aria-invalid": pwErr[0] ? "true" : "false",
                onChange: function (e) {
                  password[1](e.target.value);
                  pwErr[1]("");
                  error[1]("");
                }
              }),
              h(
                "button",
                {
                  type: "button",
                  className: "ghost-btn",
                  onClick: function () {
                    showPw[1](!showPw[0]);
                  },
                  "aria-label": showPw[0] ? "Hide password" : "Show password"
                },
                showPw[0] ? "Hide" : "Show"
              )
            ),
            pwErr[0] ? h("div", { className: "alert", style: { margin: "8px 0 0", padding: "7px 10px", fontSize: "12px" }, role: "alert" }, pwErr[0]) : null
          ),

          h(
            "div",
            { className: "row-between" },
            h(
              "label",
              { className: "check" },
              h("input", {
                type: "checkbox",
                checked: remember[0],
                onChange: function (e) {
                  remember[1](e.target.checked);
                }
              }),
              "Keep me signed in"
            ),
            h("a", { className: "link", href: "#", onClick: function (e) { e.preventDefault(); } }, "Forgot password?")
          ),

          h(
            "button",
            { className: "btn-primary", type: "submit", disabled: loading[0] },
            loading[0] ? h("span", { className: "spinner", "aria-hidden": "true" }) : null,
            loading[0] ? "Signing in\u2026" : "Sign in"
          ),

          h(
            "div",
            { className: "hint" },
            h("div", null, h("strong", null, "Demo credentials")),
            h("div", null, "Email: ", h("code", null, VALID_EMAIL)),
            h("div", null, "Password: ", h("code", null, VALID_PASSWORD)),
            h(
              "button",
              { type: "button", className: "ghost-btn", style: { marginTop: "6px", padding: 0 }, onClick: fillDemo },
              "Autofill credentials \u2192"
            )
          )
        )
      )
    );
  }

  var NAV = [
    { id: "overview", label: "Overview" },
    { id: "test-runs", label: "Test runs" },
    { id: "suites", label: "Suites" },
    { id: "reports", label: "Reports" }
  ];

  var RUNS = [
    { id: "TR-1042", suite: "Checkout — Smoke", env: "Staging", status: "Passed", duration: "4m 12s", when: "12 min ago", by: "Priya S." },
    { id: "TR-1041", suite: "Payments — Regression", env: "Staging", status: "Running", duration: "1m 48s", when: "just now", by: "CI pipeline" },
    { id: "TR-1040", suite: "Login — Negative", env: "QA", status: "Failed", duration: "52s", when: "38 min ago", by: "Rohan M." },
    { id: "TR-1039", suite: "Search — API", env: "Production", status: "Passed", duration: "2m 03s", when: "1 hr ago", by: "CI pipeline" },
    { id: "TR-1038", suite: "Onboarding — E2E", env: "QA", status: "Skipped", duration: "\u2014", when: "2 hrs ago", by: "Aisha K." }
  ];

  var BARS = [
    { day: "Mon", v: 62 },
    { day: "Tue", v: 78 },
    { day: "Wed", v: 54 },
    { day: "Thu", v: 91 },
    { day: "Fri", v: 84 },
    { day: "Sat", v: 38 },
    { day: "Sun", v: 46 }
  ];

  var STATS = [
    { k: "Total test cases", v: "1,284", d: "\u2191 42 this week", cls: "up" },
    { k: "Pass rate", v: "94.2%", d: "\u2191 1.8% vs last run", cls: "up" },
    { k: "Open defects", v: "23", d: "\u2193 5 since Monday", cls: "up" },
    { k: "Flaky tests", v: "7", d: "\u2191 2 new today", cls: "down" }
  ];

  var ACTIVITY = [
    { icon: "\u2713", text: "Checkout — Smoke passed on Staging", time: "12 min ago" },
    { icon: "\u2715", text: "Login — Negative failed: password reset flow", time: "38 min ago" },
    { icon: "\u25B6", text: "Payments — Regression triggered by CI", time: "1 hr ago" },
    { icon: "\u2691", text: "Aisha K. commented on TR-1034", time: "2 hrs ago" }
  ];

  function Dashboard(props) {
    var active = useState("overview");
    var toast = useState("");

    useEffect(function () {
      toast[1]("Signed in as " + props.user.email);
      var t = setTimeout(function () {
        toast[1]("");
      }, 3200);
      return function () {
        clearTimeout(t);
      };
    }, []);

    function initials(name) {
      return name
        .split(" ")
        .map(function (p) { return p.charAt(0); })
        .join("")
        .slice(0, 2)
        .toUpperCase();
    }

    var maxBar = Math.max.apply(
      null,
      BARS.map(function (b) { return b.v; })
    );

    return h(
      "div",
      { className: "app" },
      h(
        "aside",
        { className: "side" },
        h(Logo, null),
        h("div", { className: "nav-label" }, "Workspace"),
        NAV.map(function (n) {
          return h(
            "button",
            {
              key: n.id,
              className: "nav-item" + (active[0] === n.id ? " active" : ""),
              onClick: function () { active[1](n.id); }
            },
            h("span", { className: "dot" }),
            n.label
          );
        }),
        h(
          "div",
          { className: "side-foot" },
          h(
            "button",
            { className: "nav-item", onClick: props.onLogout },
            h("span", { className: "dot" }),
            "Sign out"
          )
        )
      ),
      h(
        "main",
        { className: "main" },
        h(
          "div",
          { className: "topbar" },
          h(
            "div",
            null,
            h("h2", null, "Welcome back, " + props.user.name.split(" ")[0] + "."),
            h("p", null, "Here is what happened across your suites today.")
          ),
          h(
            "div",
            { className: "user" },
            h("div", { className: "avatar" }, initials(props.user.name)),
            h(
              "div",
              { className: "user-meta" },
              h("strong", null, props.user.name),
              h("span", null, props.user.email)
            ),
            h("button", { className: "btn-ghost", onClick: props.onLogout }, "Log out")
          )
        ),

        h(
          "div",
          { className: "stats" },
          STATS.map(function (s, i) {
            return h(
              "div",
              { className: "stat", key: i },
              h("div", { className: "k" }, s.k),
              h("div", { className: "v" }, s.v),
              h("div", { className: "d " + s.cls }, s.d)
            );
          })
        ),

        h(
          "div",
          { className: "grid-2" },
          h(
            "div",
            { className: "panel" },
            h("h3", null, "Executions this week"),
            h("p", { className: "p-sub" }, "Total runs per day across all environments"),
            h(
              "div",
              { className: "bars" },
              BARS.map(function (b, i) {
                return h(
                  "div",
                  { className: "bar-col", key: i, title: b.day + ": " + b.v + " runs" },
                  h("div", { className: "bar", style: { height: (b.v / maxBar) * 128 + "px" } }),
                  h("span", null, b.day)
                );
              })
            )
          ),
          h(
            "div",
            { className: "panel" },
            h("h3", null, "Recent activity"),
            h("p", { className: "p-sub" }, "Latest events in your workspace"),
            h(
              "ul",
              { className: "activity" },
              ACTIVITY.map(function (a, i) {
                return h(
                  "li",
                  { key: i },
                  h("div", { className: "bullet" }, a.icon),
                  h("div", null, h("p", null, a.text), h("small", null, a.time))
                );
              })
            )
          )
        ),

        h(
          "div",
          { className: "panel", style: { marginTop: "14px" } },
          h("h3", null, "Recent test runs"),
          h("p", { className: "p-sub" }, "Last 5 executions"),
          h(
            "table",
            null,
            h(
              "thead",
              null,
              h(
                "tr",
                null,
                h("th", null, "Run ID"),
                h("th", null, "Suite"),
                h("th", null, "Environment"),
                h("th", null, "Status"),
                h("th", null, "Duration"),
                h("th", null, "Triggered by"),
                h("th", null, "When")
              )
            ),
            h(
              "tbody",
              null,
              RUNS.map(function (r) {
                var cls = r.status === "Passed" ? "pass" : r.status === "Failed" ? "fail" : r.status === "Running" ? "run" : "skip";
                return h(
                  "tr",
                  { key: r.id },
                  h("td", { className: "mono" }, r.id),
                  h("td", null, r.suite),
                  h("td", null, r.env),
                  h("td", null, h("span", { className: "pill " + cls }, r.status)),
                  h("td", null, r.duration),
                  h("td", null, r.by),
                  h("td", { style: { color: "#93a0bb" } }, r.when)
                );
              })
            )
          )
        )
      ),
      toast[0] ? h("div", { className: "toast" }, h("span", null, "\u2713"), h("span", null, toast[0])) : null
    );
  }

  function App() {
    var user = useState(null);

    return user[0]
      ? h(Dashboard, {
          user: user[0],
          onLogout: function () {
            user[1](null);
          }
        })
      : h(Login, {
          onLogin: function (u) {
            user[1](u);
          }
        });
  }

  ReactDOM.createRoot(document.getElementById("root")).render(h(App, null));
})();
