import os, sys, json, argparse, urllib.request
from datetime import datetime
from playwright.sync_api import sync_playwright

SUPABASE_URL = os.environ.get('SUPABASE_URL', 'https://lslbbewqfnkaznzqimxj.supabase.co')
SUPABASE_ANON = os.environ.get('SUPABASE_ANON_KEY', '')
SUPABASE_MGMT = os.environ.get('SUPABASE_MGMT_TOKEN', '')
EMAILIT_KEY = os.environ.get('EMAILIT_API_KEY', '')
NEWSLETTER_AUD = os.environ.get('EMAILIT_AUDIENCE_ID', 'aud_4Nf5YC5rDOD1HfjlwzzDJ0JbnlY')
USERS_AUD = os.environ.get('EMAILIT_USERS_AUDIENCE_ID', 'aud_4Nf70vSqzqgR9rovPR2pU2CvrHN')

def fetch_json(url, headers):
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode('utf-8'))

def get_service_role_key():
    # Fetch service_role key cleanly from Management API when uploading PDF to Storage
    if os.environ.get('SUPABASE_SERVICE_ROLE_KEY'):
        return os.environ['SUPABASE_SERVICE_ROLE_KEY']
    keys = fetch_json(
        'https://api.supabase.com/v1/projects/lslbbewqfnkaznzqimxj/api-keys',
        {'Authorization': f'Bearer {SUPABASE_MGMT}', 'User-Agent': 'lsnet-mag'}
    )
    for k in keys:
        if k.get('name') == 'service_role':
            return k['api_key']
    raise RuntimeError('service_role key not found')

def fetch_portal_content():
    hdrs = {'apikey': SUPABASE_ANON, 'Authorization': f'Bearer {SUPABASE_ANON}'}
    arts = fetch_json(
        f'{SUPABASE_URL}/rest/v1/articles?select=*,category:categories(name,slug)&status=eq.published&order=published_at.desc&limit=5',
        hdrs
    )
    vids = fetch_json(
        f'{SUPABASE_URL}/rest/v1/videos?select=*&order=published_at.desc&limit=4',
        hdrs
    )
    return arts, vids

def build_magazine_pdf_html(arts, vids, edition_label, date_label):
    lead = arts[0]
    rest = arts[1:5]
    cards_html = ''
    for a in rest:
        cat = (a.get('category') or {}).get('name', 'TecnologÃ­a')
        cards_html += f"""
        <div class="card">
          <img src="{a['cover_image_url']}" class="card-img" />
          <div class="card-body">
            <div class="cat">{cat}</div>
            <h3>{a['title']}</h3>
            <p>{a['excerpt']}</p>
            <a class="read-link" href="https://lsnetdigital.com/nota/{a['slug']}">Leer nota completa en lsnetdigital.com â†’</a>
          </div>
        </div>"""

    vids_html = ''
    for v in vids[:4]:
        yt_url = f"https://www.youtube.com/watch?v={v['youtube_id']}"
        vids_html += f"""
        <a class="vid-item" href="{yt_url}">
          <img src="https://i.ytimg.com/vi/{v['youtube_id']}/hqdefault.jpg" />
          <div>
            <span class="vbadge">{'VIDEO' if v['format']=='long' else 'SHORT'} Â· {v['duration_label']}</span>
            <div class="vtitle">{v['title']}</div>
          </div>
        </a>"""

    lead_cat = (lead.get('category') or {}).get('name', 'Destacada')
    return f"""<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
<link href="https://fonts.googleapis.com/css2?family=Newsreader:wght@700;800&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
  @page {{ size: A4; margin: 0; }}
  * {{ box-sizing:border-box; margin:0; padding:0; }}
  body {{ font-family:'Plus Jakarta Sans',sans-serif; color:#0F172A; background:#FAF9F6; -webkit-print-color-adjust:exact; print-color-adjust:exact; }}
  .page {{ width:210mm; min-height:297mm; padding:14mm 15mm; page-break-after:always; position:relative; background:#FAF9F6; }}
  .page:last-child {{ page-break-after:auto; }}
  .masthead {{ background:#07111F; color:#fff; border-radius:14px; padding:18px 24px; display:flex; align-items:center; justify-content:space-between; border-bottom:4px solid #FFC800; margin-bottom:16px; }}
  .brand {{ font-family:'Newsreader',serif; font-size:28px; font-weight:800; letter-spacing:-0.02em; }}
  .brand span {{ color:#FFC800; }}
  .eyebrow {{ font-size:9px; font-weight:800; letter-spacing:0.22em; color:#00D2FF; text-transform:uppercase; }}
  .meta {{ text-align:right; font-size:10px; color:#CBD5E1; line-height:1.5; }}
  .meta strong {{ color:#FFC800; font-size:11px; }}
  .hero {{ background:#fff; border:1px solid #E2E8F0; border-radius:16px; overflow:hidden; margin-bottom:16px; }}
  .hero-img {{ width:100%; height:96mm; object-fit:cover; display:block; }}
  .hero-body {{ padding:18px 22px; }}
  .cat {{ font-size:9.5px; font-weight:800; letter-spacing:0.16em; text-transform:uppercase; color:#0284C7; margin-bottom:6px; }}
  h1 {{ font-family:'Newsreader',serif; font-size:26px; font-weight:800; line-height:1.12; color:#07111F; margin-bottom:8px; }}
  .sub {{ font-size:12.5px; color:#475569; line-height:1.55; margin-bottom:12px; }}
  .cta {{ display:inline-block; background:#07111F; color:#FFC800; font-size:11px; font-weight:800; padding:8px 16px; border-radius:8px; text-decoration:none; }}
  .sec-title {{ font-family:'Newsreader',serif; font-size:19px; font-weight:800; color:#07111F; border-bottom:2px solid #07111F; padding-bottom:5px; margin-bottom:12px; }}
  .grid {{ display:grid; grid-template-columns:1fr 1fr; gap:12px; }}
  .card {{ background:#fff; border:1px solid #E2E8F0; border-radius:12px; overflow:hidden; display:flex; flex-direction:column; }}
  .card-img {{ width:100%; height:40mm; object-fit:cover; }}
  .card-body {{ padding:12px 14px; flex:1; display:flex; flex-direction:column; }}
  .card h3 {{ font-family:'Newsreader',serif; font-size:14.5px; font-weight:800; line-height:1.2; margin-bottom:6px; color:#07111F; }}
  .card p {{ font-size:10.5px; color:#475569; line-height:1.48; flex:1; margin-bottom:8px; }}
  .read-link {{ font-size:10px; font-weight:800; color:#0284C7; text-decoration:none; }}
  .vids-box {{ background:#07111F; color:#fff; border-radius:14px; padding:16px 18px; margin-top:16px; }}
  .vids-grid {{ display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:10px; }}
  .vid-item {{ display:flex; gap:10px; align-items:center; background:#0F1C31; border:1px solid #1E293B; border-radius:10px; padding:8px; text-decoration:none; color:#fff; }}
  .vid-item img {{ width:72px; height:44px; object-fit:cover; border-radius:6px; flex-shrink:0; }}
  .vbadge {{ font-size:8.5px; font-weight:800; color:#00D2FF; letter-spacing:0.1em; }}
  .vtitle {{ font-size:10px; font-weight:700; line-height:1.25; margin-top:2px; color:#F8FAFC; }}
  .footer {{ position:absolute; bottom:10mm; left:15mm; right:15mm; border-top:1px solid #CBD5E1; padding-top:8px; display:flex; justify-content:space-between; font-size:9.5px; color:#64748B; }}
</style></head><body>
  <div class="page">
    <div class="masthead">
      <div>
        <div class="eyebrow">REVISTA SEMANAL DIGITAL Â· TECNOLOGÃA REAL SIN HUMO</div>
        <div class="brand">LSNET <span>DIGITAL</span></div>
      </div>
      <div class="meta">
        <strong>{edition_label}</strong><br/>{date_label}<br/>lsnetdigital.com
      </div>
    </div>
    <div class="hero">
      <img src="{lead['cover_image_url']}" class="hero-img" />
      <div class="hero-body">
        <div class="cat">NOTA DE TAPA Â· {lead_cat}</div>
        <h1>{lead['title']}</h1>
        <p class="sub">{lead['subtitle'] or lead['excerpt']}</p>
        <a class="cta" href="https://lsnetdigital.com/nota/{lead['slug']}">Leer nota completa â†’</a>
      </div>
    </div>
    <div class="sec-title">Resumen editorial de la semana</div>
    <p style="font-size:11.5px;color:#334155;line-height:1.6;">
      Esta ediciÃ³n reÃºne las alertas de ciberseguridad, herramientas prÃ¡cticas de Inteligencia Artificial, claves de inversiones digitales y tecnologÃ­a aplicada al deporte publicadas durante la semana en <strong>lsnetdigital.com</strong> y en nuestro canal de YouTube <strong>@lsnetdigital</strong>.
    </p>
    <div class="footer"><span><strong>LsNet Digital</strong> Â· Revista Semanal</span><span>PÃ¡gina 1 de 2 Â· lsnetdigital.com</span></div>
  </div>

  <div class="page">
    <div class="sec-title">Las 4 notas clave de esta ediciÃ³n</div>
    <div class="grid">{cards_html}</div>
    <div class="vids-box">
      <div class="eyebrow">CANAL OFICIAL Â· YOUTUBE.COM/@LSNETDIGITAL</div>
      <div style="font-family:'Newsreader',serif;font-size:18px;font-weight:800;margin-top:2px;">Videos y Shorts recomendados</div>
      <div class="vids-grid">{vids_html}</div>
    </div>
    <div class="footer"><span><strong>LsNet Digital</strong> Â· contacto@lsnetdigital.com</span><span>PÃ¡gina 2 de 2 Â· lsnetdigital.com</span></div>
  </div>
</body></html>"""

def build_email_html(arts, vids, pdf_url, edition_label, date_label):
    lead = arts[0]
    rest = arts[1:5]
    rows = ''
    for a in rest:
        cat = (a.get('category') or {}).get('name', 'TecnologÃ­a')
        rows += f"""
        <tr>
          <td style="padding:14px 0;border-bottom:1px solid #E2E8F0;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td width="112" valign="top" style="padding-right:14px;">
                  <a href="https://lsnetdigital.com/nota/{a['slug']}"><img src="{a['cover_image_url']}" width="112" height="74" style="border-radius:10px;object-fit:cover;display:block;" /></a>
                </td>
                <td valign="top">
                  <div style="font-size:10px;font-weight:800;letter-spacing:0.12em;color:#0284C7;text-transform:uppercase;margin-bottom:4px;">{cat}</div>
                  <a href="https://lsnetdigital.com/nota/{a['slug']}" style="font-size:16px;font-weight:800;color:#07111F;text-decoration:none;line-height:1.25;display:block;margin-bottom:4px;">{a['title']}</a>
                  <div style="font-size:13px;color:#475569;line-height:1.45;">{a['excerpt'][:130]}...</div>
                </td>
              </tr>
            </table>
          </td>
        </tr>"""

    vids_li = ''
    for v in vids[:3]:
        vids_li += f"""<li style="margin-bottom:8px;"><a href="https://www.youtube.com/watch?v={v['youtube_id']}" style="color:#FFC800;font-weight:700;text-decoration:none;">â–¶ {v['title']} ({v['duration_label']})</a></li>"""

    return f"""<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F1F5F9;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border-radius:18px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 12px 32px rgba(7,17,31,0.08);">
        <tr>
          <td style="background-color:#07111F;padding:26px 28px;border-bottom:4px solid #FFC800;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td>
                  <div style="font-size:10px;font-weight:800;letter-spacing:0.22em;color:#00D2FF;text-transform:uppercase;margin-bottom:4px;">REVISTA SEMANAL Â· {edition_label}</div>
                  <div style="font-size:28px;font-weight:900;color:#FFFFFF;letter-spacing:-0.02em;">LSNET <span style="color:#FFC800;">DIGITAL</span></div>
                </td>
                <td align="right" style="font-size:12px;color:#94A3B8;vertical-align:bottom;">{date_label}</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:24px 28px 10px 28px;">
            <a href="https://lsnetdigital.com/nota/{lead['slug']}"><img src="{lead['cover_image_url']}" width="544" style="width:100%;max-height:280px;object-fit:cover;border-radius:14px;display:block;margin-bottom:16px;" /></a>
            <div style="font-size:11px;font-weight:800;letter-spacing:0.15em;color:#DC2626;text-transform:uppercase;margin-bottom:6px;">NOTA DE TAPA</div>
            <h1 style="margin:0 0 10px 0;font-size:24px;font-weight:900;line-height:1.18;color:#07111F;">{lead['title']}</h1>
            <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#334155;">{lead['subtitle'] or lead['excerpt']}</p>
            <table role="presentation" cellspacing="0" cellpadding="0">
              <tr>
                <td style="border-radius:10px;background-color:#07111F;padding-right:10px;">
                  <a href="https://lsnetdigital.com/nota/{lead['slug']}" style="display:inline-block;padding:12px 20px;font-size:13px;font-weight:800;color:#FFFFFF;text-decoration:none;">Leer nota completa â†’</a>
                </td>
                <td width="10"></td>
                <td style="border-radius:10px;background-color:#FFC800;">
                  <a href="{pdf_url}" target="_blank" style="display:inline-block;padding:12px 20px;font-size:13px;font-weight:800;color:#07111F;text-decoration:none;">ðŸ“¥ Descargar Revista PDF</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:18px 28px;">
            <div style="font-size:12px;font-weight:900;letter-spacing:0.16em;color:#64748B;text-transform:uppercase;border-bottom:2px solid #07111F;padding-bottom:6px;margin-bottom:6px;">TAMBIÃ‰N ESTA SEMANA</div>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">{rows}</table>
          </td>
        </tr>
        <tr>
          <td style="padding:0 28px 24px 28px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#07111F;border-radius:14px;padding:20px 22px;color:#FFFFFF;">
              <tr><td>
                <div style="font-size:10px;font-weight:800;letter-spacing:0.2em;color:#00D2FF;text-transform:uppercase;margin-bottom:6px;">VIDEOS DE LA SEMANA Â· @LSNETDIGITAL</div>
                <ul style="margin:8px 0 0 0;padding-left:18px;font-size:13px;line-height:1.6;">{vids_li}</ul>
              </td></tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background-color:#F8FAFC;padding:18px 28px;text-align:center;border-top:1px solid #E2E8F0;font-size:12px;color:#64748B;">
            <strong style="color:#07111F;">LsNet Digital</strong> Â· TecnologÃ­a Real Sin Humo<br/>
            <a href="https://lsnetdigital.com" style="color:#0284C7;text-decoration:none;">lsnetdigital.com</a> Â· <a href="{pdf_url}" style="color:#0284C7;text-decoration:none;">Descargar ediciÃ³n en PDF</a>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>"""

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--edition', default='EDICIÃ“N #01')
    parser.add_argument('--test-to', default='')
    parser.add_argument('--send-all', action='store_true')
    args = parser.parse_args()

    arts, vids = fetch_portal_content()
    if not arts:
        raise SystemExit('No published articles found.')

    today = datetime.now()
    date_slug = today.strftime('%Y-%m-%d')
    date_label = today.strftime('%d/%m/%Y')

    out_dir = os.path.join(os.getcwd(), 'workspaces', 'lsnetinformatica', 'magazines')
    os.makedirs(out_dir, exist_ok=True)
    pdf_path = os.path.join(out_dir, f'lsnet_digital_revista_{date_slug}.pdf')
    html_preview_path = os.path.join(out_dir, f'lsnet_digital_newsletter_{date_slug}.html')

    pdf_html = build_magazine_pdf_html(arts, vids, args.edition, date_label)
    with sync_playwright() as p:
        launch_args = {'headless': True}
        if os.name == 'nt':
            launch_args['channel'] = 'chrome'
        browser = p.chromium.launch(**launch_args)
        page = browser.new_page(viewport={'width': 1200, 'height': 1600})
        page.set_content(pdf_html, wait_until='networkidle')
        page.wait_for_timeout(800)
        page.pdf(path=pdf_path, format='A4', print_background=True)
        browser.close()
    print('Generated PDF:', pdf_path, os.path.getsize(pdf_path), 'bytes')

    # Upload PDF to Supabase Storage (media/magazines/...)
    sr_key = get_service_role_key()
    storage_rel = f'magazines/lsnet-digital-revista-{date_slug}.pdf'
    pdf_bytes = open(pdf_path, 'rb').read()
    up_req = urllib.request.Request(
        f'{SUPABASE_URL}/storage/v1/object/media/{storage_rel}',
        data=pdf_bytes,
        headers={
            'Authorization': f'Bearer {sr_key}',
            'apikey': sr_key,
            'Content-Type': 'application/pdf',
            'x-upsert': 'true',
        },
        method='POST'
    )
    with urllib.request.urlopen(up_req, timeout=45) as r:
        print('Uploaded PDF to Supabase Storage:', r.status)
    pdf_url = f'{SUPABASE_URL}/storage/v1/object/public/media/{storage_rel}'
    print('Public PDF URL:', pdf_url)

    email_html = build_email_html(arts, vids, pdf_url, args.edition, date_label)
    with open(html_preview_path, 'w', encoding='utf-8') as f:
        f.write(email_html)
    print('Saved HTML preview:', html_preview_path)

    recipients = []
    if args.test_to:
        recipients = [args.test_to.strip()]
    elif args.send_all:
        # Fetch subscribers from both Emailit audiences
        seen = set()
        for aud in [NEWSLETTER_AUD, USERS_AUD]:
            try:
                res = fetch_json(
                    f'https://api.emailit.com/v2/audiences/{aud}/subscribers?limit=100',
                    {'Authorization': f'Bearer {EMAILIT_KEY}'}
                )
                for s in res.get('data', []):
                    if s.get('subscribed') and s.get('email'):
                        seen.add(s['email'].lower())
            except Exception as e:
                print('Audience read warn:', aud, e)
        recipients = sorted(seen)

    subject = f"Revista Semanal LsNet Digital ({args.edition}) â€” {arts[0]['title'][:52]}..."
    for to_addr in recipients:
        send_req = urllib.request.Request(
            'https://api.emailit.com/v2/emails',
            data=json.dumps({
                'from': 'LsNet Digital <noticias@lsnetdigital.com>',
                'to': [to_addr],
                'subject': subject,
                'html': email_html,
            }).encode('utf-8'),
            headers={'Authorization': f'Bearer {EMAILIT_KEY}', 'Content-Type': 'application/json'},
            method='POST'
        )
        with urllib.request.urlopen(send_req, timeout=30) as r:
            print('Sent to', to_addr, 'HTTP', r.status)

if __name__ == '__main__':
    main()

