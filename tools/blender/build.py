"""Generate a procedural, articulated test asset; not approved game art."""
import bpy
import json
import math
import sys
from pathlib import Path
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
job = json.loads(Path(args[0]).read_text(encoding="utf-8"))
out = Path(args[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
frames_dir = out / "frames"
frames_dir.mkdir(exist_ok=True)
name = job["name"]
size = int(job.get("sprite_size", 192))
if not 64 <= size <= 512:
    raise ValueError("sprite_size must be 64..512")
clips = ("idle", "walk", "attack")
samples = (1, 7, 13, 19)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def material(label, rgb):
    mat = bpy.data.materials.new(label)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    bsdf.inputs["Roughness"].default_value = 0.55
    return mat

def color(key, default):
    val = job.get("colors", {}).get(key, default)
    if len(val) != 3 or any(not 0 <= x <= 1 for x in val):
        raise ValueError("RGB must be three values between 0 and 1")
    return val

coat = material("Coat", color("coat", [0.18, 0.44, 0.63]))
accent = material("Accent", color("accent", [0.82, 0.67, 0.33]))
dark = material("Eyes", [0.015, 0.02, 0.035])

arm = bpy.data.armatures.new(name + "_bones")
rig = bpy.data.objects.new(name + "_rig", arm)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
rig.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")

def bone(label, head, tail, parent=None):
    b = arm.edit_bones.new(label)
    b.head, b.tail = head, tail
    if parent:
        b.parent = arm.edit_bones[parent]
    return b

bone("body", (0, 0, .65), (0, 0, 1.25))
bone("head", (0, -.65, 1.12), (0, -1.05, 1.37), "body")
bone("tail", (0, .68, .95), (0, 1.38, 1.12), "body")
for side, x in (("L", -.34), ("R", .34)):
    for label, y in (("front", -.50), ("hind", .48)):
        bone(label + "." + side, (x, y, .82), (x, y, .16), "body")
bpy.ops.object.mode_set(mode="OBJECT")
rig.select_set(False)

def part(label, location, scale, mat, joint):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=location)
    ob = bpy.context.object
    ob.name = label
    ob.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.data.materials.append(mat)
    for p in ob.data.polygons:
        p.use_smooth = True
    group = ob.vertex_groups.new(name=joint)
    group.add(list(range(len(ob.data.vertices))), 1.0, "REPLACE")
    ob.parent = rig
    modifier = ob.modifiers.new("Deform", "ARMATURE")
    modifier.object = rig
    ob.select_set(False)
    return ob

part("Torso", (0, 0, .91), (.49, .78, .44), coat, "body")
part("Chest", (0, -.52, .98), (.38, .27, .32), accent, "body")
part("Head", (0, -.79, 1.34), (.40, .41, .36), coat, "head")
part("Muzzle", (0, -1.10, 1.24), (.25, .20, .15), accent, "head")
part("Nose", (0, -1.26, 1.29), (.09, .06, .06), dark, "head")
for side, x in (("L", -.34), ("R", .34)):
    part("Ear." + side, (x * .8, -.66, 1.63), (.14, .11, .18), accent, "head")
    part("Eye." + side, (x * .81, -1.06, 1.43), (.067, .056, .078), dark, "head")
    for label, y in (("front", -.50), ("hind", .48)):
        joint = label + "." + side
        part("Leg." + joint, (x, y, .49), (.15, .18, .35), coat, joint)
        part("Paw." + joint, (x, y - .07, .15), (.17, .23, .12), accent, joint)
part("Tail", (0, 1.06, 1.02), (.22, .54, .20), coat, "tail")

# CPU render: transparent orthographic sprites, no dedicated GPU needed.
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 8
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.resolution_x = size
scene.render.resolution_y = size
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, 25
scene.world = bpy.data.worlds.new("Studio")
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs[1].default_value = .5

def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()

cam_data = bpy.data.cameras.new("SpriteCamera")
cam = bpy.data.objects.new("SpriteCamera", cam_data)
scene.collection.objects.link(cam)
cam.location = (4.4, -6.3, 3.4)
aim(cam, (0, 0, .86))
cam_data.type = "ORTHO"
cam_data.ortho_scale = 3.6
scene.camera = cam
for label, loc, power, diameter in (
    ("Key", (3, -4, 6), 750, 4),
    ("Fill", (-4, -2, 3), 450, 3),
    ("Rim", (0, 4, 5), 600, 3),
):
    data = bpy.data.lights.new(label, "AREA")
    data.energy, data.shape, data.size = power, "DISK", diameter
    light = bpy.data.objects.new(label, data)
    scene.collection.objects.link(light)
    light.location = loc
    aim(light, (0, 0, .9))

rig.animation_data_create()
for p in rig.pose.bones:
    p.rotation_mode = "XYZ"

def pose(clip, frame):
    t = (frame - 1) / 24 * 2 * math.pi
    for p in rig.pose.bones:
        p.rotation_euler = (0, 0, 0)
        p.location = (0, 0, 0)
    if clip == "idle":
        rig.pose.bones["body"].location.y = .025 * math.sin(t)
        rig.pose.bones["head"].rotation_euler.x = .07 * math.sin(t)
        rig.pose.bones["tail"].rotation_euler.z = .19 * math.sin(t)
    elif clip == "walk":
        rig.pose.bones["body"].location.y = .045 * (1 - math.cos(2*t))
        for label in ("front", "hind"):
            for side in ("L", "R"):
                sign = 1 if (label, side) in (("front", "L"), ("hind", "R")) else -1
                rig.pose.bones[label + "." + side].rotation_euler.x = sign * .42 * math.sin(t)
        rig.pose.bones["tail"].rotation_euler.z = .28 * math.sin(t)
    else:
        pulse = math.sin(t / 2) ** 2
        rig.pose.bones["head"].rotation_euler.x = -.45 * pulse
        rig.pose.bones["body"].rotation_euler.x = .16 * pulse
        for side in ("L", "R"):
            rig.pose.bones["front." + side].rotation_euler.x = -.42 * pulse
    for p in rig.pose.bones:
        p.keyframe_insert(data_path="rotation_euler", frame=frame, group=p.name)
        p.keyframe_insert(data_path="location", frame=frame, group=p.name)

for clip in clips:
    action = bpy.data.actions.new(clip)
    action.use_fake_user = True
    rig.animation_data.action = action
    for frame in range(1, 26, 3):
        pose(clip, frame)
    for i, frame in enumerate(samples):
        scene.frame_set(frame)
        scene.render.filepath = str(frames_dir / f"{clip}-{i:02d}.png")
        bpy.ops.render.render(write_still=True)
    rig.animation_data.action = None
    track = rig.animation_data.nla_tracks.new()
    track.name = clip
    track.strips.new(clip, 1, action)
    track.mute = True

for track in rig.animation_data.nla_tracks:
    track.mute = False
scene.frame_set(1)
bpy.ops.object.select_all(action="DESELECT")
rig.select_set(True)
for ob in rig.children:
    ob.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.wm.save_as_mainfile(filepath=str(out / "model.blend"))
export_options = dict(filepath=str(out / "model.glb"), export_format="GLB",
                      use_selection=True, export_animations=True)
props = bpy.ops.export_scene.gltf.get_rna_type().properties
if "export_animation_mode" in props:
    modes = props["export_animation_mode"].enum_items.keys()
    if "NLA_TRACKS" in modes:
        export_options["export_animation_mode"] = "NLA_TRACKS"
bpy.ops.export_scene.gltf(**export_options)
(out / "manifest.json").write_text(json.dumps({
    "name": name, "status": "procedural-prototype-not-approved",
    "sprite_size": size, "clips": list(clips), "sample_frames": list(samples),
    "bone_count": len(arm.bones), "fps": 24
}, ensure_ascii=False, indent=2), encoding="utf-8")
