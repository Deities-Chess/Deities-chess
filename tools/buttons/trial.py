# Puts css/buttons.css into an existing single-file trial: python3 tools/buttons/trial.py base.html out.html
import base64, json, re, sys

base, out = sys.argv[1:3]
t = open(base).read()
css = open("css/buttons.css").read()
css = re.sub(
    r'url\("\.\./(assets/fonts/[\w-]+\.woff2)"\)',
    lambda m: 'url("data:font/woff2;base64,' + base64.b64encode(open(m[1], "rb").read()).decode() + '")',
    css,
)


def swap(t, name, change):
    m = re.search(r"\b" + name + r"\s*=\s*", t)
    d, n = json.JSONDecoder().raw_decode(t, m.end())
    change(d)
    return t[: m.end()] + json.dumps(d, ensure_ascii=False).replace("</", "<\\/") + t[n:]


t = swap(t, "DC_CSS", lambda d: d.update({"css/buttons.css": css}))
t = swap(t, "DC_PCSS", lambda d: [v.append("css/buttons.css") for v in d.values() if "css/buttons.css" not in v])
open(out, "w").write(t)
