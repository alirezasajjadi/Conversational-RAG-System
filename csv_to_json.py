import csv
import json
import re

INVISIBLE_CHARS = re.compile(r'[\u200B-\u200D\uFEFF]')
chars_to_remove = [
        '.',
        '،',
        '\\',
        '/',
        'ـ',
        '-',
        '؟',
        '!',
        '«',
        '»',
        '(',
        ')',
        '\u200c', # ZERO WIDTH NON-JOINER
        '\u200d', # ZERO WIDTH JOINER
        '\u200e', # LEFT-TO-RIGHT MARK
        '\u200f', # RIGHT-TO-LEFT MARK
        '\u202a', # LEFT-TO-RIGHT EMBEDDING
        '\u202b', # RIGHT-TO-LEFT EMBEDDING
        '\u202c', # POP DIRECTIONAL FORMATTING
        '\u202d', # LEFT-TO-RIGHT OVERRIDE
        '\u202e', # RIGHT-TO-LEFT OVERRIDE
        '\ufeff',  # ZERO WIDTH NO-BREAK SPACE
        ]

def clean_text(value):
    if isinstance(value, str):
        value = INVISIBLE_CHARS.sub(' ', value).strip()
        value = value.replace("\r", " ")  # remove carriage returns
        # value = value.replace("؟", " ")
        for q in chars_to_remove:
            value = value.replace(q, ' ')
        return value.strip()
    return value

with open('QA_sheet.csv', mode='r', newline='', encoding='utf-8-sig') as csvfile:
    reader = list(csv.DictReader(csvfile))
    data = []
    for idx, row in enumerate(reader, start=0):
        cleaned_row = {k: clean_text(v) if k == 'question' else v for k, v in row.items()}
        cleaned_row["id"] = idx
        data.append(cleaned_row)

# # Add an incremental ID to each row
# for idx, row in enumerate(data, start=1):
#     row["id"] = idx

with open('QA.json', mode='w', encoding='utf-8') as jsonfile:
    json.dump(data, jsonfile, ensure_ascii=False, indent=4)
