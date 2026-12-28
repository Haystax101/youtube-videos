"""Cloud (Linux, CPU, Blender 5.3.1 from download.blender.org) shim for bset.py. In a set script: `import bset_cloud` BEFORE `from bset import *`.
  blender -b --factory-startup -P SET.py -- preview /tmp/p.png wide,mid 45 8      (same arguments as with the Blender app)
Swaps Metal for the CPU and the Mac fonts for fonts in this repo; does nothing on macOS."""
import sys, os, glob, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import bset
if sys.platform != 'darwin':
    def cycles(samples):
        s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True
        s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 3; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('BT', '4')); return s
    bset.cycles = cycles
    F = os.path.join(bset.HERE, 'fonts'); bset.FONTS = {k: os.path.join(F, k + '.ttf') for k in ('din', 'chalk', 'slab', 'impact', 'brush')}
