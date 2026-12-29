"""Fetch the trial models for this page into assets/ext/v_* (git-ignored). Needs SKETCHFAB_TOKEN; CC0 / CC-BY only."""
import sys,os,json,time
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../tools'))
import fetch_ext_assets as F
U=dict(v_harrier="5f97108f3bce48e5a2aa6e0dd5be06ba",v_737="e3224d0aa8c54f41a612ac74e35e045e",v_cockpit="d463256f98654b36af019d2d88bd5bbe",v_ship="aaa41cca946b4a08bc08cf692b7757be",v_goblin="0a20e49ad5774d778567cb5c3f345786",v_porsche="8568d9d14a994b9cae59499f0dbed21e",v_police="945fd09f513f4d1ab19b6388a7ea7323",v_subway="ae5aadde1c6f48a19b32b309417a669b",v_vault="10a21127e14d43adaf37f150fb3cafca",v_money="afcb0e5720ad40a98797507861aa371f",v_seaharrier="16b3f12c2daa4d66a8a2063a94d98ddf",v_gold="0d1ff6b3e6d045cba78889caf7f5bc6e",v_truck="26e809cce40e4359a3199649f12ef295",v_concorde="0b2c4ae2e7cb49f692551820af782285",v_a320="8006237df31a4b1c8fd5f692194328e9")
os.makedirs(F.DEST,exist_ok=True);cr={}
from concurrent.futures import ThreadPoolExecutor as P
def f(kv):
  k,u=kv
  if os.path.exists(os.path.join(F.DEST,k)): return
  for i in range(6):
    try: F.fetch_sketchfab({'id':k,'uid':u},F.DEST,os.environ['SKETCHFAB_TOKEN'],cr); return
    except Exception as e: print(k,str(e)[:80]); time.sleep(10)
with P(4) as p: list(p.map(f,U.items()))
