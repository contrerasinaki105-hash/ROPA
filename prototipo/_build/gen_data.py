# Genera assets/js/data.js desde la lectura pública guardada en data/.
# Uso: python -I prototipo/_build/gen_data.py
import json, re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
src = json.load(open(ROOT / 'data/_lectura-publica-2026-11-29.json', encoding='utf-8'))
BR = ["Shaquille O'neal","St. John's Bay","US Polo Assn","U.S. Polo Assn","Van Heusen","All In Motion","Athletic Works","Deluxe Leisure","Mutual Weave","Original use","Planet B","Fruit of the Loom","Tommy Hilfiger","Tommy Bahama","Calvin Klein","Polo Ralph Lauren","Ralph Lauren","Under Armour","B+T Essentials","Mode XL","Goodfellow","Columbia","Dockers","Wrangler","Thickems","Xersion","Arizona","Stylus","Nautica","Levi's","Boohooman","Enyce","Branigans","George","Jockey","Magnus","Hanes","Chaps","Izod","Nike","Adidas","Puma","Lee","B+T"]
pretty = {"Original use": "Original Use", "Shaquille O'neal": "Shaquille O'Neal", "U.S. Polo Assn": "US Polo Assn", "Branigans": "Branigans"}
out = []
for p in src:
    n = p['name']
    n2 = re.sub(r'\s*-\s*Tallas? Grandes?.*$', '', n, flags=re.I).strip()
    n2 = re.sub(r'\s*-\s*[A-Z0-9]*\d[A-Z0-9]*$', '', n2)
    brand = None
    for b in BR:
        if re.search(r'(?<!\w)' + re.escape(b) + r'(?!\w)', n2, re.I):
            brand = pretty.get(b, b); n2 = re.sub(r'\s*(?<!\w)' + re.escape(b) + r'(?!\w)', '', n2, flags=re.I).strip(); break
    n2 = re.sub(r'\s{2,}', ' ', n2).strip(' -') or n
    at = p.get('attributes', {})
    sizes = at.get('Talla') or at.get('Talla Numérica') or []
    try: price = float(p['price'].replace(',', ''))
    except ValueError: continue
    old = None
    if p.get('compareAt'):
        try: old = float(p['compareAt'].replace(',', ''))
        except ValueError: old = None
    out.append(dict(id=p['templateId'], name=n2, fullName=n, brand=brand, category=p['category'], gender='men',
        price=price, compareAt=old, colors=at.get('Color', []), sizeType='Talla numérica' if 'Talla Numérica' in at else 'Talla', sizes=sizes,
        fit=at.get('Corte', []), length=at.get('Largo', []),
        image='https://www.bigandtall.com.gt/web/image/product.template/%d/image_' % p['templateId'],
        url='https://www.bigandtall.com.gt' + p['url'], cartOnSite=p.get('cartButton'),
        prov=dict(kind='verified', source='bigandtall.com.gt (lectura pública)', checkedAt='2026-11-29')))
demo = [("Blusa de lino","Blusas"),("Vestido midi","Vestidos"),("Jeans de tiro alto","Pantalones"),("Blazer estructurado","Chaquetas"),("Top de punto","Tops"),("Pantalón palazzo","Pantalones")]
for i, (n, c) in enumerate(demo):
    out.append(dict(id=900001 + i, name=n, fullName=n, brand=None, category=c, gender='women', price=None, compareAt=None, colors=[], sizeType='Talla', sizes=[], fit=[], length=[], image=None, url=None, cartOnSite=False,
        prov=dict(kind='demo', note='Catálogo de mujer por confirmar con Big & Tall')))
prev = (ROOT / 'assets/js/data.js').read_text(encoding='utf-8')
data = json.loads(prev[prev.index('{'):prev.rindex('}') + 1])
data['products'] = out
data['meta']['note'] = f'{len(out)-len(demo)} productos verificados = lectura pública de bigandtall.com.gt el 29/11/2026. Existencias, descuentos y descripciones: pendientes de Odoo. Productos de mujer: demostración.'
(ROOT / 'assets/js/data.js').write_text('/* Generado el 29/11/2026 desde la lectura pública del sitio. Clasificación por objeto en "prov". */\nwindow.BT_DATA = ' + json.dumps(data, ensure_ascii=False) + ';\n', encoding='utf-8')
real = [o for o in out if o['prov']['kind'] == 'verified']
print('productos', len(real), 'con descuento', sum(1 for o in real if o['compareAt']), 'sin marca', sum(1 for o in real if not o['brand']))
