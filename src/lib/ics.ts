import { APP_TIMEZONE, APP_TIMEZONE_LABEL, SITE_NAME } from "@/config/site";

/** RFC 5545 text escaping. */
const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Fold lines longer than 75 octets (continuation lines start with a single space). */
function fold(line: string): string {
  const bytes = Buffer.from(line, "utf8");
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let start = 0;
  let limit = 75;
  while (start < bytes.length) {
    let end = Math.min(start + limit, bytes.length);
    // Don't split inside a multi-byte UTF-8 sequence.
    while (end < bytes.length && ((bytes[end] ?? 0) & 0xc0) === 0x80) end--;
    parts.push(bytes.subarray(start, end).toString("utf8"));
    start = end;
    limit = 74; // leading space counts toward the limit
  }
  return parts.join("\r\n ");
}

const utcStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export interface IcsEvent {
  uid: string;
  start: Date;
  end: Date;
  summary: string;
  description: string;
  location: string;
  organizerEmail?: string;
  attendeeName?: string;
  attendeeEmail?: string;
  cancelled?: boolean;
}

/** Build a standards-compliant .ics file (times in UTC so every calendar app converts correctly). */
export function buildIcs(event: IcsEvent): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${SITE_NAME}//Consultation Booking//EN`,
    "CALSCALE:GREGORIAN",
    `METHOD:${event.cancelled ? "CANCEL" : "PUBLISH"}`,
    `X-WR-TIMEZONE:${APP_TIMEZONE}`,
    "BEGIN:VEVENT",
    `UID:${event.uid}@${SITE_NAME.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    `DTSTAMP:${utcStamp(new Date())}`,
    `DTSTART:${utcStamp(event.start)}`,
    `DTEND:${utcStamp(event.end)}`,
    `SUMMARY:${escapeText(event.summary)}`,
    `DESCRIPTION:${escapeText(event.description)}`,
    `LOCATION:${escapeText(event.location)}`,
    `STATUS:${event.cancelled ? "CANCELLED" : "CONFIRMED"}`,
    "TRANSP:OPAQUE",
  ];
  if (event.organizerEmail) lines.push(`ORGANIZER;CN=${escapeText(SITE_NAME)}:mailto:${event.organizerEmail}`);
  if (event.attendeeEmail) lines.push(`ATTENDEE;CN=${escapeText(event.attendeeName ?? event.attendeeEmail)};RSVP=FALSE:mailto:${event.attendeeEmail}`);
  lines.push(
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(`${event.summary} (${APP_TIMEZONE_LABEL})`)}`,
    "TRIGGER:-PT15M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  );
  return lines.map(fold).join("\r\n") + "\r\n";
}
