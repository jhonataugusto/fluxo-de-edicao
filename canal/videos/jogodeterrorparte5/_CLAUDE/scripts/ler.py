import json, sys
sys.stdout.reconfigure(encoding='utf-8')
for n in sys.argv[1:]:
    j = json.load(open(f'../transcricao/{n}/transcricao.json', encoding='utf-8'))
    print(f'######## {n}  ({j["duracao_s"]:.0f} s)')
    buf, ini, fim = '', None, 0
    for f in j['frases']:
        if ini is None:
            ini = f['inicio']
        if buf and (f['inicio'] - fim > 1.2 or f['fim'] - ini > 14):
            print(f'[{ini:6.1f}-{fim:6.1f}] {buf.strip()}')
            buf, ini = '', f['inicio']
        buf += ' ' + f['texto']
        fim = f['fim']
    print(f'[{ini:6.1f}-{fim:6.1f}] {buf.strip()}')
