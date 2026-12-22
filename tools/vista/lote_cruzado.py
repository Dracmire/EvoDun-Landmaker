"""Cross table of a batch of tomas of one game (measure only, no tolerance): for each toma, its pitch and FOV against the p05-p95 band of every other toma.
Reads the JSON that `verificar.py --batch ... --json out.json` writes.   python3 tools/vista/lote_cruzado.py out.json"""
import json, os, sys


def table(rows, key):
    names = [os.path.basename(r['toma']).replace('juez_', '').replace('.json', '') for r in rows]
    w = max(len(n) for n in names) + 1
    out = ['%s of each toma (rows) against the p05-p95 band of each toma (columns): in = inside, below / above = outside (distance in deg)' % key.upper(),
           ' ' * (w + 9) + ''.join('%-16s' % ('band ' + n) for n in names)]
    for i, r in enumerate(rows):
        v = r['numbers'][key]; line = '%-*s %7.3f ' % (w, names[i], v)
        for j, s in enumerate(rows):
            lo, hi = s['numbers']['bands'][key]
            cell = '%.2f-%.2f ' % (lo, hi) + ('in' if lo <= v <= hi else ('below %.1f' % (lo - v) if v < lo else 'above %.1f' % (v - hi)))
            if i == j: cell = 'self'
            line += '%-16s' % (cell.split(' ', 1)[1] if ' ' in cell and i != j else cell)
        out.append(line)
    n_in = sum(1 for i, r in enumerate(rows) for j, s in enumerate(rows) if i != j and s['numbers']['bands'][key][0] <= r['numbers'][key] <= s['numbers']['bands'][key][1])
    out.append('%d of %d (toma, other band) pairs fall inside' % (n_in, len(rows) * (len(rows) - 1)))
    return '\n'.join(out)


if __name__ == '__main__':
    d = json.load(open(sys.argv[1]))
    for key in ('pitch', 'fov'):
        print(table(d['rows'], key)); print()
    for key in ('pitch', 'fov'):
        print('%-5s band widths: ' % key + ', '.join('%s %.2f' % (os.path.basename(r['toma']).replace('juez_', '').replace('.json', ''), r['numbers']['bands'][key][1] - r['numbers']['bands'][key][0]) for r in d['rows']))
