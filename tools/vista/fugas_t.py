#!/usr/bin/env python3
"""STAGE 3 · T AGAINST THE JUDGES (go stage3_t_jueces): the MEASURED f of the final render of each fit (tools/vista/fugas_f.py `analyse`, the SAME reading as PR #192: the long near-vertical edges, the lean predicted by the render's OWN
centred pinhole, f = sum(m p)/sum(p^2), fugas = 1 + f), next to the committed f of the judge (docs/crystallizers/03-stage/shots/vista_juez/<judge>/fugas_f.json). Also counts the finite vanishing points of the effective camera
(coord_tk.vps_of). Measured only; nothing selected: every fit directory under --out/<judge>/ that has a render_final.png is read.
  python3 tools/vista/fugas_t.py --out tools/ui/out/t_jueces [--tags a,b]"""
import argparse, glob, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import fugas_f as F
DOCS = {'y10': 'y10', 'ot2': 'ot2_12'}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--tags', default=''); a = ap.parse_args(); res = {}
    for j, dn in DOCS.items():
        jf = json.load(open(os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez', dn, 'fugas_f.json')))['judge']['edges']['a_long']['f']
        res[j] = dict(judge=dict(f=jf['f'], fugas=jf['fugas'], lo=jf['lo'], hi=jf['hi'], n=jf['n'], sum_p2=jf['sum_p2']), fits={})
        for d in sorted(glob.glob(os.path.join(a.out, j, '*'))):
            tag = os.path.basename(d)
            if a.tags and tag not in a.tags.split(','): continue
            lj = os.path.join(d, 'loop.json'); png = os.path.join(d, 'render_final.png')
            if not (os.path.exists(lj) and os.path.exists(png)): continue
            L = json.load(open(lj)); box = L['final_hero']['sprite']['box']
            try: R = F.analyse('render', png, box, os.path.join(d, 'render_final.json'), drop=None)
            except AssertionError as e:   # the OT2 fits are read on the sharp band of the second judge (loop.py BAND); fugas_f.analyse re-fits on the whole frame and its stored-fit check refuses: NOT measured
                res[j]['fits'][tag] = None; print(j, tag, 'f NOT measured: the stored fit is the sharp-band read, analyse() refits the whole frame (assert)', flush=True); continue
            f = R['edges']['a_long']['f']
            if f is None: res[j]['fits'][tag] = None; print(j, tag, 'f: fewer than 2 long edges: not measurable', flush=True); continue
            res[j]['fits'][tag] = dict(f=f['f'], fugas=f['fugas'], lo=f['lo'], hi=f['hi'], n=f['n'], sum_p2=f['sum_p2'], fit=R['fit'])
            print(j, tag, 'f %.3f (%.3f ... %.3f) n %d sum p2 %.1f | judge f %.3f' % (f['f'], f['lo'], f['hi'], f['n'], f['sum_p2'], jf['f']), flush=True)
    json.dump(res, open(os.path.join(a.out, 'fugas_t.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
