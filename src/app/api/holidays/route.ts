/**
 * 한국 공휴일 목록. Google의 "대한민국의 휴일" 공개 캘린더(ICS)에서 가져온다.
 * 키가 필요 없고, 원래 날짜와 대체공휴일("쉬는 날 ...")이 모두 들어 있다.
 * 같은 캘린더의 식목일, 어버이날 같은 기념일은 설명이 "기념일"이라 걸러낸다.
 * 하루에 한 번만 받아서 캐시한다.
 */
const ICS_URL =
  "https://calendar.google.com/calendar/ical/ko.south_korea%23holiday%40group.v.calendar.google.com/public/basic.ics";

/** { 'YYYY-MM-DD': '설날' } */
function parseHolidays(ics: string): Record<string, string> {
  const unfolded = ics.replace(/\r?\n[ \t]/g, "");
  const holidays: Record<string, string> = {};
  for (const block of unfolded.split("BEGIN:VEVENT").slice(1)) {
    const date = block.match(/DTSTART;VALUE=DATE:(\d{4})(\d{2})(\d{2})/);
    const summary = block.match(/SUMMARY:(.*)/)?.[1]?.trim();
    const description = block.match(/DESCRIPTION:(.*)/)?.[1]?.trim() ?? "";
    if (!date || !summary || !description.startsWith("공휴일")) continue;
    holidays[`${date[1]}-${date[2]}-${date[3]}`] = summary.replace(/^쉬는 날 /, "대체 ");
  }
  return holidays;
}

export async function GET() {
  try {
    const res = await fetch(ICS_URL, { next: { revalidate: 86400 } });
    if (!res.ok) throw new Error(`holiday source ${res.status}`);
    return Response.json(parseHolidays(await res.text()), {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch {
    // 공휴일 표시는 부가 기능이라, 실패하면 빈 목록으로 두고 달력은 그대로 쓰게 한다
    return Response.json({}, { status: 502 });
  }
}
