import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const RefreshSchema = z.object({
  refreshToken: z.string().min(1, { message: 'Refresh token is required' }),
});

export class RefreshDto extends createZodDto(RefreshSchema) {}