import type { BusinessHour, BusinessHourPeriod } from "@/lib/types";

export function formatTime(time: string | null) {
  if (!time) return "Closed";
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
}

function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function getHourPeriods(hour: BusinessHour): BusinessHourPeriod[] {
  if (hour.is_closed) return [];
  if (Array.isArray(hour.periods) && hour.periods.length > 0) {
    return hour.periods
      .filter((period) => period?.opens_at && period?.closes_at)
      .map((period) => ({
        opens_at: String(period.opens_at).slice(0, 5),
        closes_at: String(period.closes_at).slice(0, 5),
        closes_next_day:
          Boolean(period.closes_next_day) ||
          timeToMinutes(String(period.closes_at).slice(0, 5)) <= timeToMinutes(String(period.opens_at).slice(0, 5)),
      }))
      .sort((a, b) => timeToMinutes(a.opens_at) - timeToMinutes(b.opens_at));
  }
  if (hour.opens_at && hour.closes_at) {
    const opensAt = hour.opens_at.slice(0, 5);
    const closesAt = hour.closes_at.slice(0, 5);
    return [{
      opens_at: opensAt,
      closes_at: closesAt,
      closes_next_day: timeToMinutes(closesAt) <= timeToMinutes(opensAt),
    }];
  }
  return [];
}

export function isOpen24Hours(hour: BusinessHour) {
  const periods = getHourPeriods(hour);
  return periods.length === 1 && periods[0].opens_at === "00:00" && periods[0].closes_at === "00:00" && periods[0].closes_next_day === true;
}

export function formatBusinessHours(hour: BusinessHour) {
  if (isOpen24Hours(hour)) return "Open 24 hours";
  const periods = getHourPeriods(hour);
  if (hour.is_closed || periods.length === 0) return "Closed";
  return periods
    .map((period) => `${formatTime(period.opens_at)}–${formatTime(period.closes_at)}`)
    .join(" & ");
}

const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const displayOrder = [1, 2, 3, 4, 5, 6, 0];

export function formatGroupedHours(hours: BusinessHour[] = []) {
  if (hours.length === 0) return [];

  const byDay = new Map(hours.map((hour) => [hour.weekday, hour]));
  const schedule = displayOrder.map((dayIdx) => {
    const hour = byDay.get(dayIdx);
    return {
      dayName: weekdayNames[dayIdx],
      formatted: hour ? formatBusinessHours(hour) : "Closed",
    };
  });

  if (schedule.every((item) => item.formatted === schedule[0].formatted)) {
    return [{ label: "Every day", time: schedule[0].formatted }];
  }

  if (schedule.slice(0, 6).every((item) => item.formatted === schedule[0].formatted)) {
    return [
      { label: "Monday–Saturday", time: schedule[0].formatted },
      { label: "Sunday", time: schedule[6].formatted },
    ];
  }

  const groups: { label: string; time: string }[] = [];
  let startIdx = 0;
  for (let i = 1; i <= schedule.length; i += 1) {
    if (i === schedule.length || schedule[i].formatted !== schedule[startIdx].formatted) {
      groups.push({
        label: startIdx === i - 1
          ? schedule[startIdx].dayName
          : `${schedule[startIdx].dayName} – ${schedule[i - 1].dayName}`,
        time: schedule[startIdx].formatted,
      });
      startIdx = i;
    }
  }
  return groups;
}

const weekdayShortToIndex: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function karachiClock(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Karachi",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    weekday: weekdayShortToIndex[values.weekday] ?? 0,
    minute: Number(values.hour) * 60 + Number(values.minute),
  };
}

/** Today's opening periods in Karachi as minutes past midnight, for the clock dial. */
export function getTodayPeriods(hours: BusinessHour[], now = new Date()) {
  const today = hours.find((hour) => hour.weekday === karachiClock(now).weekday);
  if (!today) return [];
  return getHourPeriods(today).map((period) => {
    const to = timeToMinutes(period.closes_at);
    return { from: timeToMinutes(period.opens_at), to: period.closes_next_day ? to + 1440 : to };
  });
}

export function getCurrentBusinessStatus(hours: BusinessHour[], now = new Date()) {
  if (hours.length === 0) return "Hours available on WhatsApp";

  const { weekday, minute } = karachiClock(now);
  const byWeekday = new Map(hours.map((hour) => [hour.weekday, hour]));
  const today = byWeekday.get(weekday);
  if (today && isOpen24Hours(today)) return "Open now · 24 hours";
  const previous = byWeekday.get((weekday + 6) % 7);

  const previousOvernight = previous
    ? getHourPeriods(previous).find(
        (period) => period.closes_next_day && minute < timeToMinutes(period.closes_at),
      )
    : undefined;
  if (previousOvernight) {
    return `Open now · until ${formatTime(previousOvernight.closes_at)}`;
  }

  const todayPeriods = today ? getHourPeriods(today) : [];
  const activeIndex = todayPeriods.findIndex((period) => {
    const opens = timeToMinutes(period.opens_at);
    const closes = timeToMinutes(period.closes_at);
    return period.closes_next_day ? minute >= opens : minute >= opens && minute < closes;
  });

  if (activeIndex >= 0) {
    const active = todayPeriods[activeIndex];
    const laterPeriod = todayPeriods
      .slice(activeIndex + 1)
      .find((period) => timeToMinutes(period.opens_at) > minute);

    if (laterPeriod && !active.closes_next_day) {
      return `Open now · closes ${formatTime(active.closes_at)} · reopens ${formatTime(laterPeriod.opens_at)}`;
    }
    return `Open now · until ${formatTime(active.closes_at)}`;
  }

  const nextToday = todayPeriods.find((period) => timeToMinutes(period.opens_at) > minute);
  if (nextToday) {
    const hadEarlierPeriod = todayPeriods.some((period) => timeToMinutes(period.closes_at) <= minute);
    return hadEarlierPeriod
      ? `Break now · reopens ${formatTime(nextToday.opens_at)}`
      : `Opens today at ${formatTime(nextToday.opens_at)}`;
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const targetWeekday = (weekday + offset) % 7;
    const nextDay = byWeekday.get(targetWeekday);
    const nextPeriod = nextDay ? getHourPeriods(nextDay)[0] : undefined;
    if (!nextPeriod) continue;
    const dayLabel = offset === 1 ? "tomorrow" : weekdayNames[targetWeekday];
    return `Opens ${dayLabel} at ${formatTime(nextPeriod.opens_at)}`;
  }

  return "Temporarily closed";
}

/** Google uses 00:00–23:59 to describe a calendar day open for 24 hours. */
export function getOpeningHoursSpecification(hours: BusinessHour[]) {
  return hours.flatMap((hour) =>
    getHourPeriods(hour).map((period) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${weekdayNames[hour.weekday]}`,
      opens: period.opens_at,
      closes: isOpen24Hours(hour) ? "23:59" : period.closes_at,
    })),
  );
}
