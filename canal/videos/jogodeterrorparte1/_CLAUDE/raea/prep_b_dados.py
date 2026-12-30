# Extrai o material real do repositório Umbriver para media/b/repo.json (sem caminhos com nome de usuário).
import json, re, subprocess, pathlib
R = pathlib.Path(r"C:\Users\jhonata\Documents\Umbriver")
OUT = pathlib.Path(r"C:\Users\jhonata\Documents\canal-jonato\videos\jogodeterrorparte1\_CLAUDE\raea\media\b\repo.json")
BS = "\\"

def limpa(s):
    s = re.sub(r"[A-Za-z]:\\Users\\[^\\\s`]+\\Documents\\", "", s)  # C:\Users\x\Documents\Umbriver -> Umbriver
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)  # links: só o texto
    return s.replace("**", "").replace("`", "")

def linhas(p, n=None):
    t = (R / p).read_text(encoding="utf-8").splitlines()
    return [limpa(x) for x in (t[:n] if n else t)]

def git(*a):
    return subprocess.run(["git", "-C", str(R), *a], capture_output=True, text=True, encoding="utf-8").stdout

log = [l.split(" ", 1) for l in git("log", "--oneline").splitlines()][::-1]  # mais antigo primeiro
feats = []
for d in sorted((R / "docs/features").iterdir()):
    if d.is_dir():
        dt = git("log", "--diff-filter=A", "--format=%ad", "--date=iso-strict", "--", f"docs/features/{d.name}").split()
        feats.append((dt[-1] if dt else "9", d.name))
feats = [n for _, n in sorted(feats)]
assert len(feats) == 31, len(feats)
assert len(log) == 413, len(log)
dados = {
    "grillWG": linhas("docs/features/world-generation/grill.md", 66),
    "grillPM": linhas("docs/features/player-movement/grill.md"),
    "prdPM": linhas("docs/features/player-movement/prd.md", 30),
    "planPM": linhas("docs/features/player-movement/plan.md", 40),
    "claude": linhas("CLAUDE.md"),
    "rules": sorted(p.name for p in (R / ".claude/rules").glob("*.md")),
    "features": feats,
    "log": log,
}
txt = json.dumps(dados, ensure_ascii=False)
assert "jhonata" not in txt.lower() and ("users" + BS + BS) not in txt.lower()
OUT.write_text(txt, encoding="utf-8")
print(len(txt), dados["grillWG"][11][:200], dados["grillWG"][37][-200:], feats[:3], log[0])
