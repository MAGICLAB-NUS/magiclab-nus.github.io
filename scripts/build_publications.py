"""Render publication data into the homepage. Uses Python's standard library only."""
import html
import json
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def esc(value):
    return html.escape(str(value), quote=True)

def render(pub):
    project = next((l['url'] for l in pub['links'] if l['label']=='Project'), pub['links'][0]['url'])
    author_names = pub['authors']
    authors = ', '.join(f'<strong>{esc(a)}</strong>' if 'Jiafei Duan' in a else esc(a) for a in author_names)
    if len(author_names)>12:
        short = ', '.join(esc(a) for a in author_names[:3])
        author_block = f'<p class="publication-authors">{short}, et al.</p><details class="authors-details"><summary>All {len(author_names)} authors</summary><p>{authors}</p></details>'
    else:
        author_block = f'<p class="publication-authors">{authors}</p>'
    media = ''
    if pub.get('image'):
        media = f'<a class="pub-media" href="{esc(project)}" aria-label="View {esc(pub["title"])}"><img src="{esc(pub["image"])}" width="800" height="450" loading="lazy" decoding="async" alt="Research preview for {esc(pub["title"].split(":")[0])}" /><span class="media-corner" aria-hidden="true">↗</span></a>'
    links = ''.join(f'<a href="{esc(l["url"])}" target="_blank" rel="noopener noreferrer">{esc(l["label"])} <span aria-hidden="true">↗</span></a>' for l in pub['links'])
    distinction = f'<span class="pub-distinction">{esc(pub["distinction"])}</span>' if pub.get('distinction') else ''
    awards = '<p class="pub-awards">'+' · '.join(esc(a) for a in pub['awards'])+'</p>' if pub['awards'] else ''
    search = ' '.join([pub['title'],*pub['authors'],pub['venue'],str(pub['year']),*pub['awards']])
    return f'''        <article class="publication" data-year="{pub['year']}" data-selected="{str(pub['selected']).lower()}" data-search="{esc(search)}">
          {media}
          <div class="pub-body"><div class="pub-kicker"><span class="pub-venue">{esc(pub['venue'])}</span><span class="pub-year">{pub['year']}</span>{distinction}</div>
            <h3><a href="{esc(project)}">{esc(pub['title'])}</a></h3>
            {author_block}{awards}
            <div class="publication-links">{links}</div>
          </div>
        </article>'''

if __name__=='__main__':
    data=json.loads((ROOT/'data/publications.json').read_text())
    count=len(data['publications'])
    assert len({p['title'] for p in data['publications']}) == count, 'Duplicate publication title'
    articles='\n'.join(render(p) for p in data['publications'])
    page=ROOT/'index.html'
    text=page.read_text()
    start='<!-- PUBLICATIONS:START -->'
    end='<!-- PUBLICATIONS:END -->'
    assert text.count(start)==text.count(end)==1
    before,rest=text.split(start)
    _,after=rest.split(end)
    output = before+start+'\n'+articles+'\n'+end+after
    output = re.sub(r'(<p id="publication-count"[^>]*>).*?(</p>)', lambda m: m[1]+f'{count} publications'+m[2], output)
    output = re.sub(r'View all \d+ publications', f'View all {count} publications', output)
    output = re.sub(r'Updated [A-Za-z]+ \d{4}', 'Updated '+date.fromisoformat(data['updated']).strftime('%B %Y'), output)
    page.write_text('\n'.join(line.rstrip() for line in output.splitlines())+'\n')
    print(f'Rendered {len(data["publications"])} publications.')
