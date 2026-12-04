from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor
import json, hashlib, re,time
out=Path('recovery/verified')
out.mkdir(exist_ok=True)
def run(row):
 original,replay,stamp=row
 assert urlsplit(original).hostname in {'broadcastinsight.com','www.broadcastinsight.com'}
 url=replay.replace('http://web.archive.org','https://web.archive.org',1).replace(stamp+'/',stamp+'id_/')
 try:
  with urlopen(Request(url,headers={'User-Agent':'BroadcastInsight-Historical-Recovery/1.0'}),timeout=40) as r:
   mime=r.headers.get_content_type()
   final=r.geturl()
   data=r.read(5000000)
  assert mime in {'image/jpeg','image/png','text/css','image/gif'}
  assert re.match(r'https?://web.archive.org/web/'+stamp+'(?:id_)?/',final)
  if mime=='text/css': assert b'{' in data and b'<!doctype html' not in data[:500].lower() and b'<html' not in data[:500].lower()
  else:assert data.startswith((b'\xff\xd8\xff',b'\x89PNG',b'GIF8'))
  h=hashlib.sha256(data).hexdigest()
  (out/h).write_bytes(data)
  print(original,mime,len(data),flush=True)
  return dict(original_url=original,replay_url=final,timestamp=stamp,bytes=len(data),sha256=h)
 except Exception as e: print(original,str(e),flush=True)
 finally:time.sleep(1)
with ThreadPoolExecutor(max_workers=2) as pool:
 records=list(filter(None,pool.map(run,json.loads(Path('recovery/targets.json').read_text()))))
(out/'manifest.json').write_text(json.dumps(records,indent=2))
