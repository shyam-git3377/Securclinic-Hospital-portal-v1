"""Dynamic per-patient PDF generator matching the minimal blue-cross letterhead."""

from __future__ import annotations

from io import BytesIO
from typing import Any

from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, Table, TableStyle

from prescription_pdf.templates import (
    BLUE_BRAND,
    BLUE_CYAN,
    BLUE_DEEP,
    BLUE_ICE,
    BLUE_MID,
    BLUE_ROYAL,
    BLUE_SKY,
    BLUE_SOFT,
    BORDER_HAIR,
    PAGE_HEIGHT,
    PAGE_WIDTH,
    TEXT_BODY,
    TEXT_DARK,
    TEXT_MUTED,
    _draw_linear_gradient_rect,
    draw_letterhead,
)

MARGIN = 40
CONTENT_WIDTH = PAGE_WIDTH - 2 * MARGIN
BOTTOM_SAFE_Y = 140  # Keep clear of Signature line and footer bar


def _styles():
    base = getSampleStyleSheet()
    return {
        "section": ParagraphStyle(
            "SecTitle",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=9.6,
            textColor=BLUE_DEEP,
            spaceAfter=2,
            leading=12,
        ),
        "body": ParagraphStyle(
            "Body",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=9.0,
            textColor=TEXT_BODY,
            leading=13.5,
        ),
        "muted": ParagraphStyle(
            "Muted",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=7.6,
            textColor=TEXT_MUTED,
            leading=11,
        ),
        "table_hdr": ParagraphStyle(
            "TblHdr",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=8.2,
            textColor=colors.white,
            leading=10.5,
        ),
        "table_cell": ParagraphStyle(
            "TblCell",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8.4,
            textColor=TEXT_BODY,
            leading=11.5,
        ),
        "table_bold": ParagraphStyle(
            "TblBold",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=8.5,
            textColor=TEXT_DARK,
            leading=11.5,
        ),
    }


def _safe_text(val: Any, fallback: str = "—") -> str:
    if val is None or str(val).strip() == "":
        return fallback
    return str(val).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


class _LetterheadWriter:
    """Flowable drawer that spawns a fresh letterhead page on overflow."""

    def __init__(self, c: canvas.Canvas, header_kwargs: dict[str, Any]):
        self.c = c
        self.header_kwargs = header_kwargs
        self.y = draw_letterhead(c, **header_kwargs, show_patient_box=True)

    def _new_page(self) -> None:
        self.c.showPage()
        self.y = draw_letterhead(self.c, **self.header_kwargs, show_patient_box=False)

    def section_heading(self, title: str) -> None:
        if self.y - 26 < BOTTOM_SAFE_Y:
            self._new_page()
        _draw_linear_gradient_rect(self.c, MARGIN, self.y - 12, 3.0, 12, BLUE_MID, BLUE_ROYAL, steps=10, vertical=True)
        self.c.setFont("Helvetica-Bold", 9.6)
        self.c.setFillColor(BLUE_DEEP)
        self.c.drawString(MARGIN + 9, self.y - 10, title)
        self.y -= 18

    def draw(self, flowable, gap_after: float = 10, align: str = "LEFT") -> None:
        fw, fh = flowable.wrap(CONTENT_WIDTH, max(self.y - BOTTOM_SAFE_Y, 40))
        if self.y - fh < BOTTOM_SAFE_Y:
            self._new_page()
            fw, fh = flowable.wrap(CONTENT_WIDTH, max(self.y - BOTTOM_SAFE_Y, 40))
        draw_x = MARGIN + CONTENT_WIDTH - fw if align == "RIGHT" else MARGIN
        flowable.drawOn(self.c, draw_x, self.y - fh)
        self.y -= fh + gap_after

    def draw_note_card(self, title: str, text: str, st: dict[str, ParagraphStyle]) -> None:
        safe_body = _safe_text(text).replace("\n", "<br/>")
        body_para = Paragraph(safe_body, st["body"])
        _, bh = body_para.wrap(CONTENT_WIDTH, max(self.y - BOTTOM_SAFE_Y, 40))
        block_h = bh + 18
        if self.y - block_h < BOTTOM_SAFE_Y:
            self._new_page()
            _, bh = body_para.wrap(CONTENT_WIDTH, max(self.y - BOTTOM_SAFE_Y, 40))
            block_h = bh + 18
        self.c.saveState()
        self.c.setFont("Helvetica-Bold", 9.2)
        self.c.setFillColor(BLUE_DEEP)
        self.c.drawString(MARGIN, self.y - 10, f"{title}:")
        body_para.drawOn(self.c, MARGIN, self.y - 16 - bh)
        self.c.restoreState()
        self.y -= block_h + 10

    def space(self, pts: float) -> None:
        self.y -= pts


def _draw_rx_symbol(c: canvas.Canvas, x: float, y: float) -> None:
    """Clean dark-navy stylized Rx monogram matching the reference image."""
    c.saveState()
    c.setFillColor(BLUE_DEEP)
    c.setFont("Helvetica-Bold", 34)
    c.drawString(x, y - 24, "R")
    c.setFont("Helvetica-Bold", 24)
    c.drawString(x + 17, y - 34, "X")
    c.restoreState()


def _draw_rx_header(writer: _LetterheadWriter, serial_no: str | None, follow_up: str | None) -> None:
    c = writer.c
    _draw_rx_symbol(c, MARGIN, writer.y)

    c.saveState()
    right_x = PAGE_WIDTH - MARGIN
    if serial_no and serial_no != "—":
        c.setFont("Helvetica-Bold", 8.2)
        c.setFillColor(TEXT_MUTED)
        c.drawRightString(right_x, writer.y - 10, f"Prescription ID: {serial_no}")
    if follow_up:
        pill_text = f"Follow-up: {follow_up}"
        pw = c.stringWidth(pill_text, "Helvetica-Bold", 8.2) + 20
        px = right_x - pw
        py = writer.y - 34
        c.setFillColor(BLUE_ICE)
        c.setStrokeColor(BLUE_SOFT)
        c.setLineWidth(0.85)
        c.roundRect(px, py, pw, 19, 9.5, fill=1, stroke=1)
        c.setFillColor(BLUE_CYAN)
        c.setFont("Helvetica-Bold", 8.0)
        c.drawCentredString(px + pw / 2, py + 6, pill_text)
    c.restoreState()
    writer.space(48)


def _draw_styled_table(writer: _LetterheadWriter, rows: list[list[Any]], col_widths: list[float], right_align_col: int | None = None) -> None:
    tbl = Table(rows, colWidths=col_widths, repeatRows=1)
    style_cmds = [
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#2D9CDB")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.45, BORDER_HAIR),
        ("LINEBELOW", (0, 0), (-1, 0), 1.3, BLUE_ROYAL),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.Color(1, 1, 1, 0.90), colors.Color(0.95, 0.98, 1.0, 0.90)]),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 6.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 6.5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6.5),
    ]
    if right_align_col is not None:
        style_cmds.append(("ALIGN", (right_align_col, 1), (right_align_col, -1), "RIGHT"))
    tbl.setStyle(TableStyle(style_cmds))
    writer.draw(tbl, gap_after=12)


def _build_prescription_body(writer: _LetterheadWriter, record: dict[str, Any], st: dict[str, ParagraphStyle]) -> None:
    _draw_rx_header(writer, record.get("id"), record.get("followUpDate"))

    meds = record.get("medications") or []
    if meds:
        writer.section_heading("Prescribed Medications")
        rows = [[
            Paragraph("#", st["table_hdr"]),
            Paragraph("Medication", st["table_hdr"]),
            Paragraph("Dosage", st["table_hdr"]),
            Paragraph("Frequency", st["table_hdr"]),
            Paragraph("Duration", st["table_hdr"]),
            Paragraph("Instructions", st["table_hdr"]),
        ]]
        for idx, med in enumerate(meds, start=1):
            rows.append([
                Paragraph(str(idx), st["table_cell"]),
                Paragraph(_safe_text(med.get("name")), st["table_bold"]),
                Paragraph(_safe_text(med.get("dosage")), st["table_cell"]),
                Paragraph(_safe_text(med.get("frequency")), st["table_cell"]),
                Paragraph(_safe_text(med.get("duration")), st["table_cell"]),
                Paragraph(_safe_text(med.get("instructions")), st["table_cell"]),
            ])
        _draw_styled_table(writer, rows, [24, 140, 74, 100, 62, CONTENT_WIDTH - 400])

    if record.get("diagnosisNotes"):
        writer.draw_note_card("Diagnosis Notes", record.get("diagnosisNotes"), st)
    if record.get("notes"):
        writer.draw_note_card("Prescription Notes", record.get("notes"), st)
    if record.get("doctorAdvice"):
        writer.draw_note_card("Doctor's Advice", record.get("doctorAdvice"), st)
    if record.get("doctorRemarks"):
        writer.draw_note_card("Doctor's Remarks", record.get("doctorRemarks"), st)


def _build_treatment_body(writer: _LetterheadWriter, record: dict[str, Any], st: dict[str, ParagraphStyle]) -> None:
    writer.section_heading(f"Treatment Summary  ({record.get('id') or '—'})")
    info_rows = [
        [Paragraph("<b>Treatment Name:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("name")), st["table_bold"]),
         Paragraph("<b>Status:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("status")), st["table_bold"])],
        [Paragraph("<b>Type / Sub-name:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("subName")), st["table_cell"]),
         Paragraph("<b>Frequency:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("frequency")), st["table_cell"])],
        [Paragraph("<b>Start Date:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("startedOn") or record.get("startDate")), st["table_cell"]),
         Paragraph("<b>Expected End:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("endDate")), st["table_cell"])],
        [Paragraph("<b>Next Follow-up:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("nextFollowUp")), st["table_bold"]),
         Paragraph("<b>Planned Duration:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("plannedDuration")), st["table_cell"])],
    ]
    tbl = Table(info_rows, colWidths=[94, 166, 90, CONTENT_WIDTH - 350])
    tbl.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.45, BORDER_HAIR),
        ("BACKGROUND", (0, 0), (-1, -1), colors.Color(1, 1, 1, 0.90)),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 6.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
    ]))
    writer.draw(tbl, gap_after=12)

    plan = record.get("therapyPlan") or []
    if plan:
        writer.draw_note_card("Therapy Plan", "\n".join(f"•  {item}" for item in plan), st)

    notes = record.get("treatmentNotes") or record.get("notes")
    if notes:
        writer.draw_note_card("Treatment Notes", notes, st)
    if record.get("doctorRemarks"):
        writer.draw_note_card("Doctor's Remarks", record.get("doctorRemarks"), st)


def _build_medical_record_body(writer: _LetterheadWriter, record: dict[str, Any], st: dict[str, ParagraphStyle]) -> None:
    writer.section_heading(f"Medical Report Details  ({record.get('id') or '—'})")
    info_rows = [
        [Paragraph("<b>Report Title:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("title") or record.get("name")), st["table_bold"])],
        [Paragraph("<b>Category / Type:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("category") or record.get("type")), st["table_cell"])],
        [Paragraph("<b>Lab / Collected At:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("collectedAt") or record.get("uploadedBy")), st["table_cell"])],
    ]
    if record.get("fileType") or record.get("fileSize"):
        info_rows.append([
            Paragraph("<b>Attachment:</b>", st["table_cell"]),
            Paragraph(f"{_safe_text(record.get('fileType'))} ({_safe_text(record.get('fileSize'))})", st["table_cell"]),
        ])
    tbl = Table(info_rows, colWidths=[116, CONTENT_WIDTH - 116])
    tbl.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.45, BORDER_HAIR),
        ("BACKGROUND", (0, 0), (-1, -1), colors.Color(1, 1, 1, 0.90)),
        ("TOPPADDING", (0, 0), (-1, -1), 6.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
    ]))
    writer.draw(tbl, gap_after=12)

    if record.get("summary") or record.get("description"):
        writer.draw_note_card("Report Summary", record.get("summary") or record.get("description"), st)

    findings = record.get("keyFindings") or []
    if findings:
        writer.draw_note_card("Key Findings", "\n".join(f"•  {f}" for f in findings), st)
    if record.get("notes"):
        writer.draw_note_card("Clinical Notes", record.get("notes"), st)


def _build_billing_body(writer: _LetterheadWriter, record: dict[str, Any], st: dict[str, ParagraphStyle]) -> None:
    inv_no = record.get("invoiceNumber") or record.get("id") or "—"
    writer.section_heading(f"Invoice / Billing Breakdown  ({inv_no})")
    items = record.get("items") or []
    rows = [[
        Paragraph("#", st["table_hdr"]),
        Paragraph("Service / Description", st["table_hdr"]),
        Paragraph("Amount (Rs.)", st["table_hdr"]),
    ]]
    if items:
        for idx, item in enumerate(items, start=1):
            cost = item.get("cost") or 0
            rows.append([
                Paragraph(str(idx), st["table_cell"]),
                Paragraph(_safe_text(item.get("description")), st["table_cell"]),
                Paragraph(f"{float(cost):,.2f}", st["table_bold"]),
            ])
    else:
        amt = record.get("amount") or record.get("totalAmount") or 0
        rows.append([
            Paragraph("1", st["table_cell"]),
            Paragraph(_safe_text(record.get("visit") or "Hospital Services"), st["table_cell"]),
            Paragraph(f"{float(amt):,.2f}", st["table_bold"]),
        ])
    _draw_styled_table(writer, rows, [30, CONTENT_WIDTH - 140, 110], right_align_col=2)

    total_val = float(record.get("amount") or record.get("totalAmount") or 0)
    discount_val = float(record.get("discount") or 0)
    paid_val = float(record.get("paidAmount") or record.get("totalAmount") or (total_val - discount_val))
    summary_rows = [
        [Paragraph("<b>Subtotal:</b>", st["table_cell"]), Paragraph(f"Rs. {total_val:,.2f}", st["table_cell"])],
        [Paragraph("<b>Discount:</b>", st["table_cell"]), Paragraph(f"Rs. {discount_val:,.2f}", st["table_cell"])],
        [Paragraph("<b>Total Paid:</b>", st["table_bold"]), Paragraph(f"Rs. {paid_val:,.2f}", st["table_bold"])],
        [Paragraph("<b>Payment Method:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("paymentMethod")), st["table_cell"])],
        [Paragraph("<b>Status:</b>", st["table_cell"]), Paragraph(_safe_text(record.get("status") or "Paid"), st["table_bold"])],
    ]
    stbl = Table(summary_rows, colWidths=[122, 146], hAlign="RIGHT")
    stbl.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.45, BORDER_HAIR),
        ("BACKGROUND", (0, 0), (-1, -1), colors.Color(1, 1, 1, 0.92)),
        ("BACKGROUND", (0, 2), (-1, 2), BLUE_ICE),
        ("LINEBELOW", (0, 2), (-1, 2), 1.0, BLUE_SKY),
        ("TOPPADDING", (0, 0), (-1, -1), 5.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ]))
    writer.draw(stbl, gap_after=12, align="RIGHT")

    if record.get("notes"):
        writer.draw_note_card("Payment Notes", record.get("notes"), st)


def generate_patient_record_pdf(
    *,
    record_type: str,
    patient: dict[str, Any],
    record: dict[str, Any],
    doctor: dict[str, Any],
    hospital: dict[str, Any],
) -> bytes:
    """Generate an individual branded PDF matching the minimal blue-cross format."""
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=(PAGE_WIDTH, PAGE_HEIGHT))
    st = _styles()

    norm_type = record_type.strip().lower()
    if norm_type == "prescription":
        diagnosis = record.get("diagnosis") or ""
        icd = record.get("icdCode") or ""
        primary_val = f"{diagnosis} ({icd})" if (diagnosis and icd) else (diagnosis or icd or "—")
        meta = {
            "subtitle": "Medical Prescription",
            "primaryLabel": "Diagnosis:",
            "primaryValue": primary_val,
            "serialNo": record.get("id") or "—",
            "date": record.get("date") or "—",
        }
    elif norm_type == "treatment":
        meta = {
            "subtitle": "Clinical Treatment Report",
            "primaryLabel": "Condition:",
            "primaryValue": record.get("condition") or record.get("name") or "—",
            "serialNo": record.get("id") or "—",
            "date": record.get("startedOn") or record.get("startDate") or "—",
        }
    elif norm_type == "medical-record":
        meta = {
            "subtitle": "Diagnostic & Medical Report",
            "primaryLabel": "Report:",
            "primaryValue": record.get("title") or record.get("name") or "—",
            "serialNo": record.get("id") or "—",
            "date": record.get("date") or "—",
        }
    else:
        meta = {
            "subtitle": "Hospital Billing Invoice",
            "primaryLabel": "Visit / For:",
            "primaryValue": record.get("visit") or "Hospital Services",
            "serialNo": record.get("invoiceNumber") or record.get("id") or "—",
            "date": record.get("date") or "—",
        }

    header_kwargs = {
        "doctor_info": doctor,
        "hospital_info": hospital,
        "patient_info": patient,
        "meta": meta,
    }
    c.setTitle(f"{meta['subtitle']} - {patient.get('name', 'Patient')} ({meta['serialNo']})")
    writer = _LetterheadWriter(c, header_kwargs)

    if norm_type == "prescription":
        _build_prescription_body(writer, record, st)
    elif norm_type == "treatment":
        _build_treatment_body(writer, record, st)
    elif norm_type == "medical-record":
        _build_medical_record_body(writer, record, st)
    else:
        _build_billing_body(writer, record, st)

    c.save()
    buf.seek(0)
    return buf.read()
