import json,pathlib
r=pathlib.Path(__file__).resolve().parent.parent
d=json.loads((r/'data/snake_mountain.json').read_text())
d2=json.loads((r/'data/snake_mountain_surface.json').read_text())
d3=json.loads((r/'data/shrine_pier.json').read_text())
d4=json.loads((r/'data/shrine_pier_x4.json').read_text())
d5=json.loads((r/'data/snake_mountain_floors.json').read_text())
d6=json.loads((r/'data/snake_mountain_macroform.json').read_text())
(r/'data/packs.js').write_text('window.EVO_PACKS={snake_mountain:'+json.dumps(d,separators=(',',':'))+',snake_mountain_surface:'+json.dumps(d2,separators=(',',':'))+',shrine_pier:'+json.dumps(d3,separators=(',',':'))+',shrine_pier_x4:'+json.dumps(d4,separators=(',',':'))+',snake_mountain_floors:'+json.dumps(d5,separators=(',',':'))+',snake_mountain_macroform:'+json.dumps(d6,separators=(',',':'))+'};\n'+'window.EVO_REAL_PNG="'+__import__('base64').b64encode((r/'data/samples/skeleton_heightmap_256.png').read_bytes()).decode()+'";\n'+'window.EVO_FOREST_PNG={'+','.join(n+':"'+__import__('base64').b64encode((r/'docs/crystallizers/03-stage/refs/dq3/forest_plains/annotated'/(n+'.png')).read_bytes()).decode()+'"' for n in ['height_A','height_B','zones','path','poi'])+'};\n'+'window.EVO_AUREA_PNG={'+','.join(n+':"'+__import__('base64').b64encode((r/'docs/crystallizers/03-stage/refs/dq3/aurheas_fountain/derived'/(n+'.png')).read_bytes()).decode()+'"' for n in ['height','zones','path','poi','water'])+'};\n'+'window.EVO_MAQUETA_5F='+json.dumps(json.loads((r/'data/proto_maqueta_5f.json').read_text()),separators=(',',':'))+';\n'+'window.EVO_MAQUETA_NIVEL_ALTURAS='+json.dumps(json.loads((r/'data/stage3_nivel_5f_alturas.json').read_text()),separators=(',',':'))+';\n'+''.join('window.EVO_SALA_DAC_%d='%n+json.dumps(json.loads((r/('data/stage3_sala_dac_%d.json'%n)).read_text()),separators=(',',':'))+';\n' for n in (27,6,5))+'window.EVO_SALA_TRONO='+json.dumps(json.loads((r/'data/stage3_sala_trono.json').read_text()),separators=(',',':'))+';\n'+'window.EVO_MAQUETA_5F_ETIQ='+json.dumps(json.loads((r/'data/proto_maqueta_5f_etiquetas.json').read_text()),separators=(',',':'))+';\n'+'window.EVO_CAMARA_V2='+json.dumps(json.loads((r/'data/camara_v2.json').read_text()),separators=(',',':'))+';\n'+'window.EVO_VISTAS={y10_remake:'+json.dumps(json.loads((r/'data/vista_y10_remake.json').read_text())['vista'],separators=(',',':'))+',base_ot2:'+json.dumps(json.loads((r/'data/vista_base_ot2.json').read_text())['vista'],separators=(',',':'))+',base_dq3:'+json.dumps(json.loads((r/'data/vista_base_dq3.json').read_text())['vista'],separators=(',',':'))+'};\n'+'window.EVO_THRONE_PNG={'+','.join(n+':"'+__import__('base64').b64encode((r/'docs/crystallizers/03-stage/refs/dq3/throne_aliahan'/(n+'.png')).read_bytes()).decode()+'"' for n in ['height','zones','path','poi'])+'};\n') # the real map (the user\'s height PNG), decoded in the viewer by the same path as a loaded file
# Stage 3 shaded rooms (docs/crystallizers/03-stage/hd2d_sombreado): the deep throne room and the technique variants (data/packs_modos.js, written by replicadores/gen_modos.js)
with (r/'data/packs.js').open('a') as f:
    f.write('window.EVO_SALA_TRONO_LARGA='+json.dumps(json.loads((r/'data/stage3_sala_trono_larga.json').read_text()),separators=(',',':'))+';\n')
    f.write((r/'data/packs_modos.js').read_text())
body=(r/'src/app.html').read_text()
# THE module list (load order): used for dist/viewer.html AND for the <script src> tags of index.html, so the two cannot drift (a module in only one of them broke dist silently: tools/test_dist_modules.js checks it). ui.js is last.
MODULES=['png','fields','shape','rooms','roomtypes','s3/ns','s3/shape','s3/rooms','s3/roomtypes','s3/pocket','s3/vert','s3/lego','s3/planes','s3/frame','s3/camera','s3/lamcam','s3/camara_v2','s3/maqueta','s3/maqueta_tex','s3/luz','s3/sala_dac','s3/vista','pocket','tech','s3/hybrid','curves','wallc','render','xf','contract','stage','border','objects','frame','s3/platforms','volumes','orient','planes','props','floors','backdrop','volume','controls','modes','s5/ns','s5/xform','s5/scene','s5/model','s5/flow','s5/paint','s5/maqueta','s5/maqueta_capas','s5/depth','s5/still','s5/project','s5/depthview','s5/maqueta_depth','s5/maqueta_pintura','s5/maqueta_pintura_prof','s5/maqueta_pintura_view']
js=''.join((r/f'src/{n}.js').read_text()+'\n' for n in MODULES)
packs=(r/'data/packs.js').read_text()
ui=(r/'src/ui.js').read_text()
# artifact fragment (no doctype/html/head/body)
(r/'dist/viewer.html').write_text(body+'\n<script>\n'+packs+js+ui+'</script>\n')
# repo index.html
(r/'index.html').write_text('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'+body.split('<div class="app">')[0]+'</head><body>\n<div class="app">'+body.split('<div class="app">',1)[1]+'\n<script src="data/packs.js"></script>\n'+''.join(f'<script src="src/{n}.js"></script>\n' for n in MODULES+['ui'])+'</body></html>\n')
import subprocess
subprocess.run(['node',str(r/'tools/gen_controls_doc.js')],check=True)  # docs/controls.md is generated from src/controls.js
subprocess.run(['node',str(r/'tools/gen_modes_doc.js')],check=True)  # docs/modes.md is generated from src/modes.js
print('ok',(r/'dist/viewer.html').stat().st_size)
