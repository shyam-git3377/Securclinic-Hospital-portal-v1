"""Clean modern white & blue geometric-cross letterhead template (ReportLab)."""

from __future__ import annotations

from typing import Any

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen.canvas import Canvas

PAGE_WIDTH, PAGE_HEIGHT = A4

# Clean white & sky-cobalt medical SaaS palette
BLUE_DEEP = colors.HexColor("#1B3B5A")      # Executive navy-slate (Rx, Signature, labels)
BLUE_ROYAL = colors.HexColor("#2563EB")     # Vibrant cobalt blue
BLUE_BRAND = colors.HexColor("#38BDF8")     # Bright sky blue (doctor name, crosses)
BLUE_MID = colors.HexColor("#60A5FA")       # Soft mid blue
BLUE_CYAN = colors.HexColor("#0EA5E9")      # Crisp cyan accent
BLUE_SKY = colors.HexColor("#7DD3FC")       # Light luminous sky blue
BLUE_SOFT = colors.HexColor("#DBEAFE")      # Pill border/tint
BLUE_PALE = colors.HexColor("#BAE6FD")      # Faint accent blue
BLUE_ICE = colors.HexColor("#F0F7FF")       # Soft table/pill fill
GREY_BAR = colors.HexColor("#DCE2E8")       # Footer angled trapezoid grey
GREY_BAR_LIGHT = colors.HexColor("#F1F5F9")
WATERMARK_CROSS = colors.HexColor("#F4F7FA")
TEXT_DARK = colors.HexColor("#0F172A")
TEXT_BODY = colors.HexColor("#334155")
TEXT_MUTED = colors.HexColor("#64748B")
LINE_SLATE = colors.HexColor("#4B6B82")
BORDER_HAIR = colors.HexColor("#E2E8F0")
WHITE = colors.white


def _lerp_color(c1: colors.Color, c2: colors.Color, t: float) -> colors.Color:
    return colors.Color(
        c1.red + (c2.red - c1.red) * t,
        c1.green + (c2.green - c1.green) * t,
        c1.blue + (c2.blue - c1.blue) * t,
    )


def _draw_linear_gradient_rect(
    c: Canvas,
    x: float,
    y: float,
    w: float,
    h: float,
    c_start: colors.Color,
    c_end: colors.Color,
    steps: int = 44,
    vertical: bool = False,
) -> None:
    c.saveState()
    for i in range(steps):
        t = i / max(1, steps - 1)
        c.setFillColor(_lerp_color(c_start, c_end, t))
        if vertical:
            sy = h / steps
            c.rect(x, y + i * sy, w, sy + 0.5, fill=1, stroke=0)
        else:
            sx = w / steps
            c.rect(x + i * sx, y, sx + 0.5, h, fill=1, stroke=0)
    c.restoreState()


def _draw_cross(
    c: Canvas,
    cx: float,
    cy: float,
    size: float,
    thickness: float,
    c_start: colors.Color,
    c_end: colors.Color | None = None,
) -> None:
    """Draw a crisp geometric medical plus/cross centered at (cx, cy)."""
    half_s = size / 2.0
    half_t = thickness / 2.0
    c.saveState()
    if c_end is None:
        c.setFillColor(c_start)
        c.rect(cx - half_t, cy - half_s, thickness, size, fill=1, stroke=0)
        c.rect(cx - half_s, cy - half_t, size, thickness, fill=1, stroke=0)
    else:
        p = c.beginPath()
        p.moveTo(cx - half_t, cy + half_s)
        p.lineTo(cx + half_t, cy + half_s)
        p.lineTo(cx + half_t, cy + half_t)
        p.lineTo(cx + half_s, cy + half_t)
        p.lineTo(cx + half_s, cy - half_t)
        p.lineTo(cx + half_t, cy - half_t)
        p.lineTo(cx + half_t, cy - half_s)
        p.lineTo(cx - half_t, cy - half_s)
        p.lineTo(cx - half_t, cy - half_t)
        p.lineTo(cx - half_s, cy - half_t)
        p.lineTo(cx - half_s, cy + half_t)
        p.lineTo(cx - half_t, cy + half_t)
        p.close()
        c.clipPath(p, stroke=0, fill=0)
        _draw_linear_gradient_rect(c, cx - half_s, cy - half_s, size, size, c_start, c_end, steps=20, vertical=True)
    c.restoreState()


def _draw_header_graphics(c: Canvas) -> None:
    w, h = PAGE_WIDTH, PAGE_HEIGHT

    # Right cluster of 4 geometric sky-blue gradient crosses
    _draw_cross(c, w - 118, h - 66, 68, 22, colors.HexColor("#93C5FD"), colors.HexColor("#2563EB"))
    _draw_cross(c, w - 52, h - 38, 36, 11.5, colors.HexColor("#60A5FA"), colors.HexColor("#2563EB"))
    _draw_cross(c, w - 180, h - 98, 34, 11, colors.HexColor("#DBEAFE"), colors.HexColor("#93C5FD"))
    _draw_cross(c, w - 56, h - 82, 19, 6, colors.HexColor("#E0F2FE"), colors.HexColor("#BAE6FD"))

    # Full-width thin blue gradient baseline bar
    bar_y = h - 134
    _draw_linear_gradient_rect(c, 0, bar_y, w, 7, colors.HexColor("#E0F2FE"), colors.HexColor("#38BDF8"), steps=64)

    # Raised angled trapezoid block on right side of header bar
    c.saveState()
    trap = c.beginPath()
    trap.moveTo(w - 172, bar_y)
    trap.lineTo(w - 150, bar_y + 24)
    trap.lineTo(w, bar_y + 24)
    trap.lineTo(w, bar_y)
    trap.close()
    c.clipPath(trap, stroke=0, fill=0)
    _draw_linear_gradient_rect(c, w - 174, bar_y, 176, 26, colors.HexColor("#60A5FA"), colors.HexColor("#2563EB"), steps=40)
    c.restoreState()

    # Subtle vertical side accent ticks (matching reference layout)
    c.saveState()
    c.setFillColor(colors.HexColor("#BAE6FD"))
    c.rect(0, h * 0.43, 3.5, h * 0.14, fill=1, stroke=0)
    c.setFillColor(colors.HexColor("#7DD3FC"))
    c.rect(w - 3.5, h * 0.43, 3.5, h * 0.14, fill=1, stroke=0)
    c.restoreState()


def _draw_watermark_crosses(c: Canvas) -> None:
    """Airy faint geometric medical crosses floating in page center."""
    w, h = PAGE_WIDTH, PAGE_HEIGHT
    _draw_cross(c, w * 0.48, h * 0.42, 195, 56, WATERMARK_CROSS)
    _draw_cross(c, w * 0.78, h * 0.52, 108, 30, colors.HexColor("#F6F8FB"))
    _draw_cross(c, w * 0.22, h * 0.29, 92, 26, colors.HexColor("#F7F9FC"))
    _draw_cross(c, w * 0.77, h * 0.28, 44, 13, colors.HexColor("#F8FAFC"))


def _draw_footer_graphics(c: Canvas) -> None:
    w = PAGE_WIDTH
    bar_y = 48

    # Subtle full-width light-grey gradient baseline strip
    _draw_linear_gradient_rect(c, 0, bar_y, w, 7, GREY_BAR, colors.HexColor("#F8FAFC"), steps=56)

    # Raised angled soft-grey trapezoid on left side (mirror of header bar)
    c.saveState()
    trap = c.beginPath()
    trap.moveTo(0, bar_y)
    trap.lineTo(0, bar_y + 24)
    trap.lineTo(132, bar_y + 24)
    trap.lineTo(154, bar_y)
    trap.close()
    c.clipPath(trap, stroke=0, fill=0)
    _draw_linear_gradient_rect(c, 0, bar_y, 156, 26, colors.HexColor("#CFD7DF"), GREY_BAR, steps=36)
    c.restoreState()


def _draw_small_icon(c: Canvas, cx: float, cy: float, icon_type: str) -> None:
    c.saveState()
    c.setFillColor(BLUE_DEEP)
    c.setStrokeColor(BLUE_DEEP)
    if icon_type == "location":
        p = c.beginPath()
        p.moveTo(cx, cy - 5.2)
        p.curveTo(cx - 4.4, cy - 0.8, cx - 4.8, cy + 4.4, cx, cy + 4.8)
        p.curveTo(cx + 4.8, cy + 4.4, cx + 4.4, cy - 0.8, cx, cy - 5.2)
        p.close()
        c.drawPath(p, fill=1, stroke=0)
        c.setFillColor(WHITE)
        c.circle(cx, cy + 1.4, 1.5, fill=1, stroke=0)
    elif icon_type == "phone":
        c.setLineWidth(1.5)
        c.arc(cx - 3.8, cy - 3.8, cx + 3.8, cy + 3.8, startAng=200, extent=130)
        c.rect(cx - 4.4, cy + 1.3, 2.5, 2.1, fill=1, stroke=0)
        c.rect(cx + 1.9, cy - 3.4, 2.5, 2.1, fill=1, stroke=0)
    elif icon_type == "email":
        c.setLineWidth(1.0)
        c.rect(cx - 5.0, cy - 3.5, 10.0, 7.0, fill=0, stroke=1)
        p = c.beginPath()
        p.moveTo(cx - 4.8, cy + 3.3)
        p.lineTo(cx, cy - 0.6)
        p.lineTo(cx + 4.8, cy + 3.3)
        c.drawPath(p, fill=0, stroke=1)
    c.restoreState()


def _truncate(value: Any, max_len: int) -> str:
    text = str(value or "").strip()
    if len(text) <= max_len:
        return text
    return text[: max_len - 1].rstrip() + "…"


def _split_doctor_name(full_name: str) -> tuple[str, str]:
    """Split 'Dr. Kiran Mehta' into ('Dr. Kiran', 'Mehta') for two-tone header."""
    parts = str(full_name or "Dr. Physician").strip().split()
    if len(parts) <= 1:
        return full_name, ""
    if len(parts) == 2:
        return parts[0], parts[1]
    return " ".join(parts[:2]), " ".join(parts[2:])


def draw_letterhead(
    c: Canvas,
    *,
    doctor_info: dict[str, Any],
    hospital_info: dict[str, Any],
    patient_info: dict[str, Any],
    meta: dict[str, str],
    show_patient_box: bool = True,
) -> float:
    """Draw the minimal white & blue geometric-cross letterhead. Returns body start Y."""
    w, h = PAGE_WIDTH, PAGE_HEIGHT
    margin = 40

    _draw_watermark_crosses(c)
    _draw_header_graphics(c)
    _draw_footer_graphics(c)

    # ---- Top-Left: Two-Tone Doctor Name & Qualification ----
    doc_name = doctor_info.get("name") or "Attending Physician"
    doc_first, doc_last = _split_doctor_name(doc_name)
    doc_qual = (doctor_info.get("qualification") or "MBBS, MD").upper()
    doc_dept = doctor_info.get("department") or doctor_info.get("specialty") or ""
    doc_reg = doctor_info.get("regNo") or ""
    hosp_name = hospital_info.get("name") or "SecurClinic Hospital"

    c.setFont("Helvetica-Bold", 24)
    c.setFillColor(colors.HexColor("#2D9CDB"))
    c.drawString(margin, h - 62, doc_first)
    first_w = c.stringWidth(doc_first + " ", "Helvetica-Bold", 24)
    if doc_last:
        c.setFont("Helvetica", 24)
        c.setFillColor(colors.HexColor("#38BDF8"))
        c.drawString(margin + first_w, h - 62, _truncate(doc_last, 22))

    # Spaced uppercase qualification
    spaced_qual = " ".join(list(_truncate(doc_qual, 28)))
    c.setFont("Helvetica", 9.0)
    c.setFillColor(TEXT_MUTED)
    c.drawString(margin + 1, h - 80, spaced_qual)

    sub_parts = [p for p in (hosp_name, doc_dept, doc_reg) if p]
    if sub_parts:
        c.setFont("Helvetica", 7.8)
        c.setFillColor(BLUE_DEEP)
        c.drawString(margin + 1, h - 94, _truncate("  •  ".join(sub_parts), 64))

    # ---- Bottom-Right Signature ----
    sig_right = w - margin
    sig_left = w - margin - 150
    c.setFillColor(TEXT_MUTED)
    c.setFont("Helvetica", 8.0)
    c.drawCentredString((sig_left + sig_right) / 2, 114, _truncate(doc_name, 30))
    c.setStrokeColor(LINE_SLATE)
    c.setLineWidth(0.9)
    c.line(sig_left, 108, sig_right, 108)
    c.setFillColor(BLUE_DEEP)
    c.setFont("Helvetica-Bold", 11)
    c.drawCentredString((sig_left + sig_right) / 2, 92, "Signature")

    # ---- Single-Row Footer Contact Strip (Address | Phone | Email) ----
    hosp_addr = ", ".join(
        p for p in (hospital_info.get("address") or hospital_info.get("address1"), hospital_info.get("city")) if p
    ) or hospital_info.get("address2") or "Hospital Street Address"
    hosp_phone = hospital_info.get("phone") or "+91 00000 00000"
    hosp_email = hospital_info.get("email") or "info@securclinic.com"

    footer_y = 22
    items = [
        ("location", _truncate(hosp_addr, 46)),
        ("phone", _truncate(hosp_phone, 24)),
        ("email", _truncate(hosp_email, 34)),
    ]
    c.setFont("Helvetica", 8.0)
    c.setFillColor(TEXT_BODY)

    col_centers = [w * 0.24, w * 0.56, w * 0.81]
    for (icon_type, text), cx in zip(items, col_centers):
        tw = c.stringWidth(text, "Helvetica", 8.3)
        total_w = 15 + tw
        sx = cx - total_w / 2.0
        _draw_small_icon(c, sx + 4, footer_y + 2.5, icon_type)
        c.setFillColor(TEXT_BODY)
        c.drawString(sx + 15, footer_y, text)

    if not show_patient_box:
        return h - 160

    # ---- Clean Open-Line Patient Details Block (NO heavy box) ----
    # Exact fields requested: Patient ID, Patient Name, Date, Age, Gender + Diagnosis
    def draw_line_field(
        x: float,
        y: float,
        label: str,
        value: str,
        end_x: float,
        label_w: float,
        val_color=TEXT_DARK,
        val_size: float = 9.4,
    ) -> None:
        c.setFont("Helvetica-Bold", 9.0)
        c.setFillColor(BLUE_DEEP)
        c.drawString(x, y, label)
        c.setFont("Helvetica-Bold", val_size)
        c.setFillColor(val_color)
        max_chars = max(8, int((end_x - (x + label_w)) / (val_size * 0.49)))
        c.drawString(x + label_w, y + 1, _truncate(value or "—", max_chars))
        c.setStrokeColor(LINE_SLATE)
        c.setLineWidth(0.75)
        c.line(x + label_w - 2, y - 3, end_x, y - 3)

    row1_y = h - 168
    row2_y = h - 196
    row3_y = h - 224
    right_end = w - margin

    age_display = f"{patient_info.get('age')} Years" if patient_info.get("age") not in (None, "") else "—"
    pt_code = patient_info.get("patientId") or patient_info.get("id") or "—"

    # Row 1: Patient Name  |  Date
    draw_line_field(margin, row1_y, "Patient Name:", patient_info.get("name") or "—", w - 190, 68, TEXT_DARK, 10.0)
    draw_line_field(w - 172, row1_y, "Date:", meta.get("date") or "—", right_end, 30, TEXT_DARK, 9.2)

    # Row 2: Patient ID  |  Age  |  Gender
    draw_line_field(margin, row2_y, "Patient ID:", pt_code, 224, 54, BLUE_ROYAL, 9.3)
    draw_line_field(242, row2_y, "Age:", age_display, 378, 28, TEXT_DARK, 9.2)
    draw_line_field(396, row2_y, "Gender:", patient_info.get("gender") or "—", right_end, 42, TEXT_DARK, 9.2)

    # Row 3: Diagnosis / Condition / Report / Visit (full-width)
    draw_line_field(
        margin,
        row3_y,
        meta.get("primaryLabel") or "Diagnosis:",
        meta.get("primaryValue") or "—",
        right_end,
        58,
        TEXT_DARK,
        9.4,
    )

    return row3_y - 30
