# modelo do jogo (SK_*.fbx, low-poly) -> .glb para o raea, com a textura T_*.png ligada se o FBX não trouxer
import bpy, sys
a = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=a[0])
img = bpy.data.images.load(a[2]) if len(a) > 2 else None
tris = 0
for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    tris += sum(len(p.vertices) - 2 for p in o.data.polygons)
    for m in o.data.materials:
        if m and img and m.use_nodes:
            bsdf = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if bsdf and not bsdf.inputs["Base Color"].is_linked:
                t = m.node_tree.nodes.new("ShaderNodeTexImage"); t.image = img; t.interpolation = "Closest"
                m.node_tree.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
        if m:
            m.name = a[3] if len(a) > 3 else m.name
print("TRIS", tris)
bpy.ops.export_scene.gltf(filepath=a[1], export_format="GLB", export_animations=False, export_draco_mesh_compression_enable=False)
