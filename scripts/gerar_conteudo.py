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
            e = {'tex': p[0], 'nome': p[1], 'ler': p[2], 's': '', 'x': '', 'c': [], 'r': ''}; g['items'].append(e); continue
        m = re.match(r'^::([sxcr])\s?(.*)$', ln)
        if m and e is not None:
            k, v = m.groups()
            if k == 'c': e['c'] = [x.strip() for x in v.split(' | ') if x.strip()]
            else: e[k] = (e[k] + ' ' + v).strip()
            continue
        PROBS.append('símbolos: linha não reconhecida ' + ln[:60])
    return groups


def main():
    conc = parse(rd('conc.txt') + '\n' + rd('conc_mod2.out.txt'))
    rcmd = parse(rd('rcmd.txt') + '\n' + rd('rcmd_mod2.out.txt'))
    qcmd = parse(rd('qcmd.txt'))
    rprob = parse(rd('rprob.txt') + '\n' + rd('rprob_mod2.out.txt'))
    qprob = parse(rd('qprob.txt'))
    glos = parse(rd('glos.txt') + '\n' + rd('glos_mod2.txt'))
    exer = json.load(open(os.path.join(FONTES, 'exercicios.json'), encoding='utf-8'))
    extras = parse_extras(rd('extras_conceitos.txt')) if os.path.exists(os.path.join(FONTES, 'extras_conceitos.txt')) else {}
    simb = parse_simbolos(rd('simbolos.txt')) if os.path.exists(os.path.join(FONTES, 'simbolos.txt')) else []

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
            ex = extras.get(e['name'])
            if ex:
                usados_extras.add(e['name']); o['cot'] = ex['cot']; o['fx'] = ex['fx']
            items.append(o)
        conceitos.append({'title': g['title'], 'slug': g['slug'], 'color': g['color'], 'intro': g['intro'], 'items': items})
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
