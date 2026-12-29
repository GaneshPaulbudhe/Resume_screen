"""Fixed public job feeds, with source attribution, bounded fetch, and shared caching."""
import json
import re
import time
from html import unescape
from html.parser import HTMLParser
from threading import Lock
from typing import Literal
from urllib.parse import urlparse
import requests


class PlainText(HTMLParser):
    def __init__(self):
        super().__init__(); self.parts = []; self.hidden = 0
    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style'): self.hidden += 1
        if tag in ('p', 'li', 'br', 'div', 'h1', 'h2', 'h3'): self.parts.append('\n')
    def handle_endtag(self, tag):
        if tag in ('script', 'style'): self.hidden = max(0, self.hidden - 1)
    def handle_data(self, data):
        if not self.hidden: self.parts.append(data)


def plain_text(content):
    parser = PlainText(); parser.feed(content)
    return re.sub(r'\n\s*\n+', '\n\n', unescape(''.join(parser.parts))).strip()


LocationFilter = Literal['all', 'india', 'remote_india', 'international', 'unknown']


def classify_location(location, remote, description=''):
    """Require a named Indian location. Conflicting restrictions veto remote eligibility."""
    normalized = location.casefold().strip()
    if re.search(r'\b(except|exclude\w*|excluding|not|no|outside|non|ineligible|restricted)\b', normalized):
        return 'unknown'
    if re.search(r'\bindia\b|🇮🇳', normalized) or normalized in {
        'mumbai', 'pune', 'delhi', 'new delhi', 'bengaluru', 'bangalore',
        'chennai', 'kolkata', 'gurugram', 'gurgaon', 'noida', 'ahmedabad',
    }:
        restrictions = r'\b(hybrid|on[ -]?site|in[ -]office|office[ -]based|except india|outside india|us only)\b'
        if remote and not re.search(restrictions, normalized + '\n' + description, re.I):
            return 'remote_india'
        return 'india'
    if re.search(r'\b(germany|deutschland|berlin|munich|hamburg|europe|usa?|u\.s|united states|canada|'
                 r'united kingdom|uk|australia|france|netherlands|singapore|japan)\b', normalized):
        return 'international'
    return 'unknown'


class JobFeed:
    def __init__(self):
        self.cached = None
        self.updated = 0
        self.lock = Lock()

    def _listing(self, item):
        if not isinstance(item, dict):
            return None
        url = item.get('url')
        title = item.get(self.title_key)
        job_id = item.get(self.id_key)
        if not isinstance(url, str) or not isinstance(title, str) or not title.strip() or not job_id:
            return None
        try:
            parsed = urlparse(url)
        except ValueError:
            return None
        if parsed.scheme != 'https' or parsed.netloc.lower() not in (self.domain, 'www.' + self.domain):
            return None
        description = item.get('description')
        text = plain_text(description) if isinstance(description, str) else ''
        location = str(item.get('location') or '').strip()
        remote = self.remote_only or item.get('remote') is True
        eligibility = classify_location(location, remote, text)
        # Avoid silently importing a truncated vacancy into the editor.
        if len(text) > 50000:
            text = ''
        return {
            'id': self.prefix + str(job_id), 'title': title.strip(), 'company': str(item.get(self.company_key) or ''),
            'description': text, 'description_available': bool(text), 'url': url,
            'location': location, 'remote': remote, 'eligibility': eligibility,
            'source': self.name, 'source_url': self.source_url,
        }

    def _fetch(self):
        with requests.get(self.endpoint, timeout=15, stream=True, allow_redirects=False,
                          headers={'User-Agent': 'CareerLens JD import'}) as response:
            response.raise_for_status()
            body = bytearray()
            for chunk in response.iter_content(65536):
                body.extend(chunk)
                if len(body) > 4 * 1024 * 1024:
                    raise ValueError('Job feed exceeds the allowed size.')
            data = json.loads(body)
        rows = data if self.remote_only else data['data']
        if not isinstance(rows, list):
            raise ValueError('Invalid job feed.')
        # Remote OK includes a terms row before its listings.
        return [job for item in rows[:101 if self.remote_only else 100] if (job := self._listing(item))]

    def search(self, query='', limit=10, location: LocationFilter = 'all'):
        with self.lock:
            if self.cached is None or time.monotonic() - self.updated > 21600:
                self.cached = self._fetch()
                self.updated = time.monotonic()
        words = query.casefold().split()
        selected = []
        for job in self.cached:
            if location != 'all' and job['eligibility'] != location:
                continue
            content = ' '.join((job['title'], job['company'], job['description'])).casefold()
            if all(word in content for word in words):
                selected.append(job)
                if len(selected) == limit:
                    break
        return {'jobs': selected, 'source': self.name, 'source_url': self.source_url,
                'note': 'Public listings cached for six hours. Verify location and eligibility on the original listing.'}


class Arbeitnow(JobFeed):
    name = 'Arbeitnow'
    domain = 'arbeitnow.com'
    source_url = 'https://www.arbeitnow.com'
    endpoint = source_url + '/api/job-board-api'
    title_key, company_key, id_key = 'title', 'company_name', 'slug'
    prefix = ''
    remote_only = False


class RemoteOK(JobFeed):
    name = 'Remote OK'
    domain = 'remoteok.com'
    source_url = 'https://remoteok.com'
    endpoint = source_url + '/api'
    title_key, company_key, id_key = 'position', 'company', 'id'
    prefix = 'remoteok-'
    remote_only = True
