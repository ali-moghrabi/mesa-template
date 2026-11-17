import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { createHash } from 'node:crypto';
import type { Model } from 'mongoose';
import {
  LoginAttempt,
  type LoginAttemptDocument,
} from 'src/schemas/login-attempt.schema';

type Policy = {
  name: 'ip' | 'account';
  maxFailures: number;
  windowMs: number;
  firstLockMs: number;
  longestLockMs: number;
};

const PER_IP: Policy = {
  name: 'ip',
  maxFailures: 5,
  windowMs: 15 * 60_000,
  firstLockMs: 15 * 60_000,
  longestLockMs: 60 * 60_000,
};
const ACCOUNT_WIDE: Policy = {
  name: 'account',
  maxFailures: 50,
  windowMs: 60 * 60_000,
  firstLockMs: 15 * 60_000,
  longestLockMs: 60 * 60_000,
};
const KEEP_MS = 24 * 60 * 60_000;

type Row = {
  failures: number;
  windowStart: Date;
  lockedUntil: Date | null;
  locks: number;
};

@Injectable()
export class LoginAttemptsService {
  private readonly logger = new Logger(LoginAttemptsService.name);

  constructor(
    @InjectModel(LoginAttempt.name)
    private readonly model: Model<LoginAttemptDocument>,
  ) {}

  async assertNotLocked(identifiers: string[], ip?: string): Promise<void> {
    const keys = identifiers.flatMap((id) => [
      keyOf(PER_IP, id, ip),
      keyOf(ACCOUNT_WIDE, id),
    ]);
    const rows = await this.model
      .find({ key: { $in: keys }, lockedUntil: { $gt: new Date() } })
      .select({ lockedUntil: 1 })
      .lean<Pick<Row, 'lockedUntil'>[]>();
    const until = Math.max(
      0,
      ...rows.map((r) => r.lockedUntil?.getTime() ?? 0),
    );
    if (until > Date.now()) throw lockedError(until);
  }

  async recordFailure(identifiers: string[], ip?: string): Promise<void> {
    await Promise.all(
      identifiers.flatMap((id) => [
        this.count(PER_IP, id, ip),
        this.count(ACCOUNT_WIDE, id),
      ]),
    );
  }

  async clear(...identifiers: (string | undefined)[]): Promise<void> {
    const subjects = identifiers.filter((v): v is string => !!v).map(subjectOf);
    if (subjects.length)
      await this.model.deleteMany({
        $or: [{ subject: { $in: subjects } }, { key: { $in: subjects } }],
      });
  }

  private async count(policy: Policy, identifier: string, ip?: string) {
    const key = keyOf(policy, identifier, ip);
    const subject = subjectOf(identifier);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + KEEP_MS);
    const row = await this.model.findOne({ key }).lean<Row>();

    if (!row || now.getTime() - row.windowStart.getTime() > policy.windowMs) {
      await this.model.updateOne(
        { key },
        {
          $set: {
            subject,
            failures: 1,
            windowStart: now,
            lockedUntil: null,
            expiresAt,
          },
          $setOnInsert: { locks: 0 },
        },
        { upsert: true },
      );
      return;
    }

    const updated = await this.model
      .findOneAndUpdate(
        { key },
        { $inc: { failures: 1 }, $set: { expiresAt } },
        { returnDocument: 'after' },
      )
      .lean<Row>();
    if (!updated || updated.failures < policy.maxFailures) return;

    const lockMs = Math.min(
      policy.firstLockMs * 2 ** (updated.locks ?? 0),
      policy.longestLockMs,
    );
    await this.model.updateOne(
      { key },
      {
        $set: {
          failures: 0,
          windowStart: now,
          lockedUntil: new Date(now.getTime() + lockMs),
        },
        $inc: { locks: 1 },
      },
    );
    this.logger.warn(
      `Sign-in locked (${policy.name}) for ${Math.round(lockMs / 60_000)} min after ${policy.maxFailures} wrong passwords (subject ${subject.slice(0, 8)}…)`,
    );
  }
}

const hash = (value: string) =>
  createHash('sha256').update(value).digest('hex');

const subjectOf = (identifier: string) => hash(identifier.trim().toLowerCase());

const keyOf = (policy: Policy, identifier: string, ip?: string) =>
  policy.name === 'ip'
    ? hash(`ip|${(ip ?? 'unknown').trim()}|${identifier.trim().toLowerCase()}`)
    : hash(`account|${identifier.trim().toLowerCase()}`);

function lockedError(until: number) {
  const minutes = Math.max(1, Math.ceil((until - Date.now()) / 60_000));
  return new HttpException(
    {
      statusCode: HttpStatus.TOO_MANY_REQUESTS,
      message: `Too many wrong passwords. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}, or reset your password.`,
    },
    HttpStatus.TOO_MANY_REQUESTS,
  );
}
