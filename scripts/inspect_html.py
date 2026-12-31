"""Read HTML structure and references for validate.cjs using Python's HTML parser."""
import json
from html.parser import HTMLParser
from pathlib import Path


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.page = dict(ids=[], links=[], translations=[], h1=0, main=False, viewport=False)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.page['ids'].append(attrs['id'])
        for attr in ('src', 'href'):
            if attrs.get(attr):
                self.page['links'].append(attrs[attr])
        for attr in ('data-i18n', 'data-i18n-html', 'data-i18n-title', 'data-i18n-description'):
            if attrs.get(attr):
                self.page['translations'].append(attrs[attr])
        for spec in attrs.get('data-i18n-attr', '').split(';'):
            if ':' in spec:
                self.page['translations'].append(spec.split(':', 1)[1].strip())
        self.page['h1'] += tag == 'h1'
        self.page['main'] |= tag == 'main'
        self.page['viewport'] |= tag == 'meta' and attrs.get('name') == 'viewport'


pages = {}
for path in sorted(Path('.').glob('*.html')):
    parser = PageParser()
    parser.feed(path.read_text())
    pages[str(path)] = parser.page
print(json.dumps(pages))
