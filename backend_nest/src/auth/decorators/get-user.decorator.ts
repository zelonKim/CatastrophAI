import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

export interface UserPayload {
  id: string;
  email: string;
  role: UserRole
}

export const GetUser = createParamDecorator(
  (data: keyof UserPayload | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<Request>();

    const user = (request as any).user as UserPayload | undefined;

    if (!user) {
      return null;
    }

    return data ? user[data] : user;
  },
);
