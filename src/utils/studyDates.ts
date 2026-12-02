export function localDate(date = new Date()) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function dateValue(value: string) {
  return new Date(value + 'T12:00:00')
}

export function isCalendarDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && localDate(dateValue(value)) === value
}

export function addDays(value: string, days: number) {
  const date = dateValue(value)
  date.setDate(date.getDate() + days)
  return localDate(date)
}

export function monday(value: string) {
  return addDays(value, -((dateValue(value).getDay() + 6) % 7))
}

const dateLabel = new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric' })
export function shortDate(value: string) {
  return dateLabel.format(dateValue(value))
}
