import json, re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Extract CON keys
con_idx = html.find('const CON=')
if con_idx != -1:
    con_end = html.find(';', con_idx)
    con_str = html[con_idx+10:con_end]
    con_keys = re.findall(r'(\b[A-Za-z0-9_ -]+)\s*:\s*\[', con_str)
    # clean up quotes
    con_keys = [k.strip(' "\'') for k in con_keys]
    print(f'CON keys ({len(con_keys)}): {con_keys}')

# Extract MY
my_idx = html.find('const MY = {')
if my_idx != -1:
    my_end = html.find(';\nlet cat=', my_idx)
    if my_end == -1:
        my_end = html.find(';let cat=', my_idx)
    if my_end == -1:
        my_end = html.find(';\r\nlet cat=', my_idx)
    my_str = html[my_idx+11:my_end]
    my_data = json.loads(my_str)
    print(f'MY traditions ({len(my_data)}): {list(my_data.keys())}')

    found = []
    missing = []
    for k in con_keys:
        k_found = False
        for c, v in my_data.items():
            for idx, item in enumerate(v[1]):
                if len(item) > 3 and (item[3] == k or item[3].lower() == k.lower()):
                    k_found = True
                    break
            if k_found:
                break
        if k_found:
            found.append(k)
        else:
            missing.append(k)
    print(f'Found exact/case match ({len(found)}): {found}')
    print(f'Missing ({len(missing)}): {missing}')

    # Let's also check all unique item[3] values in MY
    my_constellations = set()
    for c, v in my_data.items():
        for item in v[1]:
            if len(item) > 3:
                my_constellations.add(item[3])
    print(f'Unique constellations in MY ({len(my_constellations)}): {sorted(list(my_constellations))}')

