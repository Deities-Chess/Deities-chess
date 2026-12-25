// Deities Chess · Your account (account.html): profile, username, favourite deity, new password
function pageBoot() {
  const v = (id) => $("#" + id).value;
  $("#a-nf").onsubmit = (e) => {
    e.preventDefault();
    acctName(v("a-name"));
  };
  $("#a-npf").onsubmit = (e) => {
    e.preventDefault();
    acctNewPw(v("a-np"));
  };
  document.querySelectorAll(".a-out").forEach((b) => (b.onclick = acctOut));
  $("#a-del").onclick = acctDelete;
  $("#a-retry").onclick = () => {
    acct.err = "";
    acct.state = "loading";
    render();
    loadProf()
      .catch((e) => {
        acct.state = "offline";
        acct.err = e.message;
      })
      .finally(render);
  };
}
function pageRender() {
  const shown = (id, on) => {
    $("#" + id).hidden = !on;
  };
  shown("a-msg", !!acct.msg);
  $("#a-msg").textContent = acct.msg;
  shown("a-err", !!acct.err);
  $("#a-err").textContent = acct.err;
  const st =
    acct.state === "loading"
      ? "loading"
      : acct.state === "offline"
        ? "offline"
        : acct.view === "newpw" && acct.sess
          ? "newpw"
          : acct.state === "name"
            ? "name"
            : acct.state === "in"
              ? "in"
              : "none";
  for (const k of ["loading", "offline", "newpw", "name", "in", "none"]) shown("a-" + k + "-view", st === k);
  document.querySelectorAll("#acct form .btn.pri,#a-del").forEach((b) => (b.disabled = acct.busy));
  if (st === "name") {
    $("#a-fav-name").innerHTML = favHTML(acct.pendFav);
  }
  if (st === "in") {
    const p = acct.prof;
    $("#a-prof").innerHTML =
      `<div class="arat"><small>Rating</small><b>${p.rating}</b></div><div><b class="aname">${hx(p.username)}</b>${myTitle() ? `<div class="atitle">${TITLES[myTitle()].i} ${hx(TITLES[myTitle()].n)}</div>` : ""}<div class="note">${p.games} rated game${p.games === 1 ? "" : "s"} · ${p.wins} won · ${p.losses} lost · ${p.draws} drawn</div><div class="note">${hx(acct.sess.user.email || "")}</div></div>`;
    $("#a-fav-in").innerHTML = favHTML(p.fav);
    $("#a-titles").innerHTML = titlesHTML();
    wireTitles($("#a-titles"));
  }
  document.querySelectorAll(".favb").forEach(
    (b) =>
      (b.onclick = () => {
        const d = b.dataset.fav;
        sfx("card");
        if (acct.state === "name") {
          acct.pendFav = d;
          render();
        } else if (acct.state === "in" && acct.prof.fav !== d) acctFav(d);
      }),
  );
}
