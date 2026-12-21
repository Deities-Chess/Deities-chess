// Deities Chess · Log in or create an account (login.html)
let signup = false;
function pageBoot() {
  if (location.hash === "#signup") signup = true;
  const v = (id) => $("#" + id).value;
  $("#a-v-login").onclick = () => {
    signup = false;
    acct.err = "";
    acct.msg = "";
    render();
  };
  $("#a-v-signup").onclick = () => {
    signup = true;
    acct.err = "";
    acct.msg = "";
    render();
  };
  $("#a-f").onsubmit = (e) => {
    e.preventDefault();
    signup ? acctSignup(v("a-em"), v("a-pw")) : acctLogin(v("a-em"), v("a-pw"));
  };
  $("#a-forgot").onclick = () => acctForgot(v("a-em"));
}
function pageRender() {
  const shown = (id, on) => {
    $("#" + id).hidden = !on;
  };
  shown("a-msg", !!acct.msg);
  $("#a-msg").textContent = acct.msg;
  shown("a-err", !!acct.err);
  $("#a-err").textContent = acct.err;
  const inn = !!acct.sess && acct.state !== "out";
  shown("lg-in", inn);
  shown("lg-form", !inn);
  if (inn) $("#lg-name").textContent = acct.prof ? acct.prof.username : "your account";
  $("#lg-title").textContent = signup ? "Create account" : "Log in";
  $("#a-v-login").setAttribute("aria-pressed", String(!signup));
  $("#a-v-signup").setAttribute("aria-pressed", String(signup));
  $("#a-pw").autocomplete = signup ? "new-password" : "current-password";
  const b = $("#a-submit");
  b.disabled = acct.busy;
  b.textContent = acct.busy ? "Please wait…" : signup ? "Create account" : "Log in";
  shown("a-su-note", signup);
  shown("a-forgot", !signup);
}
