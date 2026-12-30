import bpy, sys
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]
for f in a:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=f)
    pts = [o.matrix_world @ Vector(c) for o in bpy.data.objects if o.type == "MESH" for c in o.bound_box]
    lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]
    print("MEDIDA", f, [round(v, 2) for v in lo], [round(v, 2) for v in hi])
