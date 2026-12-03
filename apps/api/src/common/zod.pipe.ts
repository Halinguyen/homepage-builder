import { Injectable, type PipeTransform } from '@nestjs/common';
import type { z } from 'zod';

/** Validate và parse input bằng schema zod dùng chung với frontend (@wp/contracts). Lỗi -> ZodError -> 400. */
@Injectable()
export class ZodPipe<T extends z.ZodType> implements PipeTransform<unknown, z.infer<T>> {
  constructor(private readonly schema: T) {}

  transform(value: unknown): z.infer<T> {
    return this.schema.parse(value);
  }
}

export const zod = <T extends z.ZodType>(schema: T) => new ZodPipe(schema);
