"""Counts Toronto 311 "Adequate Heat" requests for one heating season (Oct 1 to May 15).

Download the 2025 and 2026 zips from the City's open data page
(dataset: 311-service-requests-customer-initiated), unzip, then run:
    python3 tools/heat_requests.py SR2025.csv SR2026.csv > data/heat-requests.json
"""
import collections, csv, datetime, json, sys

FIRST, LAST = "2025-10-01", "2026-05-15"
months, status, total, off_hours = collections.Counter(), collections.Counter(), 0, 0
for path in sys.argv[1:]:
    with open(path, encoding="latin-1") as f:
        for row in csv.DictReader(f):
            day = row["Creation Date"][:10]
            if row["Service Request Type"] != "Adequate Heat" or not FIRST <= day <= LAST:
                continue
            at = datetime.datetime.fromisoformat(row["Creation Date"][:19])
            total += 1
            months[day[:7]] += 1
            status[row["Status"]] += 1
            off_hours += at.weekday() >= 5 or not 9 <= at.hour < 17
json.dump({"from": FIRST, "to": LAST, "total": total, "outside_weekday_9_to_5": off_hours,
           "by_month": dict(sorted(months.items())), "by_status": dict(status.most_common())}, sys.stdout, indent=2)
print()
