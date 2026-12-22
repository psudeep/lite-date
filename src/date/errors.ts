/**
 * Machine-readable error codes emitted by {@link DateParseError}.
 */
export type DateParseErrorCode =
  | 'INVALID_FORMAT'
  | 'INVALID_OFFSET'
  | 'INVALID_ISO_WEEK'
  | 'INVALID_TIMEZONE'
  | 'INVALID_CALENDAR_DATE'
  | 'TOKEN_MISMATCH';

/**
 * Typed parsing and validation error thrown by strict `lite-date` APIs.
 * Extends `RangeError` for full backward compatibility with `v1.x` callers.
 */
export class DateParseError extends RangeError {
  public readonly code: DateParseErrorCode;
  public readonly details?: Readonly<Record<string, unknown>>;

  public constructor(
    code: DateParseErrorCode,
    message: string,
    details?: Readonly<Record<string, unknown>>,
  ) {
    super(message);
    this.name = 'DateParseError';
    this.code = code;
    if (details !== undefined) {
      this.details = details;
    }
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
