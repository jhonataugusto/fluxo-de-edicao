# SK_*.fbx (otimizado) + clipes A_*.fbx -> .glb com as animações pelo nome do clipe e facetas chapadas (normal por face)
import bpy, sys, os
a = sys.argv[sys.argv.index("--") + 1:]
fbx, tex, out, nome, clipes = a[0], a[1], a[2], a[3], a[4:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=fbx)
arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
mesh = [o for o in bpy.data.objects if o.type == "MESH"]
img = bpy.data.images.load(tex)
for o in mesh:
    for p in o.data.polygons: p.use_smooth = False
    for m in o.data.materials:
        if not m: continue
        m.name = nome
        bsdf = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if bsdf and not bsdf.inputs["Base Color"].is_linked:
            t = m.node_tree.nodes.new("ShaderNodeTexImage"); t.image = img
            m.node_tree.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
arm.animation_data_create()
for c in clipes:
    antes = set(bpy.data.actions)
    bpy.ops.import_scene.fbx(filepath=c)
    for o in list(bpy.data.objects):
        if o not in mesh and o is not arm: bpy.data.objects.remove(o)
    for act in set(bpy.data.actions) - antes:
        act.name = os.path.splitext(os.path.basename(c))[0].split("_")[-1].lower()
        tr = arm.animation_data.nla_tracks.new(); tr.name = act.name
        tr.strips.new(act.name, int(act.frame_range[0]), act)
        print("CLIPE", act.name)
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_animations=True, export_animation_mode="NLA_TRACKS", export_draco_mesh_compression_enable=False)
