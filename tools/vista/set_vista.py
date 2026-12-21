#!/usr/bin/env python3
"""STAGE 3 · RÉPLICA: copies the FINAL vista of a loop (tools/vista/loop.py, loop.json) into data/vista_replica_<id>.json (the six numbers of the camera, as the estimator found them on the replica render; nothing typed by hand).
  python3 tools/vista/set_vista.py tools/ui/out/vista_replica_ot2_12/loop1/loop.json data/vista_replica_ot2_12.json"""
import json, sys
d = json.load(open(sys.argv[1])); v = d['final']['vista']; v.pop('tex', None)
json.dump({'vista': v, 'origen': {'loop': sys.argv[1], 'final_six': d['final']['six'], 'shot_six': d['targets'], 'evals': d['evals']}}, open(sys.argv[2], 'w'), indent=1)
print(json.dumps(v))
