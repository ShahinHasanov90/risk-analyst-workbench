from __future__ import annotations

import random
from datetime import datetime, timedelta, timezone

from .models import (
    Declaration,
    DeclarationStatus,
    LineItem,
    RiskLevel,
)

_IMPORTERS = [
    ("Northwind Logistics LLC", "TIN-4401228901"),
    ("Harbor Trade House", "TIN-4402111932"),
    ("Bluefield Import Group", "TIN-4403887712"),
    ("Silk Road Freight", "TIN-4404550012"),
    ("Delta Fuel Supplies", "TIN-4405002231"),
    ("Summit Traders", "TIN-4406990887"),
    ("Greenvale Agricargo", "TIN-4407112003"),
    ("Riverside Chemicals", "TIN-4408554400"),
    ("Ironbridge Metals", "TIN-4409880012"),
    ("Lakeshore Electronics", "TIN-4410223344"),
]

_ORIGINS = ["TR", "DE", "CN", "RU", "AE", "IR", "KZ", "US", "IT", "GE"]
_OFFICES = ["Seaport", "South Land Border", "North Rail", "West Land Border", "Main Airport"]
_HS = [
    ("8517.12", "Mobile phones"),
    ("2710.12", "Light oils and preparations"),
    ("8703.23", "Passenger vehicles 1500-3000cc"),
    ("1006.30", "Semi-milled rice"),
    ("6204.62", "Women's cotton trousers"),
    ("7208.51", "Hot-rolled steel plate"),
    ("3004.90", "Medicaments, retail"),
    ("2204.21", "Wine in bottles <=2L"),
    ("8471.30", "Portable data processing machines"),
    ("4011.10", "Pneumatic tyres, passenger cars"),
]

_FLAGS_POOL = [
    "undervaluation_suspected",
    "origin_mismatch",
    "sanctioned_party_hit",
    "hs_code_ambiguity",
    "first_time_importer",
    "route_anomaly",
    "weight_discrepancy",
    "related_prior_seizure",
]


def _risk_level(score: int) -> RiskLevel:
    if score >= 85:
        return RiskLevel.CRITICAL
    if score >= 70:
        return RiskLevel.HIGH
    if score >= 40:
        return RiskLevel.MEDIUM
    return RiskLevel.LOW


def build_seed(count: int = 55, seed: int = 42) -> list[Declaration]:
    rng = random.Random(seed)
    now = datetime.now(timezone.utc)
    out: list[Declaration] = []

    for i in range(count):
        importer, tin = rng.choice(_IMPORTERS)
        origin = rng.choice(_ORIGINS)
        office = rng.choice(_OFFICES)
        score = rng.randint(15, 99)
        level = _risk_level(score)

        flag_count = 0 if score < 40 else rng.randint(1, 3)
        flags = rng.sample(_FLAGS_POOL, k=flag_count)

        line_count = rng.randint(1, 4)
        lines: list[LineItem] = []
        total = 0.0
        for _ in range(line_count):
            hs, desc = rng.choice(_HS)
            qty = round(rng.uniform(1, 500), 2)
            unit_price = round(rng.uniform(10, 4000), 2)
            value = round(qty * unit_price, 2)
            total += value
            lines.append(
                LineItem(
                    hs_code=hs,
                    description=desc,
                    quantity=qty,
                    unit="pcs",
                    declared_value=value,
                )
            )

        submitted = now - timedelta(hours=rng.randint(1, 240))
        arrival = submitted + timedelta(days=rng.randint(1, 10))

        status = rng.choices(
            list(DeclarationStatus),
            weights=[60, 12, 10, 10, 8],
            k=1,
        )[0]

        out.append(
            Declaration(
                id=f"DCL-{2026000 + i:07d}",
                reference=f"DCL/{office[:3].upper()}/{i:04d}",
                importer_name=importer,
                importer_tin=tin,
                origin_country=origin,
                destination_office=office,
                status=status,
                risk_score=score,
                risk_level=level,
                risk_flags=flags,
                declared_total=round(total, 2),
                currency="USD",
                arrival_date=arrival,
                submitted_at=submitted,
                line_items=lines,
                related_case_ids=[],
            )
        )

    # Link a few related cases by importer
    by_importer: dict[str, list[str]] = {}
    for d in out:
        by_importer.setdefault(d.importer_tin, []).append(d.id)
    for d in out:
        peers = [x for x in by_importer[d.importer_tin] if x != d.id]
        d.related_case_ids = peers[:3]

    return out
