#!/usr/bin/env python3
"""Converte os arquivos-fonte (scripts/fontes) em JSON para a plataforma (content/ e public/).

Rode com:  npm run conteudo   (ou  python3 scripts/gerar_conteudo.py)
Formato dos .txt: @G grupo | cor | introdução ;  @@ item ;  ::campo valor
"""
import json, re, sys, unicodedata, os

BASE = os.path.dirname(os.path.abspath(__file__))
FONTES = os.path.join(BASE, 'fontes')
RAIZ = os.path.dirname(BASE)
CONTENT = os.path.join(RAIZ, 'content')
PUBLIC = os.path.join(RAIZ, 'public')
ML = {'e', 'r', 's', 'x'}
PROBS = []


def rd(nome):
    return open(os.path.join(FONTES, nome), encoding='utf-8').read()


def rds(*nomes):
    """junta vários arquivos-fonte (os que não existem são ignorados)"""
    return '\n'.join(rd(n) for n in nomes if os.path.exists(os.path.join(FONTES, n)))


def parse(txt):
    groups = []; g = e = f = None
    for line in txt.replace('\r', '').split('\n'):
        if line.startswith('@G '):
            parts = line[3:].split(' | ')
            g = {'title': parts[0].strip(), 'color': parts[1].strip() if len(parts) > 1 else '', 'intro': parts[2].strip() if len(parts) > 2 else '', 'items': []}
            groups.append(g); e = None; f = None; continue
        if line.startswith('@@ '):
            e = {'name': line[3:].strip(), 'p': [], 'a': [], 'v': []}; g['items'].append(e); f = None; continue
        if e is None: continue
        m = re.match(r'^::([a-z]+)\s?(.*)$', line)
        if m:
            f, v = m.group(1), m.group(2)
            if f in ML: e[f] = [v] if v else []
            elif f == 'p':
                k = v.find(' | '); e['p'].append([v, ''] if k < 0 else [v[:k], v[k + 3:]])
            elif f == 'a': e['a'].append(v)
            elif f == 'v': e['v'] = [x.strip() for x in v.split(' | ') if x.strip()]
            else: e[f] = v
            continue
        if f in ML: e[f].append(line)
    for g in groups:
        for e in g['items']:
            for k in ML:
                if k in e:
                    while e[k] and not e[k][-1].strip(): e[k].pop()
                    e[k] = '\n'.join(e[k])
    return groups


def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')


def slugify(s, usados):
    b = re.sub(r'[^a-z0-9]+', '-', norm(s)).strip('-')[:60].strip('-') or 'item'
    s2, k = b, 2
    while s2 in usados:
        s2 = '%s-%d' % (b, k); k += 1
    usados.add(s2)
    return s2


def nome_partes(name):
    n = norm(name)
    return n, [re.sub(r'\(\)$', '', x).strip() for x in re.split(r'\s*[/,]\s*|\s+e\s+|\s{2,}', n)]


def acha_cmd(ref, cmds):
    """devolve o comando (dict) a que a referência se refere, ou None"""
    n = re.sub(r'\(\)$', '', norm(ref)).strip()
    for c in cmds:
        nm, ps = nome_partes(c['name'])
        if re.sub(r'\(\)$', '', nm) == n or n in ps: return c
    for c in cmds:
        if n and n in norm(c['name']): return c
    return None


# ---------------- extras (conteúdo novo) ----------------
def parse_extras(txt):
    """@@ conceito / ::cot texto / ::fx título / \\tex latex / .k símbolo | leitura | significado | no exemplo / ::exn texto"""
    out = {}; cur = None; fx = None
    for ln in txt.replace('\r', '').split('\n'):
        if not ln.strip() or ln.startswith('#'): continue
        if ln.startswith('@@ '):
            cur = out.setdefault(ln[3:].strip(), {'cot': '', 'fx': []}); fx = None; continue
        if cur is None: continue
        if ln.startswith('::cot '): cur['cot'] = (cur['cot'] + ' ' + ln[6:]).strip(); continue
        if ln.startswith('::fx '):
            fx = {'t': ln[5:].strip(), 'tex': '', 'parts': [], 'nota': ''}; cur['fx'].append(fx); continue
        if fx is None: PROBS.append('extras: linha solta ' + ln[:50]); continue
        if ln.startswith('\\tex '): fx['tex'] = ln[5:].strip(); continue
        if ln.startswith('::nota '): fx['nota'] = (fx['nota'] + ' ' + ln[7:]).strip(); continue
        if ln.startswith('::pic '):
            e_, _, t_ = ln[6:].partition(' | '); fx.setdefault('pic', []).append({'e': e_.strip(), 't': t_.strip()}); continue
        m = re.match(r'^\.(\d+)\s+(.*)$', ln)
        if m:
            cols = [c.strip() for c in m.group(2).split(' | ')]
            while len(cols) < 4: cols.append('')
            fx['parts'].append({'k': int(m.group(1)), 'sym': cols[0], 'ler': cols[1], 'sig': cols[2], 'ex': cols[3]})
            continue
        PROBS.append('extras: linha não reconhecida ' + ln[:60])
    for nome, d in out.items():
        for f in d['fx']:
            ks = sorted(set(int(k) for k in re.findall(r'\[\[(\d+)\|', f['tex'])))
            kp = sorted(p['k'] for p in f['parts'])
            if ks != kp: PROBS.append('fórmula "%s" (%s): marcadores %s ≠ partes %s' % (f['t'], nome, ks, kp))
    return out


def parse_simbolos(txt):
    """@G grupo | intro ;  @@ latex | nome | leitura ;  ::s significado ; ::x exemplo ; ::c conceitos (| separados) ; ::r no R"""
    groups = []; g = e = None
    for ln in txt.replace('\r', '').split('\n'):
        if not ln.strip() or ln.startswith('#'): continue
        if ln.startswith('@G '):
            p = ln[3:].split(' | '); g = {'title': p[0].strip(), 'intro': p[1].strip() if len(p) > 1 else '', 'items': []}; groups.append(g); continue
        if ln.startswith('@@ '):
            p = [x.strip() for x in ln[3:].split(' | ')]
            while len(p) < 3: p.append('')
            e = {'tex': p[0], 'nome': p[1], 'ler': p[2], 's': '', 'x': '', 'c': [], 'r': '', 'pic': []}; g['items'].append(e); continue
        if ln.startswith('::pic ') and e is not None:
            e_, _, t_ = ln[6:].partition(' | '); e['pic'].append({'e': e_.strip(), 't': t_.strip()}); continue
        m = re.match(r'^::([sxcr])\s?(.*)$', ln)
        if m and e is not None:
            k, v = m.groups()
            if k == 'c': e['c'] = [x.strip() for x in v.split(' | ') if x.strip()]
            else: e[k] = (e[k] + ' ' + v).strip()
            continue
        PROBS.append('símbolos: linha não reconhecida ' + ln[:60])
    return groups


def expande(tok):
    m = re.match(r'^([A-Za-z_]+)(\d+)\.\.(\d+)$', tok)
    if m: return ['%s%d' % (m.group(1), i) for i in range(int(m.group(2)), int(m.group(3)) + 1)]
    return [tok]


def toks(s):
    return re.findall(r'\w+="[^"]*"|"[^"]*"|\S+', s)


def parse_cenas(txt):
    """@@ conceito / ::cena título / + id glifo [tam] ["rótulo"] / + id bar #cor [larg] / + id box #cor w h / > legenda / alvo [row x y dx|col x y dy|at x y|x y] [k=v ...]"""
    out = {}; cur = None; nome = None
    for n, ln in enumerate(txt.replace('\r', '').split('\n'), 1):
        s = ln.strip()
        if not s or s.startswith('#'): continue
        if s.startswith('@@ '):
            nome = s[3:].strip(); cur = None; continue
        if s.startswith('::cena'):
            cur = {'t': s[6:].strip(), 'objs': [], 'steps': []}; out[nome] = cur; continue
        if cur is None: PROBS.append('cenas linha %d solta' % n); continue
        if s.startswith('+ '):
            tk = toks(s[2:]); ids = expande(tk[0]); g = tk[1] if len(tk) > 1 else '?'
            for i, id_ in enumerate(ids):
                o = {'id': id_}
                if g == 'bar': o.update(k='bar', c=tk[2] if len(tk) > 2 else '#4aa3ff'); o['w'] = float(tk[3]) if len(tk) > 3 else 6
                elif g == 'box': o.update(k='box', c=tk[2], w=float(tk[3]), h=float(tk[4]))
                elif g.startswith('"'):
                    o.update(k='txt', g=g.strip('"'))
                    rest = tk[2:]
                    if rest and re.match(r'^[\d.]+$', rest[0]): o['sz'] = float(rest.pop(0))
                    if rest and rest[0].startswith('#'): o['c'] = rest.pop(0)
                else:
                    o.update(k='g', g=g); rest = tk[2:]
                    if rest and re.match(r'^[\d.]+$', rest[0]): o['sz'] = float(rest.pop(0))
                    if rest and rest[0].startswith('"'): o['l0'] = rest[0].strip('"')
                cur['objs'].append(o)
            continue
        if s.startswith('> '):
            cur['steps'].append({'cap': s[2:].strip(), 'cmd': []}); continue
        if not cur['steps']: PROBS.append('cena %s: comando antes do primeiro passo (linha %d)' % (nome, n)); continue
        cur['steps'][-1]['cmd'].append((n, toks(s)))
    res = {}
    for nome, c in out.items():
        objs = {o['id']: o for o in c['objs']}
        estado = {}; frames = []
        for st in c['steps']:
            for n, tk in st['cmd']:
                ids = expande(tk[0]); rest = tk[1:]
                for i_ in ids:
                    if i_ not in objs: PROBS.append('cena %s linha %d: objeto "%s" não definido' % (nome, n, i_))
                pos = {}
                if rest and rest[0] in ('row', 'col', 'at', 'grid'):
                    kind = rest[0]; nums = []
                    rest = rest[1:]
                    while rest and re.match(r'^-?[\d.]+$', rest[0]): nums.append(float(rest.pop(0)))
                    for j, i_ in enumerate(ids):
                        if kind == 'row': pos[i_] = (nums[0] + j * nums[2], nums[1])
                        elif kind == 'col': pos[i_] = (nums[0], nums[1] + j * nums[2])
                        elif kind == 'at': pos[i_] = (nums[0], nums[1])
                        elif kind == 'grid':  # x y dx dy cols
                            cols = int(nums[4]); pos[i_] = (nums[0] + (j % cols) * nums[2], nums[1] + (j // cols) * nums[3])
                elif len(rest) >= 2 and re.match(r'^-?[\d.]+$', rest[0]) and re.match(r'^-?[\d.]+$', rest[1]):
                    for i_ in ids: pos[i_] = (float(rest[0]), float(rest[1]))
                    rest = rest[2:]
                props = {}
                for kv in rest:
                    if '=' not in kv: PROBS.append('cena %s linha %d: "%s" não entendido' % (nome, n, kv)); continue
                    k, v = kv.split('=', 1); v = v.strip('"')
                    props[k] = float(v) if k in ('s', 'o', 'h', 'w', 'r') else v
                for i_ in ids:
                    e = dict(estado.get(i_, {}))
                    if i_ in pos: e['x'], e['y'] = pos[i_]
                    e.update(props)
                    if 'a' in props and props['a'] == '-': e.pop('a', None)
                    if 'l' not in e and objs.get(i_, {}).get('l0'): e['l'] = objs[i_]['l0']
                    if 'l' in props and props['l'] == '-': e.pop('l', None)
                    if 'x' not in e: PROBS.append('cena %s linha %d: "%s" sem posição' % (nome, n, i_)); continue
                    estado[i_] = e
            frames.append({'cap': st['cap'], 'st': {k: dict(v) for k, v in estado.items()}})
            for k in list(estado):  # animações de um passo só não continuam
                if estado[k].get('a') == 'pop': estado[k].pop('a')
        for f in frames:
            for k, e in f['st'].items():
                o = objs.get(k, {})
                if o.get('k') in ('g', 'txt') and (e['x'] < 2 or e['x'] > 98 or e['y'] < 3 or e['y'] > 97): PROBS.append('cena %s: "%s" fora do quadro (%s, %s)' % (nome, k, e['x'], e['y']))
        if len(frames) < 2: PROBS.append('cena %s com menos de 2 passos' % nome)
        res[nome] = {'t': c['t'], 'objs': [{k: v for k, v in o.items() if k != 'l0'} for o in c['objs']], 'frames': frames}
    return res


def main():
    conc = parse(rds('conc.txt', 'conc_mod2.out.txt', 'conc_mod3.txt', 'conc_amostragem.txt', 'conc_bigdata.txt'))
    rcmd = parse(rds('rcmd.txt', 'rcmd_mod2.out.txt', 'rcmd_mod3.txt'))
    qcmd = parse(rds('qcmd.txt', 'qcmd_mod3.txt'))
    rprob = parse(rds('rprob.txt', 'rprob_mod2.out.txt', 'rprob_mod3.txt'))
    qprob = parse(rds('qprob.txt', 'qprob_mod3.txt'))
    glos = parse(rds('glos.txt', 'glos_mod2.txt', 'glos_mod3.txt'))
    exer = json.load(open(os.path.join(FONTES, 'exercicios.json'), encoding='utf-8'))
    extras = parse_extras(rds('extras_conceitos.txt', 'extras_mod3.txt'))
    simb = parse_simbolos(rd('simbolos.txt')) if os.path.exists(os.path.join(FONTES, 'simbolos.txt')) else []
    cenas = parse_cenas(rds('cenas.txt', 'cenas_mod3.txt'))

    # ---- slugs ----
    us = set()
    for gs, lang in [(rcmd, 'r'), (qcmd, 'sql')]:
        for g in gs:
            g['slug'] = slugify(g['title'], set()); g['lang'] = lang
            for e in g['items']:
                e['slug'] = slugify(e['name'], us); e['lang'] = lang
    allcmds = {'r': [e for g in rcmd for e in g['items']], 'sql': [e for g in qcmd for e in g['items']]}
    uc = set()
    for g in conc:
        g['slug'] = slugify(g['title'], set())
        for e in g['items']: e['slug'] = slugify(e['name'], uc)
    cmap = {e['name']: e for g in conc for e in g['items']}
    up = set()
    for gs, lang in [(rprob, 'r'), (qprob, 'sql')]:
        for g in gs:
            g['slug'] = slugify(g['title'], set()); g['lang'] = lang
            for e in g['items']: e['slug'] = slugify(e['name'], up); e['lang'] = lang
    ug = set()
    for g in glos:
        for e in g['items']: e['slug'] = slugify(e['name'], ug)

    def link(ref, lang):
        if ref.startswith('C:'):
            c = cmap.get(ref[2:]) or next((x for n, x in cmap.items() if n.startswith(ref[2:].strip())), None)
            if not c: PROBS.append('link de conceito quebrado: ' + ref); return {'t': ref[2:], 'h': ''}
            return {'t': c['name'], 'h': '/conceitos/' + c['slug'], 'k': 'c'}
        c = acha_cmd(ref, allcmds[lang]) or acha_cmd(ref, allcmds['r' if lang == 'sql' else 'sql'])
        if not c: PROBS.append('veja também quebrado: ' + ref); return {'t': ref, 'h': ''}
        return {'t': ref, 'h': '/comandos/%s/%s' % (c['lang'], c['slug']), 'k': 'cmd'}

    # ---- exercícios ligados aos comandos ----
    exmap = {}
    sem_cmd = []
    for g in exer['groups']:
        lang = 'r' if g['lang'] == 'R' else 'sql'
        g['lang2'] = lang
        for c in g['cmds']:
            alvo = next((x for x in allcmds[lang] if x['name'] == c['name']), None) or acha_cmd(c['name'], allcmds[lang])
            if alvo is None: sem_cmd.append(c['name']); c['slug'] = slugify(c['name'], us); continue
            c['slug'] = alvo['slug']
            c['ref'] = '%s/%s' % (lang, alvo['slug'])
            exmap.setdefault(c['ref'], 0); exmap[c['ref']] += len(c['ex'])
    if sem_cmd: PROBS.append('exercícios sem comando no dicionário (ganham página própria): ' + ', '.join(sem_cmd))

    # ---- montar comandos ----
    def cmd_out(e):
        o = {k: e[k] for k in ['name', 'slug', 'lang'] if k in e}
        for k in ['k', 'f', 'o', 'q', 's', 'e', 'r', 'c']:
            if e.get(k): o[k] = e[k]
        o['p'] = e['p']; o['a'] = e['a']
        o['v'] = [link(v, e['lang']) for v in e['v']]
        o['nex'] = exmap.get('%s/%s' % (e['lang'], e['slug']), 0)
        return o
    comandos = [{'title': g['title'], 'slug': g['slug'], 'color': g['color'], 'intro': g['intro'], 'lang': g['lang'], 'items': [cmd_out(e) for e in g['items']]} for g in rcmd + qcmd]

    # problemas: ::c lista de comandos -> links
    def prob_out(e):
        o = cmd_out(e)
        o.pop('nex', None)
        cs = [x.strip() for x in e.get('c', '').split(',') if x.strip()]
        o['c'] = [link(x, e['lang']) for x in cs]
        return o
    problemas = [{'title': g['title'], 'slug': g['slug'], 'color': g['color'], 'intro': g['intro'], 'lang': g['lang'], 'items': [prob_out(e) for e in g['items']]} for g in rprob + qprob]

    conceitos = []
    usados_extras = set()
    for g in conc:
        items = []
        for e in g['items']:
            o = {k: e[k] for k in ['name', 'slug'] if k in e}
            for k in ['f', 'o', 'q', 'w', 'i', 's', 'x', 'e', 'r']:
                if e.get(k): o[k] = e[k]
            o['p'] = e['p']; o['a'] = [re.sub(r'C:([^.,;()]+?)(?= para| \(|[.,;]|$)', lambda m: m.group(1), a) for a in e['a']]
            o['alinks'] = []
            for a in e['a']:
                for m in re.finditer(r'C:([^.,;()]+?)(?= para| \(|[.,;]|$)', a):
                    o['alinks'].append(link('C:' + m.group(1).strip(), 'r'))
            o['v'] = [link(v, 'r') for v in e['v']]
            if e['name'] in cenas: o['cena'] = cenas[e['name']]
            ex = extras.get(e['name'])
            if ex:
                usados_extras.add(e['name']); o['cot'] = ex['cot']; o['fx'] = ex['fx']
            items.append(o)
        conceitos.append({'title': g['title'], 'slug': g['slug'], 'color': g['color'], 'intro': g['intro'], 'items': items})
    for n in cenas:
        if n not in cmap: PROBS.append('cena para conceito inexistente: ' + n)
    if cenas:
        f1 = [n for n in cmap if n not in cenas]
        if f1: PROBS.append('conceitos sem cena (%d): %s' % (len(f1), ', '.join(f1)))
        f2 = ['%s / %s' % (n, f['t']) for n, d in extras.items() for f in d['fx'] if not f.get('pic')]
        if f2: PROBS.append('fórmulas sem historinha (%d): %s' % (len(f2), '; '.join(f2[:8])))
        f3 = [s['nome'] for g in simb for s in g['items'] if not s['pic']]
        if f3: PROBS.append('símbolos sem historinha (%d): %s' % (len(f3), ', '.join(f3[:8])))
    for n in extras:
        if n not in usados_extras: PROBS.append('extras para conceito inexistente: ' + n)
    falt = [e['name'] for g in conc for e in g['items'] if e['name'] not in extras]
    if extras and falt: PROBS.append('conceitos sem extras (%d): %s' % (len(falt), ', '.join(falt)))
    for g in simb:
        for s in g['items']:
            novos = []
            for c in s['c']:
                if c not in cmap: PROBS.append('símbolo %s: conceito inexistente %s' % (s['nome'], c))
                else: novos.append({'t': c, 'h': '/conceitos/' + cmap[c]['slug']})
            s['c'] = novos

    glossario = [{'title': g['title'], 'color': g['color'], 'intro': g['intro'], 'items': [{'name': e['name'], 'slug': e['slug'], 'o': e.get('o', ''), 'v': [link(v, 'r') for v in e['v']]} for e in g['items']]} for g in glos]

    for g in exer['groups']:
        g['lang'] = g.pop('lang2')
    exer_out = {'groups': exer['groups'], 'des': exer['des'], 'schema': exer['schema']}

    os.makedirs(CONTENT, exist_ok=True); os.makedirs(PUBLIC, exist_ok=True)
    def dump(nome, obj):
        json.dump(obj, open(os.path.join(CONTENT, nome), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    dump('conceitos.json', conceitos); dump('comandos.json', comandos); dump('problemas.json', problemas)
    dump('glossario.json', glossario); dump('exercicios.json', exer_out); dump('simbolos.json', simb)

    # ---- índice de busca ----
    def txt(*xs): return norm(' '.join(x for x in xs if x))[:320]
    idx = []
    for g in conceitos:
        for e in g['items']: idx.append({'t': e['name'], 'd': e.get('o', ''), 'h': '/conceitos/' + e['slug'], 'k': 'Conceito', 'c': g['color'], 's': txt(e['name'], e.get('o'), e.get('q'), e.get('cot'), ' '.join(p[0] + ' ' + p[1] for p in e['p']))})
    for g in comandos:
        for e in g['items']: idx.append({'t': e['name'], 'd': e.get('o', ''), 'h': '/comandos/%s/%s' % (e['lang'], e['slug']), 'k': 'Comando ' + ('R' if e['lang'] == 'r' else 'SQL'), 'c': g['color'], 's': txt(e['name'], e.get('o'), e.get('q'), e.get('s'), e.get('e'))})
    for g in problemas:
        for e in g['items']: idx.append({'t': e['name'], 'd': e.get('o', ''), 'h': '/problemas/%s' % e['slug'], 'k': 'Como fazer ' + ('R' if e['lang'] == 'r' else 'SQL'), 'c': g['color'], 's': txt(e['name'], e.get('o'), e.get('e'))})
    for g in glossario:
        for e in g['items']: idx.append({'t': e['name'], 'd': e['o'][:160], 'h': '/glossario#' + e['slug'], 'k': 'Glossário', 'c': g['color'], 's': txt(e['name'], e['o'])})
    for g in simb:
        for s in g['items']: idx.append({'t': s['nome'], 'd': s['s'][:160], 'h': '/simbolos#' + slugify(s['nome'], set()), 'k': 'Símbolo', 'c': '#ffd166', 's': txt(s['nome'], s['ler'], s['s'])})
    for d in exer['des']: idx.append({'t': d['title'], 'd': d['i'][:160], 'h': '/desafios/' + d['id'], 'k': 'Desafio', 'c': '#ff9f43', 's': txt(d['title'], d['i'])})
    json.dump(idx, open(os.path.join(PUBLIC, 'busca.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

    cnt = lambda gs: sum(len(g['items']) for g in gs)
    nex = sum(len(c['ex']) for g in exer['groups'] for c in g['cmds'])
    print('conceitos %d | comandos R %d SQL %d | problemas %d | glossário %d | exercícios %d | desafios %d | símbolos %d | fórmulas %d | busca %d' % (
        cnt(conc), cnt(rcmd), cnt(qcmd), cnt(rprob + qprob), cnt(glos), nex, len(exer['des']), sum(len(g['items']) for g in simb),
        sum(len(v['fx']) for v in extras.values()), len(idx)))
    print('\n'.join(PROBS) if PROBS else 'Sem problemas.')


main()
