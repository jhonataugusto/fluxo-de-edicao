# malha do jogo (SK_*.fbx, low-poly) + um clipe A_*.fbx -> JSON para desenhar em vetor no SVG
# saída: {tris:[[a,b,c]...], cor:["#rrggbb"...] (média da textura no triângulo), quadros:[[x,y,z,...]...]} em metros, Y para cima, frente +Z, pés em y=0
import bpy, sys, json
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]
fbx, anim, tex, out, n, altura = a[0], a[1], a[2], a[3], int(a[4]), float(a[5])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=fbx)
arm = next((o for o in bpy.data.objects if o.type == "ARMATURE"), None)
mesh = [o for o in bpy.data.objects if o.type == "MESH"]
act = None
if anim != "-":
    antes = set(bpy.data.actions)
    bpy.ops.import_scene.fbx(filepath=anim)
    act = next(iter(set(bpy.data.actions) - antes))
    for o in list(bpy.data.objects):
        if o not in mesh and o is not arm: bpy.data.objects.remove(o)
    arm.animation_data_create(); arm.animation_data.action = act
    if hasattr(arm.animation_data, "action_slot") and act.slots: arm.animation_data.action_slot = act.slots[0]
img = bpy.data.images.load(tex); W, H = img.size; px = list(img.pixels)
def cor(uv):
    x = min(W - 1, max(0, int(uv[0] % 1 * W))); y = min(H - 1, max(0, int(uv[1] % 1 * H))); i = (y * W + x) * 4
    return px[i:i + 3]
f0, f1 = (int(act.frame_range[0]), int(act.frame_range[1])) if act else (1, 1)
quadros = [round(f0 + (f1 - f0) * k / max(1, n - 1)) for k in range(n)] if act else [1]
tris, cores, Q = [], [], []
dg = bpy.context.evaluated_depsgraph_get()
for qi, fr in enumerate(quadros):
    bpy.context.scene.frame_set(fr); dg = bpy.context.evaluated_depsgraph_get()
    vs, base = [], 0
    for o in mesh:
        e = o.evaluated_get(dg); m = e.to_mesh(); m.calc_loop_triangles()
        vs += [e.matrix_world @ v.co for v in m.vertices]
        if qi == 0:
            uvl = m.uv_layers.active.data if m.uv_layers.active else None
            for t in m.loop_triangles:
                tris.append([base + i for i in t.vertices])
                if uvl:
                    c = [sum(cor(uvl[l].uv)[k] for l in t.loops) / 3 for k in range(3)]
                else: c = [0.5, 0.5, 0.5]
                cores.append("#%02x%02x%02x" % tuple(int(255 * max(0, min(1, v)) ** (1 / 2.2)) for v in c))
        base += len(m.vertices); e.to_mesh_clear()
    Q.append(vs)
# Blender Z-up -> Y-up; pés no chão e altura normalizada pelo 1º quadro
z0 = min(v.z for v in Q[0]); z1 = max(v.z for v in Q[0]); s = altura / (z1 - z0)
cx = sum(v.x for v in Q[0]) / len(Q[0]); cy = sum(v.y for v in Q[0]) / len(Q[0])
quad = [[round(c, 3) for v in vs for c in ((v.x - cx) * s, (v.z - z0) * s, -(v.y - cy) * s)] for vs in Q]
json.dump({"tris": tris, "cor": cores, "quadros": quad}, open(out, "w"), separators=(",", ":"))
print("MALHA", out, len(tris), "tris", len(quad), "quadros")
