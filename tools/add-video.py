#!/usr/bin/env python3
"""Add a portfolio video without dependencies. See AGENTS.md before publishing."""
import argparse, hashlib, json, os, pathlib, re, shutil, subprocess, sys, math, uuid
from datetime import datetime
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from urllib.parse import urlparse, parse_qs
ROOT = pathlib.Path(__file__).resolve().parents[1]
CATEGORIES = {'oyun':'Oyun hikâyeleri','futbol':'Kayıt Dışı Futbol','finans':'Finans hikâyeleri','olcek':'Ölçek','sinematik':'Sinematik hikâyeler','arsiv':'Denemeler & referanslar','produksiyon':'Film & prodüksiyon'}
def run(*args):
    return subprocess.check_output(args, cwd=ROOT, text=True).strip()
def drive(value):
    u=urlparse(value)
    match=re.search(r'/file/d/([\w-]+)',u.path)
    ident=match.group(1) if match else parse_qs(u.query).get('id',[''])[0]
    if u.scheme!='https' or u.hostname!='drive.google.com' or not re.fullmatch(r'[\w-]{20,100}',ident):
        raise ValueError('Use an https://drive.google.com/file/d/…/view URL.')
    return ident

def asset(source,kind):
    p=pathlib.Path(source).expanduser().resolve()
    if not p.is_file():raise ValueError(f'File not found: {p}')
    ext=p.suffix.lower();size=p.stat().st_size
    if kind=='cover' and (ext not in ['.jpg','.jpeg','.png','.webp'] or size>12*1024*1024):raise ValueError('Cover must be JPG/PNG/WebP, <=12 MiB.')
    if kind=='cover':
        with p.open('rb') as f:header=f.read(12)
        valid=(ext in ['.jpg','.jpeg'] and header.startswith(b'\xff\xd8\xff')) or (ext=='.png' and header.startswith(b'\x89PNG\r\n\x1a\n')) or (ext=='.webp' and header[:4]==b'RIFF' and header[8:12]==b'WEBP')
        if not valid:raise ValueError('Cover content does not match its image extension.')
    if kind=='video':
        with p.open('rb') as f:header=f.read(12)
        if ext!='.mp4' or size>90*1024*1024 or header[4:8]!=b'ftyp':raise ValueError('Video must be MP4, <=90 MiB. Use Drive for larger files.')
    digest=hashlib.sha256(p.read_bytes()).hexdigest()[:24]
    return p, f'uploads/{kind}-{digest}{ext}'

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--title',required=True);ap.add_argument('--category',choices=CATEGORIES,required=True)
    ap.add_argument('--detail',default='Video kurgu');ap.add_argument('--description',default='')
    source=ap.add_mutually_exclusive_group(required=True);source.add_argument('--drive-url');source.add_argument('--video')
    ap.add_argument('--cover',required=True);ap.add_argument('--featured',action='store_true');ap.add_argument('--landscape',action='store_true')
    ap.add_argument('--duration',type=float);ap.add_argument('--dry-run',action='store_true');ap.add_argument('--publish',action='store_true')
    a=ap.parse_args()
    if a.dry_run and a.publish:raise ValueError('Choose --dry-run or --publish.')
    if not a.title.strip() or len(a.title)>160:raise ValueError('Title must be 1–160 characters.')
    if a.duration is not None and (not math.isfinite(a.duration) or a.duration<0):raise ValueError('Duration must be positive.')
    if a.publish:
        if run('git','status','--porcelain'):raise ValueError('Worktree has pending changes. Review and publish those separately first.')
        if run('git','branch','--show-current')!='main':raise ValueError('Publishing requires the main branch.')
        remote=run('git','remote','get-url','origin')
        if remote.rstrip('/') not in ['https://github.com/emirhanas2/emirhanas2.github.io.git','https://github.com/emirhanas2/emirhanas2.github.io','git@github.com:emirhanas2/emirhanas2.github.io.git']:raise ValueError('Unexpected origin; refusing to push.')
        run('git','pull','--ff-only','origin','main')
    catalog=ROOT/'data/catalog.json';rows=json.loads(catalog.read_text())
    if any(r['title'].casefold().strip()==a.title.casefold().strip() for r in rows):raise ValueError('This title already exists. Edit its existing record instead of adding a duplicate.')
    cover,poster=asset(a.cover,'cover');copies=[(cover,poster)]
    row={'id':'video-'+uuid.uuid4().hex[:16],'title':a.title.strip(),'category':a.category,'label':CATEGORIES[a.category],'detail':a.detail,'description':a.description,'poster':poster,'filename':'','folder':'Yapay zekâ ile eklenenler','featured':a.featured,'landscape':a.landscape}
    if a.drive_url:
        row['driveId']=drive(a.drive_url);row['filename']='Google Drive videosu'
        if any(r.get('driveId')==row['driveId'] for r in rows):raise ValueError('This Drive video already exists.')
    else:
        video,relative=asset(a.video,'video');row.update(localVideo=relative,filename=video.name);copies.append((video,relative))
        if any(r.get('localVideo')==relative for r in rows):raise ValueError('This video file already exists.')
    try:
        added_on = datetime.now(ZoneInfo('Europe/Istanbul')).date()
    except ZoneInfoNotFoundError:
        added_on = datetime.now().date()
    row['addedOn'] = added_on.isoformat()
    if a.duration is not None:row['duration']=a.duration
    if a.dry_run:print(json.dumps({'dryRun':True,'video':row},ensure_ascii=False,indent=2));return
    lock=ROOT/'.portfolio-edit.lock'
    try:fd=os.open(lock,os.O_CREAT|os.O_EXCL|os.O_WRONLY)
    except FileExistsError:raise ValueError('Another update is running. Check .portfolio-edit.lock before retrying.')
    try:
        os.close(fd)
        if json.loads(catalog.read_text())!=rows:raise ValueError('Catalog changed while preparing update. Retry.')
        for src,relative in copies:
            target=ROOT/'assets'/relative;target.parent.mkdir(parents=True,exist_ok=True)
            if not target.exists():shutil.copyfile(src,target)
        contents=json.dumps([row]+rows,ensure_ascii=False,indent=2)+'\n'
        # Both files are included in the same Git commit; the public site never sees a half update.
        for target,text in [(catalog,contents),(ROOT/'catalog.js','window.PORTFOLIO_FILMS = '+contents.rstrip()+';\n')]:
            temp=target.with_suffix(target.suffix+'.tmp');temp.write_text(text);os.replace(temp,target)
        if a.publish:
            paths=['data/catalog.json','catalog.js']+['assets/'+rel for _,rel in copies]
            run('git','add','--',*paths)
            run('git','-c','user.name=emirhanas2','-c','user.email=emirhanas2@users.noreply.github.com','commit','-m','Add portfolio video: '+row['title'])
            run('git','push','origin','main')
        print(json.dumps({'ok':True,'id':row['id'],'count':len(rows)+1,'pushed':a.publish,'url':'https://emirhanas2.github.io/','note':'Verify GitHub Pages deployment before claiming live.' if a.publish else 'Local files updated; not published.'},ensure_ascii=False))
    finally:lock.unlink(missing_ok=True)
if __name__=='__main__':
    try:main()
    except (ValueError,OSError,subprocess.CalledProcessError) as e:
        print(json.dumps({'ok':False,'error':str(e),'note':'If push failed, local commit/files are preserved. Inspect git status and log; never force push.'},ensure_ascii=False),file=sys.stderr);sys.exit(1)
