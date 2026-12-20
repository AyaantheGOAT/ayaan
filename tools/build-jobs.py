#!/usr/bin/env python3
"""Build public/js/data/jobs.js from real national internship postings.

Source: SimplifyJobs/Summer2027-Internships listings.json (public GitHub repo, updated
several times a day). Usage:

    curl -sLo /tmp/listings.json https://raw.githubusercontent.com/SimplifyJobs/Summer2027-Internships/dev/.github/scripts/listings.json
    python3 tools/build-jobs.py /tmp/listings.json > public/js/data/jobs.js

Keeps only postings that are active, in the US (or remote), open to undergrads, posted in
the last 150 days, and in a role family that fits a finance major who builds with AI.
Role family, ATS type and brand tier are my own classification, not Simplify's.
"""
import json, re, sys, time
from datetime import datetime, timezone

src = json.load(open(sys.argv[1]))
now = time.time()

FAMILIES = [  # first match wins; (family, title regex)
    ('quant', r'quant(?!um)'),
    ('ib', r'investment bank|\bM&A\b|mergers|leveraged finance|capital markets|coverage|advisory summer|banking (summer )?analyst|\bIBD\b'),
    ('markets', r'trading analyst|sales (and|&) trading|\btrader\b|markets? (summer )?analyst|commodit|futures|fixed income|equities'),
    ('am', r'asset management|wealth|portfolio|investment (analyst|research|intern|summer)|private (equity|credit|wealth)|venture|\bequity research|investments?\b'),
    ('risk', r'\brisk\b|credit|underwrit|compliance|audit|model (risk|validation)'),
    ('corpfin', r'\bfinance\b|financial|fp&a|accounting|treasury|\btax\b|controller|valuation'),
    ('ai', r'\bAI\b|artificial intelligence|automation|genai|llm|agentic|prompt'),
    ('analytics', r'business (intelligence|analytics|analyst|insights)|data analy|analytics|\bBI\b|insights|reporting|tableau|power bi'),
    ('strategy', r'strategy|strategic|consult|operations|\bops\b|business development|corporate development|program manag|project manag|PMO|supply chain|procurement'),
    ('product', r'product (manag|analyst|strategy|operations|owner)|\bAPM\b|\bPM intern'),
    ('client', r'sales|client|account (manag|exec)|customer success|marketing|growth|partnerships|solutions'),
]
EXCLUDE = r'quantum|master.s intern|engineer(?!ing intern - finance)|developer|scientist|research(er)? intern - (ml|machine)|phd|hardware|firmware|electrical|mechanical|silicon|asic|fpga|rf |physics|chemist|biolog|clinical|nurse|lab |manufacturing|machine learning|deep learning|computer vision|robotics|swe\b|software'
EXCLUDE_OK = r'finance|financial|business|analyst|AI (engineering|product)|product'
TOP = set(s.lower() for s in '''Goldman Sachs|JP Morgan Chase|JPMorgan Chase|J.P. Morgan|Morgan Stanley|BlackRock|Citadel|Citadel Securities|Jane Street|Blackstone|KKR|Apollo|Evercore|Lazard|Centerview|PJT Partners|Moelis & Company|Google|Meta|Apple|Microsoft|Amazon|Stripe|OpenAI|Anthropic|Bridgewater Associates|Two Sigma|D. E. Shaw|Hudson River Trading|Five Rings Capital|Jump Trading|Optiver|IMC|SIG|Susquehanna International Group|Point72|Millennium|Bain & Company|McKinsey & Company|Boston Consulting Group|Netflix|Nvidia|NVIDIA|Brevan Howard|Schonfeld|PIMCO|Bank of America|Citi|Citigroup|Barclays|UBS|Deutsche Bank|Wells Fargo|TikTok|ByteDance|Ramp|Databricks|Palantir|Coinbase|Robinhood|DV Trading|Tower Research Capital|Virtu Financial'''.split('|'))
KNOWN_ATS = [  # host pattern -> (ats key, can Claude submit without your login?)
    (r'greenhouse\.io|gh_jid=', 'greenhouse', True),
    (r'lever\.co', 'lever', True),
    (r'ashbyhq\.com', 'ashby', True),
    (r'workable\.com', 'workable', True),
    (r'smartrecruiters\.com', 'smartrecruiters', True),
    (r'myworkdayjobs\.com|myworkdaysite\.com', 'workday', False),
    (r'oraclecloud\.com', 'oracle', False),
    (r'icims\.com', 'icims', False),
    (r'taleo\.net', 'taleo', False),
    (r'ultipro\.com', 'ultipro', False),
    (r'successfactors|sapsf', 'successfactors', False),
    (r'eightfold\.ai', 'eightfold', False),
]
US_STATES = r',\s?(AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\b'
US_CITIES = {'NYC', 'SF', 'LA', 'Remote in USA', 'United States', 'Remote', 'USA'}


def us(locs):
    return any(l in US_CITIES or re.search(US_STATES, l) or 'USA' in l for l in locs)


def family(title):
    t = title
    if re.search(EXCLUDE, t, re.I) and not re.search(EXCLUDE_OK, t, re.I):
        return None
    for fam, rx in FAMILIES:
        if re.search(rx, t, re.I):
            return fam
    return None


def ats(url):
    for rx, key, ok in KNOWN_ATS:
        if re.search(rx, url):
            return key, ok
    return 'company site', False


TERMS_OK = {'Summer 2027', 'Spring 2027', 'Fall 2027', 'Winter 2027', 'N/A', 'Summer 2028'}
out, seen = [], set()
for x in src:
    if not x.get('active') or not x.get('is_visible', True):
        continue
    if now - x['date_posted'] > 150 * 86400:
        continue
    if not set(x.get('terms') or ['N/A']) & TERMS_OK:
        continue
    deg = x.get('degrees') or []
    if deg and "Bachelor's" not in deg:
        continue
    if not us(x.get('locations') or []):
        continue
    if not x['url'].startswith('https://'):
        continue
    fam = family(x['title'])
    if not fam:
        continue
    key = (x['company_name'].lower(), x['title'].lower())
    if key in seen:
        continue
    seen.add(key)
    a, claude_can = ats(x['url'])
    out.append({
        'id': 'sj-' + x['id'][:8],
        'company': x['company_name'],
        'title': x['title'],
        'url': x['url'],
        'locs': (x.get('locations') or [])[:3],
        'terms': x.get('terms') or [],
        'posted': datetime.fromtimestamp(x['date_posted'], timezone.utc).strftime('%Y-%m-%d'),
        'family': fam,
        'tier': 'top' if x['company_name'].lower() in TOP else 'other',
        'ats': a,
        'noLogin': claude_can,
        'source': 'Simplify',
    })

out.sort(key=lambda j: j['posted'], reverse=True)
stamp = datetime.now(timezone.utc).strftime('%Y-%m-%d')
print('// Generated by tools/build-jobs.py from SimplifyJobs/Summer2027-Internships (public GitHub list).')
print(f'// Snapshot {stamp}: {len(out)} active US internships that fit a finance major. Do not edit by hand.')
print(f'export const JOBS_AS_OF = {json.dumps(stamp)};')
print('export default ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c') + ';')
print(f'{len(out)} jobs', file=sys.stderr)
