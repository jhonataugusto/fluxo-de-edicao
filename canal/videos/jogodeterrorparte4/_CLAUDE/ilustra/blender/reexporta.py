# reexporta um .glb com texturas em PNG, sem compressão de malha (o glTF do raea não lê webp nem quantização)
import bpy, sys
a = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=a[0])
for im in bpy.data.images:
    if im.size[0] > 2048:
        im.scale(2048, int(im.size[1] * 2048 / im.size[0]))
for k, m in enumerate(bpy.data.materials):
    m.name = (a[2] if len(a) > 2 else m.name)
bpy.ops.export_scene.gltf(filepath=a[1], export_format="GLB", export_image_format="JPEG", export_draco_mesh_compression_enable=False)
